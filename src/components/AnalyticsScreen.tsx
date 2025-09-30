'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, TrendingUp, DollarSign, Users, Calendar, Download, Filter } from 'lucide-react';
import { TransactionService } from '@/lib/supabase';

interface AnalyticsData {
  totalRevenue: number;
  totalTransactions: number;
  averageTransaction: number;
  topSellingItems: Array<{ name: string; quantity: number; revenue: number }>;
  hourlyTrends: Array<{ hour: number; transactions: number; revenue: number }>;
  dailyTrends: Array<{ date: string; transactions: number; revenue: number }>;
  monthlyTrends: Array<{ month: string; transactions: number; revenue: number }>;
}

interface AnalyticsScreenProps {
  onBack: () => void;
  merchantData?: any;
}

export default function AnalyticsScreen({ onBack, merchantData }: AnalyticsScreenProps) {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'transactions'>('revenue');

  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange, merchantData]);

  const loadAnalyticsData = async () => {
    if (!merchantData?.id) return;

    setLoading(true);
    try {
      // In a real implementation, you would call an analytics API
      // For now, we'll generate mock data based on the time range
      const mockData = generateMockAnalyticsData(timeRange);
      setAnalyticsData(mockData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateMockAnalyticsData = (range: string): AnalyticsData => {
    const days = range === '7d' ? 7 : range === '30d' ? 30 : range === '90d' ? 90 : 365;
    
    return {
      totalRevenue: Math.random() * 10000 + 5000,
      totalTransactions: Math.floor(Math.random() * 500 + 100),
      averageTransaction: Math.random() * 50 + 20,
      topSellingItems: [
        { name: 'Nasi Lemak', quantity: 45, revenue: 225 },
        { name: 'Teh Tarik', quantity: 38, revenue: 76 },
        { name: 'Roti Canai', quantity: 32, revenue: 96 },
        { name: 'Mee Goreng', quantity: 28, revenue: 140 },
        { name: 'Air Kosong', quantity: 25, revenue: 12.5 }
      ],
      hourlyTrends: Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        transactions: Math.floor(Math.random() * 20 + 5),
        revenue: Math.random() * 200 + 50
      })),
      dailyTrends: Array.from({ length: days }, (_, i) => ({
        date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        transactions: Math.floor(Math.random() * 30 + 10),
        revenue: Math.random() * 500 + 200
      })),
      monthlyTrends: Array.from({ length: 12 }, (_, i) => ({
        month: new Date(2024, i).toLocaleString('default', { month: 'short' }),
        transactions: Math.floor(Math.random() * 200 + 100),
        revenue: Math.random() * 3000 + 1500
      }))
    };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR'
    }).format(amount);
  };

  const exportData = () => {
    if (!analyticsData) return;
    
    const csvData = [
      ['Metric', 'Value'],
      ['Total Revenue', analyticsData.totalRevenue.toString()],
      ['Total Transactions', analyticsData.totalTransactions.toString()],
      ['Average Transaction', analyticsData.averageTransaction.toString()],
      ['', ''],
      ['Top Selling Items', ''],
      ...analyticsData.topSellingItems.map(item => [item.name, item.quantity.toString(), item.revenue.toString()])
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `warungpay-analytics-${timeRange}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No analytics data available</p>
          <button
            onClick={onBack}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            Go Back
          </button>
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
        <h1 className="text-xl font-bold">Analytics Dashboard</h1>
        <button
          onClick={exportData}
          className="flex items-center text-white hover:text-blue-200 transition-colors"
        >
          <Download className="w-5 h-5" />
        </button>
      </div>

      {/* Controls */}
      <div className="bg-gray-50 p-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            {(['7d', '30d', '90d', '1y'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === range
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setSelectedMetric('revenue')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                selectedMetric === 'revenue'
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Revenue
            </button>
            <button
              onClick={() => setSelectedMetric('transactions')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                selectedMetric === 'transactions'
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Transactions
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="p-4">
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
            <DollarSign className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-800">
              {formatCurrency(analyticsData.totalRevenue)}
            </div>
            <div className="text-sm text-gray-600">Total Revenue</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
            <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-800">
              {analyticsData.totalTransactions}
            </div>
            <div className="text-sm text-gray-600">Transactions</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
            <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-800">
              {formatCurrency(analyticsData.averageTransaction)}
            </div>
            <div className="text-sm text-gray-600">Avg Transaction</div>
          </div>
        </div>

        {/* Top Selling Items */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Selling Items</h3>
          <div className="space-y-3">
            {analyticsData.topSellingItems.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">{item.name}</div>
                    <div className="text-sm text-gray-600">{item.quantity} sold</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-800">{formatCurrency(item.revenue)}</div>
                  <div className="text-sm text-gray-600">{formatCurrency(item.revenue / item.quantity)} avg</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Trends Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Daily Trends</h3>
          <div className="h-64 flex items-end justify-between space-x-1">
            {analyticsData.dailyTrends.slice(-14).map((day, index) => {
              const maxValue = Math.max(...analyticsData.dailyTrends.map(d => 
                selectedMetric === 'revenue' ? d.revenue : d.transactions
              ));
              const value = selectedMetric === 'revenue' ? day.revenue : day.transactions;
              const height = (value / maxValue) * 200;
              
              return (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-full rounded-t ${
                      selectedMetric === 'revenue' ? 'bg-green-500' : 'bg-blue-500'
                    }`}
                    style={{ height: `${height}px` }}
                    title={`${new Date(day.date).toLocaleDateString()}: ${formatCurrency(day.revenue)}`}
                  ></div>
                  <div className="text-xs text-gray-500 mt-1 transform -rotate-45 origin-left">
                    {new Date(day.date).getDate()}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="text-center text-sm text-gray-600 mt-2">
            Last 14 days - {selectedMetric === 'revenue' ? 'Revenue' : 'Transactions'}
          </div>
        </div>
      </div>
    </div>
  );
}
