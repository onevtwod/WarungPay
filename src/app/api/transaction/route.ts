import { NextRequest, NextResponse } from 'next/server';
import { createTransferInstruction, getAssociatedTokenAddress } from '@solana/spl-token';
import { Connection, PublicKey, Transaction, TransactionInstruction } from '@solana/web3.js';

// USDC mint address on Solana mainnet
const USDC_MINT = new PublicKey('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');

// Solana RPC endpoint (using public endpoint for demo, should use dedicated RPC in production)
const connection = new Connection(
  process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  'confirmed'
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const amount = searchParams.get('amount');
    const recipient = searchParams.get('recipient');
    const reference = searchParams.get('reference');
    // const label = searchParams.get('label') || 'WarungPay';
    // const message = searchParams.get('message') || 'Payment via WarungPay';

    if (!amount || !recipient || !reference) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    const recipientPublicKey = new PublicKey(recipient);
    const amountFloat = parseFloat(amount);

    if (amountFloat <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      );
    }

    // Get the associated token address for USDC for the recipient
    const recipientTokenAccount = await getAssociatedTokenAddress(
      USDC_MINT,
      recipientPublicKey
    );

    // Create the transfer instruction
    const transferInstruction = createTransferInstruction(
      // Source token account (will be filled by the wallet)
      new PublicKey('11111111111111111111111111111111'), // Placeholder, wallet will replace
      recipientTokenAccount,
      // Owner (will be filled by the wallet)
      new PublicKey('11111111111111111111111111111111'), // Placeholder, wallet will replace
      // Amount in smallest unit (USDC has 6 decimals)
      Math.floor(amountFloat * 1_000_000)
    );

    // Create the transaction
    const transaction = new Transaction();
    transaction.add(transferInstruction);

    // Add reference as a memo instruction for tracking
    const memoInstruction = new TransactionInstruction({
      keys: [],
      programId: new PublicKey('MemoSq4gqABAXKb96qnH8TysKcWfC85B2q2'),
      data: Buffer.from(reference, 'utf8'),
    });
    transaction.add(memoInstruction);

    // Serialize the transaction
    const serializedTransaction = transaction.serialize({
      requireAllSignatures: false,
      verifySignatures: false,
    });

    return new NextResponse(new Uint8Array(serializedTransaction), {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Length': serializedTransaction.length.toString(),
      },
    });
  } catch (error) {
    console.error('Transaction creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create transaction' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { account, signature } = body;

    if (!account || !signature) {
      return NextResponse.json(
        { error: 'Missing account or signature' },
        { status: 400 }
      );
    }

    // For now, we'll do basic validation
    // In production, you would implement proper transaction validation
    try {
      const transaction = await connection.getTransaction(signature);
      if (!transaction) {
        return NextResponse.json(
          { error: 'Transaction not found' },
          { status: 400 }
        );
      }
    } catch {
      return NextResponse.json(
        { error: 'Transaction validation failed' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      signature,
      account,
    });
  } catch (error) {
    console.error('Transaction validation error:', error);
    return NextResponse.json(
      { error: 'Transaction validation failed' },
      { status: 500 }
    );
  }
}
