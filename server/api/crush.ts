import { Router } from 'express';
import { seededRandom, hashString } from '../utils/crypto';
import { getNextCattellQuestion } from '../utils/cattell';
import { coreDB } from '../db/core';
import { generateGeminiText } from '../utils/gemini';
import { calculateSynastry, ZODIAC_FA } from '../utils/astrology';
import { TokenService } from '../services/TokenService';

export const crushRouter = Router();

const crushCache = new Map<string, { score: number; text: string; userSign: string; partnerSign: string; expiresAt: number }>();

// Small celebrity database with predefined personality traits (0-30 scale for illustrative purposes)
const CELEBRITIES = [
  { name: "Keanu Reeves", traits: { "Warmth": 25, "Liveliness": 10, "Social Boldness": 15, "Privateness": 28, "Openness to Change": 20 } },
  { name: "Taylor Swift", traits: { "Warmth": 22, "Liveliness": 28, "Social Boldness": 25, "Privateness": 10, "Openness to Change": 24 } },
  { name: "Elon Musk", traits: { "Warmth": 12, "Liveliness": 20, "Social Boldness": 28, "Privateness": 15, "Openness to Change": 29 } },
  { name: "Zendaya", traits: { "Warmth": 24, "Liveliness": 22, "Social Boldness": 20, "Privateness": 18, "Openness to Change": 22 } },
  { name: "Ryan Reynolds", traits: { "Warmth": 26, "Liveliness": 29, "Social Boldness": 27, "Privateness": 12, "Openness to Change": 25 } }
];

crushRouter.get("/personality-question", async (req, res) => {
  const lang = req.query.lang as string || 'en';
  const userId = req.query.userId as string || 'guest_user';
  const userLogs = await coreDB.getCattellLogs(userId);
  const question = getNextCattellQuestion(userLogs, lang);

  if (!question) {
    return res.json({ message: "All personality data collected." });
  }

  res.json({ question });
});

crushRouter.post("/personality-match", async (req, res) => {
  const { 
    userId,
    question_core_id,
    variant_id,
    selected_score,
    response_latency_ms,
    device_battery_pct
  } = req.body;

  const actualUserId = userId || 'guest_user';
  
  if (question_core_id && variant_id) {
    const logEntry = {
      id: Date.now().toString(),
      global_user_id: actualUserId,
      question_id: question_core_id,
      variant_id: variant_id,
      selected_score: Number(selected_score),
      response_latency_ms: Number(response_latency_ms),
      device_battery_pct: Number(device_battery_pct),
      interaction_context: "Crush_Personality_Match",
      timestamp: new Date().toISOString()
    };
    await coreDB.insertCattellLog(logEntry);
  }

  const userLogs = await coreDB.getCattellLogs(actualUserId);
  const userProfile: Record<string, number> = {};
  
  userLogs.forEach(log => {
      const traits = ["Warmth", "Liveliness", "Social Boldness", "Privateness", "Openness to Change"];
      const factorIndex = Math.abs(hashString(log.question_id)) % traits.length;
      const traitName = traits[factorIndex];
      userProfile[traitName] = (userProfile[traitName || 'Warmth'] || 0) + (log.selected_score * 5);
  });

  ["Warmth", "Liveliness", "Social Boldness", "Privateness", "Openness to Change"].forEach(t => {
      if (!userProfile[t]) userProfile[t] = 15;
  });

  let bestMatch = CELEBRITIES[0];
  let highestPercentage = 0;

  CELEBRITIES.forEach(celeb => {
     let diffSum = 0;
     let maxDiffSum = 0;
     for (const trait in celeb.traits) {
         const diff = Math.abs(celeb.traits[trait as keyof typeof celeb.traits] - userProfile[trait]);
         diffSum += diff;
         maxDiffSum += 30;
     }
     
     const matchPercentage = 100 - ((diffSum / maxDiffSum) * 100);
     if (matchPercentage > highestPercentage) {
         highestPercentage = matchPercentage;
         bestMatch = celeb;
     }
  });

  const finalScore = Math.min(95, Math.max(48, Math.round(highestPercentage)));
  const rawLocale = req.body?.locale || req.body?.userLocale || req.headers['x-user-locale'] || 'en';
  const isFaPersonality = String(rawLocale).toLowerCase().startsWith('fa');
  const personalityText = isFaPersonality
    ? `بر اساس ویژگی‌های شخصیتی و روحی که از تو سنجیده شد، فرکانس درونی تو بیشترین شباهت و هماهنگی را با ${bestMatch.name} دارد.`
    : `Based on your deeper psychological alignment, your frequency closely mirrors the essence of ${bestMatch.name}.`;

  res.json({
      celebName: bestMatch.name,
      score: finalScore,
      text: personalityText,
      user_measured_traits: userProfile
  });
});

crushRouter.post("/calculate", async (req, res) => {
  const { userId, partnerName, partnerDob, userDob, userSunSign, locale, userLocale } = req.body || {};
  const actualUserId = (typeof userId === 'string' && userId.trim()) ? userId.trim() : 'guest_user';
  const rawLocale = locale || userLocale || req.headers['x-user-locale'] || 'en';
  const isFa = String(rawLocale).toLowerCase().startsWith('fa') || /[\u0600-\u06FF]/.test(String(partnerName || ''));

  // 1. Check & deduct 1 Stardust token
  const spendRes = await TokenService.spendTokensAsync(actualUserId, 1, `Crush Synastry: ${partnerName || 'Match'}`);
  if (!spendRes.success) {
    return res.status(402).json({
      error: isFa
        ? 'موجودی استارداست شما کافی نیست. برای تست سازگاری حداقل ۱ استارداست لازم است.'
        : 'Insufficient Stardust balance. You need at least 1 Stardust to calculate alignment.',
      balance: spendRes.balance,
    });
  }

  // 2. Compute real astrological synastry score based on both birth dates/signs
  const synastry = calculateSynastry({
    userDob: userDob || '',
    userSign: userSunSign || '',
    partnerDob: String(partnerDob || '1990-01-01'),
    partnerName: String(partnerName || 'Crush'),
  });

  const { score, userSign, partnerSign, userElement, partnerElement, aspectName } = synastry;
  const cacheKey = `${userSign}:${partnerName}:${partnerDob}:${isFa ? 'fa' : String(rawLocale).toLowerCase()}`;
  const cached = crushCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({
      score: cached.score,
      text: cached.text,
      balance: spendRes.balance,
      userSign: cached.userSign,
      partnerSign: cached.partnerSign,
    });
  }

  const targetLanguage = isFa ? 'Persian (Farsi)' : String(rawLocale);
  const aiText = await generateGeminiText({
    contents: `You are a thoughtful, natural-sounding astrologer. The user is checking compatibility with their crush.
User Sun Sign: ${userSign} (${userElement})
Crush Name: ${partnerName}
Crush Sun Sign: ${partnerSign} (${partnerElement})
Astrological Aspect: ${aspectName}
Calculated Compatibility Score: ${score}/100
Write a warm, natural, realistic 2-sentence astrological compatibility reading in ${targetLanguage} that genuinely reflects why the score is ${score}% (highlighting harmony if high, balanced friction if mid-range, or differing rhythms if lower). Avoid clichés.`,
    systemInstruction: isFa
      ? 'فقط به فارسی روان، طبیعی و امروزی پاسخ بده. از لحن کتابی و تصنعی پرهیز کن و دقیقاً متناسب با درصد واقعی و نشان‌های تولد توضیح بده.'
      : `Reply strictly in the language for locale "${targetLanguage}" with a warm, natural tone matching the real ${score}% compatibility.`,
  });

  if (aiText && (!isFa || /[\u0600-\u06FF]/.test(aiText))) {
    crushCache.set(cacheKey, { score, text: aiText, userSign, partnerSign, expiresAt: Date.now() + 60 * 60 * 1000 });
    return res.json({
      score,
      text: aiText,
      balance: spendRes.balance,
      userSign,
      partnerSign,
    });
  }

  // Realistic, score-tiered fallbacks referencing real Sun signs
  const userSignFa = ZODIAC_FA[userSign] || userSign;
  const partnerSignFa = ZODIAC_FA[partnerSign] || partnerSign;
  const rng = seededRandom(hashString(`${userSign}:${partnerName}:${partnerDob}`));

  let text = '';
  if (isFa) {
    if (score >= 80) {
      const highFa = [
        `بین خورشید تو در ${userSignFa} و ${partnerName} (${partnerSignFa}) هماهنگی بالایی وجود داره؛ نوعی هم‌فرکانسی که ارتباط رو هم صمیمی و هم پرانرژی می‌کنه.`,
        `نشان ${userSignFa} و ${partnerSignFa} خیلی خوب هم‌دیگر رو تکمیل می‌کنن؛ با وجود تفاوت‌های جزئی، درک متقابل و کشش طبیعی بینتون قوی دیده می‌شه.`,
      ];
      text = highFa[Math.floor(rng() * highFa.length)];
    } else if (score >= 55) {
      const midFa = [
        `رابطه ${userSignFa} با ${partnerSignFa} ترکیبی از کشش و چالش‌های جذابه؛ یعنی اگر برای درک سبک متفاوت ${partnerName} وقت بذارید، تعادل جالبی می‌سازید.`,
        `تفاوت عنصر بین ${userSignFa} و ${partnerSignFa} باعث می‌شه گاهی ریتم تصمیم‌گیریتون فرق کنه، ولی همین تفاوت می‌تونه باعث رشد و جذابیت رابطه بشه.`,
      ];
      text = midFa[Math.floor(rng() * midFa.length)];
    } else {
      const lowFa = [
        `خورشید تو در ${userSignFa} و ${partnerName} در ${partnerSignFa} ریتم و اولویت‌های متفاوتی دارن؛ این رابطه برای دوام آوردن به صبر و گفتگوی خیلی شفاف نیاز داره.`,
        `بین انرژی ${userSignFa} و ${partnerSignFa} اصطکاک طبیعی دیده می‌شه؛ ممکنه جاذبه اولیه وجود داشته باشه، ولی سبک عاطفی و نگاهتون به زندگی فاصله داره.`,
      ];
      text = lowFa[Math.floor(rng() * lowFa.length)];
    }
  } else {
    if (score >= 80) {
      text = `Your ${userSign} energy and ${partnerName}'s ${partnerSign} chart line up smoothly—there's strong natural chemistry and an easy emotional rhythm between you.`;
    } else if (score >= 55) {
      text = `A ${userSign}–${partnerSign} pairing brings both spark and contrast. You and ${partnerName} approach things differently, which can keep things interesting if you meet halfway.`;
    } else {
      text = `With your ${userSign} sun alongside ${partnerName}'s ${partnerSign} placement, your pacing and instincts pull in different directions—building closeness here takes extra patience.`;
    }
  }

  return res.json({
    score,
    text,
    balance: spendRes.balance,
    userSign,
    partnerSign,
  });
});
