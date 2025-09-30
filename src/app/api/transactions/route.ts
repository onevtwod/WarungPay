import { NextRequest, NextResponse } from 'next/server';
import { TransactionService } from '@/lib/supabase';
import { isValidSolanaAddress } from '@/lib/solana';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const merchantId = searchParams.get('merchantId');
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = parseInt(searchParams.get('offset') || '0');

        if (!merchantId) {
            return NextResponse.json(
                { error: 'Merchant ID is required' },
                { status: 400 }
            );
        }

        const transactions = await TransactionService.getTransactionsByMerchant(
            merchantId,
            limit,
            offset
        );

        return NextResponse.json(transactions);

    } catch (error) {
        console.error('Error fetching transactions:', error);
        return NextResponse.json(
            { error: 'Failed to fetch transactions' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            merchantId,
            transactionId,
            reference,
            myrAmount,
            usdcAmount,
            exchangeRate,
            customerWallet,
            metadata
        } = body;

        // Validate required fields
        if (!merchantId || !transactionId || !reference || !myrAmount || !usdcAmount || !exchangeRate) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Validate amounts
        if (myrAmount <= 0 || usdcAmount <= 0 || exchangeRate <= 0) {
            return NextResponse.json(
                { error: 'Invalid amount values' },
                { status: 400 }
            );
        }

        // Validate customer wallet if provided
        if (customerWallet && !isValidSolanaAddress(customerWallet)) {
            return NextResponse.json(
                { error: 'Invalid customer wallet address' },
                { status: 400 }
            );
        }

        const transaction = await TransactionService.createTransaction({
            merchant_id: merchantId,
            transaction_id: transactionId,
            reference: reference,
            myr_amount: parseFloat(myrAmount),
            usdc_amount: parseFloat(usdcAmount),
            exchange_rate: parseFloat(exchangeRate),
            status: 'pending',
            customer_wallet: customerWallet || null,
            metadata: metadata || {}
        });

        return NextResponse.json(transaction);

    } catch (error) {
        console.error('Error creating transaction:', error);
        return NextResponse.json(
            { error: 'Failed to create transaction' },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { transactionId, status, metadata } = body;

        if (!transactionId || !status) {
            return NextResponse.json(
                { error: 'Transaction ID and status are required' },
                { status: 400 }
            );
        }

        // Validate status
        const validStatuses = ['pending', 'completed', 'failed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return NextResponse.json(
                { error: 'Invalid status value' },
                { status: 400 }
            );
        }

        const transaction = await TransactionService.updateTransactionStatus(
            transactionId,
            status,
            metadata
        );

        return NextResponse.json(transaction);

    } catch (error) {
        console.error('Error updating transaction:', error);
        return NextResponse.json(
            { error: 'Failed to update transaction' },
            { status: 500 }
        );
    }
}
