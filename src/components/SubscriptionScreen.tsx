'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Check, Star, Crown, Zap } from 'lucide-react';
import { SubscriptionService, SubscriptionPlan, MerchantSubscription } from '@/lib/subscriptions';

interface SubscriptionScreenProps {
  onBack: () => void;
  merchantData?: any;
}

export default function SubscriptionScreen({ onBack, merchantData }: SubscriptionScreenProps) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<MerchantSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [isUpgrading, setIsUpgrading] = useState(false);

  useEffect(() => {
    loadSubscriptionData();
  }, [merchantData]);

  const loadSubscriptionData = async () => {
    setLoading(true);
    try {
      const [plansData, subscription] = await Promise.all([
        SubscriptionService.getPlans(),
        merchantData?.id ? SubscriptionService.getMerchantSubscription(merchantData.id) : null
      ]);
      
      setPlans(plansData);
      setCurrentSubscription(subscription);
      setSelectedPlan(subscription?.plan_id || 'free');
    } catch (error) {
      console.error('Error loading subscription data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (planId: string) => {
    if (!merchantData?.id) return;

    setIsUpgrading(true);
    try {
      if (currentSubscription) {
        await SubscriptionService.upgradeSubscription(merchantData.id, planId);
      } else {
        await SubscriptionService.createSubscription(merchantData.id, planId);
      }
      
      // Reload subscription data
      await loadSubscriptionData();
      
      // Show success message
      alert('Subscription updated successfully!');
    } catch (error) {
      console.error('Error upgrading subscription:', error);
      alert('Failed to update subscription. Please try again.');
    } finally {
      setIsUpgrading(false);
    }
  };

  const handleCancel = async () => {
    if (!merchantData?.id || !currentSubscription) return;

    if (confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      try {
        await SubscriptionService.cancelSubscription(merchantData.id, true);
        await loadSubscriptionData();
        alert('Subscription cancelled. You will retain access until the end of your billing period.');
      } catch (error) {
        console.error('Error cancelling subscription:', error);
        alert('Failed to cancel subscription. Please try again.');
      }
    }
  };

  const getPlanIcon = (planId: string) => {
    switch (planId) {
      case 'free': return <Zap className="w-6 h-6" />;
      case 'starter': return <Star className="w-6 h-6" />;
      case 'professional': return <Crown className="w-6 h-6" />;
      case 'enterprise': return <Crown className="w-6 h-6" />;
      default: return <Zap className="w-6 h-6" />;
    }
  };

  const getPlanColor = (planId: string) => {
    switch (planId) {
      case 'free': return 'border-gray-200 bg-white';
      case 'starter': return 'border-blue-200 bg-blue-50';
      case 'professional': return 'border-purple-200 bg-purple-50';
      case 'enterprise': return 'border-gold-200 bg-gold-50';
      default: return 'border-gray-200 bg-white';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading subscription plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center text-white hover:text-blue-200 transition-colors"
        >
          <ArrowLeft className="w-6 h-6 mr-2" />
          Back
        </button>
        <h1 className="text-xl font-bold">Subscription Plans</h1>
        <div className="w-6"></div>
      </div>

      {/* Current Subscription Status */}
      {currentSubscription && (
        <div className="bg-green-50 border-l-4 border-green-400 p-4">
          <div className="flex items-center">
            <Check className="w-5 h-5 text-green-400 mr-2" />
            <div>
              <p className="text-green-800 font-medium">Active Subscription</p>
              <p className="text-green-700 text-sm">
                {plans.find(p => p.id === currentSubscription.plan_id)?.name} Plan
                {currentSubscription.cancel_at_period_end && ' (Cancelling at period end)'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Plans Grid */}
      <div className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Choose Your Plan</h2>
            <p className="text-lg text-gray-600">
              Select the perfect plan for your business needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan) => {
              const isCurrentPlan = currentSubscription?.plan_id === plan.id;
              const isPopular = plan.isPopular;
              
              return (
                <div
                  key={plan.id}
                  className={`relative border-2 rounded-lg p-6 ${getPlanColor(plan.id)} ${
                    isPopular ? 'ring-2 ring-purple-500' : ''
                  } ${isCurrentPlan ? 'opacity-75' : ''}`}
                >
                  {isPopular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                        Most Popular
                      </span>
                    </div>
                  )}

                  {isCurrentPlan && (
                    <div className="absolute -top-3 right-4">
                      <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                        Current Plan
                      </span>
                    </div>
                  )}

                  <div className="text-center mb-6">
                    <div className="flex justify-center mb-4">
                      <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                        {getPlanIcon(plan.id)}
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{plan.name}</h3>
                    <p className="text-gray-600 text-sm mb-4">{plan.description}</p>
                    <div className="mb-4">
                      <span className="text-3xl font-bold text-gray-800">
                        {formatCurrency(plan.price)}
                      </span>
                      <span className="text-gray-600">/{plan.interval}</span>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-start">
                        <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    {isCurrentPlan ? (
                      <button
                        onClick={handleCancel}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                      >
                        Cancel Subscription
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpgrade(plan.id)}
                        disabled={isUpgrading}
                        className={`w-full font-bold py-2 px-4 rounded-lg transition-colors ${
                          plan.id === 'free'
                            ? 'bg-gray-600 hover:bg-gray-700 text-white'
                            : isPopular
                            ? 'bg-purple-600 hover:bg-purple-700 text-white'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        {isUpgrading ? 'Processing...' : 
                         plan.id === 'free' ? 'Downgrade' : 
                         'Upgrade Now'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Billing Information */}
          <div className="mt-12 bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Billing Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Billing Cycle:</span>
                <span className="ml-2 font-medium">Monthly</span>
              </div>
              <div>
                <span className="text-gray-600">Payment Method:</span>
                <span className="ml-2 font-medium">Solana USDC</span>
              </div>
              <div>
                <span className="text-gray-600">Auto-renewal:</span>
                <span className="ml-2 font-medium">Enabled</span>
              </div>
              <div>
                <span className="text-gray-600">Cancellation:</span>
                <span className="ml-2 font-medium">Anytime</span>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Frequently Asked Questions</h3>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-800">Can I change my plan anytime?</h4>
                <p className="text-sm text-gray-600">Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-800">What happens if I exceed my limits?</h4>
                <p className="text-sm text-gray-600">We'll notify you when you're approaching your limits. You can upgrade your plan to continue using the service.</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-800">Is there a free trial?</h4>
                <p className="text-sm text-gray-600">Yes, all paid plans come with a 14-day free trial. No credit card required.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
