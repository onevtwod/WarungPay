import { PublicKey } from '@solana/web3.js';

/**
 * Validates if a string is a valid Solana public key
 */
export function isValidSolanaAddress(address: string): boolean {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
}

/**
 * Generates a unique reference for transactions
 */
export function generateTransactionReference(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `wp_${timestamp}_${random}`;
}

/**
 * Formats USDC amount to proper decimal places
 */
export function formatUsdcAmount(amount: number): number {
  return Math.round(amount * 1_000_000) / 1_000_000;
}

/**
 * Converts MYR to USDC using exchange rate
 */
export function convertMyrToUsdc(myrAmount: number, exchangeRate: number): number {
  return formatUsdcAmount(myrAmount * exchangeRate);
}

/**
 * Converts USDC to MYR using exchange rate
 */
export function convertUsdcToMyr(usdcAmount: number, exchangeRate: number): number {
  return Math.round((usdcAmount / exchangeRate) * 100) / 100;
}

/**
 * Default merchant wallet for demo purposes
 * In production, this would be stored in user's profile
 */
export const DEMO_MERCHANT_WALLET = '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM';
