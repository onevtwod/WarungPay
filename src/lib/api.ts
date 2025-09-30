interface PriceData {
  myr: number;
  usdc: number;
  rate: number;
  timestamp: number;
}

interface QRCodeResponse {
  qrCodeUrl: string;
  usdcAmount: number;
  myrAmount: number;
  reference: string;
  merchantWallet: string;
}

interface GenerateQRRequest {
  amount: number;
  merchantWallet: string;
  reference?: string;
}

/**
 * Fetches current MYR to USDC exchange rate
 */
export async function fetchExchangeRate(): Promise<PriceData> {
  try {
    const response = await fetch('/api/price');
    if (!response.ok) {
      throw new Error('Failed to fetch exchange rate');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching exchange rate:', error);
    // Return fallback rate
    return {
      myr: 4.72,
      usdc: 1,
      rate: 0.2118,
      timestamp: Date.now()
    };
  }
}

/**
 * Generates a QR code for payment
 */
export async function generateQRCode(request: GenerateQRRequest): Promise<QRCodeResponse> {
  try {
    const response = await fetch('/api/generate-qr', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate QR code');
    }

    return await response.json();
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw error;
  }
}

/**
 * Validates a transaction signature
 */
export async function validateTransaction(signature: string, account: string): Promise<boolean> {
  try {
    const response = await fetch('/api/transaction', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ signature, account }),
    });

    if (!response.ok) {
      return false;
    }

    const result = await response.json();
    return result.success === true;
  } catch (error) {
    console.error('Error validating transaction:', error);
    return false;
  }
}


