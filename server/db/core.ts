import { getDb } from './postgres';

export interface GlobalUserIdentify {
  global_user_id: string;
  username: string;
  created_at: string;
}

export interface CattellLog {
  id: string;
  global_user_id: string;
  question_id: string;
  variant_id: string; // "1-1", "1-2"
  selected_score: number;
  response_latency_ms: number;
  device_battery_pct: number;
  interaction_context: string;
  timestamp: string;
}

export interface TokenomicsWallet {
  global_user_id: string;
  balance: number;
}

export interface HardwareTelemetry {
  id: string;
  global_user_id: string;
  device_model: string;
  os_version: string;
  timestamp: string;
}

export interface GlobalSocialProfile {
  global_user_id: string;
  display_name: string;
  avatar_url: string;
  // This is where cross-app chat/social graphs happen
  connections: string[]; // array of global_user_ids
}

// Core DB with PostgreSQL + In-Memory Fallback
class CoreDatabase {
  users: Map<string, GlobalUserIdentify> = new Map();
  socialProfiles: Map<string, GlobalSocialProfile> = new Map();
  cattellLogs: CattellLog[] = [];
  wallets: Map<string, TokenomicsWallet> = new Map();
  telemetry: HardwareTelemetry[] = [];

  // Methods for tracking Win-Win Cattell 16PF
  async getCattellLogs(global_user_id: string): Promise<CattellLog[]> {
    const db = getDb();
    if (db) {
      const res = await db.query('SELECT * FROM cattell_logs WHERE global_user_id = $1', [global_user_id]);
      return res.rows;
    }
    return this.cattellLogs.filter(log => log.global_user_id === global_user_id);
  }

  async insertCattellLog(log: CattellLog): Promise<void> {
    const db = getDb();
    if (db) {
      await db.query(
        'INSERT INTO cattell_logs (id, global_user_id, question_id, variant_id, selected_score, response_latency_ms, device_battery_pct, interaction_context, timestamp) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
        [log.id, log.global_user_id, log.question_id, log.variant_id, log.selected_score, log.response_latency_ms, log.device_battery_pct, log.interaction_context, log.timestamp || new Date().toISOString()]
      );
      return;
    }
    this.cattellLogs.push(log);
  }

  async getWallet(global_user_id: string): Promise<TokenomicsWallet> {
    const db = getDb();
    if (db) {
      const res = await db.query('SELECT * FROM tokenomics_wallets WHERE global_user_id = $1', [global_user_id]);
      if (res.rows.length > 0) return res.rows[0];
      
      await db.query('INSERT INTO tokenomics_wallets (global_user_id, balance) VALUES ($1, 0)', [global_user_id]);
      return { global_user_id, balance: 0 };
    }
    
    if (!this.wallets.has(global_user_id)) {
      this.wallets.set(global_user_id, { global_user_id, balance: 0 });
    }
    return this.wallets.get(global_user_id)!;
  }

  async addTokens(global_user_id: string, amount: number): Promise<void> {
    const db = getDb();
    if (db) {
      await db.query(
        'INSERT INTO tokenomics_wallets (global_user_id, balance) VALUES ($1, $2) ON CONFLICT (global_user_id) DO UPDATE SET balance = tokenomics_wallets.balance + $2',
        [global_user_id, amount]
      );
      return;
    }
    
    const wallet = await this.getWallet(global_user_id);
    wallet.balance += amount;
    this.wallets.set(global_user_id, wallet);
  }

  // Cross-App Social Ecosystem Methods
  async getSocialProfile(global_user_id: string): Promise<GlobalSocialProfile> {
    const db = getDb();
    if (db) {
      const res = await db.query('SELECT * FROM global_social_profiles WHERE global_user_id = $1', [global_user_id]);
      if (res.rows.length > 0) return res.rows[0];
      
      const newProfile = { 
        global_user_id, 
        display_name: `User_${global_user_id.substring(0,4)}`, 
        avatar_url: '', 
        connections: JSON.stringify([])
      };
      await db.query(
        'INSERT INTO global_social_profiles (global_user_id, display_name, avatar_url, connections) VALUES ($1, $2, $3, $4)',
        [newProfile.global_user_id, newProfile.display_name, newProfile.avatar_url, newProfile.connections]
      );
      return { ...newProfile, connections: [] };
    }
    
    if (!this.socialProfiles.has(global_user_id)) {
      this.socialProfiles.set(global_user_id, { 
        global_user_id, 
        display_name: `User_${global_user_id.substring(0,4)}`, 
        avatar_url: '', 
        connections: [] 
      });
    }
    return this.socialProfiles.get(global_user_id)!;
  }
}

export const coreDB = new CoreDatabase();
