import { Router } from 'express';
import { getNextCattellQuestion, calculate_consistency_score } from '../utils/cattell';
import { coreDB } from '../db/core';

import { TokenService } from '../services/TokenService';

export const winWinRouter = Router();

// Mock store for daily limits (in real app, stored in database mapping userId -> count + timestamp)
interface UserLimitTracker {
  count: number;
  date: string;
  last_answer_timestamp: number;
}
const dailyLimits = new Map<string, UserLimitTracker>();

const MAX_DAILY_QUESTIONS = 3;
const TOKEN_REWARD_PER_ANSWER = 5.0; 
const TWO_HOURS_MS = 5 * 1000; // Changed to 5 seconds for testing

winWinRouter.get('/next', async (req, res) => {
  const lang = req.query.lang as string || 'en';
  const userId = req.query.userId as string || 'anonymous';
  
  const actualUserId = userId || 'anonymous';
  const today = new Date().toISOString().split('T')[0];
  let userLimit = dailyLimits.get(actualUserId);

  if (userLimit && userLimit.date === today) {
    if (userLimit.count >= MAX_DAILY_QUESTIONS) {
       return res.status(429).json({ message: "Daily limit reached for Win-Win.", next_available_in_ms: -1 });
    }
    const timeSinceLast = Date.now() - userLimit.last_answer_timestamp;
    if (timeSinceLast < TWO_HOURS_MS) {
       return res.status(429).json({ 
         message: "You must wait 2 hours between questions.", 
         next_available_in_ms: TWO_HOURS_MS - timeSinceLast 
       });
    }
  }

  // 1. Fetch user's previous logs from Core Master DB
  const userLogs = await coreDB.getCattellLogs(actualUserId);

  // 2. Derive next unasked variant question to space them out
  const question = getNextCattellQuestion(userLogs, lang);
  
  if (!question) {
     return res.json({ message: "All questions completed" });
  }

  res.json({ question });
});

winWinRouter.post('/submit', async (req, res) => {
  const { 
    userId,
    question_core_id,
    variant_id,
    selected_score,
    response_latency_ms,
    device_battery_pct,
    interaction_context
  } = req.body;

  if (interaction_context !== "Win_Win_Daily_Quest") {
    return res.status(400).json({ error: "Invalid interaction context" });
  }

  const today = new Date().toISOString().split('T')[0];
  const actualUserId = userId || 'anonymous';
  let userLimit = dailyLimits.get(actualUserId);

  if (!userLimit || userLimit.date !== today) {
    userLimit = { count: 0, date: today, last_answer_timestamp: 0 };
  }

  if (userLimit.count >= MAX_DAILY_QUESTIONS) {
    return res.status(429).json({ error: "Daily maximum of questions reached." });
  }

  const timeSinceLast = Date.now() - userLimit.last_answer_timestamp;
  if (userLimit.count > 0 && timeSinceLast < TWO_HOURS_MS) {
     return res.status(429).json({ error: "You must wait 2 hours between questions." });
  }

  // 1. Record Answer Telemetry to Core Master DB
  const logEntry = {
    id: Date.now().toString(),
    global_user_id: actualUserId,
    question_id: question_core_id,
    variant_id: variant_id,
    selected_score: Number(selected_score),
    response_latency_ms: Number(response_latency_ms),
    device_battery_pct: Number(device_battery_pct),
    interaction_context,
    timestamp: new Date().toISOString()
  };
  
  await coreDB.insertCattellLog(logEntry);
  
  // 2. Fetch all responses for this core question to check consistency
  const allUserLogs = await coreDB.getCattellLogs(actualUserId);
  const consistencyReport = calculate_consistency_score(question_core_id, allUserLogs);

  userLimit.count += 1;
  userLimit.last_answer_timestamp = Date.now();
  dailyLimits.set(actualUserId, userLimit);

  // 3. Reward tokens for each answer
  TokenService.addTransaction(actualUserId, TOKEN_REWARD_PER_ANSWER, "Aura Calibration", "onboarding");

  res.json({
    success: true,
    questions_answered_today: userLimit.count,
    daily_limit: MAX_DAILY_QUESTIONS,
    rewarded_tokens: TOKEN_REWARD_PER_ANSWER,
    consistency_score: consistencyReport.score,
    fraud_alert: consistencyReport.alert
  });
});


