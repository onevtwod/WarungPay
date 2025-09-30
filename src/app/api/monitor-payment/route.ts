import { NextRequest, NextResponse } from 'next/server';
import { paymentMonitor } from '@/lib/payment-monitor';

interface MonitorPaymentRequest {
    merchantWallet: string;
    expectedAmount: number;
    reference: string;
    timeout?: number;
}

export async function POST(request: NextRequest) {
    try {
        const body: MonitorPaymentRequest = await request.json();
        const { merchantWallet, expectedAmount, reference, timeout } = body;

        // Validate input
        if (!merchantWallet || !expectedAmount || !reference) {
            return NextResponse.json(
                { error: 'Missing required parameters' },
                { status: 400 }
            );
        }

        if (expectedAmount <= 0) {
            return NextResponse.json(
                { error: 'Invalid expected amount' },
                { status: 400 }
            );
        }

        // Start monitoring for payment
        const result = await paymentMonitor.startMonitoring({
            merchantWallet,
            expectedAmount,
            reference,
            timeout: timeout || 300000 // 5 minutes default
        });

        return NextResponse.json(result);

    } catch (error) {
        console.error('Payment monitoring error:', error);
        return NextResponse.json(
            { error: 'Failed to monitor payment' },
            { status: 500 }
        );
    }
}

export async function DELETE() {
    try {
        // Stop any ongoing monitoring
        paymentMonitor.stopMonitoring();

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error stopping payment monitoring:', error);
        return NextResponse.json(
            { error: 'Failed to stop monitoring' },
            { status: 500 }
        );
    }
}
