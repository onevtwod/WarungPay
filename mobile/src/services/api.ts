import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = __DEV__
    ? 'http://localhost:3000/api'
    : 'https://your-production-url.com/api';

interface PriceData {
    myr: number;
    usdc: number;
    rate: number;
    timestamp: number;
}

interface QRCodeResponse {
    qrCodeUrl: string;
    usdcAmount: number;
    myrAmount: number;
    reference: string;
    merchantWallet: string;
}

interface GenerateQRRequest {
    amount: number;
    merchantWallet: string;
    reference?: string;
}

interface Transaction {
    id: string;
    merchant_id: string;
    transaction_id: string;
    reference: string;
    myr_amount: number;
    usdc_amount: number;
    exchange_rate: number;
    status: 'pending' | 'completed' | 'failed' | 'cancelled';
    customer_wallet?: string;
    created_at: string;
    completed_at?: string;
    metadata?: Record<string, any>;
}

class ApiService {
    private async makeRequest<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const url = `${API_BASE_URL}${endpoint}`;

        const defaultHeaders = {
            'Content-Type': 'application/json',
        };

        const config: RequestInit = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            },
        };

        try {
            const response = await fetch(url, config);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    async fetchExchangeRate(): Promise<PriceData> {
        try {
            return await this.makeRequest<PriceData>('/price');
        } catch (error) {
            console.error('Error fetching exchange rate:', error);
            // Return fallback rate
            return {
                myr: 4.72,
                usdc: 1,
                rate: 0.2118,
                timestamp: Date.now()
            };
        }
    }

    async generateQRCode(request: GenerateQRRequest): Promise<QRCodeResponse> {
        try {
            return await this.makeRequest<QRCodeResponse>('/generate-qr', {
                method: 'POST',
                body: JSON.stringify(request),
            });
        } catch (error) {
            console.error('Error generating QR code:', error);
            throw error;
        }
    }

    async getTransactions(merchantId: string, limit: number = 50, offset: number = 0): Promise<Transaction[]> {
        try {
            return await this.makeRequest<Transaction[]>(
                `/transactions?merchantId=${merchantId}&limit=${limit}&offset=${offset}`
            );
        } catch (error) {
            console.error('Error fetching transactions:', error);
            throw error;
        }
    }

    async createMerchant(walletAddress: string, businessInfo?: any): Promise<any> {
        try {
            return await this.makeRequest('/merchant', {
                method: 'POST',
                body: JSON.stringify({
                    walletAddress,
                    businessInfo
                }),
            });
        } catch (error) {
            console.error('Error creating merchant:', error);
            throw error;
        }
    }

    async getMerchant(walletAddress: string): Promise<any> {
        try {
            return await this.makeRequest(`/merchant?wallet=${walletAddress}`);
        } catch (error) {
            console.error('Error fetching merchant:', error);
            throw error;
        }
    }

    async getAnalytics(merchantId: string, timeRange: string = '30d'): Promise<any> {
        try {
            return await this.makeRequest(`/analytics?merchantId=${merchantId}&timeRange=${timeRange}`);
        } catch (error) {
            console.error('Error fetching analytics:', error);
            throw error;
        }
    }

    // Offline data management
    async storeOfflineData(key: string, data: any): Promise<void> {
        try {
            await AsyncStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error('Error storing offline data:', error);
        }
    }

    async getOfflineData(key: string): Promise<any> {
        try {
            const data = await AsyncStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error getting offline data:', error);
            return null;
        }
    }

    async clearOfflineData(key: string): Promise<void> {
        try {
            await AsyncStorage.removeItem(key);
        } catch (error) {
            console.error('Error clearing offline data:', error);
        }
    }
}

export const apiService = new ApiService();

// Convenience functions
export const fetchExchangeRate = () => apiService.fetchExchangeRate();
export const generateQRCode = (request: GenerateQRRequest) => apiService.generateQRCode(request);
export const getTransactions = (merchantId: string, limit?: number, offset?: number) =>
    apiService.getTransactions(merchantId, limit, offset);
export const createMerchant = (walletAddress: string, businessInfo?: any) =>
    apiService.createMerchant(walletAddress, businessInfo);
export const getMerchant = (walletAddress: string) => apiService.getMerchant(walletAddress);
export const getAnalytics = (merchantId: string, timeRange?: string) =>
    apiService.getAnalytics(merchantId, timeRange);
