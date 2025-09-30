import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Card } from '@/components/Card';

const { width } = Dimensions.get('window');

interface OnboardingScreenProps {
  navigation: any;
  onComplete: (merchantData: any) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ navigation, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [walletAddress, setWalletAddress] = useState('');

  const steps = [
    {
      title: 'Welcome to WarungPay',
      subtitle: 'Your Solana-powered POS system',
      description: 'Accept USDC payments instantly with QR codes. Perfect for Malaysian MSMEs.',
      icon: 'wallet',
    },
    {
      title: 'Connect Your Wallet',
      subtitle: 'Link your Solana wallet',
      description: 'Enter your Solana wallet address to receive payments.',
      icon: 'link',
    },
    {
      title: 'Business Information',
      subtitle: 'Tell us about your business',
      description: 'Help us personalize your experience.',
      icon: 'business',
    },
    {
      title: 'You\'re All Set!',
      subtitle: 'Start accepting payments',
      description: 'Your WarungPay account is ready to use.',
      icon: 'checkmark-circle',
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      const merchantData = {
        id: `merchant_${Date.now()}`,
        business_name: businessName,
        business_type: businessType,
        contact_email: contactEmail,
        wallet_address: walletAddress,
        created_at: new Date().toISOString(),
      };
      onComplete(merchantData);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    // Skip to completion with default values
    const merchantData = {
      id: `merchant_${Date.now()}`,
      business_name: 'My Business',
      business_type: 'Retail',
      contact_email: '',
      wallet_address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', // Demo wallet
      created_at: new Date().toISOString(),
    };
    onComplete(merchantData);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <View style={styles.stepContent}>
            <View style={styles.iconContainer}>
              <Ionicons name="wallet" size={80} color="#2563EB" />
            </View>
            <Text style={styles.stepDescription}>
              WarungPay makes it easy for Malaysian businesses to accept digital payments using Solana's fast and low-cost blockchain.
            </Text>
            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <Ionicons name="flash" size={20} color="#059669" />
                <Text style={styles.featureText}>Instant payments</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="shield-checkmark" size={20} color="#059669" />
                <Text style={styles.featureText}>Secure transactions</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="trending-up" size={20} color="#059669" />
                <Text style={styles.featureText}>Low fees</Text>
              </View>
            </View>
          </View>
        );

      case 1:
        return (
          <View style={styles.stepContent}>
            <View style={styles.iconContainer}>
              <Ionicons name="link" size={80} color="#2563EB" />
            </View>
            <Text style={styles.stepDescription}>
              Enter your Solana wallet address where you want to receive payments.
            </Text>
            <Input
              label="Solana Wallet Address"
              value={walletAddress}
              onChangeText={setWalletAddress}
              placeholder="Enter your wallet address"
              multiline
              style={styles.input}
            />
            <Button
              title="Use Demo Wallet"
              onPress={() => setWalletAddress('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM')}
              variant="outline"
              style={styles.demoButton}
            />
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <View style={styles.iconContainer}>
              <Ionicons name="business" size={80} color="#2563EB" />
            </View>
            <Text style={styles.stepDescription}>
              Tell us about your business to personalize your experience.
            </Text>
            <Input
              label="Business Name"
              value={businessName}
              onChangeText={setBusinessName}
              placeholder="e.g., Nasi Lemak Pak Ali"
              style={styles.input}
            />
            <Input
              label="Business Type"
              value={businessType}
              onChangeText={setBusinessType}
              placeholder="e.g., Restaurant, Retail, Services"
              style={styles.input}
            />
            <Input
              label="Contact Email (Optional)"
              value={contactEmail}
              onChangeText={setContactEmail}
              placeholder="your@email.com"
              keyboardType="email-address"
              style={styles.input}
            />
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <View style={styles.iconContainer}>
              <Ionicons name="checkmark-circle" size={80} color="#059669" />
            </View>
            <Text style={styles.stepDescription}>
              Congratulations! Your WarungPay account is ready. You can now start accepting payments.
            </Text>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Account Summary</Text>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Business:</Text>
                <Text style={styles.summaryValue}>{businessName || 'My Business'}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Type:</Text>
                <Text style={styles.summaryValue}>{businessType || 'Retail'}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Wallet:</Text>
                <Text style={styles.summaryValue} numberOfLines={1}>
                  {walletAddress || 'Demo Wallet'}
                </Text>
              </View>
            </Card>
          </View>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return walletAddress.trim().length > 0;
      case 2:
        return businessName.trim().length > 0 && businessType.trim().length > 0;
      default:
        return true;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${((currentStep + 1) / steps.length) * 100}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          Step {currentStep + 1} of {steps.length}
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Step Header */}
        <View style={styles.stepHeader}>
          <Text style={styles.stepTitle}>{steps[currentStep].title}</Text>
          <Text style={styles.stepSubtitle}>{steps[currentStep].subtitle}</Text>
        </View>

        {/* Step Content */}
        {renderStepContent()}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.navigationContainer}>
        <View style={styles.buttonRow}>
          {currentStep > 0 && (
            <Button
              title="Back"
              onPress={handleBack}
              variant="outline"
              style={styles.backButton}
            />
          )}
          
          <Button
            title={currentStep === steps.length - 1 ? 'Get Started' : 'Next'}
            onPress={handleNext}
            disabled={!canProceed()}
            style={[styles.nextButton, currentStep === 0 && styles.fullWidthButton]}
          />
        </View>
        
        {currentStep < steps.length - 1 && (
          <Button
            title="Skip Setup"
            onPress={handleSkip}
            variant="secondary"
            style={styles.skipButton}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2563EB',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  stepHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  stepContent: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#EBF4FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  stepDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  featuresList: {
    width: '100%',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 16,
    color: '#374151',
    marginLeft: 12,
  },
  input: {
    marginBottom: 16,
  },
  demoButton: {
    marginTop: 8,
  },
  summaryCard: {
    width: '100%',
    padding: 20,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
    textAlign: 'right',
  },
  navigationContainer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  backButton: {
    flex: 1,
    marginRight: 12,
  },
  nextButton: {
    flex: 1,
  },
  fullWidthButton: {
    flex: 1,
  },
  skipButton: {
    marginTop: 8,
  },
});
