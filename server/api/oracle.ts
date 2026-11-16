import { Router } from 'express';
import { getNextCattellQuestion } from '../utils/cattell';
import { coreDB } from '../db/core';
import { generateGeminiText } from '../utils/gemini';
import { normalizeLocale, resolveResponseLocale } from '../utils/languageDetector';
import { TokenService } from '../services/TokenService';
import { getSignFromDob, ZODIAC_FA } from '../utils/astrology';

export const oracleRouter = Router();

// Tracks users who have already consumed their free first Oracle message
const freeOracleUsers = new Set<string>();
// Tracks recent fallback replies per user so we never repeat the same answer
const recentFallbacksByUser = new Map<string, string[]>();

const CONNECT_GREETINGS: Record<string, { withQuestion: string; withoutQuestion: string }> = {
  fa: {
    withQuestion: "سلام، خوش اومدی. قبل از اینکه بریم سراغ خوانش و راهنمایی امروزت، به این یک سوال کوتاه جواب بده تا حس و حالت دقیق‌تر دستم بیاد:",
    withoutQuestion: "حس و حال امروزت رو دارم. هر سوالی توی ذهنت هست بپرس تا با هم بررسیش کنیم.",
  },
  ar: {
    withQuestion: "أهلاً بك. قبل أن نبدأ قراءتك اليوم، أجب عن هذا السؤال القصير لأفهم طاقتك بشكل أدق:",
    withoutQuestion: "طاقتك واضحة الآن. اسألني عمّا يدور في بالك اليوم.",
  },
  en: {
    withQuestion: "Hey there, welcome. Before we dive into your reading today, answer this quick question so I can tune into where your head's at:",
    withoutQuestion: "I'm tuned into your vibe today. What's on your mind?",
  },
};

function pickNonRepeatingFallback(userId: string, candidates: string[]): string {
  const recent = recentFallbacksByUser.get(userId) || [];
  const unused = candidates.filter((c) => !recent.includes(c));
  const pool = unused.length > 0 ? unused : candidates;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  recentFallbacksByUser.set(userId, [...recent.slice(-5), chosen]);
  return chosen;
}

function buildContextAwareFallback(opts: {
  userId: string;
  userText: string;
  isFa: boolean;
  sunSign: string;
  moonSign: string;
}): string {
  const { userId, userText, isFa, sunSign, moonSign } = opts;
  const q = userText.toLowerCase();
  const sunLabel = isFa ? (ZODIAC_FA[sunSign] || sunSign) : sunSign;
  const moonLabel = isFa ? (ZODIAC_FA[moonSign] || moonSign) : moonSign;

  const isLove = /عشق|دوست|رابطه|کراش|ازدواج|برمی|حسش|دلتنگ|پارتنر|love|crush|relationship|ex|heart|feel/.test(q);
  const isWork = /کار|شغل|پول|مالی|موفق|پروژه|درآمد|مسیر|آینده شغلی|work|job|career|money|finance|success/.test(q);
  const isDecision = /چیکار|تصمیم|انتخاب|بمونم|برم|شروع|بله|نه|درسته|should|decide|choice|option|yes|no/.test(q);
  const isGreeting = /^(سلام|درود|خوبی|چطوری|هلو|hi|hello|hey|salam)\b/.test(q) && q.length < 25;

  if (isFa) {
    if (isGreeting) {
      return pickNonRepeatingFallback(userId, [
        `سلام! با انرژی خورشیدت در ${sunLabel} و ماهت در ${moonLabel}، الان وقت خوبیه که دقیقاً روی چیزی که ذهنت رو درگیر کرده تمرکز کنی. بگو الان بیشتر درگیر چه موضوعی هستی؟`,
        `خوش اومدی! امروز وضعیت چارتت برای روشن شدن سوال‌های مبهم خیلی آماده است. چه موضوعی توی دلت یا کارت هست که می‌خوای بررسیش کنیم؟`,
      ]);
    }
    if (isLove) {
      return pickNonRepeatingFallback(userId, [
        `با قرارگیری خورشیدت در ${sunLabel}، الان توی روابط بیشتر دنبال امنیت و صداقتی تا حرف‌های قشنگ. حسم می‌گه طرف مقابل هنوز کامل احساسش رو رو نکرده، ولی اگر آروم و بدون فشار پیش بری خودش جلو میاد.`,
        `ماهت در ${moonLabel} باعث می‌شه این روزها خیلی ریزبینانه‌تر رفتارهای عاطفی رو حس کنی. کشش واقعی وجود داره، فقط بهتره قبل از هر نتیجه‌گیری ببینی عملش با حرفش یکی هست یا نه.`,
        `در مورد این رابطه، الان بیشتر از اینکه به جواب فوری نیاز داشته باشی، به یک مکالمه شفاف نیاز داری. یه قدم کوچیک ولی صادقانه خیلی چیزها رو برات روشن می‌کنه.`,
      ]);
    }
    if (isWork) {
      return pickNonRepeatingFallback(userId, [
        `توی مسیر کاری و مالی، چارت ${sunLabel} نشون می‌ده الان وقت چیدن پایه‌های محکمه نه ریسک عجولانه. یکی از ایده‌هایی که اخیراً بهش فکر می‌کردی اگر روش تمرکز کنی خیلی بهتر از بقیه جواب می‌ده.`,
        `فشاری که روی کار حس می‌کنی بیشتر به خاطر چندکاره بودن و پراکنده کردن انرژیه. اگر این هفته فقط روی یه هدف اصلی قفل کنی، نتیجه ملموس‌تری می‌گیری.`,
        `یه فرصت یا پیشنهاد غیرمنتظره ممکنه اولش کوچیک به نظر بیاد، ولی توی چند هفته آینده می‌تونه مسیر مالیت رو حسابی جلو بندازه؛ با دقت به جزئیاتش نگاه کن.`,
      ]);
    }
    if (isDecision) {
      return pickNonRepeatingFallback(userId, [
        `وقتی بین دو راهی می‌مونی، ماه ${moonLabel} بهت می‌گه جواب درست اونی نیست که فقط روی کاغذ قشنگه، اونی هست که بعد از انتخابش حس سبکی می‌کنی. کدوم گزینه بهت آرامش بیشتری می‌ده؟`,
        `تردیدت نشونه ضعف نیست، نشونه اینه که هنوز یه تیکه از اطلاعات رو نداری. یکی دو روز صبر کن و عجله نکن؛ نشونه درست خیلی زود خودش رو نشون می‌ده.`,
        `اگر ترس از قضاوت یا شکست رو کنار بذاری، خودت ته دلت می‌دونی کدوم مسیر به نفع بلندمدتته. قدم اول رو کوچیک بردار تا مسیر برات باز شه.`,
      ]);
    }
    return pickNonRepeatingFallback(userId, [
      `توی وضعیت فعلی و با توجه به چارت ${sunLabel}، چیزی که بیشتر از همه به نفعته اینه که روی کنترل خودت تمرکز کنی نه پیش‌بینی واکنش بقیه. یه تغییر آروم داره به سمتت میاد که نتیجه‌ش از انتظارت بهتره.`,
      `حس می‌کنم الان ذهنت بین امید و تردید در نوسانه، و این دقیقاً مال دوره‌ایه که قراره یه تصمیم تازه بگیری. جزئیات سوالت رو بیشتر باز کن تا دقیق‌تر بررسیش کنیم.`,
      `نشونه‌های این روزهای چارتت (${sunLabel} و ${moonLabel}) می‌گه گره‌ای که نگرانشی به زودی با یه خبر یا گفتگوی ساده شروع به باز شدن می‌کنه.`,
    ]);
  }

  if (isGreeting) {
    return pickNonRepeatingFallback(userId, [
      `Hey there. With your Sun in ${sunLabel} and Moon in ${moonLabel}, your intuition is pretty sharp right now—what's been on your mind lately?`,
      `Welcome in. Your chart feels especially open to clarity today—tell me what situation you're trying to read right now.`,
    ]);
  }
  if (isLove) {
    return pickNonRepeatingFallback(userId, [
      `With your ${sunLabel} energy, you're craving honesty over mixed signals right now. There's genuine pull here, though giving it a little breathing room will let their true intentions show.`,
      `Your ${moonLabel} placement makes you pick up on subtle shifts fast. Pay attention to consistent actions over the next few days rather than reading too much into one moment.`,
    ]);
  }
  if (isWork) {
    return pickNonRepeatingFallback(userId, [
      `Looking at your ${sunLabel} drive, steady execution will beat a rushed leap right now. Focus on one concrete priority this week and you'll start seeing real traction.`,
      `An opportunity you've been unsure about has more potential than it first appears—look closer at the practical details before saying no.`,
    ]);
  }
  if (isDecision) {
    return pickNonRepeatingFallback(userId, [
      `Your ${moonLabel} instinct already leans toward one option—notice which choice brings quiet relief rather than just short-term excitement.`,
      `Hold off on forcing an answer today if a key piece of context is still missing; clarity is closer than it feels.`,
    ]);
  }
  return pickNonRepeatingFallback(userId, [
    `Based on your ${sunLabel} and ${moonLabel} balance, things are shifting quietly in your favor—keep your focus on what you can directly shape next.`,
    `There's a subtle turning point around what you asked. Share a bit more context about the situation and we can look closer at the timing.`,
  ]);
}

oracleRouter.get("/connect", async (req, res) => {
  const lang = normalizeLocale(req.query.lang);
  const userId = (req.query.userId as string) || 'guest_user';
  const userLogs = await coreDB.getCattellLogs(userId);
  const question = getNextCattellQuestion(userLogs, lang);

  const greeting = CONNECT_GREETINGS[lang] || CONNECT_GREETINGS.en;

  if (!question) {
    return res.json({ message: greeting.withoutQuestion });
  }

  return res.json({
    message: greeting.withQuestion,
    question,
  });
});

oracleRouter.post("/answer", async (req, res) => {
  const { userId, question_core_id, variant_id, selected_score, response_latency_ms, device_battery_pct } = req.body || {};
  await coreDB.insertCattellLog({
    id: Date.now().toString(),
    global_user_id: userId || 'guest_user',
    question_id: question_core_id,
    variant_id: variant_id,
    selected_score: Number(selected_score),
    response_latency_ms: Number(response_latency_ms || 1000),
    device_battery_pct: Number(device_battery_pct || 100),
    interaction_context: "Oracle_Chat_Connect",
    timestamp: new Date().toISOString(),
  });
  res.json({ success: true });
});

oracleRouter.post("/chat", async (req, res) => {
  const { message, userId, userLocale, locale: bodyLocale, lang, history, isAttunement, userProfile } = req.body || {};
  const actualUserId = (typeof userId === 'string' && userId.trim()) ? userId.trim() : 'guest_user';

  const rawLocale =
    userLocale ||
    bodyLocale ||
    lang ||
    req.headers['x-user-locale'] ||
    req.headers['user_locale'] ||
    req.headers['user-locale'] ||
    'en';

  const userText = typeof message === 'string' ? message.trim() : '';
  const {
    appLocale,
    targetLocale,
    appLanguageName,
    targetLanguageName,
    hasPersianScript,
  } = resolveResponseLocale({
    message: userText,
    appLocale: rawLocale,
    forceAppLocale: Boolean(isAttunement),
  });

  const mustRespondInPersian = targetLocale === 'fa' || (appLocale === 'fa' && Boolean(isAttunement));

  // Determine whether this message is the user's free first message or costs 1 Stardust
  const priorUserTurns = Array.isArray(history)
    ? history.filter((m: any) => m && m.role === 'user' && !m.isAttunement).length
    : 0;
  const isFreeMessage = Boolean(isAttunement) || (!freeOracleUsers.has(actualUserId) && priorUserTurns === 0);

  if (!isFreeMessage) {
    const currentBalance = await TokenService.getBalanceAsync(actualUserId);
    if (currentBalance < 1) {
      return res.status(402).json({
        error: mustRespondInPersian
          ? 'موجودی استارداست شما کافی نیست. برای ادامه گفتگو کیف پول خود را شارژ کنید.'
          : 'Not enough Stardust. Please recharge your wallet to continue asking the Oracle.',
        balance: currentBalance,
      });
    }
  }

  // Gather user's astrological & psychological profile context
  let dob = userProfile?.dob || '';
  let sunSign = userProfile?.sunSign || '';
  let moonSign = userProfile?.moonSign || '';
  let risingSign = userProfile?.risingSign || '';

  try {
    const dbProfile = await coreDB.getSocialProfile(actualUserId);
    if (!sunSign && dbProfile?.display_name) {
      // keep existing if already present
    }
  } catch {}

  if (!sunSign) {
    sunSign = dob ? getSignFromDob(dob) : 'Scorpio';
  } else {
    sunSign = sunSign.charAt(0).toUpperCase() + sunSign.slice(1);
  }
  moonSign = moonSign ? (moonSign.charAt(0).toUpperCase() + moonSign.slice(1)) : 'Cancer';
  risingSign = risingSign ? (risingSign.charAt(0).toUpperCase() + risingSign.slice(1)) : 'Libra';

  let replyText: string | null = null;

  const historyLines = Array.isArray(history)
    ? history
        .slice(-8)
        .filter((m: any) => m && typeof m.text === 'string' && m.text.trim())
        .map((m: any) => `${m.role === 'user' ? 'User' : 'Oracle'}: ${m.text.trim()}`)
        .join('\n')
    : '';

  const astroContext = `User's Astrology Profile:
- Sun Sign: ${sunSign}
- Moon Sign: ${moonSign}
- Rising/Ascendant Sign: ${risingSign}${dob ? `\n- Birth Date: ${dob}` : ''}`;

  const toneGuidance = `ASTROLOGY & CONVERSATION RULES (VERY IMPORTANT):
- Directly read and answer the user's ACTUAL question or statement. Never ignore what they asked or give a generic canned answer.
- Use their astrological placements (Sun in ${sunSign}, Moon in ${moonSign}, Rising in ${risingSign}) naturally when relevant so the reading feels personal and grounded in their chart.
- Speak naturally, warmly, and directly like a perceptive human astrologer/confidant — NEVER sound robotic, overly dramatic, or like a stiff machine translation.
- Avoid clichés (in Persian, NEVER say "ای جستجوگر", "زمزمه‌های کیهانی", "ابر کیهانی", or archaic phrasing; use smooth contemporary Persian).
- Keep the mystery in the insight and meaning, not in theatrical wording.
- Keep your reply concise (2 to 3 sentences) and NEVER repeat an earlier reply from the conversation history.`;

  const systemInstruction = mustRespondInPersian
    ? `You are a perceptive, thoughtful astrologer and oracle in a cosmic relationship app.
CRITICAL LANGUAGE RULE:
- The user's app language is Persian (Farsi) and/or they are writing in Persian.
- You MUST reply ONLY in natural, fluent, contemporary Persian (خط فارسی). NEVER reply in English.
${toneGuidance}`
    : `You are a perceptive, thoughtful astrologer and oracle in a cosmic relationship app.
CRITICAL LANGUAGE RULE:
- The user's app UI language is ${appLanguageName} (${appLocale}).
- Detected user message language: ${targetLanguageName} (${targetLocale}).
- ALWAYS detect the exact language the user is writing in and reply in THAT same language and natural register. If the input is an attunement step or ambiguous, reply in ${appLanguageName}.
${toneGuidance}`;

  const promptParts = [astroContext];
  if (historyLines) {
    promptParts.push(`Recent conversation (do not repeat previous replies):\n${historyLines}`);
  }
  if (isAttunement) {
    promptParts.push(
      `The user just answered your quick warm-up question ("${userText}"). Acknowledge it naturally in ${appLanguageName} using their ${sunSign}/${moonSign} vibe and invite them to ask whatever is on their mind.`
    );
  } else {
    promptParts.push(`User's latest message (answer this specifically): "${userText || 'Tell me about my future'}"`);
  }

  const aiResult = await generateGeminiText({
    contents: promptParts.join('\n\n'),
    systemInstruction,
  });

  if (aiResult) {
    if ((hasPersianScript || mustRespondInPersian) && !/[\u0600-\u06FF]/.test(aiResult)) {
      const retryResult = await generateGeminiText({
        contents: `${astroContext}\n\nپیام کاربر: "${userText || 'آماده‌ام، سوالم رو بپرسم؟'}"\n\nبا لحن طبیعی، صمیمی، امروزی و با توجه به چارت (${sunSign}/${moonSign}) در ۲ جمله دقیقاً به پیام کاربر به فارسی پاسخ بده.`,
        systemInstruction: 'فقط به فارسی طبیعی و روان پاسخ بده. از هیچ کلمه انگلیسی یا عبارت تصنعی مثل «ای جستجوگر» استفاده نکن.',
      });
      if (retryResult && /[\u0600-\u06FF]/.test(retryResult)) {
        replyText = retryResult;
      }
    } else {
      replyText = aiResult;
    }
  }

  if (!replyText) {
    replyText = buildContextAwareFallback({
      userId: actualUserId,
      userText,
      isFa: mustRespondInPersian || targetLocale === 'fa' || hasPersianScript,
      sunSign,
      moonSign,
    });
  }

  // Deduct 1 Stardust only for non-free messages (message #2 onward), or mark free message used
  let updatedBalance = await TokenService.getBalanceAsync(actualUserId);
  let charged = false;

  if (isFreeMessage) {
    if (!isAttunement) {
      freeOracleUsers.add(actualUserId);
    }
  } else {
    const spendRes = await TokenService.spendTokensAsync(actualUserId, 1, 'Oracle Guidance');
    if (!spendRes.success) {
      return res.status(402).json({
        error: mustRespondInPersian
          ? 'موجودی استارداست شما کافی نیست.'
          : 'Insufficient Stardust balance.',
        balance: spendRes.balance,
      });
    }
    updatedBalance = spendRes.balance;
    charged = true;
  }

  return res.json({
    response: replyText,
    balance: updatedBalance,
    charged,
    freeMessageUsed: freeOracleUsers.has(actualUserId),
  });
});
