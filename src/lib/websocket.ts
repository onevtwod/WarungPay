import { RealtimeService } from './supabase';

interface PaymentUpdate {
    type: 'payment_received' | 'payment_failed' | 'payment_timeout';
    transactionId: string;
    amount: number;
    usdcAmount: number;
    timestamp: number;
    merchantId: string;
    reference: string;
}

interface WebSocketCallbacks {
    onPaymentReceived?: (update: PaymentUpdate) => void;
    onPaymentFailed?: (update: PaymentUpdate) => void;
    onPaymentTimeout?: (update: PaymentUpdate) => void;
}

export class PaymentWebSocketService {
    private subscriptions: Map<string, any> = new Map();
    private callbacks: WebSocketCallbacks = {};

    constructor(callbacks: WebSocketCallbacks = {}) {
        this.callbacks = callbacks;
    }

    /**
     * Subscribe to real-time payment updates for a merchant
     */
    subscribeToMerchantPayments(merchantId: string) {
        if (this.subscriptions.has(merchantId)) {
            console.log(`Already subscribed to merchant ${merchantId}`);
            return;
        }

        const subscription = RealtimeService.subscribeToMerchantTransactions(
            merchantId,
            (transaction) => {
                this.handleTransactionUpdate(transaction);
            }
        );

        this.subscriptions.set(merchantId, subscription);
        console.log(`Subscribed to real-time updates for merchant ${merchantId}`);
    }

    /**
     * Unsubscribe from merchant payment updates
     */
    unsubscribeFromMerchantPayments(merchantId: string) {
        const subscription = this.subscriptions.get(merchantId);
        if (subscription) {
            RealtimeService.unsubscribeFromChannel(subscription);
            this.subscriptions.delete(merchantId);
            console.log(`Unsubscribed from merchant ${merchantId}`);
        }
    }

    /**
     * Unsubscribe from all payment updates
     */
    unsubscribeAll() {
        this.subscriptions.forEach((subscription, merchantId) => {
            RealtimeService.unsubscribeFromChannel(subscription);
            console.log(`Unsubscribed from merchant ${merchantId}`);
        });
        this.subscriptions.clear();
    }

    /**
     * Handle transaction updates from Supabase realtime
     */
    private handleTransactionUpdate(transaction: any) {
        const update: PaymentUpdate = {
            type: this.mapTransactionStatusToUpdateType(transaction.status),
            transactionId: transaction.transaction_id,
            amount: transaction.myr_amount,
            usdcAmount: transaction.usdc_amount,
            timestamp: new Date(transaction.created_at).getTime(),
            merchantId: transaction.merchant_id,
            reference: transaction.reference
        };

        this.notifyCallbacks(update);
    }

    /**
     * Map transaction status to update type
     */
    private mapTransactionStatusToUpdateType(status: string): PaymentUpdate['type'] {
        switch (status) {
            case 'completed':
                return 'payment_received';
            case 'failed':
                return 'payment_failed';
            case 'cancelled':
                return 'payment_timeout';
            default:
                return 'payment_received';
        }
    }

    /**
     * Notify appropriate callbacks based on update type
     */
    private notifyCallbacks(update: PaymentUpdate) {
        switch (update.type) {
            case 'payment_received':
                this.callbacks.onPaymentReceived?.(update);
                break;
            case 'payment_failed':
                this.callbacks.onPaymentFailed?.(update);
                break;
            case 'payment_timeout':
                this.callbacks.onPaymentTimeout?.(update);
                break;
        }
    }

    /**
     * Update callbacks
     */
    updateCallbacks(newCallbacks: Partial<WebSocketCallbacks>) {
        this.callbacks = { ...this.callbacks, ...newCallbacks };
    }
}

// Singleton instance for global use
let paymentWebSocketService: PaymentWebSocketService | null = null;

export const getPaymentWebSocketService = (callbacks?: WebSocketCallbacks): PaymentWebSocketService => {
    if (!paymentWebSocketService) {
        paymentWebSocketService = new PaymentWebSocketService(callbacks);
    }
    if (callbacks) {
        paymentWebSocketService.updateCallbacks(callbacks);
    }
    return paymentWebSocketService;
};

// Cleanup function for when app unmounts
export const cleanupWebSocketService = () => {
    if (paymentWebSocketService) {
        paymentWebSocketService.unsubscribeAll();
        paymentWebSocketService = null;
    }
};
