import { supabase } from './supabase';

export interface AccountingProvider {
    id: string;
    name: string;
    type: 'quickbooks' | 'xero' | 'wave' | 'freshbooks';
    api_endpoint: string;
    auth_url: string;
    token_url: string;
    scopes: string[];
    is_active: boolean;
}

export interface MerchantAccountingConfig {
    id: string;
    merchant_id: string;
    provider_id: string;
    access_token: string;
    refresh_token: string;
    token_expires_at: string;
    company_id: string;
    company_name: string;
    sync_enabled: boolean;
    auto_sync: boolean;
    sync_frequency: 'realtime' | 'hourly' | 'daily' | 'weekly';
    last_sync_at?: string;
    created_at: string;
    updated_at: string;
}

export interface AccountingTransaction {
    id: string;
    merchant_id: string;
    warungpay_transaction_id: string;
    accounting_transaction_id: string;
    provider: string;
    amount: number;
    currency: string;
    description: string;
    account_code: string;
    sync_status: 'pending' | 'synced' | 'failed' | 'cancelled';
    sync_error?: string;
    created_at: string;
    synced_at?: string;
}

export interface ChartOfAccounts {
    account_id: string;
    account_code: string;
    account_name: string;
    account_type: 'income' | 'expense' | 'asset' | 'liability' | 'equity';
    parent_account_id?: string;
    is_active: boolean;
}

export class AccountingIntegrationService {
    private static readonly PROVIDERS: AccountingProvider[] = [
        {
            id: 'quickbooks',
            name: 'QuickBooks Online',
            type: 'quickbooks',
            api_endpoint: 'https://sandbox-quickbooks.api.intuit.com',
            auth_url: 'https://appcenter.intuit.com/connect/oauth2',
            token_url: 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer',
            scopes: ['com.intuit.quickbooks.accounting'],
            is_active: true
        },
        {
            id: 'xero',
            name: 'Xero',
            type: 'xero',
            api_endpoint: 'https://api.xero.com',
            auth_url: 'https://login.xero.com/identity/connect/authorize',
            token_url: 'https://identity.xero.com/connect/token',
            scopes: ['accounting.transactions', 'accounting.settings'],
            is_active: true
        }
    ];

    static async getProviders(): Promise<AccountingProvider[]> {
        return this.PROVIDERS.filter(provider => provider.is_active);
    }

    static async getProvider(providerId: string): Promise<AccountingProvider | null> {
        return this.PROVIDERS.find(provider => provider.id === providerId) || null;
    }

    static async getMerchantConfig(merchantId: string): Promise<MerchantAccountingConfig | null> {
        try {
            const { data, error } = await supabase
                .from('merchant_accounting_configs')
                .select('*')
                .eq('merchant_id', merchantId)
                .single();

            if (error && error.code !== 'PGRST116') {
                throw error;
            }

            return data;
        } catch (error) {
            console.error('Error fetching merchant accounting config:', error);
            return null;
        }
    }

    static async connectProvider(
        merchantId: string,
        providerId: string,
        authCode: string,
        companyId: string,
        companyName: string
    ): Promise<MerchantAccountingConfig> {
        try {
            const provider = await this.getProvider(providerId);
            if (!provider) {
                throw new Error('Invalid provider');
            }

            // Exchange auth code for tokens
            const tokens = await this.exchangeAuthCode(provider, authCode);

            const config: Omit<MerchantAccountingConfig, 'id'> = {
                merchant_id: merchantId,
                provider_id: providerId,
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token,
                token_expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
                company_id: companyId,
                company_name: companyName,
                sync_enabled: true,
                auto_sync: true,
                sync_frequency: 'daily',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from('merchant_accounting_configs')
                .upsert(config)
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error connecting accounting provider:', error);
            throw error;
        }
    }

    private static async exchangeAuthCode(
        provider: AccountingProvider,
        authCode: string
    ): Promise<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
    }> {
        // This would make actual API calls to the accounting provider
        // For demo purposes, we'll return mock tokens
        return {
            access_token: `mock_access_token_${Date.now()}`,
            refresh_token: `mock_refresh_token_${Date.now()}`,
            expires_in: 3600
        };
    }

    static async refreshAccessToken(config: MerchantAccountingConfig): Promise<string> {
        try {
            const provider = await this.getProvider(config.provider_id);
            if (!provider) {
                throw new Error('Provider not found');
            }

            // Make API call to refresh token
            const newTokens = await this.refreshToken(provider, config.refresh_token);

            // Update config with new tokens
            const { error } = await supabase
                .from('merchant_accounting_configs')
                .update({
                    access_token: newTokens.access_token,
                    refresh_token: newTokens.refresh_token,
                    token_expires_at: new Date(Date.now() + newTokens.expires_in * 1000).toISOString(),
                    updated_at: new Date().toISOString()
                })
                .eq('id', config.id);

            if (error) throw error;

            return newTokens.access_token;
        } catch (error) {
            console.error('Error refreshing access token:', error);
            throw error;
        }
    }

    private static async refreshToken(
        provider: AccountingProvider,
        refreshToken: string
    ): Promise<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
    }> {
        // Mock implementation - in real app, make actual API call
        return {
            access_token: `refreshed_access_token_${Date.now()}`,
            refresh_token: `refreshed_refresh_token_${Date.now()}`,
            expires_in: 3600
        };
    }

    static async getChartOfAccounts(merchantId: string): Promise<ChartOfAccounts[]> {
        try {
            const config = await this.getMerchantConfig(merchantId);
            if (!config) {
                throw new Error('No accounting configuration found');
            }

            // Make API call to get chart of accounts
            const accounts = await this.fetchChartOfAccounts(config);

            return accounts;
        } catch (error) {
            console.error('Error fetching chart of accounts:', error);
            return [];
        }
    }

    private static async fetchChartOfAccounts(config: MerchantAccountingConfig): Promise<ChartOfAccounts[]> {
        // Mock implementation - in real app, make actual API call
        return [
            {
                account_id: '1',
                account_code: '4000',
                account_name: 'Sales Revenue',
                account_type: 'income',
                is_active: true
            },
            {
                account_id: '2',
                account_code: '5000',
                account_name: 'Cost of Goods Sold',
                account_type: 'expense',
                is_active: true
            },
            {
                account_id: '3',
                account_code: '1000',
                account_name: 'Cash at Bank',
                account_type: 'asset',
                is_active: true
            },
            {
                account_id: '4',
                account_code: '6000',
                account_name: 'Payment Processing Fees',
                account_type: 'expense',
                is_active: true
            }
        ];
    }

    static async syncTransaction(
        merchantId: string,
        transactionId: string,
        amount: number,
        description: string,
        accountCode: string = '4000' // Default to Sales Revenue
    ): Promise<AccountingTransaction> {
        try {
            const config = await this.getMerchantConfig(merchantId);
            if (!config) {
                throw new Error('No accounting configuration found');
            }

            // Check if token needs refresh
            if (new Date(config.token_expires_at) <= new Date()) {
                await this.refreshAccessToken(config);
            }

            // Create transaction in accounting system
            const accountingTransactionId = await this.createAccountingTransaction(
                config,
                amount,
                description,
                accountCode
            );

            // Record sync in database
            const syncRecord: Omit<AccountingTransaction, 'id'> = {
                merchant_id: merchantId,
                warungpay_transaction_id: transactionId,
                accounting_transaction_id: accountingTransactionId,
                provider: config.provider_id,
                amount,
                currency: 'MYR',
                description,
                account_code: accountCode,
                sync_status: 'synced',
                created_at: new Date().toISOString(),
                synced_at: new Date().toISOString()
            };

            const { data, error } = await supabase
                .from('accounting_transactions')
                .insert(syncRecord)
                .select()
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            console.error('Error syncing transaction:', error);

            // Record failed sync
            const failedSync: Omit<AccountingTransaction, 'id'> = {
                merchant_id: merchantId,
                warungpay_transaction_id: transactionId,
                accounting_transaction_id: '',
                provider: 'unknown',
                amount,
                currency: 'MYR',
                description,
                account_code: accountCode,
                sync_status: 'failed',
                sync_error: error instanceof Error ? error.message : 'Unknown error',
                created_at: new Date().toISOString()
            };

            await supabase
                .from('accounting_transactions')
                .insert(failedSync);

            throw error;
        }
    }

    private static async createAccountingTransaction(
        config: MerchantAccountingConfig,
        amount: number,
        description: string,
        accountCode: string
    ): Promise<string> {
        // Mock implementation - in real app, make actual API call to accounting provider
        return `accounting_tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    static async getSyncHistory(merchantId: string, limit: number = 50): Promise<AccountingTransaction[]> {
        try {
            const { data, error } = await supabase
                .from('accounting_transactions')
                .select('*')
                .eq('merchant_id', merchantId)
                .order('created_at', { ascending: false })
                .limit(limit);

            if (error) throw error;

            return data || [];
        } catch (error) {
            console.error('Error fetching sync history:', error);
            return [];
        }
    }

    static async disconnectProvider(merchantId: string): Promise<void> {
        try {
            const { error } = await supabase
                .from('merchant_accounting_configs')
                .delete()
                .eq('merchant_id', merchantId);

            if (error) throw error;
        } catch (error) {
            console.error('Error disconnecting accounting provider:', error);
            throw error;
        }
    }

    static async updateSyncSettings(
        merchantId: string,
        settings: {
            sync_enabled?: boolean;
            auto_sync?: boolean;
            sync_frequency?: 'realtime' | 'hourly' | 'daily' | 'weekly';
        }
    ): Promise<void> {
        try {
            const { error } = await supabase
                .from('merchant_accounting_configs')
                .update({
                    ...settings,
                    updated_at: new Date().toISOString()
                })
                .eq('merchant_id', merchantId);

            if (error) throw error;
        } catch (error) {
            console.error('Error updating sync settings:', error);
            throw error;
        }
    }

    static async bulkSyncTransactions(merchantId: string, transactionIds: string[]): Promise<{
        successful: number;
        failed: number;
        errors: string[];
    }> {
        const results = {
            successful: 0,
            failed: 0,
            errors: [] as string[]
        };

        for (const transactionId of transactionIds) {
            try {
                // Get transaction details
                const { data: transaction, error: txError } = await supabase
                    .from('transactions')
                    .select('*')
                    .eq('id', transactionId)
                    .eq('merchant_id', merchantId)
                    .single();

                if (txError || !transaction) {
                    results.failed++;
                    results.errors.push(`Transaction ${transactionId} not found`);
                    continue;
                }

                // Sync transaction
                await this.syncTransaction(
                    merchantId,
                    transactionId,
                    transaction.myr_amount,
                    `Payment received - ${transaction.reference}`,
                    '4000' // Sales Revenue
                );

                results.successful++;
            } catch (error) {
                results.failed++;
                results.errors.push(`Failed to sync transaction ${transactionId}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        }

        return results;
    }
}
