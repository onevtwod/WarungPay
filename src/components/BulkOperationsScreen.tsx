'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Upload, Download, FileText, CheckCircle, AlertCircle, Clock } from 'lucide-react';

interface BulkTransaction {
  id: string;
  customerName: string;
  amount: number;
  currency: string;
  reference: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error?: string;
  createdAt: string;
}

interface BulkOperationsScreenProps {
  onBack: () => void;
  merchantData?: any;
}

export default function BulkOperationsScreen({ onBack, merchantData }: BulkOperationsScreenProps) {
  const [bulkTransactions, setBulkTransactions] = useState<BulkTransaction[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [showTemplate, setShowTemplate] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      parseCSVFile(file);
    }
  };

  const parseCSVFile = async (file: File) => {
    try {
      const text = await file.text();
      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim());
      
      const transactions: BulkTransaction[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const values = line.split(',').map(v => v.trim());
        if (values.length >= 3) {
          transactions.push({
            id: `bulk_${Date.now()}_${i}`,
            customerName: values[0] || 'Unknown Customer',
            amount: parseFloat(values[1]) || 0,
            currency: values[2] || 'MYR',
            reference: values[3] || `bulk_${Date.now()}_${i}`,
            status: 'pending',
            createdAt: new Date().toISOString()
          });
        }
      }
      
      setBulkTransactions(transactions);
    } catch (error) {
      console.error('Error parsing CSV file:', error);
    }
  };

  const processBulkTransactions = async () => {
    if (bulkTransactions.length === 0) return;
    
    setIsProcessing(true);
    setProcessingProgress(0);
    
    const totalTransactions = bulkTransactions.length;
    let completedCount = 0;
    
    for (let i = 0; i < bulkTransactions.length; i++) {
      const transaction = bulkTransactions[i];
      
      try {
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Update transaction status
        setBulkTransactions(prev => prev.map(tx => 
          tx.id === transaction.id 
            ? { ...tx, status: 'completed' }
            : tx
        ));
        
        completedCount++;
        setProcessingProgress((completedCount / totalTransactions) * 100);
        
      } catch (error) {
        // Mark transaction as failed
        setBulkTransactions(prev => prev.map(tx => 
          tx.id === transaction.id 
            ? { ...tx, status: 'failed', error: 'Processing failed' }
            : tx
        ));
      }
    }
    
    setIsProcessing(false);
  };

  const downloadTemplate = () => {
    const csvContent = 'Customer Name,Amount,Currency,Reference\nJohn Doe,25.50,MYR,REF001\nJane Smith,15.00,MYR,REF002\nAhmad Rahman,30.00,MYR,REF003';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulk-transactions-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadResults = () => {
    const csvContent = [
      'Customer Name,Amount,Currency,Reference,Status,Error',
      ...bulkTransactions.map(tx => 
        `${tx.customerName},${tx.amount},${tx.currency},${tx.reference},${tx.status},${tx.error || ''}`
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bulk-transactions-results-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'failed': return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'processing': return <Clock className="w-5 h-5 text-blue-600 animate-spin" />;
      default: return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR'
    }).format(amount);
  };

  const completedCount = bulkTransactions.filter(tx => tx.status === 'completed').length;
  const failedCount = bulkTransactions.filter(tx => tx.status === 'failed').length;
  const pendingCount = bulkTransactions.filter(tx => tx.status === 'pending').length;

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
        <h1 className="text-xl font-bold">Bulk Operations</h1>
        <div className="w-6"></div>
      </div>

      {/* Upload Section */}
      <div className="p-4 border-b">
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Upload Bulk Transactions</h3>
          
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <button
                onClick={downloadTemplate}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Template
              </button>
              
              <label className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors cursor-pointer">
                <Upload className="w-4 h-4 mr-2" />
                Upload CSV
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            
            {selectedFile && (
              <div className="text-sm text-gray-600">
                Selected file: {selectedFile.name} ({bulkTransactions.length} transactions)
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Processing Progress */}
      {isProcessing && (
        <div className="p-4 border-b">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-blue-800">Processing Transactions</h3>
              <span className="text-sm text-blue-600">{Math.round(processingProgress)}%</span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${processingProgress}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      {bulkTransactions.length > 0 && (
        <div className="p-4 border-b">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-green-50 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-800">{completedCount}</div>
              <div className="text-sm text-green-600">Completed</div>
            </div>
            <div className="bg-red-50 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-red-800">{failedCount}</div>
              <div className="text-sm text-red-600">Failed</div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg text-center">
              <div className="text-2xl font-bold text-gray-800">{pendingCount}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
          </div>
        </div>
      )}

      {/* Transaction List */}
      <div className="flex-1 overflow-y-auto">
        {bulkTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <FileText className="w-12 h-12 mb-4" />
            <p className="text-lg font-medium">No bulk transactions</p>
            <p className="text-sm">Upload a CSV file to get started</p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {bulkTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    {getStatusIcon(transaction.status)}
                    <div className="ml-3">
                      <h3 className="font-semibold text-gray-800">{transaction.customerName}</h3>
                      <p className="text-sm text-gray-600">Ref: {transaction.reference}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-800">
                      {formatCurrency(transaction.amount)}
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
                      {transaction.status}
                    </span>
                  </div>
                </div>
                
                {transaction.error && (
                  <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                    Error: {transaction.error}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {bulkTransactions.length > 0 && (
        <div className="p-4 border-t bg-gray-50">
          <div className="flex space-x-3">
            <button
              onClick={processBulkTransactions}
              disabled={isProcessing || pendingCount === 0}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors"
            >
              {isProcessing ? 'Processing...' : `Process ${pendingCount} Transactions`}
            </button>
            
            <button
              onClick={downloadResults}
              disabled={completedCount === 0}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors"
            >
              Download Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
