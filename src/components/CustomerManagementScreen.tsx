'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Search, Star, Gift, Users, Phone, Mail } from 'lucide-react';

interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  walletAddress?: string;
  totalSpent: number;
  totalTransactions: number;
  loyaltyPoints: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  lastVisit: string;
  createdAt: string;
  notes?: string;
}

interface CustomerManagementScreenProps {
  onBack: () => void;
  merchantData?: any;
}

export default function CustomerManagementScreen({ onBack, merchantData }: CustomerManagementScreenProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, [merchantData]);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      // Mock customer data - in real app, fetch from API
      const mockCustomers: Customer[] = [
        {
          id: '1',
          name: 'Ahmad Rahman',
          phone: '+60 12-345 6789',
          email: 'ahmad@email.com',
          walletAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          totalSpent: 1250.50,
          totalTransactions: 45,
          loyaltyPoints: 1250,
          tier: 'gold',
          lastVisit: '2024-01-25T10:30:00Z',
          createdAt: '2023-06-15T08:00:00Z',
          notes: 'Regular customer, prefers spicy food'
        },
        {
          id: '2',
          name: 'Siti Aminah',
          phone: '+60 13-456 7890',
          totalSpent: 850.25,
          totalTransactions: 32,
          loyaltyPoints: 850,
          tier: 'silver',
          lastVisit: '2024-01-24T14:20:00Z',
          createdAt: '2023-08-20T10:00:00Z'
        },
        {
          id: '3',
          name: 'Raj Kumar',
          phone: '+60 14-567 8901',
          email: 'raj@email.com',
          totalSpent: 2100.75,
          totalTransactions: 78,
          loyaltyPoints: 2100,
          tier: 'platinum',
          lastVisit: '2024-01-25T12:15:00Z',
          createdAt: '2023-04-10T09:00:00Z',
          notes: 'VIP customer, vegetarian options'
        }
      ];
      setCustomers(mockCustomers);
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm) ||
    customer.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'bronze': return 'bg-amber-100 text-amber-800';
      case 'silver': return 'bg-gray-100 text-gray-800';
      case 'gold': return 'bg-yellow-100 text-yellow-800';
      case 'platinum': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'bronze': return '🥉';
      case 'silver': return '🥈';
      case 'gold': return '🥇';
      case 'platinum': return '💎';
      default: return '⭐';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-MY', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading customers...</p>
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
        <h1 className="text-xl font-bold">Customer Management</h1>
        <button
          onClick={() => setShowAddCustomer(true)}
          className="flex items-center text-white hover:text-blue-200 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Search */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Customer List */}
      <div className="flex-1 overflow-y-auto">
        {filteredCustomers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <Users className="w-12 h-12 mb-4" />
            <p className="text-lg font-medium">No customers found</p>
            <p className="text-sm">Start building your customer base</p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {filteredCustomers.map((customer) => (
              <div
                key={customer.id}
                onClick={() => setSelectedCustomer(customer)}
                className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold mr-3">
                      {customer.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{customer.name}</h3>
                      <p className="text-sm text-gray-600">{customer.phone}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTierColor(customer.tier)}`}>
                      {getTierIcon(customer.tier)} {customer.tier.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-gray-600">Total Spent</div>
                    <div className="font-semibold text-gray-800">{formatCurrency(customer.totalSpent)}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Transactions</div>
                    <div className="font-semibold text-gray-800">{customer.totalTransactions}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Loyalty Points</div>
                    <div className="font-semibold text-gray-800">{customer.loyaltyPoints}</div>
                  </div>
                </div>

                <div className="mt-2 text-xs text-gray-500">
                  Last visit: {formatDate(customer.lastVisit)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">Customer Details</h2>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-xl mx-auto mb-3">
                    {selectedCustomer.name.charAt(0)}
                  </div>
                  <h3 className="text-lg font-semibold text-center text-gray-800">{selectedCustomer.name}</h3>
                  <p className="text-center text-gray-600">{selectedCustomer.phone}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-800">{formatCurrency(selectedCustomer.totalSpent)}</div>
                    <div className="text-sm text-gray-600">Total Spent</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-800">{selectedCustomer.totalTransactions}</div>
                    <div className="text-sm text-gray-600">Transactions</div>
                  </div>
                </div>

                <div className="bg-yellow-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-yellow-800">{selectedCustomer.loyaltyPoints}</div>
                  <div className="text-sm text-yellow-600">Loyalty Points</div>
                </div>

                <div className="text-center">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTierColor(selectedCustomer.tier)}`}>
                    {getTierIcon(selectedCustomer.tier)} {selectedCustomer.tier.toUpperCase()} Member
                  </span>
                </div>

                {selectedCustomer.email && (
                  <div className="flex items-center text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    <span className="text-sm">{selectedCustomer.email}</span>
                  </div>
                )}

                {selectedCustomer.walletAddress && (
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Wallet Address</div>
                    <div className="text-xs font-mono bg-gray-100 p-2 rounded break-all">
                      {selectedCustomer.walletAddress}
                    </div>
                  </div>
                )}

                {selectedCustomer.notes && (
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Notes</div>
                    <div className="text-sm text-gray-800 bg-gray-100 p-2 rounded">
                      {selectedCustomer.notes}
                    </div>
                  </div>
                )}

                <div className="text-xs text-gray-500 text-center">
                  Member since {formatDate(selectedCustomer.createdAt)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
