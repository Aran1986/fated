export interface TokenTransaction {
  id: string;
  userId: string;
  amount: number; // positive for earn, negative for spend
  reason: string;
  sourceType: 'onboarding' | 'referral_invite' | 'referral_purchase' | 'youtube_mining' | 'short_form_mining' | 'social_share' | 'purchase' | 'spend';
  createdAt: number;
}

export class TokenService {
    // In-memory ledger for prototype
    private static ledger: TokenTransaction[] = [];
    private static balances: Record<string, number> = {};

    static getBalance(userId: string): number {
        return this.balances[userId] || 0;
    }

    static getLedger(userId: string): TokenTransaction[] {
        return this.ledger.filter(tx => tx.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
    }

    static addTransaction(userId: string, amount: number, reason: string, sourceType: TokenTransaction['sourceType']) {
        const tx: TokenTransaction = {
            id: Math.random().toString(36).substring(2, 9),
            userId,
            amount,
            reason,
            sourceType,
            createdAt: Date.now()
        };
        this.ledger.push(tx);
        this.balances[userId] = (this.balances[userId] || 0) + amount;
        return tx;
    }

    // 1. Welcome/Onboarding Bonus
    static processOnboarding(userId: string) {
        const hasOnboarded = this.ledger.some(t => t.userId === userId && t.sourceType === 'onboarding');
        if (hasOnboarded) throw new Error("User already onboarded");
        
        return this.addTransaction(userId, 2, "Welcome to Astra Matcher (Oracle Onboarding)", "onboarding");
    }

    // 2. Referral System
    static processReferralInvite(inviterId: string, inviteeId: string) {
        // User A (inviter) gets 5 tokens
        this.addTransaction(inviterId, 5, `Referral bonus for inviting user ${inviteeId}`, "referral_invite");
        // User B (invitee) gets 2 tokens
        this.processOnboarding(inviteeId);
    }

    static processReferralPurchase(inviterId: string, purchaseAmountUsd: number) {
        // Revenue share: 10%
        // 1 token = 0.10 USD (so 1 USD = 10 tokens)
        // 10% of purchased tokens = (usd * 10) * 0.10 = usd
        const bonusTokens = Math.floor(purchaseAmountUsd); 
        if (bonusTokens > 0) {
            this.addTransaction(inviterId, bonusTokens, "Revenue share from referral purchase", "referral_purchase");
        }
    }

    // 3. YouTube Content Mining
    static evaluateYouTubeContent(userId: string, views: number) {
        const base = Math.floor(Math.random() * 51) + 100; // 100 to 150
        const performanceBonus = Math.floor(views / 1000) * 10;
        const total = base + performanceBonus;
        return this.addTransaction(userId, total, `YouTube Content Mining (${views} views)`, "youtube_mining");
    }

    // 4. Short-Form Video Mining
    static evaluateShortForm(userId: string, views: number) {
        let total = 20; // base reward
        if (views >= 10000) {
            total += 100; // jackpot
        }
        return this.addTransaction(userId, total, `Short Form Content Mining (${views} views)`, "short_form_mining");
    }

    // 5. Quick Social Sharing
    static processSocialShare(userId: string) {
        const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        const recentShares = this.ledger.filter(t => t.userId === userId && t.sourceType === 'social_share' && t.createdAt > oneWeekAgo);
        
        if (recentShares.length >= 3) {
            throw new Error("Weekly social share limit reached (max 3 per week).");
        }

        return this.addTransaction(userId, 1, "Social share reward (Twitter/IG Story)", "social_share");
    }
}
