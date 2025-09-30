'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Clock, DollarSign } from 'lucide-react';
import { TransactionService } from '@/lib/supabase';

interface Transaction {
  id: string;
  merchant_id: string;
  transaction_id: string;
  reference: string;
  myr_amount: number;
  usdc_amount: number;
  exchange_rate: number;
  status: 'completed' | 'pending' | 'failed' | 'cancelled';
  customer_wallet?: string;
  created_at: string;
  completed_at?: string;
  metadata?: Record<string, any>;
}

interface HistoryScreenProps {
  onBack: () => void;
  merchantData?: any;
}

export default function HistoryScreen({ onBack, merchantData }: HistoryScreenProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');

  // Load real transaction data from database
  useEffect(() => {
    const loadTransactions = async () => {
      try {
        // Use merchant ID from props, fallback to demo ID
        const merchantId = merchantData?.id || 'demo-merchant-id';
        const realTransactions = await TransactionService.getTransactionsByMerchant(merchantId);
        setTransactions(realTransactions);
      } catch (error) {
        console.error('Error loading transactions:', error);
        // Fallback to mock data if database is not available
        const mockTransactions: Transaction[] = [
          {
            id: '1',
            merchant_id: merchantData?.id || 'demo-merchant-id',
            transaction_id: 'tx_abc123',
            reference: 'wp_demo_1',
            myr_amount: 25.50,
            usdc_amount: 5.40,
            exchange_rate: 0.2118,
            status: 'completed',
            created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
            completed_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
            metadata: {}
          },
          {
            id: '2',
            merchant_id: merchantData?.id || 'demo-merchant-id',
            transaction_id: 'tx_def456',
            reference: 'wp_demo_2',
            myr_amount: 12.00,
            usdc_amount: 2.54,
            exchange_rate: 0.2118,
            status: 'completed',
            created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
            completed_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
            metadata: {}
          }
        ];
        setTransactions(mockTransactions);
      }
    };

    loadTransactions();
  }, []);

  const filteredTransactions = transactions.filter(transaction => {
    const now = new Date();
    const transactionDate = new Date(transaction.created_at);

    switch (filter) {
      case 'today':
        return transactionDate.toDateString() === now.toDateString();
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return transactionDate >= weekAgo;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return transactionDate >= monthAgo;
      default:
        return true;
    }
  });

  const totalAmount = filteredTransactions.reduce((sum, tx) => sum + tx.myr_amount, 0);
  const totalUsdc = filteredTransactions.reduce((sum, tx) => sum + tx.usdc_amount, 0);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-MY', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-MY', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'failed':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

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
        <h1 className="text-xl font-bold">Transaction History</h1>
        <div className="w-6"></div> {/* Spacer for centering */}
      </div>

      {/* Summary */}
      <div className="bg-gray-50 p-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-800">
              MYR {totalAmount.toFixed(2)}
            </div>
            <div className="text-sm text-gray-600">Total Amount</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-800">
              {totalUsdc.toFixed(4)} USDC
            </div>
            <div className="text-sm text-gray-600">Total USDC</div>
          </div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex space-x-2">
          {[
            { key: 'all', label: 'All' },
            { key: 'today', label: 'Today' },
            { key: 'week', label: 'Week' },
            { key: 'month', label: 'Month' }
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key as 'all' | 'today' | 'week' | 'month')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction List */}
      <div className="flex-1 overflow-y-auto">
        {filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <Calendar className="w-12 h-12 mb-4" />
            <p className="text-lg font-medium">No transactions found</p>
            <p className="text-sm">Transactions will appear here once you start accepting payments</p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {filteredTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                    <span className="text-lg font-bold text-gray-800">
                      MYR {transaction.myr_amount.toFixed(2)}
                    </span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
                    {transaction.status}
                  </span>
                </div>
                
                <div className="text-sm text-gray-600 mb-2">
                  {transaction.usdc_amount.toFixed(4)} USDC
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {formatTime(new Date(transaction.created_at))}
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    {formatDate(new Date(transaction.created_at))}
                  </div>
                </div>
                
                <div className="mt-2 text-xs text-gray-400 font-mono">
                  ID: {transaction.transaction_id}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
