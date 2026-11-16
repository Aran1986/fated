import { getDb } from '../db/postgres';

export interface TokenTransaction {
  id: string;
  userId: string;
  amount: number; // positive for earn, negative for spend
  reason: string;
  sourceType: 'onboarding' | 'referral_invite' | 'referral_purchase' | 'youtube_mining' | 'short_form_mining' | 'social_share' | 'purchase' | 'spend';
  createdAt: number;
}

const DEFAULT_STARDUST_BALANCE = 150;

export class TokenService {
  private static ledger: TokenTransaction[] = [];
  private static balances: Record<string, number> = {};

  static getBalance(userId: string): number {
    return this.balances[userId] ?? DEFAULT_STARDUST_BALANCE;
  }

  static async getBalanceAsync(userId: string): Promise<number> {
    const id = userId || 'guest_user';
    const db = getDb();
    if (db) {
      try {
        const result = await db.query(
          "SELECT balance FROM tokenomics_wallets WHERE global_user_id = $1",
          [id]
        );
        if (result.rows.length > 0) {
          const dbBalance = Number(result.rows[0].balance);
          this.balances[id] = dbBalance;
          return dbBalance;
        }
        // Initialize wallet in Postgres with starting balance if absent
        const initialBalance = this.balances[id] ?? DEFAULT_STARDUST_BALANCE;
        await db.query(
          "INSERT INTO tokenomics_wallets (global_user_id, balance) VALUES ($1, $2) ON CONFLICT (global_user_id) DO NOTHING",
          [id, initialBalance]
        );
        this.balances[id] = initialBalance;
        return initialBalance;
      } catch (e) {
        console.error("TokenService DB getBalance error:", e);
      }
    }
    return this.getBalance(id);
  }

  static getLedger(userId: string): TokenTransaction[] {
    return this.ledger.filter(tx => tx.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
  }

  static addTransaction(userId: string, amount: number, reason: string, sourceType: TokenTransaction['sourceType']) {
    const id = userId || 'guest_user';
    const tx: TokenTransaction = {
      id: Math.random().toString(36).substring(2, 9),
      userId: id,
      amount,
      reason,
      sourceType,
      createdAt: Date.now()
    };
    this.ledger.push(tx);
    const nextBalance = Math.max(0, this.getBalance(id) + amount);
    this.balances[id] = nextBalance;

    // Best-effort async sync to Postgres
    const db = getDb();
    if (db) {
      db.query(
        `INSERT INTO tokenomics_wallets (global_user_id, balance)
         VALUES ($1, $2)
         ON CONFLICT (global_user_id)
         DO UPDATE SET balance = GREATEST(0, tokenomics_wallets.balance + $3)`,
        [id, nextBalance, Math.round(amount)]
      ).catch((e) => console.error("TokenService DB sync error:", e));
    }

    return tx;
  }

  static async spendTokensAsync(userId: string, amount: number, reason: string): Promise<{ success: boolean; balance: number; error?: string }> {
    const id = userId || 'guest_user';
    const cost = Math.max(1, Math.round(amount));
    const current = await this.getBalanceAsync(id);

    if (current < cost) {
      return { success: false, balance: current, error: 'INSUFFICIENT_STARDUST' };
    }

    const db = getDb();
    if (db) {
      try {
        const updated = await db.query(
          `UPDATE tokenomics_wallets
           SET balance = balance - $1
           WHERE global_user_id = $2 AND balance >= $1
           RETURNING balance`,
          [cost, id]
        );
        if (updated.rows.length === 0) {
          const latest = await this.getBalanceAsync(id);
          return { success: false, balance: latest, error: 'INSUFFICIENT_STARDUST' };
        }
        const newBal = Number(updated.rows[0].balance);
        this.balances[id] = newBal;
        this.ledger.push({
          id: Math.random().toString(36).substring(2, 9),
          userId: id,
          amount: -cost,
          reason,
          sourceType: 'spend',
          createdAt: Date.now(),
        });
        return { success: true, balance: newBal };
      } catch (e) {
        console.error("TokenService DB spend error:", e);
      }
    }

    const nextBal = current - cost;
    this.balances[id] = nextBal;
    this.ledger.push({
      id: Math.random().toString(36).substring(2, 9),
      userId: id,
      amount: -cost,
      reason,
      sourceType: 'spend',
      createdAt: Date.now(),
    });
    return { success: true, balance: nextBal };
  }

  // 1. Welcome/Onboarding Bonus
  static processOnboarding(userId: string) {
    const hasOnboarded = this.ledger.some(t => t.userId === userId && t.sourceType === 'onboarding');
    if (hasOnboarded) throw new Error("User already onboarded");

    return this.addTransaction(userId, 2, "Welcome to Astra Matcher (Oracle Onboarding)", "onboarding");
  }

  // 2. Referral System
  static processReferralInvite(inviterId: string, inviteeId: string) {
    this.addTransaction(inviterId, 5, `Referral bonus for inviting user ${inviteeId}`, "referral_invite");
    this.processOnboarding(inviteeId);
  }

  static processReferralPurchase(inviterId: string, purchaseAmountUsd: number) {
    const bonusTokens = Math.floor(purchaseAmountUsd);
    if (bonusTokens > 0) {
      this.addTransaction(inviterId, bonusTokens, "Revenue share from referral purchase", "referral_purchase");
    }
  }

  // 3. YouTube Content Mining
  static evaluateYouTubeContent(userId: string, views: number) {
    const base = Math.floor(Math.random() * 51) + 100;
    const performanceBonus = Math.floor(views / 1000) * 10;
    const total = base + performanceBonus;
    return this.addTransaction(userId, total, `YouTube Content Mining (${views} views)`, "youtube_mining");
  }

  // 4. Short-Form Video Mining
  static evaluateShortForm(userId: string, views: number) {
    let total = 20;
    if (views >= 10000) {
      total += 100;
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
