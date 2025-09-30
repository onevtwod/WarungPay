-- Business Features Database Schema
-- This extends the existing supabase-schema.sql with business features

-- Subscription Management Tables
CREATE TABLE IF NOT EXISTS subscription_plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'MYR',
    interval TEXT NOT NULL CHECK (interval IN ('monthly', 'yearly')),
    features JSONB NOT NULL DEFAULT '[]',
    limits JSONB NOT NULL DEFAULT '{}',
    is_popular BOOLEAN DEFAULT FALSE,
    is_enterprise BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS merchant_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    plan_id TEXT NOT NULL REFERENCES subscription_plans(id),
    status TEXT NOT NULL CHECK (status IN ('active', 'cancelled', 'past_due', 'unpaid', 'trialing')),
    current_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    trial_end TIMESTAMP WITH TIME ZONE,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS billing_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES merchant_subscriptions(id) ON DELETE SET NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'MYR',
    status TEXT NOT NULL CHECK (status IN ('paid', 'pending', 'failed', 'refunded')),
    payment_method TEXT,
    invoice_url TEXT,
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payment Processing Tables
CREATE TABLE IF NOT EXISTS payment_fees (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('transaction', 'subscription', 'withdrawal', 'currency_conversion')),
    rate DECIMAL(5,4) NOT NULL, -- percentage rate
    fixed_amount DECIMAL(10,2),
    minimum_fee DECIMAL(10,2),
    maximum_fee DECIMAL(10,2),
    currency TEXT NOT NULL DEFAULT 'MYR',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transaction_fees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    fee_type TEXT NOT NULL,
    fee_amount DECIMAL(10,2) NOT NULL,
    fee_currency TEXT NOT NULL DEFAULT 'MYR',
    net_amount DECIMAL(10,2) NOT NULL,
    gross_amount DECIMAL(10,2) NOT NULL,
    fee_breakdown JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS withdrawal_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'MYR',
    destination_wallet TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
    fee_amount DECIMAL(10,2) NOT NULL,
    net_amount DECIMAL(10,2) NOT NULL,
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE
);

-- Accounting Integration Tables
CREATE TABLE IF NOT EXISTS accounting_providers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('quickbooks', 'xero', 'wave', 'freshbooks')),
    api_endpoint TEXT NOT NULL,
    auth_url TEXT NOT NULL,
    token_url TEXT NOT NULL,
    scopes JSONB NOT NULL DEFAULT '[]',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS merchant_accounting_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    provider_id TEXT NOT NULL REFERENCES accounting_providers(id),
    access_token TEXT NOT NULL,
    refresh_token TEXT NOT NULL,
    token_expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    company_id TEXT NOT NULL,
    company_name TEXT NOT NULL,
    sync_enabled BOOLEAN DEFAULT TRUE,
    auto_sync BOOLEAN DEFAULT TRUE,
    sync_frequency TEXT DEFAULT 'daily' CHECK (sync_frequency IN ('realtime', 'hourly', 'daily', 'weekly')),
    last_sync_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(merchant_id, provider_id)
);

CREATE TABLE IF NOT EXISTS accounting_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    warungpay_transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    accounting_transaction_id TEXT NOT NULL,
    provider TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'MYR',
    description TEXT NOT NULL,
    account_code TEXT NOT NULL,
    sync_status TEXT NOT NULL CHECK (sync_status IN ('pending', 'synced', 'failed', 'cancelled')),
    sync_error TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    synced_at TIMESTAMP WITH TIME ZONE
);

-- Reporting Tables
CREATE TABLE IF NOT EXISTS report_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    report_type TEXT NOT NULL CHECK (report_type IN ('sales', 'tax', 'financial', 'inventory', 'custom')),
    name TEXT NOT NULL,
    description TEXT,
    parameters JSONB NOT NULL DEFAULT '{}',
    schedule JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Multi-Store Tables
CREATE TABLE IF NOT EXISTS stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'Malaysia',
    phone TEXT,
    email TEXT,
    timezone TEXT NOT NULL DEFAULT 'Asia/Kuala_Lumpur',
    currency TEXT NOT NULL DEFAULT 'MYR',
    is_active BOOLEAN DEFAULT TRUE,
    settings JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS store_staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL CHECK (role IN ('manager', 'cashier', 'staff')),
    permissions JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Staff Management Tables
CREATE TABLE IF NOT EXISTS staff_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL CHECK (role IN ('owner', 'manager', 'cashier', 'staff')),
    permissions JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(merchant_id, email)
);

CREATE TABLE IF NOT EXISTS staff_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id UUID NOT NULL REFERENCES staff_users(id) ON DELETE CASCADE,
    session_token TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS staff_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id UUID NOT NULL REFERENCES staff_users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    description TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Update existing transactions table to include store_id and processed_by
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES stores(id);
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS processed_by UUID REFERENCES staff_users(id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_merchant_subscriptions_merchant_id ON merchant_subscriptions(merchant_id);
CREATE INDEX IF NOT EXISTS idx_merchant_subscriptions_status ON merchant_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_billing_history_merchant_id ON billing_history(merchant_id);
CREATE INDEX IF NOT EXISTS idx_transaction_fees_transaction_id ON transaction_fees(transaction_id);
CREATE INDEX IF NOT EXISTS idx_withdrawal_requests_merchant_id ON withdrawal_requests(merchant_id);
CREATE INDEX IF NOT EXISTS idx_withdrawal_requests_status ON withdrawal_requests(status);
CREATE INDEX IF NOT EXISTS idx_merchant_accounting_configs_merchant_id ON merchant_accounting_configs(merchant_id);
CREATE INDEX IF NOT EXISTS idx_accounting_transactions_merchant_id ON accounting_transactions(merchant_id);
CREATE INDEX IF NOT EXISTS idx_accounting_transactions_sync_status ON accounting_transactions(sync_status);
CREATE INDEX IF NOT EXISTS idx_report_configs_merchant_id ON report_configs(merchant_id);
CREATE INDEX IF NOT EXISTS idx_stores_merchant_id ON stores(merchant_id);
CREATE INDEX IF NOT EXISTS idx_store_staff_store_id ON store_staff(store_id);
CREATE INDEX IF NOT EXISTS idx_store_staff_merchant_id ON store_staff(merchant_id);
CREATE INDEX IF NOT EXISTS idx_staff_users_merchant_id ON staff_users(merchant_id);
CREATE INDEX IF NOT EXISTS idx_staff_sessions_staff_id ON staff_sessions(staff_id);
CREATE INDEX IF NOT EXISTS idx_staff_sessions_token ON staff_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_staff_activities_staff_id ON staff_activities(staff_id);
CREATE INDEX IF NOT EXISTS idx_transactions_store_id ON transactions(store_id);
CREATE INDEX IF NOT EXISTS idx_transactions_processed_by ON transactions(processed_by);

-- Row Level Security (RLS) Policies
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchant_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE withdrawal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounting_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchant_accounting_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounting_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_activities ENABLE ROW LEVEL SECURITY;

-- RLS Policies for merchant data access
CREATE POLICY "Merchants can view their own subscriptions" ON merchant_subscriptions
    FOR ALL USING (merchant_id = auth.uid()::uuid);

CREATE POLICY "Merchants can view their own billing history" ON billing_history
    FOR ALL USING (merchant_id = auth.uid()::uuid);

CREATE POLICY "Merchants can view their own transaction fees" ON transaction_fees
    FOR ALL USING (transaction_id IN (
        SELECT id FROM transactions WHERE merchant_id = auth.uid()::uuid
    ));

CREATE POLICY "Merchants can manage their own withdrawal requests" ON withdrawal_requests
    FOR ALL USING (merchant_id = auth.uid()::uuid);

CREATE POLICY "Merchants can manage their own accounting configs" ON merchant_accounting_configs
    FOR ALL USING (merchant_id = auth.uid()::uuid);

CREATE POLICY "Merchants can view their own accounting transactions" ON accounting_transactions
    FOR ALL USING (merchant_id = auth.uid()::uuid);

CREATE POLICY "Merchants can manage their own report configs" ON report_configs
    FOR ALL USING (merchant_id = auth.uid()::uuid);

CREATE POLICY "Merchants can manage their own stores" ON stores
    FOR ALL USING (merchant_id = auth.uid()::uuid);

CREATE POLICY "Merchants can manage their own store staff" ON store_staff
    FOR ALL USING (merchant_id = auth.uid()::uuid);

CREATE POLICY "Merchants can manage their own staff users" ON staff_users
    FOR ALL USING (merchant_id = auth.uid()::uuid);

CREATE POLICY "Staff can view their own sessions" ON staff_sessions
    FOR ALL USING (staff_id IN (
        SELECT id FROM staff_users WHERE merchant_id = auth.uid()::uuid
    ));

CREATE POLICY "Staff can view their own activities" ON staff_activities
    FOR ALL USING (staff_id IN (
        SELECT id FROM staff_users WHERE merchant_id = auth.uid()::uuid
    ));

-- Public read access for subscription plans and accounting providers
CREATE POLICY "Anyone can view subscription plans" ON subscription_plans
    FOR SELECT USING (true);

CREATE POLICY "Anyone can view payment fees" ON payment_fees
    FOR SELECT USING (true);

CREATE POLICY "Anyone can view accounting providers" ON accounting_providers
    FOR SELECT USING (true);

-- Insert initial data
INSERT INTO subscription_plans (id, name, description, price, currency, interval, features, limits, is_popular, is_enterprise) VALUES
('free', 'Free', 'Perfect for small businesses getting started', 0, 'MYR', 'monthly', 
 '["Up to 100 transactions/month", "Basic analytics (7 days)", "1 store location", "Email support", "Basic inventory management", "Standard payment processing"]',
 '{"transactionsPerMonth": 100, "maxStores": 1, "maxStaff": 1, "analyticsRetention": 7, "apiCallsPerMonth": 1000, "storageGB": 1}',
 false, false),
('starter', 'Starter', 'Ideal for growing businesses', 29, 'MYR', 'monthly',
 '["Up to 1,000 transactions/month", "Advanced analytics (30 days)", "Up to 3 store locations", "Priority email support", "Advanced inventory management", "Customer management", "Basic reporting"]',
 '{"transactionsPerMonth": 1000, "maxStores": 3, "maxStaff": 5, "analyticsRetention": 30, "apiCallsPerMonth": 10000, "storageGB": 5}',
 false, false),
('professional', 'Professional', 'For established businesses', 79, 'MYR', 'monthly',
 '["Up to 10,000 transactions/month", "Advanced analytics (90 days)", "Up to 10 store locations", "Phone & email support", "Full inventory management", "Customer loyalty programs", "Advanced reporting", "Multi-currency support", "API access"]',
 '{"transactionsPerMonth": 10000, "maxStores": 10, "maxStaff": 20, "analyticsRetention": 90, "apiCallsPerMonth": 50000, "storageGB": 20}',
 true, false),
('enterprise', 'Enterprise', 'For large businesses and chains', 199, 'MYR', 'monthly',
 '["Unlimited transactions", "Advanced analytics (1 year)", "Unlimited store locations", "Dedicated account manager", "Full inventory management", "Advanced customer management", "Custom reporting", "Multi-currency support", "Full API access", "Accounting integration", "Custom integrations", "SLA guarantee"]',
 '{"transactionsPerMonth": -1, "maxStores": -1, "maxStaff": -1, "analyticsRetention": 365, "apiCallsPerMonth": -1, "storageGB": 100}',
 false, true);

INSERT INTO payment_fees (id, type, rate, fixed_amount, minimum_fee, maximum_fee, currency) VALUES
('transaction_fee', 'transaction', 0.025, 0, 0.10, 50.00, 'MYR'),
('subscription_fee', 'subscription', 0, 0, 0, 0, 'MYR'),
('withdrawal_fee', 'withdrawal', 0.01, 2.00, 2.00, 100.00, 'MYR');

INSERT INTO accounting_providers (id, name, type, api_endpoint, auth_url, token_url, scopes) VALUES
('quickbooks', 'QuickBooks Online', 'quickbooks', 'https://sandbox-quickbooks.api.intuit.com', 'https://appcenter.intuit.com/connect/oauth2', 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer', '["com.intuit.quickbooks.accounting"]'),
('xero', 'Xero', 'xero', 'https://api.xero.com', 'https://login.xero.com/identity/connect/authorize', 'https://identity.xero.com/connect/token', '["accounting.transactions", "accounting.settings"]');
