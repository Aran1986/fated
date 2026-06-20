import { Router } from 'express';
import { seededRandom, hashString } from '../utils/crypto';
import { getNextCattellQuestion } from '../utils/cattell';
import { coreDB } from '../db/core';
import { GoogleGenAI } from '@google/genai';

export const oracleRouter = Router();

oracleRouter.get("/connect", async (req, res) => {
    const lang = req.query.lang as string || 'en';
    const userId = req.query.userId as string || 'anonymous';
    const userLogs = await coreDB.getCattellLogs(userId);
    const question = getNextCattellQuestion(userLogs, lang);

    if (!question) {
        if (lang.startsWith('fa')) {
            return res.json({ message: "انرژی کیهانی شما همگام است. چه راهنمایی می‌خواهید؟" });
        } else {
            return res.json({ message: "Your cosmic frequencies are attuned. What guidance do you seek today?" });
        }
    }

    if (lang.startsWith('fa')) {
        res.json({ 
            message: "خوش آمدید، جستجوگر. کیهان در انتظار زمزمه‌های شماست. برای همگام‌سازی دقیق انرژی‌ها، لطفاً ابتدا به این پرسش پاسخ دهید:", 
            question 
        });
    } else {
        res.json({ 
            message: "Welcome, seeker. The cosmos awaits your whispers. To mathematically attune your cosmic frequencies, please answer this truth:", 
            question 
        });
    }
});

oracleRouter.post("/answer", async (req, res) => {
  const { userId, question_core_id, variant_id, selected_score, response_latency_ms, device_battery_pct } = req.body;
  await coreDB.insertCattellLog({
      id: Date.now().toString(),
      global_user_id: userId || 'anonymous',
      question_id: question_core_id,
      variant_id: variant_id,
      selected_score: Number(selected_score),
      response_latency_ms: Number(response_latency_ms || 1000),
      device_battery_pct: Number(device_battery_pct || 100),
      interaction_context: "Oracle_Chat_Connect",
      timestamp: new Date().toISOString()
  });
  res.json({ success: true });
});

oracleRouter.post("/chat", async (req, res) => {
  const { message } = req.body;
  const locale = req.headers['user_locale'] || "en";
  const isFa = locale === "fa" || (message && /[\u0600-\u06FF]/.test(message));

  try {
    if (process.env.GEMINI_API_KEY) {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `You are a mystical, cosmic oracle. The user is asking you for guidance or a question. 
Answer concisely (1-3 sentences) in a cryptic but insightful astrology/tarot reading style.
User's message: "${message || 'tell me about my future'}"
Language to respond in: ${isFa ? 'Persian (Farsi)' : 'English'}`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      return res.json({ response: response.text });
    }
  } catch (error) {
    console.error("AI Oracle Error:", error);
  }

  // Fallback if no API key or if it fails
  const rng = seededRandom(hashString(message || "oracle"));
  const oracleTextsFa = [
      "ستارگان در مورد این موضوع زمزمه می‌کنند، اما آینده هنوز کاملاً شکل نگرفته است. به ندای درون قلبت گوش بسپار، ای جستجوگر.",
      "سیارات همسو شده‌اند تا مسیرت را روشن کنند. بله، انرژی‌های کیهانی از این پرسش تو به شدت حمایت می‌کنند.",
      "یک ابر کیهانی دید را تار کرده است. شاید لازم باشد قبل از پرسیدن دوباره، نیتت را پاک‌سازی کنی و کمی زمان بدهی.",
      "من در الگوهای کیهانی نگاه کردم؛ پاسخ تو در سایه‌ها نهفته است. مراقب باش، چرا که همه چیز آن‌گونه که به نظر می‌رسد نیست.",
      "ماه کامل همیشه حقایق را آشکار می‌کند. صبور باش، کیهان برنامه دقیق و زیبایی برای این موضوع دارد."
  ];

  const oracleTextsEn = [
      "The stars whisper of this, yet the future remains unwritten. Listen to the pull of your own heart, seeker.",
      "The planets have aligned to illuminate your path. Yes, the cosmic energies heavily support this inquiry.",
      "A nebula clouds the vision. You may need to clarify your intentions before the universe reveals the truth.",
      "I have gazed into the astral patterns; your answer lies in the shadows. Be cautious, for not all is as it seems.",
      "The full moon always reveals hidden truths. Be patient, the cosmos has a meticulous and beautiful plan for this."
  ];

  const texts = isFa ? oracleTextsFa : oracleTextsEn;
  const response = texts[Math.floor(rng() * texts.length)];
  res.json({ response });
});
