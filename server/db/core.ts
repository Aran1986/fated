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

// In-Memory Core DB Mock
class CoreDatabase {
  users: Map<string, GlobalUserIdentify> = new Map();
  socialProfiles: Map<string, GlobalSocialProfile> = new Map();
  cattellLogs: CattellLog[] = [];
  wallets: Map<string, TokenomicsWallet> = new Map();
  telemetry: HardwareTelemetry[] = [];

  // Methods for tracking Win-Win Cattell 16PF
  getCattellLogs(global_user_id: string) {
    return this.cattellLogs.filter(log => log.global_user_id === global_user_id);
  }

  insertCattellLog(log: CattellLog) {
    this.cattellLogs.push(log);
  }

  getWallet(global_user_id: string) {
    if (!this.wallets.has(global_user_id)) {
      this.wallets.set(global_user_id, { global_user_id, balance: 0 });
    }
    return this.wallets.get(global_user_id)!;
  }

  addTokens(global_user_id: string, amount: number) {
    const wallet = this.getWallet(global_user_id);
    wallet.balance += amount;
    this.wallets.set(global_user_id, wallet);
  }

  // Cross-App Social Ecosystem Methods
  getSocialProfile(global_user_id: string) {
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
