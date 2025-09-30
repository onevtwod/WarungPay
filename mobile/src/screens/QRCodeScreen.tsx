import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Dimensions,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { formatCurrency } from '@/utils/currency';
import { monitorPayment } from '@/services/payment';

const { width } = Dimensions.get('window');

interface QRCodeScreenProps {
  navigation: any;
  route: {
    params: {
      amount: number;
      usdcAmount: number;
      qrCodeUrl: string;
    };
  };
}

export const QRCodeScreen: React.FC<QRCodeScreenProps> = ({ navigation, route }) => {
  const { amount, usdcAmount, qrCodeUrl } = route.params;
  const [isWaiting, setIsWaiting] = useState(true);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [transactionId, setTransactionId] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Start monitoring for payment
    const startMonitoring = async () => {
      try {
        const result = await monitorPayment({
          expectedAmount: usdcAmount,
          timeout: 300000, // 5 minutes
        });

        if (result.success && result.transactionId) {
          setIsWaiting(false);
          setTransactionId(result.transactionId);
        }
      } catch (error) {
        console.error('Payment monitoring error:', error);
      }
    };

    startMonitoring();
  }, [usdcAmount]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `WarungPay Payment Request: ${formatCurrency(amount)} (${usdcAmount.toFixed(4)} USDC)`,
        url: qrCodeUrl,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleBack = () => {
    if (isWaiting) {
      Alert.alert(
        'Cancel Transaction',
        'Are you sure you want to cancel this transaction?',
        [
          { text: 'No', style: 'cancel' },
          { text: 'Yes', onPress: () => navigation.goBack() },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  if (!isWaiting) {
    // Payment received screen
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={96} color="#059669" />
          </View>
          
          <Text style={styles.successTitle}>Payment Received!</Text>
          
          <Card style={styles.successCard}>
            <Text style={styles.successAmount}>MYR {amount.toFixed(2)}</Text>
            <Text style={styles.successUsdc}>{usdcAmount.toFixed(4)} USDC</Text>
            <Text style={styles.successId}>Transaction ID: {transactionId}</Text>
          </Card>

          <Button
            title="New Transaction"
            onPress={() => navigation.goBack()}
            style={styles.newTransactionButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Button
          title="Back"
          onPress={handleBack}
          variant="outline"
          size="small"
          style={styles.backButton}
        />
        <Text style={styles.headerTitle}>Payment QR Code</Text>
        <Button
          title="Share"
          onPress={handleShare}
          variant="outline"
          size="small"
          style={styles.shareButton}
        />
      </View>

      {/* Amount Display */}
      <Card style={styles.amountCard}>
        <Text style={styles.amountText}>MYR {amount.toFixed(2)}</Text>
        <Text style={styles.usdcText}>{usdcAmount.toFixed(4)} USDC</Text>
      </Card>

      {/* QR Code */}
      <View style={styles.qrContainer}>
        <Card style={styles.qrCard}>
          <QRCode
            value={qrCodeUrl}
            size={width * 0.6}
            color="#000000"
            backgroundColor="#FFFFFF"
          />
        </Card>

        {/* Status */}
        <View style={styles.statusContainer}>
          <View style={styles.statusRow}>
            <Ionicons name="refresh" size={20} color="#2563EB" />
            <Text style={styles.statusText}>Waiting for payment...</Text>
          </View>
          <Text style={styles.timerText}>Time elapsed: {formatTime(timeElapsed)}</Text>
        </View>

        {/* Instructions */}
        <Text style={styles.instructions}>
          Ask customer to scan this QR code with their Solana wallet app
        </Text>
      </View>

      {/* Cancel Button */}
      <View style={styles.bottomContainer}>
        <Button
          title="Cancel Transaction"
          onPress={handleBack}
          variant="secondary"
          style={styles.cancelButton}
        />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#2563EB',
  },
  backButton: {
    minWidth: 80,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  shareButton: {
    minWidth: 80,
  },
  amountCard: {
    margin: 20,
    alignItems: 'center',
    paddingVertical: 16,
  },
  amountText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  usdcText: {
    fontSize: 18,
    color: '#6B7280',
  },
  qrContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  qrCard: {
    padding: 20,
    marginBottom: 24,
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8,
  },
  timerText: {
    fontSize: 14,
    color: '#6B7280',
  },
  instructions: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  bottomContainer: {
    padding: 20,
  },
  cancelButton: {
    marginBottom: 20,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  successIcon: {
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 32,
  },
  successCard: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 32,
    marginBottom: 32,
  },
  successAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 8,
  },
  successUsdc: {
    fontSize: 18,
    color: '#059669',
    marginBottom: 16,
  },
  successId: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  newTransactionButton: {
    minWidth: 200,
  },
});
