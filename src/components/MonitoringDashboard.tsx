'use client';

import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, Users, Clock, TrendingUp, Download } from 'lucide-react';

interface HealthStatus {
  status: 'healthy' | 'warning' | 'critical';
  metrics: {
    avgResponseTime: number;
    errorRate: number;
    memoryUsage: number;
    activeUsers: number;
  };
  alerts: string[];
}

interface MonitoringReport {
  summary: {
    totalRequests: number;
    totalErrors: number;
    totalUsers: number;
    avgResponseTime: number;
    errorRate: number;
  };
  topErrors: Array<{ errorType: string; count: number }>;
  topActions: Array<{ action: string; count: number }>;
  performanceTrends: Array<{ timestamp: number; avgResponseTime: number; errorCount: number }>;
}

export default function MonitoringDashboard() {
  const [healthStatus, setHealthStatus] = useState<HealthStatus | null>(null);
  const [report, setReport] = useState<MonitoringReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState('24h');

  useEffect(() => {
    fetchHealthStatus();
    fetchReport();
  }, [timeRange]);

  const fetchHealthStatus = async () => {
    try {
      const response = await fetch('/api/monitoring?action=health');
      if (!response.ok) throw new Error('Failed to fetch health status');
      const data = await response.json();
      setHealthStatus(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  const fetchReport = async () => {
    try {
      const now = Date.now();
      const timeRangeMs = timeRange === '1h' ? 60 * 60 * 1000 :
                         timeRange === '24h' ? 24 * 60 * 60 * 1000 :
                         7 * 24 * 60 * 60 * 1000; // 7 days
      
      const response = await fetch(`/api/monitoring?action=report&timeRange=${now - timeRangeMs},${now}`);
      if (!response.ok) throw new Error('Failed to fetch report');
      const data = await response.json();
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const exportData = async (format: 'json' | 'csv') => {
    try {
      const response = await fetch(`/api/monitoring?action=export&format=${format}`);
      if (!response.ok) throw new Error('Failed to export data');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `monitoring-data-${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="ml-2 text-gray-600">Loading monitoring data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center">
          <AlertTriangle className="w-6 h-6 text-red-600 mr-2" />
          <h3 className="text-lg font-semibold text-red-800">Error</h3>
        </div>
        <p className="text-red-700 mt-2">{error}</p>
        <button
          onClick={() => {
            setError(null);
            setLoading(true);
            fetchHealthStatus();
            fetchReport();
          }}
          className="mt-4 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Monitoring</h1>
          <p className="text-gray-600">Real-time system health and performance metrics</p>
        </div>
        <div className="flex space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
          </select>
          <button
            onClick={() => exportData('json')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export JSON
          </button>
          <button
            onClick={() => exportData('csv')}
            className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Health Status */}
      {healthStatus && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">System Health</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(healthStatus.status)}`}>
              {healthStatus.status.toUpperCase()}
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center">
                <Clock className="w-5 h-5 text-gray-600 mr-2" />
                <span className="text-sm text-gray-600">Avg Response Time</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {healthStatus.metrics.avgResponseTime.toFixed(0)}ms
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-gray-600 mr-2" />
                <span className="text-sm text-gray-600">Error Rate</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {healthStatus.metrics.errorRate.toFixed(2)}%
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center">
                <Activity className="w-5 h-5 text-gray-600 mr-2" />
                <span className="text-sm text-gray-600">Memory Usage</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatBytes(healthStatus.metrics.memoryUsage)}
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center">
                <Users className="w-5 h-5 text-gray-600 mr-2" />
                <span className="text-sm text-gray-600">Active Users</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {healthStatus.metrics.activeUsers}
              </p>
            </div>
          </div>

          {healthStatus.alerts.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-yellow-800 mb-2">Active Alerts</h3>
              <ul className="text-sm text-yellow-700 space-y-1">
                {healthStatus.alerts.map((alert, index) => (
                  <li key={index}>• {alert}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Report Summary */}
      {report && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Summary Stats */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Requests</span>
                <span className="font-semibold">{report.summary.totalRequests.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Errors</span>
                <span className="font-semibold text-red-600">{report.summary.totalErrors.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Users</span>
                <span className="font-semibold">{report.summary.totalUsers.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Avg Response Time</span>
                <span className="font-semibold">{report.summary.avgResponseTime.toFixed(0)}ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Error Rate</span>
                <span className="font-semibold">{report.summary.errorRate.toFixed(2)}%</span>
              </div>
            </div>
          </div>

          {/* Top Errors */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Errors</h2>
            <div className="space-y-2">
              {report.topErrors.slice(0, 5).map((error, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 truncate">{error.errorType}</span>
                  <span className="text-sm font-semibold text-red-600">{error.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Performance Trends */}
      {report && report.performanceTrends.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance Trends</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2">Time</th>
                  <th className="text-right py-2">Avg Response (ms)</th>
                  <th className="text-right py-2">Errors</th>
                </tr>
              </thead>
              <tbody>
                {report.performanceTrends.slice(-10).map((trend, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-2">{formatTime(trend.timestamp)}</td>
                    <td className="text-right py-2">{trend.avgResponseTime.toFixed(0)}</td>
                    <td className="text-right py-2">{trend.errorCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
