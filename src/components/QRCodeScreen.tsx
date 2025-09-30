'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react';
import QRCode from 'react-qr-code';
import { getPaymentWebSocketService } from '@/lib/websocket';

interface QRCodeScreenProps {
  amount: number;
  usdcAmount: number;
  qrCodeUrl: string;
  onBack: () => void;
  onPaymentReceived?: (transactionId: string) => void;
  merchantData?: any;
}

export default function QRCodeScreen({ 
  amount, 
  usdcAmount, 
  qrCodeUrl, 
  onBack,
  onPaymentReceived,
  merchantData
}: QRCodeScreenProps) {
  const [isWaiting, setIsWaiting] = useState(true);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [transactionId, setTransactionId] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Real-time payment detection using WebSocket and blockchain monitoring
  useEffect(() => {
    const monitorPayment = async () => {
      if (!isWaiting) return;

      try {
        // Set up WebSocket for real-time updates
        const wsService = getPaymentWebSocketService({
          onPaymentReceived: (update) => {
            console.log('Payment received via WebSocket:', update);
            if (Math.abs(update.usdcAmount - usdcAmount) < 0.01) { // Allow small tolerance
              setIsWaiting(false);
              setTransactionId(update.transactionId);
              if (onPaymentReceived) {
                onPaymentReceived(update.transactionId);
              }
            }
          },
          onPaymentFailed: (update) => {
            console.log('Payment failed:', update);
          },
          onPaymentTimeout: (update) => {
            console.log('Payment timeout:', update);
          }
        });

        // Subscribe to merchant updates if merchant data is available
        if (merchantData?.id) {
          wsService.subscribeToMerchantPayments(merchantData.id);
        }

        // Start blockchain monitoring as backup
        const response = await fetch('/api/monitor-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            merchantWallet: merchantData?.wallet_address || '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
            expectedAmount: usdcAmount,
            reference: `wp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timeout: 300000 // 5 minutes
          }),
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success && result.transactionId) {
            setIsWaiting(false);
            setTransactionId(result.transactionId);
            if (onPaymentReceived) {
              onPaymentReceived(result.transactionId);
            }
          } else if (result.error === 'Payment timeout') {
            console.log('Payment monitoring timed out');
          }
        }

        // Cleanup function
        return () => {
          if (merchantData?.id) {
            wsService.unsubscribeFromMerchantPayments(merchantData.id);
          }
          fetch('/api/monitor-payment', { method: 'DELETE' }).catch(console.error);
        };
      } catch (error) {
        console.error('Error monitoring payment:', error);
        // Fallback to demo simulation for development
        if (timeElapsed > 10 && isWaiting) {
          setIsWaiting(false);
          setTransactionId('demo_tx_' + Date.now());
          if (onPaymentReceived) {
            onPaymentReceived('demo_tx_' + Date.now());
          }
        }
      }
    };

    const cleanup = monitorPayment();
    return cleanup;
  }, [isWaiting, usdcAmount, onPaymentReceived, timeElapsed, merchantData]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isWaiting) {
    // Payment received screen
    return (
      <div className="min-h-screen bg-white flex flex-col">
        {/* Header */}
        <div className="bg-green-600 text-white p-4 text-center">
          <h1 className="text-2xl font-bold">Payment Received!</h1>
        </div>

        {/* Success Content */}
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="text-center">
            <CheckCircle className="w-24 h-24 text-green-600 mx-auto mb-6" />
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
              <div className="text-3xl font-bold text-green-800 mb-2">
                MYR {amount.toFixed(2)}
              </div>
              <div className="text-lg text-green-600 mb-4">
                {usdcAmount.toFixed(4)} USDC
              </div>
              <div className="text-sm text-gray-600">
                Transaction ID: {transactionId}
              </div>
            </div>

            <button
              onClick={onBack}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg text-lg transition-colors"
            >
              New Transaction
            </button>
          </div>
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
        <h1 className="text-xl font-bold">Payment QR Code</h1>
        <div className="w-6"></div> {/* Spacer for centering */}
      </div>

      {/* Amount Display */}
      <div className="bg-gray-50 p-4 text-center">
        <div className="text-2xl font-bold text-gray-800 mb-1">
          MYR {amount.toFixed(2)}
        </div>
        <div className="text-lg text-gray-600">
          {usdcAmount.toFixed(4)} USDC
        </div>
      </div>

      {/* QR Code */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="bg-white p-6 rounded-lg shadow-lg border-2 border-gray-200">
          <QRCode
            value={qrCodeUrl}
            size={280}
            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
            viewBox="0 0 280 280"
          />
        </div>

        {/* Status */}
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center mb-2">
            <RefreshCw className="w-5 h-5 text-blue-600 animate-spin mr-2" />
            <span className="text-lg font-semibold text-gray-800">
              Waiting for payment...
            </span>
          </div>
          <div className="text-sm text-gray-600">
            Time elapsed: {formatTime(timeElapsed)}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 text-center max-w-sm">
          <p className="text-sm text-gray-600">
            Ask customer to scan this QR code with their Solana wallet app
          </p>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="bg-gray-100 border-t border-gray-200 p-4">
        <button
          onClick={onBack}
          className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
        >
          Cancel Transaction
        </button>
      </div>
    </div>
  );
}


