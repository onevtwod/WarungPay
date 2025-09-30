import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { generateQRCode } from '@/services/api';
import { formatCurrency } from '@/utils/currency';

const { width } = Dimensions.get('window');

interface POSScreenProps {
  navigation: any;
  merchantData?: any;
}

export const POSScreen: React.FC<POSScreenProps> = ({ navigation, merchantData }) => {
  const [amount, setAmount] = useState<string>('');
  const [displayAmount, setDisplayAmount] = useState<string>('0.00');
  const [isLoading, setIsLoading] = useState(false);

  const quickAmounts = [5, 10, 20, 50, 100];

  const handleNumberPress = (num: string) => {
    if (amount === '0' && num !== '.') {
      setAmount(num);
      setDisplayAmount(num + '.00');
    } else if (amount.includes('.') && num === '.') {
      return; // Don't allow multiple decimal points
    } else {
      const newAmount = amount + num;
      setAmount(newAmount);
      
      // Format display with proper decimal places
      if (newAmount.includes('.')) {
        const [integer, decimal] = newAmount.split('.');
        setDisplayAmount(`${integer}.${decimal.padEnd(2, '0').substring(0, 2)}`);
      } else {
        setDisplayAmount(newAmount + '.00');
      }
    }
  };

  const handleClear = () => {
    setAmount('');
    setDisplayAmount('0.00');
  };

  const handleBackspace = () => {
    if (amount.length > 0) {
      const newAmount = amount.slice(0, -1);
      setAmount(newAmount);
      
      if (newAmount === '') {
        setDisplayAmount('0.00');
      } else if (newAmount.includes('.')) {
        const [integer, decimal] = newAmount.split('.');
        setDisplayAmount(`${integer}.${decimal.padEnd(2, '0').substring(0, 2)}`);
      } else {
        setDisplayAmount(newAmount + '.00');
      }
    }
  };

  const handleGenerateQR = async () => {
    const numericAmount = parseFloat(amount);
    if (numericAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setIsLoading(true);
    try {
      const qrResponse = await generateQRCode({
        amount: numericAmount,
        merchantWallet: merchantData?.wallet_address || 'demo-wallet',
        reference: `mobile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      });

      navigation.navigate('QRCode', {
        amount: numericAmount,
        usdcAmount: qrResponse.usdcAmount,
        qrCodeUrl: qrResponse.qrCodeUrl,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to generate QR code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const NumberButton: React.FC<{ number: string; onPress: () => void; style?: any }> = ({
    number,
    onPress,
    style,
  }) => (
    <TouchableOpacity style={[styles.numberButton, style]} onPress={onPress}>
      <Text style={styles.numberButtonText}>{number}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>WarungPay</Text>
        {merchantData && (
          <View>
            <Text style={styles.businessName}>{merchantData.business_name}</Text>
            <Text style={styles.businessType}>{merchantData.business_type}</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Amount Display */}
        <Card style={styles.amountCard}>
          <Text style={styles.amountText}>MYR {displayAmount}</Text>
          <Text style={styles.amountSubtext}>
            {isLoading ? 'Generating QR code...' : 'Enter amount to generate QR code'}
          </Text>
        </Card>

        {/* Quick Amount Buttons */}
        <View style={styles.quickAmountsContainer}>
          {quickAmounts.map((quickAmount) => (
            <TouchableOpacity
              key={quickAmount}
              style={styles.quickAmountButton}
              onPress={() => {
                setAmount(quickAmount.toString());
                setDisplayAmount(quickAmount.toFixed(2));
              }}
            >
              <Text style={styles.quickAmountText}>{quickAmount}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Number Pad */}
        <View style={styles.numberPad}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <NumberButton
              key={num}
              number={num}
              onPress={() => handleNumberPress(num)}
            />
          ))}
          <NumberButton
            number="C"
            onPress={handleClear}
            style={styles.clearButton}
          />
          <NumberButton
            number="0"
            onPress={() => handleNumberPress('0')}
          />
          <NumberButton
            number="⌫"
            onPress={handleBackspace}
            style={styles.backspaceButton}
          />
        </View>

        {/* Decimal Button */}
        <TouchableOpacity
          style={styles.decimalButton}
          onPress={() => handleNumberPress('.')}
        >
          <Text style={styles.decimalButtonText}>.</Text>
        </TouchableOpacity>

        {/* Generate QR Button */}
        <Button
          title={isLoading ? 'Generating...' : 'Generate QR Code'}
          onPress={handleGenerateQR}
          disabled={!amount || parseFloat(amount) <= 0 || isLoading}
          style={styles.generateButton}
        />
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate('History')}
        >
          <Ionicons name="time-outline" size={24} color="#6B7280" />
          <Text style={styles.navButtonText}>History</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate('Analytics')}
        >
          <Ionicons name="bar-chart-outline" size={24} color="#6B7280" />
          <Text style={styles.navButtonText}>Analytics</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate('Settings')}
        >
          <Ionicons name="settings-outline" size={24} color="#6B7280" />
          <Text style={styles.navButtonText}>Settings</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  businessName: {
    fontSize: 16,
    color: '#DBEAFE',
    fontWeight: '500',
  },
  businessType: {
    fontSize: 14,
    color: '#BFDBFE',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  amountCard: {
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 24,
  },
  amountText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  amountSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  quickAmountsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  quickAmountButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minWidth: (width - 60) / 5,
    alignItems: 'center',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  numberPad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  numberButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    width: (width - 80) / 3,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  numberButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  clearButton: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  backspaceButton: {
    backgroundColor: '#F3F4F6',
    borderColor: '#D1D5DB',
  },
  decimalButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  decimalButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  generateButton: {
    marginBottom: 20,
  },
  bottomNavigation: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  navButtonText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
});
