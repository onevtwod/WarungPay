import { supabase } from './supabase';
import { SubscriptionService } from './subscriptions';

export interface Store {
    id: string;
    merchant_id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
    phone?: string;
    email?: string;
    timezone: string;
    currency: string;
    is_active: boolean;
    settings: {
        tax_rate: number;
        service_charge_rate: number;
        minimum_order_amount: number;
        operating_hours: {
            monday: { open: string; close: string; is_open: boolean };
            tuesday: { open: string; close: string; is_open: boolean };
            wednesday: { open: string; close: string; is_open: boolean };
            thursday: { open: string; close: string; is_open: boolean };
            friday: { open: string; close: string; is_open: boolean };
            saturday: { open: string; close: string; is_open: boolean };
            sunday: { open: string; close: string; is_open: boolean };
        };
        features: {
            delivery_enabled: boolean;
            pickup_enabled: boolean;
            dine_in_enabled: boolean;
            online_ordering: boolean;
        };
    };
    created_at: string;
    updated_at: string;
}

export interface StoreStaff {
    id: string;
    store_id: string;
    merchant_id: string;
    user_id: string;
    name: string;
    email: string;
    phone?: string;
    role: 'manager' | 'cashier' | 'staff';
    permissions: {
        can_process_payments: boolean;
        can_view_reports: boolean;
        can_manage_inventory: boolean;
        can_manage_customers: boolean;
        can_manage_staff: boolean;
        can_view_analytics: boolean;
    };
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface StoreAnalytics {
    store_id: string;
    period: {
        start_date: string;
        end_date: string;
    };
    metrics: {
        total_sales: number;
        total_transactions: number;
        average_transaction: number;
        unique_customers: number;
        top_products: Array<{
            product_name: string;
            quantity_sold: number;
            revenue: number;
        }>;
        peak_hours: Array<{
            hour: number;
            transactions: number;
            revenue: number;
        }>;
    };
}

export class MultiStoreService {
    static async createStore(
        merchantId: string,
        storeData: Omit<Store, 'id' | 'merchant_id' | 'created_at' | 'updated_at'>
    ): Promise<Store> {
        try {
            // Check subscription limits
            const { plan } = await SubscriptionService.checkUsageLimits(merchantId);
            const currentStores = await this.getMerchantStores(merchantId);

            if (plan.limits.maxStores !== -1 && currentStores.length >= plan.limits.maxStores) {
                throw new Error(`Store limit reached. Upgrade your plan to add more stores.`);
            }

            const store: Omit<Store, 'id'> = {
                merchant_id: merchantId,
                ...storeData,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from('stores')
                .insert(store)
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error creating store:', error);
            throw error;
        }
    }

    static async getMerchantStores(merchantId: string): Promise<Store[]> {
        try {
            const { data, error } = await supabase
                .from('stores')
                .select('*')
                .eq('merchant_id', merchantId)
                .eq('is_active', true)
                .order('created_at');

            if (error) throw error;

            return data || [];
        } catch (error) {
            console.error('Error fetching merchant stores:', error);
            return [];
        }
    }

    static async getStore(storeId: string): Promise<Store | null> {
        try {
            const { data, error } = await supabase
                .from('stores')
                .select('*')
                .eq('id', storeId)
                .single();

            if (error && error.code !== 'PGRST116') {
                throw error;
            }

            return data;
        } catch (error) {
            console.error('Error fetching store:', error);
            return null;
        }
    }

    static async updateStore(
        storeId: string,
        updates: Partial<Omit<Store, 'id' | 'merchant_id' | 'created_at' | 'updated_at'>>
    ): Promise<Store> {
        try {
            const { data, error } = await supabase
                .from('stores')
                .update({
                    ...updates,
                    updated_at: new Date().toISOString()
                })
                .eq('id', storeId)
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error updating store:', error);
            throw error;
        }
    }

    static async deleteStore(storeId: string): Promise<void> {
        try {
            // Soft delete by setting is_active to false
            const { error } = await supabase
                .from('stores')
                .update({
                    is_active: false,
                    updated_at: new Date().toISOString()
                })
                .eq('id', storeId);

            if (error) throw error;
        } catch (error) {
            console.error('Error deleting store:', error);
            throw error;
        }
    }

    static async addStaff(
        storeId: string,
        merchantId: string,
        staffData: Omit<StoreStaff, 'id' | 'store_id' | 'merchant_id' | 'created_at' | 'updated_at'>
    ): Promise<StoreStaff> {
        try {
            // Check subscription limits
            const { plan } = await SubscriptionService.checkUsageLimits(merchantId);
            const currentStaff = await this.getStoreStaff(storeId);

            if (plan.limits.maxStaff !== -1 && currentStaff.length >= plan.limits.maxStaff) {
                throw new Error(`Staff limit reached. Upgrade your plan to add more staff.`);
            }

            const staff: Omit<StoreStaff, 'id'> = {
                store_id: storeId,
                merchant_id: merchantId,
                ...staffData,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from('store_staff')
                .insert(staff)
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error adding staff:', error);
            throw error;
        }
    }

    static async getStoreStaff(storeId: string): Promise<StoreStaff[]> {
        try {
            const { data, error } = await supabase
                .from('store_staff')
                .select('*')
                .eq('store_id', storeId)
                .eq('is_active', true)
                .order('created_at');

            if (error) throw error;

            return data || [];
        } catch (error) {
            console.error('Error fetching store staff:', error);
            return [];
        }
    }

    static async updateStaff(
        staffId: string,
        updates: Partial<Omit<StoreStaff, 'id' | 'store_id' | 'merchant_id' | 'created_at' | 'updated_at'>>
    ): Promise<StoreStaff> {
        try {
            const { data, error } = await supabase
                .from('store_staff')
                .update({
                    ...updates,
                    updated_at: new Date().toISOString()
                })
                .eq('id', staffId)
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error updating staff:', error);
            throw error;
        }
    }

    static async removeStaff(staffId: string): Promise<void> {
        try {
            const { error } = await supabase
                .from('store_staff')
                .update({
                    is_active: false,
                    updated_at: new Date().toISOString()
                })
                .eq('id', staffId);

            if (error) throw error;
        } catch (error) {
            console.error('Error removing staff:', error);
            throw error;
        }
    }

    static async getStoreAnalytics(
        storeId: string,
        startDate: string,
        endDate: string
    ): Promise<StoreAnalytics> {
        try {
            // Get transactions for this store
            const { data: transactions, error: txError } = await supabase
                .from('transactions')
                .select('*')
                .eq('store_id', storeId)
                .eq('status', 'completed')
                .gte('created_at', startDate)
                .lte('created_at', endDate);

            if (txError) throw txError;

            // Calculate metrics
            const totalSales = transactions?.reduce((sum, tx) => sum + tx.myr_amount, 0) || 0;
            const totalTransactions = transactions?.length || 0;
            const averageTransaction = totalTransactions > 0 ? totalSales / totalTransactions : 0;
            const uniqueCustomers = new Set(transactions?.map(tx => tx.customer_id).filter(Boolean)).size;

            // Generate top products (mock data)
            const topProducts = [
                { product_name: 'Nasi Lemak', quantity_sold: 45, revenue: 225 },
                { product_name: 'Teh Tarik', quantity_sold: 38, revenue: 76 },
                { product_name: 'Roti Canai', quantity_sold: 32, revenue: 96 }
            ];

            // Generate peak hours (mock data)
            const peakHours = Array.from({ length: 24 }, (_, hour) => ({
                hour,
                transactions: Math.floor(Math.random() * 20 + 5),
                revenue: Math.random() * 200 + 50
            }));

            return {
                store_id: storeId,
                period: { start_date: startDate, end_date: endDate },
                metrics: {
                    total_sales: totalSales,
                    total_transactions: totalTransactions,
                    average_transaction: averageTransaction,
                    unique_customers: uniqueCustomers,
                    top_products: topProducts,
                    peak_hours: peakHours
                }
            };
        } catch (error) {
            console.error('Error generating store analytics:', error);
            throw error;
        }
    }

    static async getMultiStoreAnalytics(
        merchantId: string,
        startDate: string,
        endDate: string
    ): Promise<{
        total_stores: number;
        total_sales: number;
        total_transactions: number;
        store_breakdown: Array<{
            store_id: string;
            store_name: string;
            sales: number;
            transactions: number;
            percentage: number;
        }>;
    }> {
        try {
            const stores = await this.getMerchantStores(merchantId);
            const storeBreakdown = [];

            let totalSales = 0;
            let totalTransactions = 0;

            for (const store of stores) {
                const analytics = await this.getStoreAnalytics(store.id, startDate, endDate);
                storeBreakdown.push({
                    store_id: store.id,
                    store_name: store.name,
                    sales: analytics.metrics.total_sales,
                    transactions: analytics.metrics.total_transactions,
                    percentage: 0 // Will be calculated below
                });

                totalSales += analytics.metrics.total_sales;
                totalTransactions += analytics.metrics.total_transactions;
            }

            // Calculate percentages
            storeBreakdown.forEach(store => {
                store.percentage = totalSales > 0 ? (store.sales / totalSales) * 100 : 0;
            });

            return {
                total_stores: stores.length,
                total_sales: totalSales,
                total_transactions: totalTransactions,
                store_breakdown: storeBreakdown
            };
        } catch (error) {
            console.error('Error generating multi-store analytics:', error);
            throw error;
        }
    }

    static async transferInventory(
        fromStoreId: string,
        toStoreId: string,
        productId: string,
        quantity: number
    ): Promise<void> {
        try {
            // This would integrate with inventory management
            // For now, we'll just log the transfer
            console.log(`Transferring ${quantity} units of product ${productId} from store ${fromStoreId} to store ${toStoreId}`);

            // In a real implementation, this would:
            // 1. Check inventory availability at source store
            // 2. Create transfer record
            // 3. Update inventory at both stores
            // 4. Send notifications to store managers
        } catch (error) {
            console.error('Error transferring inventory:', error);
            throw error;
        }
    }

    static async getStorePerformanceComparison(
        merchantId: string,
        period: string = '30d'
    ): Promise<Array<{
        store_id: string;
        store_name: string;
        performance_score: number;
        metrics: {
            sales_growth: number;
            transaction_growth: number;
            customer_satisfaction: number;
            efficiency_score: number;
        };
    }>> {
        try {
            const stores = await this.getMerchantStores(merchantId);
            const performance = [];

            for (const store of stores) {
                // Mock performance calculation
                const performanceScore = Math.random() * 100;
                const salesGrowth = (Math.random() - 0.5) * 20; // -10% to +10%
                const transactionGrowth = (Math.random() - 0.5) * 15;
                const customerSatisfaction = Math.random() * 5; // 0-5 stars
                const efficiencyScore = Math.random() * 100;

                performance.push({
                    store_id: store.id,
                    store_name: store.name,
                    performance_score: performanceScore,
                    metrics: {
                        sales_growth: salesGrowth,
                        transaction_growth: transactionGrowth,
                        customer_satisfaction: customerSatisfaction,
                        efficiency_score: efficiencyScore
                    }
                });
            }

            return performance.sort((a, b) => b.performance_score - a.performance_score);
        } catch (error) {
            console.error('Error calculating store performance:', error);
            return [];
        }
    }
}
