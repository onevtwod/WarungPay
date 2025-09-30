-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create merchants table
CREATE TABLE IF NOT EXISTS merchants (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    wallet_address TEXT NOT NULL UNIQUE,
    business_name TEXT,
    business_type TEXT,
    phone_number TEXT,
    email TEXT,
    location TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    transaction_id TEXT NOT NULL UNIQUE,
    reference TEXT NOT NULL UNIQUE,
    myr_amount DECIMAL(10,2) NOT NULL,
    usdc_amount DECIMAL(18,6) NOT NULL,
    exchange_rate DECIMAL(10,6) NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
    customer_wallet TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_merchants_wallet_address ON merchants(wallet_address);
CREATE INDEX IF NOT EXISTS idx_merchants_is_active ON merchants(is_active);
CREATE INDEX IF NOT EXISTS idx_transactions_merchant_id ON transactions(merchant_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_transactions_reference ON transactions(reference);
CREATE INDEX IF NOT EXISTS idx_transactions_transaction_id ON transactions(transaction_id);

-- Enable Row Level Security
ALTER TABLE merchants ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Create policies for merchants table
CREATE POLICY "Users can view their own merchant profile" ON merchants
    FOR SELECT USING (auth.jwt() ->> 'sub' = wallet_address);

CREATE POLICY "Users can insert their own merchant profile" ON merchants
    FOR INSERT WITH CHECK (auth.jwt() ->> 'sub' = wallet_address);

CREATE POLICY "Users can update their own merchant profile" ON merchants
    FOR UPDATE USING (auth.jwt() ->> 'sub' = wallet_address);

-- Create policies for transactions table
CREATE POLICY "Merchants can view their own transactions" ON transactions
    FOR SELECT USING (
        merchant_id IN (
            SELECT id FROM merchants WHERE wallet_address = auth.jwt() ->> 'sub'
        )
    );

CREATE POLICY "Merchants can insert their own transactions" ON transactions
    FOR INSERT WITH CHECK (
        merchant_id IN (
            SELECT id FROM merchants WHERE wallet_address = auth.jwt() ->> 'sub'
        )
    );

CREATE POLICY "Merchants can update their own transactions" ON transactions
    FOR UPDATE USING (
        merchant_id IN (
            SELECT id FROM merchants WHERE wallet_address = auth.jwt() ->> 'sub'
        )
    );

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_merchants_updated_at BEFORE UPDATE ON merchants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to get merchant statistics
CREATE OR REPLACE FUNCTION get_merchant_stats(p_merchant_id UUID, p_period TEXT DEFAULT 'day')
RETURNS TABLE (
    total_myr DECIMAL(10,2),
    total_usdc DECIMAL(18,6),
    transaction_count BIGINT,
    avg_transaction_myr DECIMAL(10,2)
) AS $$
DECLARE
    start_date TIMESTAMP WITH TIME ZONE;
BEGIN
    -- Calculate start date based on period
    CASE p_period
        WHEN 'day' THEN start_date := date_trunc('day', NOW());
        WHEN 'week' THEN start_date := NOW() - INTERVAL '7 days';
        WHEN 'month' THEN start_date := date_trunc('month', NOW());
        ELSE start_date := date_trunc('day', NOW());
    END CASE;

    RETURN QUERY
    SELECT 
        COALESCE(SUM(t.myr_amount), 0) as total_myr,
        COALESCE(SUM(t.usdc_amount), 0) as total_usdc,
        COUNT(t.id) as transaction_count,
        COALESCE(AVG(t.myr_amount), 0) as avg_transaction_myr
    FROM transactions t
    WHERE t.merchant_id = p_merchant_id
        AND t.status = 'completed'
        AND t.created_at >= start_date;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_merchant_stats(UUID, TEXT) TO anon, authenticated;

-- Insert some sample data for testing (optional)
-- INSERT INTO merchants (wallet_address, business_name, business_type, location) VALUES
-- ('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', 'Demo Warung', 'Food Stall', 'Kuala Lumpur, Malaysia');

-- Enable realtime for tables
ALTER PUBLICATION supabase_realtime ADD TABLE transactions;
