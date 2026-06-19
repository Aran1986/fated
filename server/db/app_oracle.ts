import { getDb } from './postgres';

export interface TarotLog {
  id: string;
  global_user_id: string; // ONLY link to Core DB
  spread_type: string;
  cards_drawn: string[];
  reading_result: string;
  timestamp: string;
}

class OracleAppDB {
  logs: TarotLog[] = [];

  async insertLog(log: TarotLog): Promise<void> {
    const db = getDb();
    if (db) {
      await db.query(
        'INSERT INTO app_oracle_tarot_logs (id, global_user_id, spread_type, cards_drawn, reading_result, timestamp) VALUES ($1, $2, $3, $4, $5, $6)',
        [log.id, log.global_user_id, log.spread_type, JSON.stringify(log.cards_drawn), log.reading_result, log.timestamp || new Date().toISOString()]
      );
      return;
    }
    this.logs.push(log);
  }

  async getLogs(global_user_id: string): Promise<TarotLog[]> {
    const db = getDb();
    if (db) {
      const res = await db.query('SELECT * FROM app_oracle_tarot_logs WHERE global_user_id = $1', [global_user_id]);
      return res.rows.map(row => ({
        ...row,
        cards_drawn: typeof row.cards_drawn === 'string' ? JSON.parse(row.cards_drawn) : row.cards_drawn
      }));
    }
    return this.logs.filter(l => l.global_user_id === global_user_id);
  }
}

export const oracleDB = new OracleAppDB();
