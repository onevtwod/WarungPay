export const formatCurrency = (amount: number, currency: string = 'MYR'): string => {
    const formatter = new Intl.NumberFormat('en-MY', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    return formatter.format(amount);
};

export const formatUSDC = (amount: number): string => {
    return `${amount.toFixed(4)} USDC`;
};

export const parseAmount = (amountString: string): number => {
    // Remove currency symbols and parse as float
    const cleanAmount = amountString.replace(/[^\d.-]/g, '');
    const parsed = parseFloat(cleanAmount);
    return isNaN(parsed) ? 0 : parsed;
};

export const convertMYRToUSDC = (myrAmount: number, exchangeRate: number): number => {
    return myrAmount * exchangeRate;
};

export const convertUSDCToMYR = (usdcAmount: number, exchangeRate: number): number => {
    return usdcAmount / exchangeRate;
};

export const validateAmount = (amount: number): boolean => {
    return amount > 0 && amount <= 1000000; // Max 1 million
};

export const roundToDecimals = (amount: number, decimals: number = 2): number => {
    return Math.round(amount * Math.pow(10, decimals)) / Math.pow(10, decimals);
};
