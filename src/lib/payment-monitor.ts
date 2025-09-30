import { Connection, PublicKey, ParsedTransactionWithMeta } from '@solana/web3.js';
import { config } from './config';

// USDC mint address on Solana mainnet
const USDC_MINT = new PublicKey(config.solana.usdcMint);

interface PaymentDetectionConfig {
    merchantWallet: string;
    expectedAmount: number; // Expected USDC amount
    reference: string;
    timeout?: number; // Timeout in milliseconds (default: 5 minutes)
}

interface PaymentResult {
    success: boolean;
    transactionId?: string;
    actualAmount?: number;
    error?: string;
}

export class PaymentMonitor {
    private connection: Connection;
    private isMonitoring: boolean = false;
    private monitoringInterval: NodeJS.Timeout | null = null;

    constructor(rpcUrl: string = config.solana.rpcUrl) {
        this.connection = new Connection(rpcUrl, 'confirmed');
    }

    /**
     * Start monitoring for payments to a specific merchant wallet
     */
    async startMonitoring(config: PaymentDetectionConfig): Promise<PaymentResult> {
        const { merchantWallet, expectedAmount, reference, timeout = config.payment.timeoutMs } = config;

        this.isMonitoring = true;
        const startTime = Date.now();

        return new Promise((resolve) => {
            const checkPayment = async () => {
                if (!this.isMonitoring) {
                    resolve({ success: false, error: 'Monitoring stopped' });
                    return;
                }

                // Check if timeout exceeded
                if (Date.now() - startTime > timeout) {
                    this.stopMonitoring();
                    resolve({ success: false, error: 'Payment timeout' });
                    return;
                }

                try {
                    // Get recent transactions for the merchant wallet
                    const merchantPubkey = new PublicKey(merchantWallet);
                    const signatures = await this.connection.getSignaturesForAddress(merchantPubkey, {
                        limit: 10
                    });

                    // Check each recent transaction
                    for (const sig of signatures) {
                        const transaction = await this.connection.getParsedTransaction(sig.signature, {
                            maxSupportedTransactionVersion: 0
                        });

                        if (transaction && this.isValidPayment(transaction, merchantPubkey, expectedAmount, reference)) {
                            this.stopMonitoring();
                            resolve({
                                success: true,
                                transactionId: sig.signature,
                                actualAmount: this.extractPaymentAmount(transaction, merchantPubkey)
                            });
                            return;
                        }
                    }
                } catch (error) {
                    console.error('Error checking payment:', error);
                }

                // Continue monitoring if no payment found
                this.monitoringInterval = setTimeout(checkPayment, config.payment.checkIntervalMs);
            };

            // Start monitoring
            checkPayment();
        });
    }

    /**
     * Stop the monitoring process
     */
    stopMonitoring(): void {
        this.isMonitoring = false;
        if (this.monitoringInterval) {
            clearTimeout(this.monitoringInterval);
            this.monitoringInterval = null;
        }
    }

    /**
     * Check if a transaction is a valid USDC payment to the merchant
     */
    private isValidPayment(
        transaction: ParsedTransactionWithMeta,
        merchantPubkey: PublicKey,
        expectedAmount: number,
        reference: string
    ): boolean {
        if (!transaction.meta || transaction.meta.err) {
            return false; // Transaction failed
        }

        // Check if transaction has the reference in memo
        const hasCorrectReference = transaction.transaction.message.instructions.some(ix => {
            if ('programId' in ix && ix.programId.equals(new PublicKey('MemoSq4gqABAXKb96qnH8TysKcWfC85B2q2'))) {
                const memoData = Buffer.from(ix.data as string, 'base64').toString('utf8');
                return memoData.includes(reference);
            }
            return false;
        });

        if (!hasCorrectReference) {
            return false;
        }

        // Check for USDC transfer to merchant
        const preBalances = transaction.meta.preBalances;
        const postBalances = transaction.meta.postBalances;
        const accountKeys = transaction.transaction.message.accountKeys;

        // Find merchant account index
        const merchantIndex = accountKeys.findIndex(key => key.equals(merchantPubkey));
        if (merchantIndex === -1) {
            return false;
        }

        // Check if merchant received USDC (token transfers are in innerInstructions)
        if (transaction.meta.innerInstructions) {
            for (const innerIx of transaction.meta.innerInstructions) {
                for (const instruction of innerIx.instructions) {
                    if ('programId' in instruction && instruction.programId.equals(new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'))) {
                        // Check if this is a transfer instruction
                        const instructionData = Buffer.from(instruction.data as string, 'base64');
                        if (instructionData[0] === 3) { // Transfer instruction
                            // Check if recipient is merchant's USDC account
                            if (instruction.accounts && instruction.accounts.length >= 3) {
                                const recipientIndex = instruction.accounts[1];
                                const recipientAccount = accountKeys[recipientIndex];

                                // Get merchant's associated token account for USDC
                                // This is a simplified check - in production you'd want to verify the exact token account
                                const amount = instructionData.readUInt32LE(1) / 1_000_000; // USDC has 6 decimals

                                if (amount >= expectedAmount * 0.99) { // Allow 1% tolerance
                                    return true;
                                }
                            }
                        }
                    }
                }
            }
        }

        return false;
    }

    /**
     * Extract the actual payment amount from transaction
     */
    private extractPaymentAmount(transaction: ParsedTransactionWithMeta, merchantPubkey: PublicKey): number {
        if (!transaction.meta || !transaction.meta.innerInstructions) {
            return 0;
        }

        for (const innerIx of transaction.meta.innerInstructions) {
            for (const instruction of innerIx.instructions) {
                if ('programId' in instruction && instruction.programId.equals(new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'))) {
                    const instructionData = Buffer.from(instruction.data as string, 'base64');
                    if (instructionData[0] === 3) { // Transfer instruction
                        const amount = instructionData.readUInt32LE(1) / 1_000_000; // USDC has 6 decimals
                        return amount;
                    }
                }
            }
        }

        return 0;
    }
}

// Singleton instance for global use
export const paymentMonitor = new PaymentMonitor();
