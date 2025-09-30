'use client';

import { useState } from 'react';
import { History, Settings, BarChart3, Users, Package, FileText, Crown } from 'lucide-react';

interface POSScreenProps {
  onGenerateQR: (amount: number) => void;
  onViewHistory: () => void;
  onViewAnalytics?: () => void;
  onViewCustomers?: () => void;
  onViewInventory?: () => void;
  onViewBulkOperations?: () => void;
  onViewSubscription?: () => void;
  isLoading?: boolean;
  error?: string;
  merchantData?: any;
}

export default function POSScreen({ 
  onGenerateQR, 
  onViewHistory, 
  onViewAnalytics,
  onViewCustomers,
  onViewInventory,
  onViewBulkOperations,
  onViewSubscription,
  isLoading = false, 
  error, 
  merchantData 
}: POSScreenProps) {
  const [amount, setAmount] = useState<string>('');
  const [displayAmount, setDisplayAmount] = useState<string>('0.00');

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

  const handleGenerateQR = () => {
    const numericAmount = parseFloat(amount);
    if (numericAmount > 0) {
      onGenerateQR(numericAmount);
    }
  };

  const quickAmounts = [5, 10, 20, 50, 100];

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 text-center">
        <h1 className="text-2xl font-bold">WarungPay</h1>
        {merchantData ? (
          <div>
            <p className="text-blue-100 text-sm">{merchantData.business_name}</p>
            <p className="text-blue-200 text-xs">{merchantData.business_type}</p>
          </div>
        ) : (
          <p className="text-blue-100 text-sm">Solana POS for MSMEs</p>
        )}
      </div>

      {/* Amount Display */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Error Display */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
              <div className="font-semibold">Error</div>
              <div className="text-sm">{error}</div>
            </div>
          )}

          <div className="bg-gray-100 rounded-lg p-6 mb-8 text-center">
            <div className="text-4xl font-bold text-gray-800 mb-2">
              MYR {displayAmount}
            </div>
            <div className="text-sm text-gray-600">
              {isLoading ? 'Generating QR code...' : 'Enter amount to generate QR code'}
            </div>
          </div>

          {/* Quick Amount Buttons */}
          <div className="grid grid-cols-5 gap-2 mb-6">
            {quickAmounts.map((quickAmount) => (
              <button
                key={quickAmount}
                onClick={() => {
                  setAmount(quickAmount.toString());
                  setDisplayAmount(quickAmount.toFixed(2));
                }}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-2 rounded-lg text-sm transition-colors"
              >
                {quickAmount}
              </button>
            ))}
          </div>

          {/* Number Pad */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
              <button
                key={num}
                onClick={() => handleNumberPress(num)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-4 px-4 rounded-lg text-xl transition-colors"
              >
                {num}
              </button>
            ))}
            <button
              onClick={handleClear}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-4 px-4 rounded-lg text-sm transition-colors"
            >
              C
            </button>
            <button
              onClick={() => handleNumberPress('0')}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-4 px-4 rounded-lg text-xl transition-colors"
            >
              0
            </button>
            <button
              onClick={handleBackspace}
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-4 px-4 rounded-lg text-sm transition-colors"
            >
              ⌫
            </button>
          </div>

          {/* Decimal Button */}
          <div className="mb-6">
            <button
              onClick={() => handleNumberPress('.')}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-4 px-4 rounded-lg text-xl transition-colors"
            >
              .
            </button>
          </div>

          {/* Generate QR Button */}
          <button
            onClick={handleGenerateQR}
            disabled={!amount || parseFloat(amount) <= 0 || isLoading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-lg text-lg transition-colors"
          >
            {isLoading ? 'Generating...' : 'Generate QR Code'}
          </button>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-gray-100 border-t border-gray-200 p-4">
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={onViewHistory}
            className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors p-2"
          >
            <History className="w-5 h-5 mb-1" />
            <span className="text-xs">History</span>
          </button>
          {onViewAnalytics && (
            <button
              onClick={onViewAnalytics}
              className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors p-2"
            >
              <BarChart3 className="w-5 h-5 mb-1" />
              <span className="text-xs">Analytics</span>
            </button>
          )}
          {onViewCustomers && (
            <button
              onClick={onViewCustomers}
              className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors p-2"
            >
              <Users className="w-5 h-5 mb-1" />
              <span className="text-xs">Customers</span>
            </button>
          )}
          {onViewInventory && (
            <button
              onClick={onViewInventory}
              className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors p-2"
            >
              <Package className="w-5 h-5 mb-1" />
              <span className="text-xs">Inventory</span>
            </button>
          )}
          {onViewBulkOperations && (
            <button
              onClick={onViewBulkOperations}
              className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors p-2"
            >
              <FileText className="w-5 h-5 mb-1" />
              <span className="text-xs">Bulk</span>
            </button>
          )}
          {onViewSubscription && (
            <button
              onClick={onViewSubscription}
              className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors p-2"
            >
              <Crown className="w-5 h-5 mb-1" />
              <span className="text-xs">Plans</span>
            </button>
          )}
          <button className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors p-2">
            <Settings className="w-5 h-5 mb-1" />
            <span className="text-xs">Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
}
