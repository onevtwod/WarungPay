'use client';

import React from 'react';
import { FeatureGateService, FeatureGateConfig, FeatureAccess } from '@/lib/feature-gate';
import { SubscriptionScreen } from './SubscriptionScreen';

interface FeatureGateProps {
  children: React.ReactNode;
  feature: string;
  merchantId: string;
  staffId?: string;
  fallback?: React.ReactNode;
  showUpgradePrompt?: boolean;
  context?: Record<string, any>;
}

interface FeatureGateState {
  access: FeatureAccess | null;
  loading: boolean;
  showUpgrade: boolean;
}

export class FeatureGate extends React.Component<FeatureGateProps, FeatureGateState> {
  constructor(props: FeatureGateProps) {
    super(props);
    this.state = {
      access: null,
      loading: true,
      showUpgrade: false
    };
  }

  async componentDidMount() {
    await this.checkAccess();
  }

  async componentDidUpdate(prevProps: FeatureGateProps) {
    if (
      prevProps.feature !== this.props.feature ||
      prevProps.merchantId !== this.props.merchantId ||
      prevProps.staffId !== this.props.staffId
    ) {
      await this.checkAccess();
    }
  }

  private async checkAccess() {
    this.setState({ loading: true });
    
    try {
      const config: FeatureGateConfig = {
        merchantId: this.props.merchantId,
        staffId: this.props.staffId,
        feature: this.props.feature,
        context: this.props.context
      };
      
      const access = await FeatureGateService.checkFeatureAccess(config);
      this.setState({ access, loading: false });
    } catch (error) {
      console.error('Error checking feature access:', error);
      this.setState({ 
        access: { hasAccess: false, reason: 'Error checking access' }, 
        loading: false 
      });
    }
  }

  private handleUpgradeClick = () => {
    this.setState({ showUpgrade: true });
  };

  private handleUpgradeClose = () => {
    this.setState({ showUpgrade: false });
  };

  render() {
    const { access, loading, showUpgrade } = this.state;
    const { children, fallback, showUpgradePrompt = true } = this.props;

    if (loading) {
      return (
        <div className="flex items-center justify-center p-4">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-2 text-gray-600">Checking access...</span>
        </div>
      );
    }

    if (!access?.hasAccess) {
      if (fallback) {
        return <>{fallback}</>;
      }

      if (access?.upgradeRequired && showUpgradePrompt) {
        return (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Premium Feature</h3>
                <p className="text-sm text-gray-600">{access.reason}</p>
              </div>
            </div>
            
            <div className="mb-4">
              <p className="text-gray-700 mb-2">
                This feature is available with a paid subscription. Upgrade now to unlock:
              </p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Advanced analytics and reporting</li>
                <li>• Multi-store management</li>
                <li>• Staff management and permissions</li>
                <li>• Priority support</li>
              </ul>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={this.handleUpgradeClick}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Upgrade Now
              </button>
              <button
                onClick={() => window.history.back()}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        );
      }

      if (access?.permissionDenied) {
        return (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-3">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-red-800">Access Denied</h3>
                <p className="text-sm text-red-600">{access.reason}</p>
              </div>
            </div>
            
            <p className="text-red-700 mb-4">
              You don't have permission to access this feature. Contact your administrator for access.
            </p>
            
            <button
              onClick={() => window.history.back()}
              className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Go Back
            </button>
          </div>
        );
      }

      return (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mr-3">
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Feature Unavailable</h3>
              <p className="text-sm text-gray-600">{access?.reason || 'This feature is not available'}</p>
            </div>
          </div>
          
          <button
            onClick={() => window.history.back()}
            className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Go Back
          </button>
        </div>
      );
    }

    return (
      <>
        {children}
        {showUpgrade && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <SubscriptionScreen onBack={this.handleUpgradeClose} />
            </div>
          </div>
        )}
      </>
    );
  }
}

// Hook version for functional components
export function useFeatureGate(feature: string, merchantId: string, staffId?: string) {
  const [access, setAccess] = React.useState<FeatureAccess | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const checkAccess = async () => {
      setLoading(true);
      try {
        const config: FeatureGateConfig = {
          merchantId,
          staffId,
          feature
        };
        
        const result = await FeatureGateService.checkFeatureAccess(config);
        setAccess(result);
      } catch (error) {
        console.error('Error checking feature access:', error);
        setAccess({ hasAccess: false, reason: 'Error checking access' });
      } finally {
        setLoading(false);
      }
    };

    checkAccess();
  }, [feature, merchantId, staffId]);

  return { access, loading };
}
