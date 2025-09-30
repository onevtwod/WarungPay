'use client';

import { useState } from 'react';
import POSScreen from '@/components/POSScreen';
import QRCodeScreen from '@/components/QRCodeScreen';
import HistoryScreen from '@/components/HistoryScreen';
import OnboardingScreen from '@/components/OnboardingScreen';
import AnalyticsScreen from '@/components/AnalyticsScreen';
import CustomerManagementScreen from '@/components/CustomerManagementScreen';
import InventoryScreen from '@/components/InventoryScreen';
import BulkOperationsScreen from '@/components/BulkOperationsScreen';
import SubscriptionScreen from '@/components/SubscriptionScreen';
import { FeatureGate } from '@/components/FeatureGate';
import { generateQRCode } from '@/lib/api';
import { DEMO_MERCHANT_WALLET, generateTransactionReference } from '@/lib/solana';
import { TransactionService } from '@/lib/supabase';

type Screen = 'onboarding' | 'pos' | 'qr' | 'history' | 'analytics' | 'customers' | 'inventory' | 'bulk' | 'subscription';

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('onboarding');
  const [currentAmount, setCurrentAmount] = useState<number>(0);
  const [currentUsdcAmount, setCurrentUsdcAmount] = useState<number>(0);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [merchantData, setMerchantData] = useState<any>(null);

  const handleGenerateQR = async (amount: number) => {
    setIsLoading(true);
    setError('');
    
    try {
      // Generate QR code using the API
      const qrResponse = await generateQRCode({
        amount: amount,
        merchantWallet: DEMO_MERCHANT_WALLET,
        reference: generateTransactionReference()
      });
      
      setCurrentAmount(qrResponse.myrAmount);
      setCurrentUsdcAmount(qrResponse.usdcAmount);
      setQrCodeUrl(qrResponse.qrCodeUrl);
      setCurrentScreen('qr');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate QR code');
      console.error('QR generation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentReceived = async (transactionId: string) => {
    try {
      // Save transaction to database
      await TransactionService.createTransaction({
        merchant_id: 'demo-merchant-id', // In real app, get from user session
        transaction_id: transactionId,
        reference: `wp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        myr_amount: currentAmount,
        usdc_amount: currentUsdcAmount,
        exchange_rate: currentUsdcAmount / currentAmount,
        status: 'completed',
        customer_wallet: null, // Would be provided by payment detection
        metadata: {
          payment_method: 'solana_pay',
          network: 'mainnet'
        }
      });
      
      console.log('Payment received and saved:', transactionId);
    } catch (error) {
      console.error('Error saving transaction:', error);
    }
  };

  const handleBackToPOS = () => {
    setCurrentScreen('pos');
    setCurrentAmount(0);
    setCurrentUsdcAmount(0);
    setQrCodeUrl('');
  };

  const handleViewHistory = () => {
    setCurrentScreen('history');
  };

  const handleBackFromHistory = () => {
    setCurrentScreen('pos');
  };

  const handleOnboardingComplete = (merchant: any) => {
    setMerchantData(merchant);
    setCurrentScreen('pos');
  };

  const handleBackToOnboarding = () => {
    setCurrentScreen('onboarding');
  };

  const handleViewAnalytics = () => {
    setCurrentScreen('analytics');
  };

  const handleViewCustomers = () => {
    setCurrentScreen('customers');
  };

  const handleViewInventory = () => {
    setCurrentScreen('inventory');
  };

  const handleViewBulkOperations = () => {
    setCurrentScreen('bulk');
  };

  const handleViewSubscription = () => {
    setCurrentScreen('subscription');
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'onboarding':
        return (
          <OnboardingScreen
            onComplete={handleOnboardingComplete}
            onBack={handleBackToOnboarding}
          />
        );
      case 'pos':
        return (
          <POSScreen
            onGenerateQR={handleGenerateQR}
            onViewHistory={handleViewHistory}
            onViewAnalytics={handleViewAnalytics}
            onViewCustomers={handleViewCustomers}
            onViewInventory={handleViewInventory}
            onViewBulkOperations={handleViewBulkOperations}
            onViewSubscription={handleViewSubscription}
            isLoading={isLoading}
            error={error}
            merchantData={merchantData}
          />
        );
      case 'qr':
        return (
          <QRCodeScreen
            amount={currentAmount}
            usdcAmount={currentUsdcAmount}
            qrCodeUrl={qrCodeUrl}
            onBack={handleBackToPOS}
            onPaymentReceived={handlePaymentReceived}
            merchantData={merchantData}
          />
        );
      case 'history':
        return (
          <HistoryScreen
            onBack={handleBackFromHistory}
            merchantData={merchantData}
          />
        );
      case 'analytics':
        return (
          <FeatureGate
            feature="advanced_analytics"
            merchantId={merchantData?.id || 'demo'}
            merchantData={merchantData}
          >
            <AnalyticsScreen
              onBack={() => setCurrentScreen('pos')}
              merchantData={merchantData}
            />
          </FeatureGate>
        );
      case 'customers':
        return (
          <FeatureGate
            feature="customer_management"
            merchantId={merchantData?.id || 'demo'}
            merchantData={merchantData}
          >
            <CustomerManagementScreen
              onBack={() => setCurrentScreen('pos')}
              merchantData={merchantData}
            />
          </FeatureGate>
        );
      case 'inventory':
        return (
          <FeatureGate
            feature="inventory_management"
            merchantId={merchantData?.id || 'demo'}
            merchantData={merchantData}
          >
            <InventoryScreen
              onBack={() => setCurrentScreen('pos')}
              merchantData={merchantData}
            />
          </FeatureGate>
        );
      case 'bulk':
        return (
          <FeatureGate
            feature="bulk_operations"
            merchantId={merchantData?.id || 'demo'}
            merchantData={merchantData}
          >
            <BulkOperationsScreen
              onBack={() => setCurrentScreen('pos')}
              merchantData={merchantData}
            />
          </FeatureGate>
        );
      case 'subscription':
        return (
          <SubscriptionScreen
            onBack={() => setCurrentScreen('pos')}
            merchantData={merchantData}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {renderCurrentScreen()}
    </div>
  );
}