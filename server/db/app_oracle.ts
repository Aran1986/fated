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

  insertLog(log: TarotLog) {
    this.logs.push(log);
  }

  getLogs(global_user_id: string) {
    return this.logs.filter(l => l.global_user_id === global_user_id);
  }
}

export const oracleDB = new OracleAppDB();
