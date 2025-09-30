import { supabase } from './supabase';
import { PaymentProcessingService } from './payment-processing';

export interface ReportConfig {
    id: string;
    merchant_id: string;
    report_type: 'sales' | 'tax' | 'financial' | 'inventory' | 'custom';
    name: string;
    description?: string;
    parameters: Record<string, any>;
    schedule?: {
        frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
        day_of_week?: number; // 0-6 for weekly
        day_of_month?: number; // 1-31 for monthly
        time: string; // HH:MM format
    };
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface SalesReport {
    period: {
        start_date: string;
        end_date: string;
    };
    summary: {
        total_sales: number;
        total_transactions: number;
        average_transaction: number;
        total_fees: number;
        net_revenue: number;
    };
    daily_breakdown: Array<{
        date: string;
        sales: number;
        transactions: number;
        fees: number;
    }>;
    product_breakdown: Array<{
        product_name: string;
        quantity_sold: number;
        total_revenue: number;
        percentage: number;
    }>;
    payment_methods: Array<{
        method: string;
        count: number;
        amount: number;
        percentage: number;
    }>;
}

export interface TaxReport {
    period: {
        start_date: string;
        end_date: string;
    };
    merchant_info: {
        business_name: string;
        business_registration: string;
        address: string;
    };
    sales_summary: {
        gross_sales: number;
        taxable_sales: number;
        exempt_sales: number;
        total_tax_collected: number;
    };
    tax_breakdown: Array<{
        tax_type: string;
        rate: number;
        taxable_amount: number;
        tax_amount: number;
    }>;
    transactions: Array<{
        date: string;
        transaction_id: string;
        amount: number;
        tax_amount: number;
        tax_rate: number;
    }>;
}

export interface FinancialReport {
    period: {
        start_date: string;
        end_date: string;
    };
    income_statement: {
        revenue: {
            gross_sales: number;
            discounts: number;
            net_sales: number;
        };
        expenses: {
            cost_of_goods_sold: number;
            payment_processing_fees: number;
            other_expenses: number;
            total_expenses: number;
        };
        net_income: number;
    };
    balance_sheet: {
        assets: {
            cash: number;
            accounts_receivable: number;
            inventory: number;
            total_assets: number;
        };
        liabilities: {
            accounts_payable: number;
            accrued_expenses: number;
            total_liabilities: number;
        };
        equity: {
            owner_equity: number;
            retained_earnings: number;
            total_equity: number;
        };
    };
    cash_flow: {
        operating_activities: number;
        investing_activities: number;
        financing_activities: number;
        net_cash_flow: number;
    };
}

export class ReportingService {
    static async createReportConfig(
        merchantId: string,
        config: Omit<ReportConfig, 'id' | 'merchant_id' | 'created_at' | 'updated_at'>
    ): Promise<ReportConfig> {
        try {
            const reportConfig: Omit<ReportConfig, 'id'> = {
                merchant_id: merchantId,
                ...config,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from('report_configs')
                .insert(reportConfig)
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error creating report config:', error);
            throw error;
        }
    }

    static async getReportConfigs(merchantId: string): Promise<ReportConfig[]> {
        try {
            const { data, error } = await supabase
                .from('report_configs')
                .select('*')
                .eq('merchant_id', merchantId)
                .eq('is_active', true)
                .order('created_at', { ascending: false });

            if (error) throw error;

            return data || [];
        } catch (error) {
            console.error('Error fetching report configs:', error);
            return [];
        }
    }

    static async generateSalesReport(
        merchantId: string,
        startDate: string,
        endDate: string
    ): Promise<SalesReport> {
        try {
            // Get transactions in date range
            const { data: transactions, error: txError } = await supabase
                .from('transactions')
                .select('*')
                .eq('merchant_id', merchantId)
                .eq('status', 'completed')
                .gte('created_at', startDate)
                .lte('created_at', endDate)
                .order('created_at');

            if (txError) throw txError;

            // Get fee data
            const feeReport = await PaymentProcessingService.getFeeReport(merchantId, startDate, endDate);

            // Calculate summary
            const totalSales = transactions?.reduce((sum, tx) => sum + tx.myr_amount, 0) || 0;
            const totalTransactions = transactions?.length || 0;
            const averageTransaction = totalTransactions > 0 ? totalSales / totalTransactions : 0;

            // Generate daily breakdown
            const dailyBreakdown = this.generateDailyBreakdown(transactions || [], startDate, endDate);

            // Generate product breakdown (mock data for now)
            const productBreakdown = this.generateProductBreakdown(transactions || []);

            // Generate payment method breakdown
            const paymentMethods = this.generatePaymentMethodBreakdown(transactions || []);

            return {
                period: { start_date: startDate, end_date: endDate },
                summary: {
                    total_sales: totalSales,
                    total_transactions: totalTransactions,
                    average_transaction: averageTransaction,
                    total_fees: feeReport.totalFees,
                    net_revenue: totalSales - feeReport.totalFees
                },
                daily_breakdown: dailyBreakdown,
                product_breakdown: productBreakdown,
                payment_methods: paymentMethods
            };
        } catch (error) {
            console.error('Error generating sales report:', error);
            throw error;
        }
    }

    static async generateTaxReport(
        merchantId: string,
        startDate: string,
        endDate: string
    ): Promise<TaxReport> {
        try {
            // Get merchant info
            const { data: merchant, error: merchantError } = await supabase
                .from('merchants')
                .select('*')
                .eq('id', merchantId)
                .single();

            if (merchantError) throw merchantError;

            // Get transactions in date range
            const { data: transactions, error: txError } = await supabase
                .from('transactions')
                .select('*')
                .eq('merchant_id', merchantId)
                .eq('status', 'completed')
                .gte('created_at', startDate)
                .lte('created_at', endDate)
                .order('created_at');

            if (txError) throw txError;

            // Calculate tax (assuming 6% SST for Malaysia)
            const SST_RATE = 0.06;
            const grossSales = transactions?.reduce((sum, tx) => sum + tx.myr_amount, 0) || 0;
            const taxableSales = grossSales; // All sales are taxable for simplicity
            const totalTaxCollected = taxableSales * SST_RATE;

            // Generate tax breakdown
            const taxBreakdown = [
                {
                    tax_type: 'Sales and Service Tax (SST)',
                    rate: SST_RATE * 100,
                    taxable_amount: taxableSales,
                    tax_amount: totalTaxCollected
                }
            ];

            // Generate transaction details
            const transactionDetails = transactions?.map(tx => ({
                date: tx.created_at.split('T')[0],
                transaction_id: tx.transaction_id,
                amount: tx.myr_amount,
                tax_amount: tx.myr_amount * SST_RATE,
                tax_rate: SST_RATE * 100
            })) || [];

            return {
                period: { start_date: startDate, end_date: endDate },
                merchant_info: {
                    business_name: merchant.business_name,
                    business_registration: merchant.business_registration || 'N/A',
                    address: merchant.address || 'N/A'
                },
                sales_summary: {
                    gross_sales: grossSales,
                    taxable_sales: taxableSales,
                    exempt_sales: 0,
                    total_tax_collected: totalTaxCollected
                },
                tax_breakdown: taxBreakdown,
                transactions: transactionDetails
            };
        } catch (error) {
            console.error('Error generating tax report:', error);
            throw error;
        }
    }

    static async generateFinancialReport(
        merchantId: string,
        startDate: string,
        endDate: string
    ): Promise<FinancialReport> {
        try {
            // Get sales data
            const salesReport = await this.generateSalesReport(merchantId, startDate, endDate);

            // Get fee data
            const feeReport = await PaymentProcessingService.getFeeReport(merchantId, startDate, endDate);

            // Calculate income statement
            const incomeStatement = {
                revenue: {
                    gross_sales: salesReport.summary.total_sales,
                    discounts: 0, // Would be calculated from actual discount data
                    net_sales: salesReport.summary.total_sales
                },
                expenses: {
                    cost_of_goods_sold: 0, // Would be calculated from inventory data
                    payment_processing_fees: feeReport.totalFees,
                    other_expenses: 0, // Would include other business expenses
                    total_expenses: feeReport.totalFees
                },
                net_income: salesReport.summary.net_revenue
            };

            // Mock balance sheet data
            const balanceSheet = {
                assets: {
                    cash: salesReport.summary.net_revenue,
                    accounts_receivable: 0,
                    inventory: 0,
                    total_assets: salesReport.summary.net_revenue
                },
                liabilities: {
                    accounts_payable: 0,
                    accrued_expenses: 0,
                    total_liabilities: 0
                },
                equity: {
                    owner_equity: salesReport.summary.net_revenue,
                    retained_earnings: salesReport.summary.net_revenue,
                    total_equity: salesReport.summary.net_revenue
                }
            };

            // Mock cash flow data
            const cashFlow = {
                operating_activities: salesReport.summary.net_revenue,
                investing_activities: 0,
                financing_activities: 0,
                net_cash_flow: salesReport.summary.net_revenue
            };

            return {
                period: { start_date: startDate, end_date: endDate },
                income_statement: incomeStatement,
                balance_sheet: balanceSheet,
                cash_flow: cashFlow
            };
        } catch (error) {
            console.error('Error generating financial report:', error);
            throw error;
        }
    }

    private static generateDailyBreakdown(
        transactions: any[],
        startDate: string,
        endDate: string
    ): Array<{ date: string; sales: number; transactions: number; fees: number }> {
        const breakdown: Record<string, { sales: number; transactions: number; fees: number }> = {};

        // Initialize all dates in range
        const start = new Date(startDate);
        const end = new Date(endDate);
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            breakdown[dateStr] = { sales: 0, transactions: 0, fees: 0 };
        }

        // Aggregate transaction data
        transactions.forEach(tx => {
            const date = tx.created_at.split('T')[0];
            if (breakdown[date]) {
                breakdown[date].sales += tx.myr_amount;
                breakdown[date].transactions += 1;
                breakdown[date].fees += tx.myr_amount * 0.025; // 2.5% fee
            }
        });

        return Object.entries(breakdown).map(([date, data]) => ({
            date,
            ...data
        }));
    }

    private static generateProductBreakdown(transactions: any[]): Array<{
        product_name: string;
        quantity_sold: number;
        total_revenue: number;
        percentage: number;
    }> {
        // Mock product breakdown - in real app, this would come from inventory data
        const totalRevenue = transactions.reduce((sum, tx) => sum + tx.myr_amount, 0);

        return [
            {
                product_name: 'Nasi Lemak',
                quantity_sold: Math.floor(transactions.length * 0.3),
                total_revenue: totalRevenue * 0.3,
                percentage: 30
            },
            {
                product_name: 'Teh Tarik',
                quantity_sold: Math.floor(transactions.length * 0.25),
                total_revenue: totalRevenue * 0.25,
                percentage: 25
            },
            {
                product_name: 'Roti Canai',
                quantity_sold: Math.floor(transactions.length * 0.2),
                total_revenue: totalRevenue * 0.2,
                percentage: 20
            },
            {
                product_name: 'Other Items',
                quantity_sold: Math.floor(transactions.length * 0.25),
                total_revenue: totalRevenue * 0.25,
                percentage: 25
            }
        ];
    }

    private static generatePaymentMethodBreakdown(transactions: any[]): Array<{
        method: string;
        count: number;
        amount: number;
        percentage: number;
    }> {
        const totalAmount = transactions.reduce((sum, tx) => sum + tx.myr_amount, 0);

        return [
            {
                method: 'USDC',
                count: Math.floor(transactions.length * 0.7),
                amount: totalAmount * 0.7,
                percentage: 70
            },
            {
                method: 'USDT',
                count: Math.floor(transactions.length * 0.2),
                amount: totalAmount * 0.2,
                percentage: 20
            },
            {
                method: 'DAI',
                count: Math.floor(transactions.length * 0.1),
                amount: totalAmount * 0.1,
                percentage: 10
            }
        ];
    }

    static async exportReport(
        reportType: 'sales' | 'tax' | 'financial',
        reportData: any,
        format: 'pdf' | 'excel' | 'csv' = 'pdf'
    ): Promise<Blob> {
        try {
            // In a real implementation, this would generate actual files
            // For now, we'll return a mock blob
            const content = JSON.stringify(reportData, null, 2);
            return new Blob([content], { type: 'application/json' });
        } catch (error) {
            console.error('Error exporting report:', error);
            throw error;
        }
    }

    static async scheduleReport(
        merchantId: string,
        reportType: string,
        schedule: ReportConfig['schedule']
    ): Promise<void> {
        try {
            // This would integrate with a job scheduler like Bull or Agenda
            // For now, we'll just store the schedule configuration
            await this.createReportConfig(merchantId, {
                report_type: reportType as any,
                name: `Scheduled ${reportType} Report`,
                parameters: {},
                schedule,
                is_active: true
            });
        } catch (error) {
            console.error('Error scheduling report:', error);
            throw error;
        }
    }
}
