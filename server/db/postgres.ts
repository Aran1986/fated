import { neon } from '@neondatabase/serverless';

let sqlClient: ReturnType<typeof neon> | null = null;

export function getDb() {
  if (!sqlClient) {
    const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING;
    if (!connectionString) {
      console.warn("DATABASE_URL is not set. Falling back to in-memory mocks if applicable.");
      return null;
    }
    
    // HTTP client, no WebSocket required - safe for Vercel Serverless/Edge
    try {
      sqlClient = neon(connectionString);
    } catch (error) {
      console.error("Failed to initialize Neon client. Check DATABASE_URL:", error);
      return null;
    }
  }
  return {
    query: async (text: string, params?: any[]): Promise<{ rows: any[] }> => {
      if (!sqlClient) return { rows: [] };
      const rows = params ? await (sqlClient as any)(text, params) : await (sqlClient as any)(text);
      return { rows: rows as any[] };
    }
  };
}

export async function initDatabase() {
  const db = getDb();
  if (!db) return;

  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS global_users (
        global_user_id VARCHAR(255) PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS cattell_logs (
        id VARCHAR(255) PRIMARY KEY,
        global_user_id VARCHAR(255),
        question_id VARCHAR(255) NOT NULL,
        variant_id VARCHAR(255),
        selected_score INTEGER NOT NULL,
        response_latency_ms INTEGER,
        device_battery_pct INTEGER,
        interaction_context TEXT,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS tokenomics_wallets (
        global_user_id VARCHAR(255) PRIMARY KEY,
        balance INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS hardware_telemetry (
        id VARCHAR(255) PRIMARY KEY,
        global_user_id VARCHAR(255),
        device_model VARCHAR(255),
        os_version VARCHAR(255),
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS global_social_profiles (
        global_user_id VARCHAR(255) PRIMARY KEY,
        display_name VARCHAR(255) NOT NULL,
        avatar_url TEXT,
        profile_data JSONB DEFAULT '{}'::jsonb,
        connections JSONB DEFAULT '[]'::jsonb
      );

      CREATE TABLE IF NOT EXISTS app_oracle_tarot_logs (
        id VARCHAR(255) PRIMARY KEY,
        global_user_id VARCHAR(255),
        spread_type VARCHAR(255) NOT NULL,
        cards_drawn JSONB NOT NULL,
        reading_result TEXT NOT NULL,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("PostgreSQL Database initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize PostgreSQL Database:", error);
  }
}
