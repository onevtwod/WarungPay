import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { getAnalytics } from '@/services/api';
import { formatCurrency } from '@/utils/currency';

const { width } = Dimensions.get('window');

interface AnalyticsScreenProps {
  navigation: any;
  merchantData?: any;
}

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ navigation, merchantData }) => {
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange, merchantData]);

  const loadAnalyticsData = async () => {
    setLoading(true);
    try {
      if (merchantData?.id) {
        const data = await getAnalytics(merchantData.id, timeRange);
        setAnalyticsData(data);
      } else {
        // Mock data for demo
        const mockData = {
          totalRevenue: 1250.50,
          totalTransactions: 45,
          averageTransaction: 27.79,
          topSellingItems: [
            { name: 'Nasi Lemak', quantity: 15, revenue: 75.00 },
            { name: 'Teh Tarik', quantity: 12, revenue: 24.00 },
            { name: 'Roti Canai', quantity: 8, revenue: 24.00 },
          ],
          dailyTrends: Array.from({ length: 7 }, (_, i) => ({
            date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            transactions: Math.floor(Math.random() * 10 + 5),
            revenue: Math.random() * 200 + 100,
          })),
        };
        setAnalyticsData(mockData);
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const timeRangeButtons = [
    { key: '7d', label: '7D' },
    { key: '30d', label: '30D' },
    { key: '90d', label: '90D' },
    { key: '1y', label: '1Y' },
  ] as const;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-MY', { day: '2-digit', month: '2-digit' });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Analytics</Text>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading analytics...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!analyticsData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Analytics</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="bar-chart-outline" size={64} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>No analytics data</Text>
          <Text style={styles.emptySubtitle}>Start making transactions to see your analytics</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <TouchableOpacity style={styles.refreshButton}>
          <Ionicons name="refresh" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Time Range Selector */}
        <View style={styles.timeRangeContainer}>
          {timeRangeButtons.map((button) => (
            <TouchableOpacity
              key={button.key}
              style={[
                styles.timeRangeButton,
                timeRange === button.key && styles.activeTimeRangeButton,
              ]}
              onPress={() => setTimeRange(button.key)}
            >
              <Text
                style={[
                  styles.timeRangeButtonText,
                  timeRange === button.key && styles.activeTimeRangeButtonText,
                ]}
              >
                {button.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsContainer}>
          <Card style={styles.metricCard}>
            <View style={styles.metricIcon}>
              <Ionicons name="cash" size={24} color="#059669" />
            </View>
            <Text style={styles.metricValue}>{formatCurrency(analyticsData.totalRevenue)}</Text>
            <Text style={styles.metricLabel}>Total Revenue</Text>
          </Card>

          <Card style={styles.metricCard}>
            <View style={styles.metricIcon}>
              <Ionicons name="receipt" size={24} color="#2563EB" />
            </View>
            <Text style={styles.metricValue}>{analyticsData.totalTransactions}</Text>
            <Text style={styles.metricLabel}>Transactions</Text>
          </Card>
        </View>

        <View style={styles.metricsContainer}>
          <Card style={styles.metricCard}>
            <View style={styles.metricIcon}>
              <Ionicons name="trending-up" size={24} color="#7C3AED" />
            </View>
            <Text style={styles.metricValue}>{formatCurrency(analyticsData.averageTransaction)}</Text>
            <Text style={styles.metricLabel}>Avg Transaction</Text>
          </Card>

          <Card style={styles.metricCard}>
            <View style={styles.metricIcon}>
              <Ionicons name="calendar" size={24} color="#DC2626" />
            </View>
            <Text style={styles.metricValue}>{timeRange}</Text>
            <Text style={styles.metricLabel}>Period</Text>
          </Card>
        </View>

        {/* Top Selling Items */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Top Selling Items</Text>
          {analyticsData.topSellingItems.map((item: any, index: number) => (
            <View key={index} style={styles.topItem}>
              <View style={styles.topItemLeft}>
                <View style={styles.rankBadge}>
                  <Text style={styles.rankText}>{index + 1}</Text>
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemQuantity}>{item.quantity} sold</Text>
                </View>
              </View>
              <View style={styles.itemRevenue}>
                <Text style={styles.revenueAmount}>{formatCurrency(item.revenue)}</Text>
                <Text style={styles.revenuePerItem}>
                  {formatCurrency(item.revenue / item.quantity)} avg
                </Text>
              </View>
            </View>
          ))}
        </Card>

        {/* Daily Trends Chart */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Trends (Last 7 Days)</Text>
          <View style={styles.chartContainer}>
            <View style={styles.chart}>
              {analyticsData.dailyTrends.map((day: any, index: number) => {
                const maxRevenue = Math.max(...analyticsData.dailyTrends.map((d: any) => d.revenue));
                const height = (day.revenue / maxRevenue) * 120;
                
                return (
                  <View key={index} style={styles.chartBar}>
                    <View
                      style={[
                        styles.bar,
                        { height: height },
                      ]}
                    />
                    <Text style={styles.barLabel}>{formatDate(day.date)}</Text>
                    <Text style={styles.barValue}>{day.transactions}</Text>
                  </View>
                );
              })}
            </View>
            <Text style={styles.chartNote}>Transactions per day</Text>
          </View>
        </Card>

        {/* Export Button */}
        <Button
          title="Export Analytics"
          onPress={() => {
            // Implement export functionality
            console.log('Export analytics');
          }}
          variant="outline"
          style={styles.exportButton}
        />
      </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  refreshButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  timeRangeContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTimeRangeButton: {
    backgroundColor: '#2563EB',
  },
  timeRangeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  activeTimeRangeButtonText: {
    color: '#FFFFFF',
  },
  metricsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 4,
  },
  metricIcon: {
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  topItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  topItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rankBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rankText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  itemQuantity: {
    fontSize: 14,
    color: '#6B7280',
  },
  itemRevenue: {
    alignItems: 'flex-end',
  },
  revenueAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  revenuePerItem: {
    fontSize: 12,
    color: '#6B7280',
  },
  chartContainer: {
    alignItems: 'center',
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 140,
    marginBottom: 16,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  bar: {
    width: 20,
    backgroundColor: '#2563EB',
    borderRadius: 2,
    marginBottom: 8,
  },
  barLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginBottom: 2,
  },
  barValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  chartNote: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  exportButton: {
    marginBottom: 20,
  },
});
