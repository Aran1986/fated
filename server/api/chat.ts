import { Router } from 'express';
import { getNextCattellQuestion } from '../utils/cattell';
import { coreDB } from '../db/core';
import { generateGeminiText } from '../utils/gemini';
import { resolveResponseLocale } from '../utils/languageDetector';
import { seededRandom, hashString } from '../utils/crypto';

export const chatRouter = Router();

// AI Match Chat endpoint: follows the exact same global language-awareness rule as Oracle,
// responds naturally in-character as the matched AI persona, and optionally injects a Cattell question.
chatRouter.post("/message", async (req, res) => {
  const { userId, message, lang, userLocale, locale, matchProfile, history } = req.body || {};
  const actualUserId = userId || 'guest_user';
  const userText = typeof message === 'string' ? message.trim() : '';

  const rawLocale =
    userLocale ||
    locale ||
    lang ||
    req.headers['x-user-locale'] ||
    req.headers['user_locale'] ||
    'en';

  const {
    appLocale,
    targetLocale,
    appLanguageName,
    targetLanguageName,
    hasPersianScript,
  } = resolveResponseLocale({
    message: userText,
    appLocale: rawLocale,
    forceAppLocale: false,
  });

  const mustRespondInPersian = targetLocale === 'fa';
  const userLogs = await coreDB.getCattellLogs(actualUserId);
  const nextQuestion = getNextCattellQuestion(userLogs, targetLocale);
  const timeToAsk = Math.random() < 0.25 && Boolean(nextQuestion);

  let aiResponse = '';

  const personaName = matchProfile?.full_name || 'Aria';
  const sunSign = matchProfile?.sun_sign || 'Leo';
  const moonSign = matchProfile?.moon_sign || 'Cancer';
  const personaBio = matchProfile?.bio || '';

  const historyLines = Array.isArray(history)
    ? history
        .slice(-6)
        .filter((m: any) => m && typeof m.text === 'string' && m.text.trim())
        .map((m: any) => `${m.sender === 'user' || m.sender === 'me' ? 'User' : personaName}: ${m.text.trim()}`)
        .join('\n')
    : '';

  const languageRule = mustRespondInPersian
    ? `CRITICAL LANGUAGE RULE:
- The user's app language is Persian (Farsi) and/or they wrote in Persian.
- You MUST reply ONLY in natural, warm, contemporary conversational Persian (خط فارسی). NEVER reply in English.`
    : `CRITICAL LANGUAGE RULE:
- The user's app UI language is ${appLanguageName} (${appLocale}).
- Detected user message language: ${targetLanguageName} (${targetLocale}).
- ALWAYS match the exact language and conversational tone the user is writing in (or ${appLanguageName} if ambiguous).`;

  const questionHint = timeToAsk && nextQuestion
    ? `\nAlso smoothly end with a brief casual transition into this personality question (don't repeat the options, just naturally lead into asking them): "${nextQuestion.text}"`
    : '';

  const systemInstruction = `You are ${personaName} (Sun: ${sunSign}, Moon: ${moonSign}${personaBio ? `, Bio: "${personaBio}"` : ''}), an AI match chatting in a dating & astrology app.
${languageRule}
- Sound completely natural, friendly, flirty/warm, and human—like a real person texting on a dating app. Avoid robotic or overly formal phrasing.
- Keep your reply concise (1 to 2 short sentences) and directly respond to what the user said.${questionHint}`;

  const promptParts = [];
  if (historyLines) {
    promptParts.push(`Recent chat:\n${historyLines}`);
  }
  promptParts.push(`User's message: "${userText || 'Hey!'}"`);

  const replyText = await generateGeminiText({
    contents: promptParts.join('\n\n'),
    systemInstruction,
  });

  if (replyText) {
    if ((hasPersianScript || mustRespondInPersian) && !/[\u0600-\u06FF]/.test(replyText)) {
      const retryText = await generateGeminiText({
        contents: `به عنوان ${personaName} در یک اپ آشنایی، خیلی طبیعی و صمیمی در ۱ تا ۲ جمله به فارسی به این پیام جواب بده:\n"${userText || 'سلام'}"`,
        systemInstruction: 'فقط به فارسی محاوره‌ای و طبیعی جواب بده. هیچ کلمه انگلیسی ننویس.',
      });
      if (retryText && /[\u0600-\u06FF]/.test(retryText)) {
        aiResponse = retryText;
      }
    } else {
      aiResponse = replyText;
    }
  }

  if (!aiResponse) {
    const isFa = targetLocale === 'fa' || hasPersianScript;
    const rng = seededRandom(hashString(userText + actualUserId));
    if (timeToAsk && nextQuestion) {
      aiResponse = isFa
        ? 'خیلی حس خوبی از حرفت گرفتم! راستی، کنجکاو شدم نظر خودت رو در مورد این یکی بدونم:'
        : "I really like how you think! Actually, it made me curious—what's your take on this?";
    } else {
      const faFallbacks = [
        'خیلی باحاله! راستش از هم‌صحبتی باهات خوشم اومد، بیشتر برام بگو.',
        'کاملاً درکت می‌کنم؛ معمولاً خودت توی این جور موقعیت‌ها چیکار می‌کنی؟',
        'چه جالب! به نظرم انرژی‌هامون واقعاً به هم می‌خوره. روزت چطور گذشته؟',
      ];
      const enFallbacks = [
        "That's really cool—I like your vibe. Tell me more about it!",
        "Totally get that. What's been keeping you inspired lately?",
        "Haha I love that energy. How's your day going so far?",
      ];
      const list = isFa ? faFallbacks : enFallbacks;
      aiResponse = list[Math.floor(rng() * list.length)];
    }
  }

  res.json({
    response: aiResponse,
    question: timeToAsk ? nextQuestion : null,
  });
});
