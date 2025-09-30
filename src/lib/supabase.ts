import { createClient } from '@supabase/supabase-js';
import { config } from './config';

export const supabase = createClient(config.supabase.url, config.supabase.anonKey);

// Database types
export interface Merchant {
    id: string;
    wallet_address: string;
    business_name?: string;
    business_type?: string;
    phone_number?: string;
    email?: string;
    location?: string;
    created_at: string;
    updated_at: string;
    is_active: boolean;
}

export interface Transaction {
    id: string;
    merchant_id: string;
    transaction_id: string;
    reference: string;
    myr_amount: number;
    usdc_amount: number;
    exchange_rate: number;
    status: 'pending' | 'completed' | 'failed' | 'cancelled';
    customer_wallet?: string;
    created_at: string;
    completed_at?: string;
    metadata?: Record<string, any>;
}

// Merchant operations
export class MerchantService {
    static async createMerchant(walletAddress: string, businessInfo?: Partial<Merchant>) {
        const { data, error } = await supabase
            .from('merchants')
            .insert({
                wallet_address: walletAddress,
                business_name: businessInfo?.business_name || null,
                business_type: businessInfo?.business_type || null,
                phone_number: businessInfo?.phone_number || null,
                email: businessInfo?.email || null,
                location: businessInfo?.location || null,
                is_active: true
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async getMerchantByWallet(walletAddress: string) {
        const { data, error } = await supabase
            .from('merchants')
            .select('*')
            .eq('wallet_address', walletAddress)
            .eq('is_active', true)
            .single();

        if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned
        return data;
    }

    static async updateMerchant(id: string, updates: Partial<Merchant>) {
        const { data, error } = await supabase
            .from('merchants')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
}

// Transaction operations
export class TransactionService {
    static async createTransaction(transactionData: Omit<Transaction, 'id' | 'created_at'>) {
        const { data, error } = await supabase
            .from('transactions')
            .insert({
                ...transactionData,
                created_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async getTransactionsByMerchant(merchantId: string, limit: number = 50, offset: number = 0) {
        const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('merchant_id', merchantId)
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) throw error;
        return data;
    }

    static async getTransactionByReference(reference: string) {
        const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('reference', reference)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    static async updateTransactionStatus(id: string, status: Transaction['status'], metadata?: Record<string, any>) {
        const updateData: Partial<Transaction> = {
            status,
            updated_at: new Date().toISOString()
        };

        if (status === 'completed') {
            updateData.completed_at = new Date().toISOString();
        }

        if (metadata) {
            updateData.metadata = metadata;
        }

        const { data, error } = await supabase
            .from('transactions')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async getTransactionStats(merchantId: string, period: 'day' | 'week' | 'month' = 'day') {
        const now = new Date();
        let startDate: Date;

        switch (period) {
            case 'day':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
        }

        const { data, error } = await supabase
            .from('transactions')
            .select('myr_amount, usdc_amount, status')
            .eq('merchant_id', merchantId)
            .eq('status', 'completed')
            .gte('created_at', startDate.toISOString());

        if (error) throw error;

        const stats = data.reduce((acc, tx) => {
            acc.totalMyr += tx.myr_amount;
            acc.totalUsdc += tx.usdc_amount;
            acc.transactionCount += 1;
            return acc;
        }, { totalMyr: 0, totalUsdc: 0, transactionCount: 0 });

        return stats;
    }
}

// Real-time subscriptions
export class RealtimeService {
    static subscribeToMerchantTransactions(merchantId: string, callback: (transaction: Transaction) => void) {
        return supabase
            .channel('merchant-transactions')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'transactions',
                    filter: `merchant_id=eq.${merchantId}`
                },
                (payload) => callback(payload.new as Transaction)
            )
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'transactions',
                    filter: `merchant_id=eq.${merchantId}`
                },
                (payload) => callback(payload.new as Transaction)
            )
            .subscribe();
    }

    static unsubscribeFromChannel(subscription: any) {
        return supabase.removeChannel(subscription);
    }
}
