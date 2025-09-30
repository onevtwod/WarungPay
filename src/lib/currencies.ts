import { PublicKey } from '@solana/web3.js';

export interface Currency {
    symbol: string;
    name: string;
    mint: string;
    decimals: number;
    icon: string;
    color: string;
    isStablecoin: boolean;
}

export const SUPPORTED_CURRENCIES: Record<string, Currency> = {
    USDC: {
        symbol: 'USDC',
        name: 'USD Coin',
        mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
        decimals: 6,
        icon: '💵',
        color: '#2775CA',
        isStablecoin: true
    },
    USDT: {
        symbol: 'USDT',
        name: 'Tether USD',
        mint: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
        decimals: 6,
        icon: '🪙',
        color: '#26A17B',
        isStablecoin: true
    },
    DAI: {
        symbol: 'DAI',
        name: 'Dai Stablecoin',
        mint: 'EjmyN6qEC1Tf1JxiK1s9cVweNnKUQa81rLQVxZDoP9Nd',
        decimals: 6,
        icon: '🟡',
        color: '#F5AC37',
        isStablecoin: true
    }
};

export const DEFAULT_CURRENCY = 'USDC';

export function getCurrencyBySymbol(symbol: string): Currency | null {
    return SUPPORTED_CURRENCIES[symbol.toUpperCase()] || null;
}

export function getCurrencyByMint(mint: string): Currency | null {
    return Object.values(SUPPORTED_CURRENCIES).find(currency => currency.mint === mint) || null;
}

export function getAllCurrencies(): Currency[] {
    return Object.values(SUPPORTED_CURRENCIES);
}

export function getStablecoins(): Currency[] {
    return Object.values(SUPPORTED_CURRENCIES).filter(currency => currency.isStablecoin);
}

export function isValidCurrency(symbol: string): boolean {
    return symbol.toUpperCase() in SUPPORTED_CURRENCIES;
}

export function formatCurrencyAmount(amount: number, currency: Currency): string {
    const formattedAmount = amount.toFixed(currency.decimals);
    return `${formattedAmount} ${currency.symbol}`;
}

export function convertAmount(amount: number, fromCurrency: Currency, toCurrency: Currency, exchangeRate: number): number {
    // For stablecoins, we assume 1:1 conversion for simplicity
    // In a real implementation, you would use actual exchange rates
    if (fromCurrency.isStablecoin && toCurrency.isStablecoin) {
        return amount;
    }

    // Handle different decimal places
    const fromAmount = amount * Math.pow(10, fromCurrency.decimals);
    const convertedAmount = fromAmount * exchangeRate;
    return convertedAmount / Math.pow(10, toCurrency.decimals);
}
