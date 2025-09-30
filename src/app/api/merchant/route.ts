import { NextRequest, NextResponse } from 'next/server';
import { MerchantService } from '@/lib/supabase';
import { isValidSolanaAddress } from '@/lib/solana';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const walletAddress = searchParams.get('wallet');

        if (!walletAddress) {
            return NextResponse.json(
                { error: 'Wallet address is required' },
                { status: 400 }
            );
        }

        if (!isValidSolanaAddress(walletAddress)) {
            return NextResponse.json(
                { error: 'Invalid Solana wallet address' },
                { status: 400 }
            );
        }

        const merchant = await MerchantService.getMerchantByWallet(walletAddress);

        if (!merchant) {
            return NextResponse.json(
                { error: 'Merchant not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(merchant);

    } catch (error) {
        console.error('Error fetching merchant:', error);
        return NextResponse.json(
            { error: 'Failed to fetch merchant' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { walletAddress, businessInfo } = body;

        if (!walletAddress) {
            return NextResponse.json(
                { error: 'Wallet address is required' },
                { status: 400 }
            );
        }

        if (!isValidSolanaAddress(walletAddress)) {
            return NextResponse.json(
                { error: 'Invalid Solana wallet address' },
                { status: 400 }
            );
        }

        // Check if merchant already exists
        const existingMerchant = await MerchantService.getMerchantByWallet(walletAddress);
        if (existingMerchant) {
            return NextResponse.json(
                { error: 'Merchant already exists' },
                { status: 409 }
            );
        }

        const merchant = await MerchantService.createMerchant(walletAddress, businessInfo);
        return NextResponse.json(merchant);

    } catch (error) {
        console.error('Error creating merchant:', error);
        return NextResponse.json(
            { error: 'Failed to create merchant' },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { merchantId, updates } = body;

        if (!merchantId) {
            return NextResponse.json(
                { error: 'Merchant ID is required' },
                { status: 400 }
            );
        }

        const merchant = await MerchantService.updateMerchant(merchantId, updates);
        return NextResponse.json(merchant);

    } catch (error) {
        console.error('Error updating merchant:', error);
        return NextResponse.json(
            { error: 'Failed to update merchant' },
            { status: 500 }
        );
    }
}
