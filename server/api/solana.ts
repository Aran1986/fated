// @ts-nocheck
import { Router } from "express";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { encodeURL, findReference, validateTransfer } from "@solana/pay";
import BigNumber from "bignumber.js";

export const solanaRouter = Router();

const USDC_MINT_ADDRESS = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

// Quick mapping for SOL prices (in reality, fetch from an oracle)
const SOL_PRICE_USD = 150; 

function getMerchantWallet() {
  const wallet = process.env.MERCHANT_WALLET;
  if (!wallet) throw new Error("MERCHANT_WALLET is not configured");
  return new PublicKey(wallet);
}

function getConnection() {
  const endpoint = process.env.SOLANA_RPC || "https://api.mainnet-beta.solana.com";
  return new Connection(endpoint, "confirmed");
}

function getSplTokenForType(tokenType: string): PublicKey | undefined | "NOT_READY" {
  if (tokenType === "USDC") return new PublicKey(USDC_MINT_ADDRESS);
  if (tokenType === "SOL") return undefined;
  
  if (tokenType === "ARP_CASH") {
    const mint = process.env.ARP_CASH_MINT;
    if (!mint || mint.includes("placeholder")) return "NOT_READY";
    try { return new PublicKey(mint); } catch { return "NOT_READY"; }
  }
  
  if (tokenType === "ARP_GOLD") {
    const mint = process.env.ARP_GOLD_MINT;
    if (!mint || mint.includes("placeholder")) return "NOT_READY";
    try { return new PublicKey(mint); } catch { return "NOT_READY"; }
  }
  
  throw new Error("Invalid token type");
}

solanaRouter.post("/create-tx", async (req, res) => {
  try {
    const { userId, amountInUSD, tokenType } = req.body;

    if (!userId || !amountInUSD || !tokenType) {
      return res.status(400).json({ error: "Missing required parameters" });
    }

    const splTokenResult = getSplTokenForType(tokenType);
    if (splTokenResult === "NOT_READY") {
      return res.status(400).json({ 
        warning: "ARPAPED Token Pool is initializing on-chain. Please use USDC/SOL for now." 
      });
    }

    const splToken = splTokenResult as PublicKey | undefined;
    const recipient = getMerchantWallet();

    const reference = Keypair.generate().publicKey;

    let amount: BigNumber;
    if (tokenType === "SOL") {
      amount = new BigNumber(amountInUSD).dividedBy(SOL_PRICE_USD);
    } else if (tokenType === "ARP_GOLD") {
      // Assuming ARP Gold is priced exactly like SOL for the sake of example if no oracle exists
      amount = new BigNumber(amountInUSD).dividedBy(SOL_PRICE_USD);
    } else {
      // USDC and ARP_CASH are 1:1 USD pegs
      amount = new BigNumber(amountInUSD);
    }

    const label = "Vessel App Stardust";
    const message = `Top up for user ${userId}`;

    const url = encodeURL({
      recipient,
      amount: amount as any,
      splToken,
      reference,
      label,
      message,
    });

    res.json({
      url: url.toString(),
      reference: reference.toBase58(),
    });
  } catch (error: any) {
    console.error("Error creating Solana Pay TX:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

solanaRouter.post("/verify-tx", async (req, res) => {
  try {
    const { reference, tokenType, amountInUSD, userId } = req.body;

    if (!reference || !tokenType || !amountInUSD || !userId) {
      return res.status(400).json({ error: "Missing required parameters" });
    }

    const splTokenResult = getSplTokenForType(tokenType);
    if (splTokenResult === "NOT_READY") {
      return res.status(400).json({ error: "Token not configured" });
    }

    const splToken = splTokenResult as PublicKey | undefined;
    const recipient = getMerchantWallet();
    const referenceKey = new PublicKey(reference);
    const connection = getConnection();
    
    const signatureInfo = await findReference(connection, referenceKey, { finality: "confirmed" });
    
    let amount: BigNumber;
    if (tokenType === "SOL" || tokenType === "ARP_GOLD") {
      amount = new BigNumber(amountInUSD).dividedBy(SOL_PRICE_USD);
    } else {
      amount = new BigNumber(amountInUSD);
    }

    await validateTransfer(
      connection,
      signatureInfo.signature,
      {
        recipient,
        amount: amount as any,
        splToken,
        reference: referenceKey,
      },
      { commitment: "confirmed" }
    );

    // UPDATE DATABASE HERE: Increase User Balance
    // Example: await db.query(`INSERT INTO transactions (user_id, amount_usd, token_type, reference) VALUES (?, ?, ?, ?)`, [userId, amountInUSD, tokenType, reference])

    res.json({ success: true, message: "Payment verified successfully" });
  } catch (error: any) {
    console.error("Error verifying Solana Pay RX:", error);
    res.status(400).json({ error: error.message || "Verification failed" });
  }
});
