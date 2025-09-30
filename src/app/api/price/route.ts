import { NextRequest, NextResponse } from 'next/server';
import { logger, createApiErrorResponse } from '@/lib/logger';
import { CacheService } from '@/lib/cache';

interface PriceResponse {
    myr: number;
    usdc: number;
    rate: number;
    timestamp: number;
}

const CACHE_KEY = 'price_data';
const CACHE_DURATION = 30000; // 30 seconds

export async function GET() {
    const now = Date.now();
    try {
        // Check cache first
        const cachedData = CacheService.get<PriceResponse>(CACHE_KEY);
        if (cachedData) {
            logger.info('Price data served from cache', { timestamp: cachedData.timestamp });
            return NextResponse.json(cachedData);
        }

        // Fetch fresh price data from CoinGecko
        const response = await fetch(
            'https://api.coingecko.com/api/v3/simple/price?ids=usd-coin&vs_currencies=myr&include_24hr_change=true',
            {
                headers: {
                    'Accept': 'application/json',
                },
                next: { revalidate: 30 } // Cache for 30 seconds
            }
        );

        if (!response.ok) {
            throw new Error(`CoinGecko API error: ${response.status}`);
        }

        const data = await response.json();

        if (!data['usd-coin'] || !data['usd-coin'].myr) {
            throw new Error('Invalid price data from CoinGecko');
        }

        const myrPrice = data['usd-coin'].myr;
        const rate = 1 / myrPrice; // Convert MYR to USDC rate

        const priceData: PriceResponse = {
            myr: myrPrice,
            usdc: 1,
            rate: rate,
            timestamp: now
        };

        // Update cache
        CacheService.set(CACHE_KEY, priceData, CACHE_DURATION);

        logger.info('Price data fetched successfully', { rate: priceData.rate, timestamp: priceData.timestamp });
        return NextResponse.json(priceData);
    } catch (error) {
        logger.apiError('Failed to fetch price data', error as Error, '/api/price', {
            cacheKey: CACHE_KEY,
            cacheExists: CacheService.has(CACHE_KEY)
        });

        // Fallback to a reasonable default rate if API fails
        const fallbackRate = 0.2118; // Approximate MYR to USDC rate
        const fallbackData: PriceResponse = {
            myr: 1 / fallbackRate,
            usdc: 1,
            rate: fallbackRate,
            timestamp: Date.now()
        };

        logger.warn('Using fallback price data', { fallbackRate });
        return NextResponse.json(fallbackData);
    }
}
