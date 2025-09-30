import { SubscriptionService } from './subscriptions';
import { StaffManagementService } from './staff-management';

export interface FeatureGateConfig {
    merchantId: string;
    staffId?: string;
    feature: string;
    context?: Record<string, any>;
}

export interface FeatureAccess {
    hasAccess: boolean;
    reason?: string;
    upgradeRequired?: boolean;
    limitReached?: boolean;
    permissionDenied?: boolean;
}

export class FeatureGateService {
    private static readonly FEATURE_DEFINITIONS = {
        // Core features (always available)
        'pos_basic': { requiresSubscription: false, requiresPermission: false },
        'qr_generation': { requiresSubscription: false, requiresPermission: false },
        'transaction_history': { requiresSubscription: false, requiresPermission: false },

        // Subscription-gated features
        'advanced_analytics': { requiresSubscription: true, minPlan: 'starter' },
        'multi_currency': { requiresSubscription: true, minPlan: 'starter' },
        'customer_management': { requiresSubscription: true, minPlan: 'starter' },
        'inventory_management': { requiresSubscription: true, minPlan: 'starter' },
        'bulk_operations': { requiresSubscription: true, minPlan: 'starter' },
        'offline_mode': { requiresSubscription: true, minPlan: 'starter' },

        // Professional features
        'api_access': { requiresSubscription: true, minPlan: 'professional' },
        'advanced_reporting': { requiresSubscription: true, minPlan: 'professional' },
        'multi_store': { requiresSubscription: true, minPlan: 'professional' },
        'staff_management': { requiresSubscription: true, minPlan: 'professional' },

        // Enterprise features
        'accounting_integration': { requiresSubscription: true, minPlan: 'enterprise' },
        'custom_integrations': { requiresSubscription: true, minPlan: 'enterprise' },
        'dedicated_support': { requiresSubscription: true, minPlan: 'enterprise' },
        'white_label': { requiresSubscription: true, minPlan: 'enterprise' },

        // Permission-gated features
        'process_payments': { requiresPermission: 'can_process_payments' },
        'refund_transactions': { requiresPermission: 'can_refund_transactions' },
        'void_transactions': { requiresPermission: 'can_void_transactions' },
        'manage_inventory': { requiresPermission: 'can_manage_inventory' },
        'manage_customers': { requiresPermission: 'can_manage_customers' },
        'view_advanced_reports': { requiresPermission: 'can_view_advanced_reports' },
        'manage_staff': { requiresPermission: 'can_manage_staff' },
        'access_admin_panel': { requiresPermission: 'can_access_admin_panel' },
    };

    static async checkFeatureAccess(config: FeatureGateConfig): Promise<FeatureAccess> {
        try {
            const featureDef = this.FEATURE_DEFINITIONS[config.feature as keyof typeof this.FEATURE_DEFINITIONS];

            if (!featureDef) {
                return { hasAccess: false, reason: 'Feature not found' };
            }

            // Check subscription requirements
            if (featureDef.requiresSubscription) {
                const subscription = await SubscriptionService.getMerchantSubscription(config.merchantId);
                const plan = subscription ? await SubscriptionService.getPlan(subscription.plan_id) : null;

                if (!subscription || !plan) {
                    return {
                        hasAccess: false,
                        reason: 'Active subscription required',
                        upgradeRequired: true
                    };
                }

                // Check plan level
                if (featureDef.minPlan) {
                    const planHierarchy = { free: 0, starter: 1, professional: 2, enterprise: 3 };
                    const requiredLevel = planHierarchy[featureDef.minPlan as keyof typeof planHierarchy];
                    const currentLevel = planHierarchy[plan.id as keyof typeof planHierarchy];

                    if (currentLevel < requiredLevel) {
                        return {
                            hasAccess: false,
                            reason: `${featureDef.minPlan} plan required`,
                            upgradeRequired: true
                        };
                    }
                }

                // Check usage limits
                const { usage, limits } = await SubscriptionService.checkUsageLimits(config.merchantId);

                // Check specific limits based on feature
                if (config.feature === 'multi_store' && limits.maxStores !== -1 && usage.storesUsed >= limits.maxStores) {
                    return {
                        hasAccess: false,
                        reason: 'Store limit reached',
                        limitReached: true,
                        upgradeRequired: true
                    };
                }

                if (config.feature === 'staff_management' && limits.maxStaff !== -1 && usage.staffUsed >= limits.maxStaff) {
                    return {
                        hasAccess: false,
                        reason: 'Staff limit reached',
                        limitReached: true,
                        upgradeRequired: true
                    };
                }
            }

            // Check permission requirements
            if (featureDef.requiresPermission && config.staffId) {
                const hasPermission = await StaffManagementService.checkPermission(
                    config.staffId,
                    featureDef.requiresPermission as any
                );

                if (!hasPermission) {
                    return {
                        hasAccess: false,
                        reason: 'Insufficient permissions',
                        permissionDenied: true
                    };
                }
            }

            return { hasAccess: true };
        } catch (error) {
            console.error('Error checking feature access:', error);
            return { hasAccess: false, reason: 'Error checking access' };
        }
    }

    static async getAvailableFeatures(merchantId: string, staffId?: string): Promise<string[]> {
        try {
            const availableFeatures: string[] = [];

            for (const [feature, _] of Object.entries(this.FEATURE_DEFINITIONS)) {
                const access = await this.checkFeatureAccess({ merchantId, staffId, feature });
                if (access.hasAccess) {
                    availableFeatures.push(feature);
                }
            }

            return availableFeatures;
        } catch (error) {
            console.error('Error getting available features:', error);
            return [];
        }
    }

    static async getFeatureLimits(merchantId: string): Promise<{
        subscription: any;
        usage: any;
        limits: any;
    }> {
        try {
            const subscription = await SubscriptionService.getMerchantSubscription(merchantId);
            const plan = subscription ? await SubscriptionService.getPlan(subscription.plan_id) : null;
            const { usage, limits } = await SubscriptionService.checkUsageLimits(merchantId);

            return {
                subscription: { plan: plan?.name || 'Free', status: subscription?.status || 'none' },
                usage,
                limits
            };
        } catch (error) {
            console.error('Error getting feature limits:', error);
            return {
                subscription: { plan: 'Free', status: 'none' },
                usage: {},
                limits: {}
            };
        }
    }

    static async getUpgradeRecommendation(merchantId: string): Promise<{
        recommendedPlan: string;
        reasons: string[];
        benefits: string[];
    }> {
        try {
            const { usage, limits } = await SubscriptionService.checkUsageLimits(merchantId);
            const subscription = await SubscriptionService.getMerchantSubscription(merchantId);
            const currentPlan = subscription ? await SubscriptionService.getPlan(subscription.plan_id) : null;

            const reasons: string[] = [];
            const benefits: string[] = [];
            let recommendedPlan = 'starter';

            // Check usage patterns
            if (limits.maxStores !== -1 && usage.storesUsed >= limits.maxStores * 0.8) {
                reasons.push('Approaching store limit');
                benefits.push('More store locations');
                recommendedPlan = 'professional';
            }

            if (limits.maxStaff !== -1 && usage.staffUsed >= limits.maxStaff * 0.8) {
                reasons.push('Approaching staff limit');
                benefits.push('More staff members');
                recommendedPlan = 'professional';
            }

            if (limits.transactionsPerMonth !== -1 && usage.transactionsThisMonth >= limits.transactionsPerMonth * 0.8) {
                reasons.push('High transaction volume');
                benefits.push('Higher transaction limits');
                recommendedPlan = 'professional';
            }

            if (limits.analyticsRetention < 30) {
                reasons.push('Limited analytics history');
                benefits.push('Extended analytics retention');
                recommendedPlan = 'professional';
            }

            // Check for enterprise features
            if (reasons.length > 2 || currentPlan?.id === 'professional') {
                recommendedPlan = 'enterprise';
                benefits.push('Accounting integration', 'Custom integrations', 'Dedicated support');
            }

            return {
                recommendedPlan,
                reasons,
                benefits
            };
        } catch (error) {
            console.error('Error getting upgrade recommendation:', error);
            return {
                recommendedPlan: 'starter',
                reasons: ['Upgrade for more features'],
                benefits: ['Advanced analytics', 'Multi-store support', 'Staff management']
            };
        }
    }
}
