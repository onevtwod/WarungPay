import NetInfo from '@react-native-community/netinfo';
import { apiService } from './api';

interface PaymentMonitoringConfig {
    expectedAmount: number;
    timeout?: number;
    merchantWallet?: string;
    reference?: string;
}

interface PaymentResult {
    success: boolean;
    transactionId?: string;
    actualAmount?: number;
    error?: string;
}

class PaymentService {
    private monitoringInterval: NodeJS.Timeout | null = null;
    private isMonitoring = false;

    async startMonitoring(config: PaymentMonitoringConfig): Promise<PaymentResult> {
        const { expectedAmount, timeout = 300000, merchantWallet, reference } = config;

        return new Promise((resolve) => {
            this.isMonitoring = true;
            const startTime = Date.now();

            this.monitoringInterval = setInterval(async () => {
                try {
                    // Check if timeout reached
                    if (Date.now() - startTime > timeout) {
                        this.stopMonitoring();
                        resolve({
                            success: false,
                            error: 'Payment timeout'
                        });
                        return;
                    }

                    // Check network connectivity
                    const netInfo = await NetInfo.fetch();
                    if (!netInfo.isConnected) {
                        // Store offline transaction for later sync
                        await this.storeOfflineTransaction(config);
                        return;
                    }

                    // In a real implementation, you would check the blockchain
                    // For now, we'll simulate payment detection
                    const paymentDetected = await this.checkForPayment(expectedAmount, merchantWallet);

                    if (paymentDetected) {
                        this.stopMonitoring();
                        resolve({
                            success: true,
                            transactionId: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                            actualAmount: expectedAmount
                        });
                    }
                } catch (error) {
                    console.error('Payment monitoring error:', error);
                }
            }, 2000); // Check every 2 seconds
        });
    }

    stopMonitoring(): void {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
        }
        this.isMonitoring = false;
    }

    private async checkForPayment(expectedAmount: number, merchantWallet?: string): Promise<boolean> {
        // In a real implementation, this would:
        // 1. Connect to Solana RPC
        // 2. Check recent transactions for the merchant wallet
        // 3. Verify the amount matches
        // 4. Return true if payment is found

        // For demo purposes, simulate random payment detection
        return Math.random() < 0.1; // 10% chance per check
    }

    private async storeOfflineTransaction(config: PaymentMonitoringConfig): Promise<void> {
        try {
            const offlineData = await apiService.getOfflineData('offline_transactions') || [];
            offlineData.push({
                ...config,
                timestamp: Date.now(),
                status: 'pending'
            });
            await apiService.storeOfflineData('offline_transactions', offlineData);
        } catch (error) {
            console.error('Error storing offline transaction:', error);
        }
    }

    async syncOfflineTransactions(): Promise<void> {
        try {
            const netInfo = await NetInfo.fetch();
            if (!netInfo.isConnected) {
                return;
            }

            const offlineTransactions = await apiService.getOfflineData('offline_transactions') || [];

            for (const transaction of offlineTransactions) {
                try {
                    // Attempt to sync the transaction
                    // This would typically involve checking blockchain and updating database
                    console.log('Syncing offline transaction:', transaction);

                    // Remove from offline storage after successful sync
                    const updatedTransactions = offlineTransactions.filter(t => t !== transaction);
                    await apiService.storeOfflineData('offline_transactions', updatedTransactions);
                } catch (error) {
                    console.error('Error syncing offline transaction:', error);
                }
            }
        } catch (error) {
            console.error('Error syncing offline transactions:', error);
        }
    }

    isCurrentlyMonitoring(): boolean {
        return this.isMonitoring;
    }
}

export const paymentService = new PaymentService();

// Convenience functions
export const monitorPayment = (config: PaymentMonitoringConfig) =>
    paymentService.startMonitoring(config);
export const stopPaymentMonitoring = () => paymentService.stopMonitoring();
export const syncOfflineTransactions = () => paymentService.syncOfflineTransactions();
