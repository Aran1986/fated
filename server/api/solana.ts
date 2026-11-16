import { Router } from 'express';
import { Keypair, PublicKey, Connection } from '@solana/web3.js';
import { encodeURL, findReference, FindReferenceError } from '@solana/pay';
import BigNumber from 'bignumber.js';

export const solanaRouter = Router();

const SOL_PRICE_USD_ESTIMATE = 150;

solanaRouter.post('/create-tx', async (req, res) => {
  try {
    const { amountInUSD, tokenType } = req.body || {};
    const usdAmount = Number(amountInUSD);

    if (!usdAmount || usdAmount <= 0) {
      return res.status(400).json({ error: 'Invalid payment amount.' });
    }

    const merchantWallet = process.env.MERCHANT_WALLET;
    if (!merchantWallet) {
      return res.json({
        warning: 'Merchant Solana wallet is not configured on the server yet.'
      });
    }

    let recipient: PublicKey;
    try {
      recipient = new PublicKey(merchantWallet);
    } catch {
      return res.json({
        warning: 'Configured MERCHANT_WALLET is not a valid Solana public key.'
      });
    }

    const referenceKeypair = Keypair.generate();
    const reference = referenceKeypair.publicKey;

    let amount: BigNumber;
    let splToken: PublicKey | undefined;

    if (tokenType === 'SOL') {
      amount = new BigNumber((usdAmount / SOL_PRICE_USD_ESTIMATE).toFixed(6));
    } else if (tokenType === 'ARP_CASH') {
      amount = new BigNumber(usdAmount.toFixed(2));
      const mint = process.env.ARP_CASH_MINT;
      if (!mint) {
        return res.json({ warning: 'ARP Cash (aUSD) token mint is not configured yet.' });
      }
      splToken = new PublicKey(mint);
    } else if (tokenType === 'ARP_GOLD') {
      amount = new BigNumber((usdAmount / 2).toFixed(4));
      const mint = process.env.ARP_GOLD_MINT;
      if (!mint) {
        return res.json({ warning: 'ARP Gold (ARPG) token mint is not configured yet.' });
      }
      splToken = new PublicKey(mint);
    } else {
      // Default USDC (mainnet mint)
      amount = new BigNumber(usdAmount.toFixed(2));
      splToken = new PublicKey('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
    }

    const url = encodeURL({
      recipient,
      amount: amount as any,
      splToken,
      reference,
      label: 'Astra Matcher',
      message: `Ecosystem Purchase ($${usdAmount.toFixed(2)})`
    });

    return res.json({
      url: url.toString(),
      reference: reference.toBase58()
    });
  } catch (err: any) {
    console.error('Solana create-tx error:', err);
    return res.status(500).json({ error: err?.message || 'Failed to create Solana payment request.' });
  }
});

solanaRouter.post('/verify-tx', async (req, res) => {
  try {
    const { reference } = req.body || {};
    if (!reference) {
      return res.status(400).json({ success: false, error: 'Missing reference key.' });
    }

    const rpcUrl = process.env.SOLANA_RPC || 'https://api.mainnet-beta.solana.com';
    const connection = new Connection(rpcUrl, 'confirmed');
    const referencePubkey = new PublicKey(reference);

    try {
      const signatureInfo = await findReference(connection, referencePubkey, { finality: 'confirmed' });
      return res.json({ success: true, signature: signatureInfo.signature });
    } catch (e) {
      if (e instanceof FindReferenceError) {
        return res.json({ success: false, status: 'pending' });
      }
      throw e;
    }
  } catch (err: any) {
    console.error('Solana verify-tx error:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Verification failed.' });
  }
});
