import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { SUPPORTED_CURRENCIES, getStablecoins } from '@/lib/currencies';

interface MultiPriceResponse {
    baseCurrency: string;
    rates: Record<string, {
        symbol: string;
        name: string;
        rate: number;
        timestamp: number;
    }>;
    timestamp: number;
}

// Cache for multi-currency price data
let multiPriceCache: MultiPriceResponse | null = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 30000; // 30 seconds

export async function GET(request: NextRequest) {
    const now = Date.now();

    try {
        const { searchParams } = new URL(request.url);
        const baseCurrency = searchParams.get('base') || 'MYR';

        // Return cached data if it's still fresh
        if (multiPriceCache && (now - cacheTimestamp) < CACHE_DURATION && multiPriceCache.baseCurrency === baseCurrency) {
            return NextResponse.json(multiPriceCache);
        }

        // Fetch fresh price data from CoinGecko for all supported currencies
        const currencyIds = getStablecoins().map(currency => {
            // Map our currency symbols to CoinGecko IDs
            switch (currency.symbol) {
                case 'USDC': return 'usd-coin';
                case 'USDT': return 'tether';
                case 'DAI': return 'dai';
                default: return 'usd-coin';
            }
        }).join(',');

        const response = await fetch(
            `https://api.coingecko.com/api/v3/simple/price?ids=${currencyIds}&vs_currencies=${baseCurrency.toLowerCase()}&include_24hr_change=true`,
            {
                headers: {
                    'Accept': 'application/json',
                },
                next: { revalidate: 30 }
            }
        );

        if (!response.ok) {
            throw new Error(`CoinGecko API error: ${response.status}`);
        }

        const data = await response.json();

        // Process the response and create rates object
        const rates: Record<string, any> = {};

        // Map CoinGecko response to our currency format
        const coinGeckoMapping: Record<string, string> = {
            'usd-coin': 'USDC',
            'tether': 'USDT',
            'dai': 'DAI'
        };

        Object.entries(data).forEach(([coinGeckoId, priceData]: [string, any]) => {
            const currencySymbol = coinGeckoMapping[coinGeckoId];
            if (currencySymbol && SUPPORTED_CURRENCIES[currencySymbol]) {
                const currency = SUPPORTED_CURRENCIES[currencySymbol];
                const price = priceData[baseCurrency.toLowerCase()];

                if (price) {
                    rates[currencySymbol] = {
                        symbol: currencySymbol,
                        name: currency.name,
                        rate: 1 / price, // Convert to MYR to currency rate
                        timestamp: now
                    };
                }
            }
        });

        // Add fallback rates if API fails for some currencies
        getStablecoins().forEach(currency => {
            if (!rates[currency.symbol]) {
                rates[currency.symbol] = {
                    symbol: currency.symbol,
                    name: currency.name,
                    rate: 0.2118, // Fallback rate (MYR to USD)
                    timestamp: now
                };
            }
        });

        const priceData: MultiPriceResponse = {
            baseCurrency,
            rates,
            timestamp: now
        };

        // Update cache
        multiPriceCache = priceData;
        cacheTimestamp = now;

        logger.info('Multi-currency price data fetched successfully', {
            baseCurrency,
            currencyCount: Object.keys(rates).length,
            timestamp: now
        });

        return NextResponse.json(priceData);

    } catch (error) {
        logger.apiError('Failed to fetch multi-currency price data', error as Error, '/api/price-multi', {
            cacheTimestamp,
            cacheAge: now - cacheTimestamp
        });

        // Fallback to default rates if API fails
        const fallbackRates: Record<string, any> = {};
        getStablecoins().forEach(currency => {
            fallbackRates[currency.symbol] = {
                symbol: currency.symbol,
                name: currency.name,
                rate: 0.2118, // Fallback rate
                timestamp: now
            };
        });

        const fallbackData: MultiPriceResponse = {
            baseCurrency: 'MYR',
            rates: fallbackRates,
            timestamp: now
        };

        logger.warn('Using fallback multi-currency price data', { currencyCount: Object.keys(fallbackRates).length });
        return NextResponse.json(fallbackData);
    }
}
