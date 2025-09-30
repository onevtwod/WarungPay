import { supabase } from './supabase';
import { SubscriptionService } from './subscriptions';

export interface PaymentFee {
    id: string;
    type: 'transaction' | 'subscription' | 'withdrawal' | 'currency_conversion';
    rate: number; // percentage (e.g., 2.5 for 2.5%)
    fixed_amount?: number; // fixed fee in MYR
    minimum_fee?: number; // minimum fee in MYR
    maximum_fee?: number; // maximum fee in MYR
    currency: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface TransactionFee {
    transaction_id: string;
    fee_type: string;
    fee_amount: number;
    fee_currency: string;
    net_amount: number;
    gross_amount: number;
    fee_breakdown: {
        percentage_fee: number;
        fixed_fee: number;
        total_fee: number;
    };
    created_at: string;
}

export interface WithdrawalRequest {
    id: string;
    merchant_id: string;
    amount: number;
    currency: string;
    destination_wallet: string;
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
    fee_amount: number;
    net_amount: number;
    created_at: string;
    processed_at?: string;
    failure_reason?: string;
}

export class PaymentProcessingService {
    // Default fee structure
    private static readonly DEFAULT_FEES: PaymentFee[] = [
        {
            id: 'transaction_fee',
            type: 'transaction',
            rate: 2.5, // 2.5% per transaction
            minimum_fee: 0.10, // 10 sen minimum
            maximum_fee: 50.00, // RM 50 maximum
            currency: 'MYR',
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        },
        {
            id: 'subscription_fee',
            type: 'subscription',
            rate: 0, // No percentage fee for subscriptions
            fixed_amount: 0, // No fixed fee
            currency: 'MYR',
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        },
        {
            id: 'withdrawal_fee',
            type: 'withdrawal',
            rate: 1.0, // 1% withdrawal fee
            fixed_amount: 2.00, // RM 2 fixed fee
            minimum_fee: 2.00,
            currency: 'MYR',
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        }
    ];

    static async getFees(): Promise<PaymentFee[]> {
        try {
            const { data, error } = await supabase
                .from('payment_fees')
                .select('*')
                .eq('is_active', true)
                .order('type');

            if (error) throw error;

            return data || this.DEFAULT_FEES;
        } catch (error) {
            console.error('Error fetching fees:', error);
            return this.DEFAULT_FEES;
        }
    }

    static async calculateTransactionFee(
        amount: number,
        currency: string = 'MYR',
        merchantId?: string
    ): Promise<{
        grossAmount: number;
        feeAmount: number;
        netAmount: number;
        feeBreakdown: {
            percentageFee: number;
            fixedFee: number;
            totalFee: number;
        };
    }> {
        try {
            const fees = await this.getFees();
            const transactionFee = fees.find(f => f.type === 'transaction');

            if (!transactionFee) {
                throw new Error('Transaction fee not found');
            }

            // Check if merchant has special pricing
            const subscription = merchantId ? await SubscriptionService.getMerchantSubscription(merchantId) : null;
            const plan = subscription ? await SubscriptionService.getPlan(subscription.plan_id) : null;

            // Enterprise customers get reduced fees
            const feeRate = plan?.id === 'enterprise' ? transactionFee.rate * 0.5 : transactionFee.rate;
            const fixedFee = plan?.id === 'enterprise' ? (transactionFee.fixed_amount || 0) * 0.5 : (transactionFee.fixed_amount || 0);

            const percentageFee = (amount * feeRate) / 100;
            const totalFee = Math.max(
                Math.min(percentageFee + fixedFee, transactionFee.maximum_fee || Infinity),
                transactionFee.minimum_fee || 0
            );

            return {
                grossAmount: amount,
                feeAmount: totalFee,
                netAmount: amount - totalFee,
                feeBreakdown: {
                    percentageFee,
                    fixedFee,
                    totalFee
                }
            };
        } catch (error) {
            console.error('Error calculating transaction fee:', error);
            // Fallback to simple 2.5% fee
            const feeAmount = Math.max(amount * 0.025, 0.10);
            return {
                grossAmount: amount,
                feeAmount,
                netAmount: amount - feeAmount,
                feeBreakdown: {
                    percentageFee: amount * 0.025,
                    fixedFee: 0,
                    totalFee: feeAmount
                }
            };
        }
    }

    static async recordTransactionFee(
        transactionId: string,
        feeCalculation: ReturnType<typeof PaymentProcessingService.calculateTransactionFee>
    ): Promise<TransactionFee> {
        try {
            const transactionFee: Omit<TransactionFee, 'id'> = {
                transaction_id: transactionId,
                fee_type: 'transaction',
                fee_amount: feeCalculation.feeAmount,
                fee_currency: 'MYR',
                net_amount: feeCalculation.netAmount,
                gross_amount: feeCalculation.grossAmount,
                fee_breakdown: feeCalculation.feeBreakdown,
                created_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from('transaction_fees')
                .insert(transactionFee)
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error recording transaction fee:', error);
            throw error;
        }
    }

    static async createWithdrawalRequest(
        merchantId: string,
        amount: number,
        destinationWallet: string,
        currency: string = 'MYR'
    ): Promise<WithdrawalRequest> {
        try {
            // Calculate withdrawal fee
            const fees = await this.getFees();
            const withdrawalFee = fees.find(f => f.type === 'withdrawal');

            if (!withdrawalFee) {
                throw new Error('Withdrawal fee not found');
            }

            const percentageFee = (amount * withdrawalFee.rate) / 100;
            const totalFee = Math.max(
                percentageFee + (withdrawalFee.fixed_amount || 0),
                withdrawalFee.minimum_fee || 0
            );

            const withdrawalRequest: Omit<WithdrawalRequest, 'id'> = {
                merchant_id: merchantId,
                amount,
                currency,
                destination_wallet: destinationWallet,
                status: 'pending',
                fee_amount: totalFee,
                net_amount: amount - totalFee,
                created_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from('withdrawal_requests')
                .insert(withdrawalRequest)
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error creating withdrawal request:', error);
            throw error;
        }
    }

    static async getWithdrawalRequests(merchantId: string): Promise<WithdrawalRequest[]> {
        try {
            const { data, error } = await supabase
                .from('withdrawal_requests')
                .select('*')
                .eq('merchant_id', merchantId)
                .order('created_at', { ascending: false });

            if (error) throw error;

            return data || [];
        } catch (error) {
            console.error('Error fetching withdrawal requests:', error);
            return [];
        }
    }

    static async processWithdrawal(withdrawalId: string): Promise<void> {
        try {
            // In a real implementation, this would:
            // 1. Verify the withdrawal request
            // 2. Check merchant balance
            // 3. Execute the blockchain transaction
            // 4. Update the status

            const { error } = await supabase
                .from('withdrawal_requests')
                .update({
                    status: 'processing',
                    processed_at: new Date().toISOString()
                })
                .eq('id', withdrawalId);

            if (error) throw error;

            // Simulate processing delay
            setTimeout(async () => {
                try {
                    const { error: updateError } = await supabase
                        .from('withdrawal_requests')
                        .update({
                            status: 'completed'
                        })
                        .eq('id', withdrawalId);

                    if (updateError) throw updateError;
                } catch (error) {
                    console.error('Error completing withdrawal:', error);
                }
            }, 5000);
        } catch (error) {
            console.error('Error processing withdrawal:', error);
            throw error;
        }
    }

    static async getMerchantBalance(merchantId: string): Promise<{
        totalBalance: number;
        availableBalance: number;
        pendingWithdrawals: number;
        currency: string;
    }> {
        try {
            // Get all completed transactions for the merchant
            const { data: transactions, error: txError } = await supabase
                .from('transactions')
                .select('myr_amount, status')
                .eq('merchant_id', merchantId)
                .eq('status', 'completed');

            if (txError) throw txError;

            // Get pending withdrawals
            const { data: withdrawals, error: wdError } = await supabase
                .from('withdrawal_requests')
                .select('net_amount, status')
                .eq('merchant_id', merchantId)
                .in('status', ['pending', 'processing']);

            if (wdError) throw wdError;

            // Calculate balances
            const totalEarnings = transactions?.reduce((sum, tx) => sum + tx.myr_amount, 0) || 0;
            const pendingWithdrawals = withdrawals?.reduce((sum, wd) => sum + wd.net_amount, 0) || 0;
            const availableBalance = totalEarnings - pendingWithdrawals;

            return {
                totalBalance: totalEarnings,
                availableBalance: Math.max(0, availableBalance),
                pendingWithdrawals,
                currency: 'MYR'
            };
        } catch (error) {
            console.error('Error calculating merchant balance:', error);
            return {
                totalBalance: 0,
                availableBalance: 0,
                pendingWithdrawals: 0,
                currency: 'MYR'
            };
        }
    }

    static async getFeeReport(
        merchantId: string,
        startDate: string,
        endDate: string
    ): Promise<{
        totalFees: number;
        transactionFees: number;
        withdrawalFees: number;
        netEarnings: number;
        grossEarnings: number;
        feeBreakdown: Array<{
            date: string;
            fees: number;
            transactions: number;
        }>;
    }> {
        try {
            // Get transaction fees in date range
            const { data: transactionFees, error: txError } = await supabase
                .from('transaction_fees')
                .select('fee_amount, created_at')
                .eq('transaction_id', merchantId) // This would need to be joined with transactions
                .gte('created_at', startDate)
                .lte('created_at', endDate);

            if (txError) throw txError;

            // Get withdrawal fees in date range
            const { data: withdrawalFees, error: wdError } = await supabase
                .from('withdrawal_requests')
                .select('fee_amount, created_at')
                .eq('merchant_id', merchantId)
                .gte('created_at', startDate)
                .lte('created_at', endDate);

            if (wdError) throw wdError;

            const totalTransactionFees = transactionFees?.reduce((sum, fee) => sum + fee.fee_amount, 0) || 0;
            const totalWithdrawalFees = withdrawalFees?.reduce((sum, fee) => sum + fee.fee_amount, 0) || 0;
            const totalFees = totalTransactionFees + totalWithdrawalFees;

            return {
                totalFees,
                transactionFees: totalTransactionFees,
                withdrawalFees: totalWithdrawalFees,
                netEarnings: 0, // Would be calculated from actual earnings
                grossEarnings: 0, // Would be calculated from actual earnings
                feeBreakdown: [] // Would be calculated from daily fee data
            };
        } catch (error) {
            console.error('Error generating fee report:', error);
            throw error;
        }
    }
}
