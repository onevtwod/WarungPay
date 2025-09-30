import { supabase } from './supabase';

export interface SubscriptionPlan {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    interval: 'monthly' | 'yearly';
    features: string[];
    limits: {
        transactionsPerMonth: number;
        maxStores: number;
        maxStaff: number;
        analyticsRetention: number; // days
        apiCallsPerMonth: number;
        storageGB: number;
    };
    isPopular?: boolean;
    isEnterprise?: boolean;
}

export interface MerchantSubscription {
    id: string;
    merchant_id: string;
    plan_id: string;
    status: 'active' | 'cancelled' | 'past_due' | 'unpaid' | 'trialing';
    current_period_start: string;
    current_period_end: string;
    trial_end?: string;
    cancel_at_period_end: boolean;
    created_at: string;
    updated_at: string;
    metadata?: Record<string, any>;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
    {
        id: 'free',
        name: 'Free',
        description: 'Perfect for small businesses getting started',
        price: 0,
        currency: 'MYR',
        interval: 'monthly',
        features: [
            'Up to 100 transactions/month',
            'Basic analytics (7 days)',
            '1 store location',
            'Email support',
            'Basic inventory management',
            'Standard payment processing'
        ],
        limits: {
            transactionsPerMonth: 100,
            maxStores: 1,
            maxStaff: 1,
            analyticsRetention: 7,
            apiCallsPerMonth: 1000,
            storageGB: 1
        }
    },
    {
        id: 'starter',
        name: 'Starter',
        description: 'Ideal for growing businesses',
        price: 29,
        currency: 'MYR',
        interval: 'monthly',
        features: [
            'Up to 1,000 transactions/month',
            'Advanced analytics (30 days)',
            'Up to 3 store locations',
            'Priority email support',
            'Advanced inventory management',
            'Customer management',
            'Basic reporting'
        ],
        limits: {
            transactionsPerMonth: 1000,
            maxStores: 3,
            maxStaff: 5,
            analyticsRetention: 30,
            apiCallsPerMonth: 10000,
            storageGB: 5
        }
    },
    {
        id: 'professional',
        name: 'Professional',
        description: 'For established businesses',
        price: 79,
        currency: 'MYR',
        interval: 'monthly',
        isPopular: true,
        features: [
            'Up to 10,000 transactions/month',
            'Advanced analytics (90 days)',
            'Up to 10 store locations',
            'Phone & email support',
            'Full inventory management',
            'Customer loyalty programs',
            'Advanced reporting',
            'Multi-currency support',
            'API access'
        ],
        limits: {
            transactionsPerMonth: 10000,
            maxStores: 10,
            maxStaff: 20,
            analyticsRetention: 90,
            apiCallsPerMonth: 50000,
            storageGB: 20
        }
    },
    {
        id: 'enterprise',
        name: 'Enterprise',
        description: 'For large businesses and chains',
        price: 199,
        currency: 'MYR',
        interval: 'monthly',
        isEnterprise: true,
        features: [
            'Unlimited transactions',
            'Advanced analytics (1 year)',
            'Unlimited store locations',
            'Dedicated account manager',
            'Full inventory management',
            'Advanced customer management',
            'Custom reporting',
            'Multi-currency support',
            'Full API access',
            'Accounting integration',
            'Custom integrations',
            'SLA guarantee'
        ],
        limits: {
            transactionsPerMonth: -1, // unlimited
            maxStores: -1, // unlimited
            maxStaff: -1, // unlimited
            analyticsRetention: 365,
            apiCallsPerMonth: -1, // unlimited
            storageGB: 100
        }
    }
];

export class SubscriptionService {
    static async getPlans(): Promise<SubscriptionPlan[]> {
        return SUBSCRIPTION_PLANS;
    }

    static async getPlan(planId: string): Promise<SubscriptionPlan | null> {
        return SUBSCRIPTION_PLANS.find(plan => plan.id === planId) || null;
    }

    static async getMerchantSubscription(merchantId: string): Promise<MerchantSubscription | null> {
        try {
            const { data, error } = await supabase
                .from('merchant_subscriptions')
                .select('*')
                .eq('merchant_id', merchantId)
                .eq('status', 'active')
                .single();

            if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
                throw error;
            }

            return data;
        } catch (error) {
            console.error('Error fetching merchant subscription:', error);
            return null;
        }
    }

    static async createSubscription(
        merchantId: string,
        planId: string,
        paymentMethodId?: string
    ): Promise<MerchantSubscription> {
        try {
            const plan = await this.getPlan(planId);
            if (!plan) {
                throw new Error('Invalid plan ID');
            }

            const now = new Date();
            const periodEnd = new Date(now);
            periodEnd.setMonth(periodEnd.getMonth() + 1);

            const subscription: Omit<MerchantSubscription, 'id'> = {
                merchant_id: merchantId,
                plan_id: planId,
                status: 'active',
                current_period_start: now.toISOString(),
                current_period_end: periodEnd.toISOString(),
                cancel_at_period_end: false,
                created_at: now.toISOString(),
                updated_at: now.toISOString(),
                metadata: {
                    payment_method_id: paymentMethodId,
                    plan_name: plan.name,
                    plan_price: plan.price
                }
            };

            const { data, error } = await supabase
                .from('merchant_subscriptions')
                .insert(subscription)
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error creating subscription:', error);
            throw error;
        }
    }

    static async cancelSubscription(merchantId: string, cancelAtPeriodEnd: boolean = true): Promise<void> {
        try {
            const { error } = await supabase
                .from('merchant_subscriptions')
                .update({
                    cancel_at_period_end: cancelAtPeriodEnd,
                    status: cancelAtPeriodEnd ? 'active' : 'cancelled',
                    updated_at: new Date().toISOString()
                })
                .eq('merchant_id', merchantId)
                .eq('status', 'active');

            if (error) throw error;
        } catch (error) {
            console.error('Error cancelling subscription:', error);
            throw error;
        }
    }

    static async upgradeSubscription(merchantId: string, newPlanId: string): Promise<MerchantSubscription> {
        try {
            const currentSubscription = await this.getMerchantSubscription(merchantId);
            if (!currentSubscription) {
                throw new Error('No active subscription found');
            }

            const newPlan = await this.getPlan(newPlanId);
            if (!newPlan) {
                throw new Error('Invalid plan ID');
            }

            // Calculate prorated amount and update subscription
            const { data, error } = await supabase
                .from('merchant_subscriptions')
                .update({
                    plan_id: newPlanId,
                    updated_at: new Date().toISOString(),
                    metadata: {
                        ...currentSubscription.metadata,
                        plan_name: newPlan.name,
                        plan_price: newPlan.price,
                        upgraded_from: currentSubscription.plan_id,
                        upgraded_at: new Date().toISOString()
                    }
                })
                .eq('merchant_id', merchantId)
                .eq('status', 'active')
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error upgrading subscription:', error);
            throw error;
        }
    }

    static async checkUsageLimits(merchantId: string): Promise<{
        plan: SubscriptionPlan;
        usage: {
            transactionsThisMonth: number;
            storesUsed: number;
            staffUsed: number;
            apiCallsThisMonth: number;
            storageUsed: number;
        };
        limits: SubscriptionPlan['limits'];
    }> {
        try {
            const subscription = await this.getMerchantSubscription(merchantId);
            const plan = subscription ? await this.getPlan(subscription.plan_id) : await this.getPlan('free');

            if (!plan) {
                throw new Error('Plan not found');
            }

            // Get usage data (this would typically come from analytics)
            const usage = {
                transactionsThisMonth: 0, // Would be calculated from transaction data
                storesUsed: 1, // Would be calculated from store data
                staffUsed: 1, // Would be calculated from staff data
                apiCallsThisMonth: 0, // Would be tracked from API usage
                storageUsed: 0.1 // Would be calculated from file storage
            };

            return { plan, usage, limits: plan.limits };
        } catch (error) {
            console.error('Error checking usage limits:', error);
            throw error;
        }
    }

    static async isFeatureAvailable(merchantId: string, feature: string): Promise<boolean> {
        try {
            const { plan } = await this.checkUsageLimits(merchantId);

            switch (feature) {
                case 'advanced_analytics':
                    return plan.id !== 'free';
                case 'multi_store':
                    return plan.limits.maxStores > 1;
                case 'staff_management':
                    return plan.limits.maxStaff > 1;
                case 'api_access':
                    return plan.id === 'professional' || plan.id === 'enterprise';
                case 'accounting_integration':
                    return plan.id === 'enterprise';
                case 'custom_integrations':
                    return plan.id === 'enterprise';
                default:
                    return true;
            }
        } catch (error) {
            console.error('Error checking feature availability:', error);
            return false;
        }
    }

    static async getBillingHistory(merchantId: string): Promise<any[]> {
        try {
            const { data, error } = await supabase
                .from('billing_history')
                .select('*')
                .eq('merchant_id', merchantId)
                .order('created_at', { ascending: false });

            if (error) throw error;

            return data || [];
        } catch (error) {
            console.error('Error fetching billing history:', error);
            return [];
        }
    }
}
