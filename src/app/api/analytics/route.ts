import { NextRequest, NextResponse } from 'next/server';
import { TransactionService } from '@/lib/supabase';
import { logger } from '@/lib/logger';

interface AnalyticsRequest {
    merchantId: string;
    timeRange: '7d' | '30d' | '90d' | '1y';
    metric?: 'revenue' | 'transactions';
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const merchantId = searchParams.get('merchantId');
        const timeRange = searchParams.get('timeRange') as '7d' | '30d' | '90d' | '1y' || '30d';
        const metric = searchParams.get('metric') as 'revenue' | 'transactions' || 'revenue';

        if (!merchantId) {
            return NextResponse.json(
                { error: 'Merchant ID is required' },
                { status: 400 }
            );
        }

        // Calculate date range
        const now = new Date();
        const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365;
        const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

        // Get transactions for the time range
        const transactions = await TransactionService.getTransactionsByMerchant(merchantId, 1000, 0);
        const filteredTransactions = transactions.filter(tx =>
            new Date(tx.created_at) >= startDate && tx.status === 'completed'
        );

        // Calculate analytics
        const analytics = calculateAnalytics(filteredTransactions, timeRange);

        logger.info('Analytics data generated', {
            merchantId,
            timeRange,
            transactionCount: filteredTransactions.length,
            totalRevenue: analytics.totalRevenue
        });

        return NextResponse.json(analytics);

    } catch (error) {
        logger.apiError('Failed to generate analytics', error as Error, '/api/analytics', {
            merchantId: request.nextUrl.searchParams.get('merchantId'),
            timeRange: request.nextUrl.searchParams.get('timeRange')
        });

        return NextResponse.json(
            { error: 'Failed to generate analytics' },
            { status: 500 }
        );
    }
}

function calculateAnalytics(transactions: any[], timeRange: string) {
    const totalRevenue = transactions.reduce((sum, tx) => sum + tx.myr_amount, 0);
    const totalTransactions = transactions.length;
    const averageTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

    // Generate hourly trends (mock data for now)
    const hourlyTrends = Array.from({ length: 24 }, (_, hour) => {
        const hourTransactions = transactions.filter(tx =>
            new Date(tx.created_at).getHours() === hour
        );
        return {
            hour,
            transactions: hourTransactions.length,
            revenue: hourTransactions.reduce((sum, tx) => sum + tx.myr_amount, 0)
        };
    });

    // Generate daily trends
    const dailyTrends = [];
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365;

    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        const dayTransactions = transactions.filter(tx =>
            tx.created_at.startsWith(dateStr)
        );

        dailyTrends.push({
            date: dateStr,
            transactions: dayTransactions.length,
            revenue: dayTransactions.reduce((sum, tx) => sum + tx.myr_amount, 0)
        });
    }

    // Generate monthly trends
    const monthlyTrends = [];
    const months = timeRange === '1y' ? 12 : Math.ceil(days / 30);

    for (let i = months - 1; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStr = date.toLocaleString('default', { month: 'short' });

        const monthTransactions = transactions.filter(tx => {
            const txDate = new Date(tx.created_at);
            return txDate.getMonth() === date.getMonth() && txDate.getFullYear() === date.getFullYear();
        });

        monthlyTrends.push({
            month: monthStr,
            transactions: monthTransactions.length,
            revenue: monthTransactions.reduce((sum, tx) => sum + tx.myr_amount, 0)
        });
    }

    // Mock top selling items (in a real app, this would come from product data)
    const topSellingItems = [
        { name: 'Nasi Lemak', quantity: Math.floor(Math.random() * 50 + 20), revenue: Math.random() * 300 + 150 },
        { name: 'Teh Tarik', quantity: Math.floor(Math.random() * 40 + 15), revenue: Math.random() * 100 + 50 },
        { name: 'Roti Canai', quantity: Math.floor(Math.random() * 35 + 10), revenue: Math.random() * 120 + 60 },
        { name: 'Mee Goreng', quantity: Math.floor(Math.random() * 30 + 8), revenue: Math.random() * 200 + 100 },
        { name: 'Air Kosong', quantity: Math.floor(Math.random() * 25 + 5), revenue: Math.random() * 20 + 10 }
    ].sort((a, b) => b.revenue - a.revenue);

    return {
        totalRevenue,
        totalTransactions,
        averageTransaction,
        topSellingItems,
        hourlyTrends,
        dailyTrends,
        monthlyTrends,
        timeRange,
        generatedAt: new Date().toISOString()
    };
}
