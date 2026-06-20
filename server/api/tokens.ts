import { Router } from 'express';
import { TokenService } from '../services/TokenService';
import { getDb } from '../db/postgres';

export const tokenRouter = Router();

// Middleware to extract user ID (mock for prototype)
const getUserId = (req: any) => {
    return req.headers['x-user-id'] || req.body.userId || 'guest_user';
};

tokenRouter.get('/balance', async (req, res) => {
    const userId = getUserId(req);
    const db = getDb();
    
    if (db) {
        try {
            const result = await db.query(
                "SELECT balance FROM tokenomics_wallets WHERE global_user_id = $1",
                [userId]
            );
            if (result.rows.length > 0) {
                return res.json({ balance: result.rows[0].balance });
            } else {
                // Return default/airdrop balance for new users
                return res.json({ balance: 150 });
            }
        } catch (e: any) {
            console.error("Balance fetch error:", e);
            return res.status(500).json({ error: "Database error" });
        }
    }

    // Fallback to in-memory if DB fails or lacks config
    const balance = TokenService.getBalance(userId);
    res.json({ balance });
});

tokenRouter.get('/ledger', (req, res) => {
    const userId = getUserId(req);
    const ledger = TokenService.getLedger(userId);
    res.json({ ledger });
});

tokenRouter.post('/onboard', (req, res) => {
    const userId = getUserId(req);
    try {
        const tx = TokenService.processOnboarding(userId);
        res.json({ success: true, transaction: tx, balance: TokenService.getBalance(userId) });
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});

tokenRouter.post('/referral/invite', (req, res) => {
    const { inviterId, inviteeId } = req.body;
    if (!inviterId || !inviteeId) return res.status(400).json({ error: "Missing inviterId or inviteeId" });
    try {
        TokenService.processReferralInvite(inviterId, inviteeId);
        res.json({ success: true });
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});

tokenRouter.post('/referral/purchase', (req, res) => {
    const { inviterId, purchaseAmountUsd } = req.body;
    if (!inviterId || !purchaseAmountUsd) return res.status(400).json({ error: "Missing inviterId or purchaseAmountUsd" });
    try {
        TokenService.processReferralPurchase(inviterId, purchaseAmountUsd);
        res.json({ success: true });
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});

tokenRouter.post('/mine/youtube', (req, res) => {
    const userId = getUserId(req);
    const { views } = req.body;
    if (views === undefined) return res.status(400).json({ error: "Missing views" });
    try {
        const tx = TokenService.evaluateYouTubeContent(userId, views);
        res.json({ success: true, transaction: tx, balance: TokenService.getBalance(userId) });
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});

tokenRouter.post('/mine/shortform', (req, res) => {
    const userId = getUserId(req);
    const { views } = req.body;
    if (views === undefined) return res.status(400).json({ error: "Missing views" });
    try {
        const tx = TokenService.evaluateShortForm(userId, views);
        res.json({ success: true, transaction: tx, balance: TokenService.getBalance(userId) });
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});

tokenRouter.post('/share', (req, res) => {
    const userId = getUserId(req);
    try {
        const tx = TokenService.processSocialShare(userId);
        res.json({ success: true, transaction: tx, balance: TokenService.getBalance(userId) });
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});
