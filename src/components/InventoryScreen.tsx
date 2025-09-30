'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Search, Package, AlertTriangle, CheckCircle, Edit, Trash2 } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  stock: number;
  minStock: number;
  unit: string;
  barcode?: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface InventoryScreenProps {
  onBack: () => void;
  merchantData?: any;
}

export default function InventoryScreen({ onBack, merchantData }: InventoryScreenProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  const categories = [
    'all',
    'Food',
    'Beverages',
    'Snacks',
    'Desserts',
    'Other'
  ];

  useEffect(() => {
    loadProducts();
  }, [merchantData]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      // Mock product data - in real app, fetch from API
      const mockProducts: Product[] = [
        {
          id: '1',
          name: 'Nasi Lemak',
          description: 'Traditional Malaysian coconut rice with sambal',
          price: 5.00,
          category: 'Food',
          stock: 25,
          minStock: 10,
          unit: 'serving',
          barcode: '1234567890123',
          isActive: true,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-25T00:00:00Z'
        },
        {
          id: '2',
          name: 'Teh Tarik',
          description: 'Pulled tea with condensed milk',
          price: 2.00,
          category: 'Beverages',
          stock: 50,
          minStock: 20,
          unit: 'cup',
          barcode: '1234567890124',
          isActive: true,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-25T00:00:00Z'
        },
        {
          id: '3',
          name: 'Roti Canai',
          description: 'Flaky flatbread with curry',
          price: 3.00,
          category: 'Food',
          stock: 5,
          minStock: 15,
          unit: 'piece',
          barcode: '1234567890125',
          isActive: true,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-25T00:00:00Z'
        },
        {
          id: '4',
          name: 'Mee Goreng',
          description: 'Fried noodles with vegetables',
          price: 5.00,
          category: 'Food',
          stock: 18,
          minStock: 10,
          unit: 'plate',
          barcode: '1234567890126',
          isActive: true,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-25T00:00:00Z'
        },
        {
          id: '5',
          name: 'Air Kosong',
          description: 'Plain water',
          price: 0.50,
          category: 'Beverages',
          stock: 100,
          minStock: 50,
          unit: 'bottle',
          barcode: '1234567890127',
          isActive: true,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-25T00:00:00Z'
        }
      ];
      setProducts(mockProducts);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const lowStockProducts = products.filter(product => product.stock <= product.minStock);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR'
    }).format(amount);
  };

  const getStockStatus = (product: Product) => {
    if (product.stock === 0) return { status: 'out', color: 'text-red-600', icon: '❌' };
    if (product.stock <= product.minStock) return { status: 'low', color: 'text-orange-600', icon: '⚠️' };
    return { status: 'good', color: 'text-green-600', icon: '✅' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading inventory...</p>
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
        <h1 className="text-xl font-bold">Inventory Management</h1>
        <button
          onClick={() => setShowAddProduct(true)}
          className="flex items-center text-white hover:text-blue-200 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <div className="bg-orange-50 border-l-4 border-orange-400 p-4">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-orange-400 mr-2" />
            <div>
              <p className="text-orange-800 font-medium">Low Stock Alert</p>
              <p className="text-orange-700 text-sm">
                {lowStockProducts.length} product{lowStockProducts.length > 1 ? 's' : ''} running low on stock
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="p-4 border-b space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex space-x-2 overflow-x-auto">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {category === 'all' ? 'All Items' : category}
            </button>
          ))}
        </div>
      </div>

      {/* Product List */}
      <div className="flex-1 overflow-y-auto">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <Package className="w-12 h-12 mb-4" />
            <p className="text-lg font-medium">No products found</p>
            <p className="text-sm">Add your first product to get started</p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {filteredProducts.map((product) => {
              const stockStatus = getStockStatus(product);
              return (
                <div
                  key={product.id}
                  className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center font-semibold mr-3">
                        {product.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{product.name}</h3>
                        <p className="text-sm text-gray-600">{product.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`text-sm font-medium ${stockStatus.color}`}>
                        {stockStatus.icon} {product.stock} {product.unit}
                      </span>
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {product.description && (
                    <p className="text-sm text-gray-600 mb-2">{product.description}</p>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="text-lg font-bold text-gray-800">
                      {formatCurrency(product.price)}
                    </div>
                    <div className="text-sm text-gray-500">
                      Min: {product.minStock} {product.unit}
                    </div>
                  </div>

                  {product.stock <= product.minStock && (
                    <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-sm text-orange-800">
                      ⚠️ Low stock! Reorder soon.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">Product Details</h2>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center font-semibold text-xl mx-auto mb-3">
                    {selectedProduct.name.charAt(0)}
                  </div>
                  <h3 className="text-lg font-semibold text-center text-gray-800">{selectedProduct.name}</h3>
                  <p className="text-center text-gray-600">{selectedProduct.category}</p>
                </div>

                {selectedProduct.description && (
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Description</div>
                    <div className="text-sm text-gray-800 bg-gray-100 p-2 rounded">
                      {selectedProduct.description}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-800">{formatCurrency(selectedProduct.price)}</div>
                    <div className="text-sm text-gray-600">Price</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-800">{selectedProduct.stock}</div>
                    <div className="text-sm text-gray-600">Current Stock</div>
                  </div>
                </div>

                <div className="bg-yellow-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-yellow-800">{selectedProduct.minStock}</div>
                  <div className="text-sm text-yellow-600">Minimum Stock</div>
                </div>

                <div className="text-center">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    getStockStatus(selectedProduct).color.replace('text-', 'bg-').replace('-600', '-100') + ' ' + getStockStatus(selectedProduct).color
                  }`}>
                    {getStockStatus(selectedProduct).icon} {getStockStatus(selectedProduct).status.toUpperCase()} STOCK
                  </span>
                </div>

                {selectedProduct.barcode && (
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Barcode</div>
                    <div className="text-xs font-mono bg-gray-100 p-2 rounded text-center">
                      {selectedProduct.barcode}
                    </div>
                  </div>
                )}

                <div className="flex space-x-2">
                  <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    Edit Product
                  </button>
                  <button className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
