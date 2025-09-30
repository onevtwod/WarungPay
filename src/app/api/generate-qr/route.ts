import { NextRequest, NextResponse } from 'next/server';
import { createQR } from '@solana/pay';
import { PublicKey } from '@solana/web3.js';

interface GenerateQRRequest {
    amount: number; // Amount in MYR
    merchantWallet: string; // Merchant's Solana wallet address
    reference?: string; // Optional reference for tracking
}

interface GenerateQRResponse {
    qrCodeUrl: string;
    usdcAmount: number;
    myrAmount: number;
    reference: string;
    merchantWallet: string;
}

export async function POST(request: NextRequest) {
    try {
        const body: GenerateQRRequest = await request.json();
        const { amount, merchantWallet, reference } = body;

        // Validate input
        if (!amount || amount <= 0) {
            return NextResponse.json(
                { error: 'Invalid amount. Amount must be greater than 0.' },
                { status: 400 }
            );
        }

        if (!merchantWallet) {
            return NextResponse.json(
                { error: 'Merchant wallet address is required.' },
                { status: 400 }
            );
        }

        // Validate Solana wallet address
        try {
            new PublicKey(merchantWallet);
        } catch {
            return NextResponse.json(
                { error: 'Invalid Solana wallet address.' },
                { status: 400 }
            );
        }

        // Get current MYR to USDC exchange rate
        const priceResponse = await fetch(`${request.nextUrl.origin}/api/price`);
        const priceData = await priceResponse.json();

        if (!priceData.rate) {
            return NextResponse.json(
                { error: 'Unable to fetch exchange rate.' },
                { status: 500 }
            );
        }

        // Calculate USDC amount
        const usdcAmount = amount * priceData.rate;

        // Generate unique reference if not provided
        const transactionReference = reference || `wp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Create Solana Pay transaction request URL
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || request.nextUrl.origin;
        const transactionRequestUrl = new URL('/api/transaction', baseUrl);

        // Add query parameters
        transactionRequestUrl.searchParams.append('amount', usdcAmount.toString());
        transactionRequestUrl.searchParams.append('recipient', merchantWallet);
        transactionRequestUrl.searchParams.append('reference', transactionReference);
        transactionRequestUrl.searchParams.append('label', 'WarungPay');
        transactionRequestUrl.searchParams.append('message', `Payment of MYR ${amount.toFixed(2)}`);

        // Generate QR code (for future use)
        // await createQR(transactionRequestUrl.toString());

        const response: GenerateQRResponse = {
            qrCodeUrl: transactionRequestUrl.toString(),
            usdcAmount: parseFloat(usdcAmount.toFixed(6)),
            myrAmount: amount,
            reference: transactionReference,
            merchantWallet: merchantWallet
        };

        return NextResponse.json(response);
    } catch {
        console.error('QR generation error');
        return NextResponse.json(
            { error: 'Failed to generate QR code.' },
            { status: 500 }
        );
    }
}
