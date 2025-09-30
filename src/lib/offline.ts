import { Transaction } from './supabase';

interface OfflineTransaction {
    id: string;
    amount: number;
    currency: string;
    reference: string;
    timestamp: number;
    status: 'pending' | 'synced';
    merchantId: string;
}

interface OfflineData {
    transactions: OfflineTransaction[];
    lastSync: number;
    isOnline: boolean;
}

class OfflineManager {
    private static instance: OfflineManager;
    private offlineData: OfflineData = {
        transactions: [],
        lastSync: 0,
        isOnline: navigator.onLine
    };

    private constructor() {
        this.loadOfflineData();
        this.setupEventListeners();
    }

    static getInstance(): OfflineManager {
        if (!OfflineManager.instance) {
            OfflineManager.instance = new OfflineManager();
        }
        return OfflineManager.instance;
    }

    private setupEventListeners(): void {
        window.addEventListener('online', () => {
            this.offlineData.isOnline = true;
            this.syncOfflineTransactions();
        });

        window.addEventListener('offline', () => {
            this.offlineData.isOnline = false;
        });
    }

    private loadOfflineData(): void {
        try {
            const stored = localStorage.getItem('warungpay-offline-data');
            if (stored) {
                this.offlineData = { ...this.offlineData, ...JSON.parse(stored) };
            }
        } catch (error) {
            console.error('Failed to load offline data:', error);
        }
    }

    private saveOfflineData(): void {
        try {
            localStorage.setItem('warungpay-offline-data', JSON.stringify(this.offlineData));
        } catch (error) {
            console.error('Failed to save offline data:', error);
        }
    }

    isOnline(): boolean {
        return this.offlineData.isOnline;
    }

    addOfflineTransaction(transaction: Omit<OfflineTransaction, 'id' | 'timestamp' | 'status'>): string {
        const offlineTransaction: OfflineTransaction = {
            ...transaction,
            id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: Date.now(),
            status: 'pending'
        };

        this.offlineData.transactions.push(offlineTransaction);
        this.saveOfflineData();

        return offlineTransaction.id;
    }

    getOfflineTransactions(): OfflineTransaction[] {
        return this.offlineData.transactions;
    }

    getPendingTransactions(): OfflineTransaction[] {
        return this.offlineData.transactions.filter(tx => tx.status === 'pending');
    }

    async syncOfflineTransactions(): Promise<void> {
        if (!this.isOnline()) {
            return;
        }

        const pendingTransactions = this.getPendingTransactions();

        for (const transaction of pendingTransactions) {
            try {
                // Attempt to sync the transaction to the server
                const response = await fetch('/api/transactions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        merchantId: transaction.merchantId,
                        transactionId: transaction.id,
                        reference: transaction.reference,
                        myrAmount: transaction.amount,
                        usdcAmount: transaction.amount * 0.2118, // Use fallback rate
                        exchangeRate: 0.2118,
                        status: 'completed',
                        metadata: {
                            syncedFromOffline: true,
                            originalTimestamp: transaction.timestamp
                        }
                    }),
                });

                if (response.ok) {
                    // Mark as synced
                    transaction.status = 'synced';
                    this.offlineData.lastSync = Date.now();
                }
            } catch (error) {
                console.error('Failed to sync transaction:', error);
                // Keep as pending for next sync attempt
            }
        }

        this.saveOfflineData();
    }

    clearSyncedTransactions(): void {
        this.offlineData.transactions = this.offlineData.transactions.filter(
            tx => tx.status === 'pending'
        );
        this.saveOfflineData();
    }

    getOfflineStatus(): {
        isOnline: boolean;
        pendingCount: number;
        lastSync: number;
    } {
        return {
            isOnline: this.isOnline(),
            pendingCount: this.getPendingTransactions().length,
            lastSync: this.offlineData.lastSync
        };
    }

    // Generate offline QR code data
    generateOfflineQRData(amount: number, currency: string, merchantId: string): string {
        const reference = `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Store transaction for offline processing
        this.addOfflineTransaction({
            amount,
            currency,
            reference,
            merchantId
        });

        // Return a simplified QR code data for offline use
        return JSON.stringify({
            type: 'offline_payment',
            amount,
            currency,
            reference,
            merchantId,
            timestamp: Date.now()
        });
    }

    // Process offline payment confirmation
    processOfflinePayment(reference: string, transactionId: string): boolean {
        const transaction = this.offlineData.transactions.find(tx => tx.reference === reference);

        if (transaction && transaction.status === 'pending') {
            // Update transaction with blockchain transaction ID
            transaction.status = 'synced';
            (transaction as any).blockchainTxId = transactionId;
            this.saveOfflineData();
            return true;
        }

        return false;
    }
}

export const offlineManager = OfflineManager.getInstance();

// Utility functions
export function isOnline(): boolean {
    return offlineManager.isOnline();
}

export function addOfflineTransaction(transaction: Omit<OfflineTransaction, 'id' | 'timestamp' | 'status'>): string {
    return offlineManager.addOfflineTransaction(transaction);
}

export function getOfflineStatus() {
    return offlineManager.getOfflineStatus();
}

export function syncOfflineTransactions(): Promise<void> {
    return offlineManager.syncOfflineTransactions();
}

export function generateOfflineQRData(amount: number, currency: string, merchantId: string): string {
    return offlineManager.generateOfflineQRData(amount, currency, merchantId);
}

export function processOfflinePayment(reference: string, transactionId: string): boolean {
    return offlineManager.processOfflinePayment(reference, transactionId);
}
