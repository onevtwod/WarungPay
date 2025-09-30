// Application configuration management
export const config = {
    // Supabase
    supabase: {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
        anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    },

    // Solana
    solana: {
        rpcUrl: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
        usdcMint: process.env.NEXT_PUBLIC_USDC_MINT || 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    },

    // Application
    app: {
        baseUrl: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000',
        environment: process.env.NODE_ENV || 'development',
        debugMode: process.env.NEXT_PUBLIC_DEBUG_MODE === 'true',
    },

    // Payment monitoring
    payment: {
        timeoutMs: parseInt(process.env.PAYMENT_TIMEOUT_MS || '300000'), // 5 minutes
        checkIntervalMs: parseInt(process.env.PAYMENT_CHECK_INTERVAL_MS || '2000'), // 2 seconds
    },

    // Security
    security: {
        jwtSecret: process.env.JWT_SECRET || 'your-jwt-secret-key',
        apiRateLimit: parseInt(process.env.API_RATE_LIMIT || '100'),
        corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    },
} as const;

// Validation function
export function validateConfig(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Required environment variables
    if (!config.supabase.url) {
        errors.push('NEXT_PUBLIC_SUPABASE_URL is required');
    }

    if (!config.supabase.anonKey) {
        errors.push('NEXT_PUBLIC_SUPABASE_ANON_KEY is required');
    }

    // Validate URLs
    try {
        if (config.supabase.url) {
            new URL(config.supabase.url);
        }
    } catch {
        errors.push('NEXT_PUBLIC_SUPABASE_URL must be a valid URL');
    }

    try {
        new URL(config.app.baseUrl);
    } catch {
        errors.push('NEXT_PUBLIC_BASE_URL must be a valid URL');
    }

    // Validate numeric values
    if (config.payment.timeoutMs <= 0) {
        errors.push('PAYMENT_TIMEOUT_MS must be a positive number');
    }

    if (config.payment.checkIntervalMs <= 0) {
        errors.push('PAYMENT_CHECK_INTERVAL_MS must be a positive number');
    }

    if (config.security.apiRateLimit <= 0) {
        errors.push('API_RATE_LIMIT must be a positive number');
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
}

// Log configuration status (only in development)
if (config.app.debugMode && config.app.environment === 'development') {
    const validation = validateConfig();
    if (validation.isValid) {
        console.log('✅ Configuration is valid');
    } else {
        console.warn('⚠️ Configuration issues:', validation.errors);
    }
}
