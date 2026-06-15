import { Router } from 'express';
import { seededRandom, hashString } from '../utils/crypto';

export const oracleRouter = Router();

oracleRouter.post("/chat", (req, res) => {
  const { message } = req.body;
  const locale = req.headers['user_locale'] || "en";
  const isFa = locale === "fa" || (message && /[\u0600-\u06FF]/.test(message));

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
