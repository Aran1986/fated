import { Router } from 'express';
import { seededRandom, hashString } from '../utils/crypto';
import { getZodiacSign } from '../utils/astrology';
import { Type, ThinkingLevel } from '@google/genai';
import { getGeminiClient, isGeminiRateLimited, isQuotaOrRateLimitError, markGeminiRateLimited } from '../utils/gemini';

export const chartRouter = Router();

const deepChartCache = new Map<string, { data: any; expiresAt: number }>();
const DEEP_CHART_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

const horoscopeTemplates = {
  daily: [
    "The moon's current position highlights your need for emotional authenticity. Be honest with yourself today; a small revelation could lead to significant inner peace. Trust the subtle nudges of your intuition when making minor decisions.",
    "A planetary alignment brings a surge of creative energy to your daily routine. Approach mundane tasks from a new angle, and you might discover a hidden talent. Someone unexpected will offer guidance if you remain open to conversation.",
    "The dynamic between Mars and Venus suggests a day of balance and harmony in your interactions. Your ability to mediate will be called upon, resolving a lingering tension. Focus your evening on restorative practices.",
    "Uranus introduces a touch of unpredictability today. Embrace sudden changes in your schedule; they are leading you toward a necessary shift in perspective. Ground yourself spending a moment in nature.",
    "The sun highlights your sector of communication. It's a powerful day to express your underlying feelings or pitch a new idea you've been sitting on. Your words carry unusual weight and clarity right now."
  ],
  weekly: [
    "This week, the celestial currents are urging you to step out of your comfort zone and reassess long-term ambitions. A recurring theme of self-worth will surface, asking you to set firmer boundaries in both personal and professional spheres. By midweek, a surprising opportunity regarding your creative pursuits may arrive; don't dismiss it as a mere coincidence. The stars advise you to end the week with quiet reflection, allowing these new insights to settle into your consciousness.",
    "A rare trine occurring early this week brings emotional focus and profound clarity to chaotic situations. You are entering a period where your problem-solving skills will shine brightly, drawing admiration from peers. Be cautious of overcommitting your time, as the weekend alignments indicate a need for deep rest and spiritual restoration. Let the week unfold organically rather than forcing outcomes.",
    "The cosmic weather this week is characterized by transformative energy, particularly concerning your daily habits and health routines. You may feel an unusual pull to try a new wellness practice or rearrange your living space to improve energy flow. Relationship dynamics could feel intense around Thursday; listen more than you speak. Take the weekend to celebrate your small victories and cultivate gratitude.",
    "As Mercury shifts this week, prepare for a breakthrough in an ongoing project or a complex relationship that has felt stagnant. The friction you've recently felt is finally sparking a fire of true progress and understanding. Financial or resource-based decisions should be made with pragmatic care on Tuesday or Wednesday. Trust that the universe is aligning the right connections for you as the week concludes."
  ],
  monthly: [
    "The overarching theme for this lunar cycle is profound transformation and the shedding of outdated identities. Over the next four weeks, you will find yourself increasingly drawn away from superficial engagements, seeking deeper meaning and more authentic connections. Around the time of the full moon, expect a turning point regarding your career or public standing, bringing long-awaited recognition. However, you must remain grounded and authentic; do not let ego dictate your path. This month is about clearing the slate and preparing for a vibrant new chapter of spiritual and material abundance.",
    "This month, the planetary emphasis shifts heavily toward your sectors of learning, exploration, and philosophical growth. You are embarking on a 30-day journey of intense mental expansion, where old beliefs will be challenged by fresh, exciting perspectives. It's an excellent time to study, travel, or engage with communities that push you to think differently. The new moon will plant seeds of an idea that will blossom into a major life goal by the year's end. Keep your mind open, document your dreams, and allow your worldview to evolve beautifully.",
    "A powerful cosmic focus on foundations and emotional security dominates your chart this month, urging you to turn your attention homeward. You are being asked to heal ancestral patterns and create a deeply nurturing environment for yourself. While the outside world may demand your attention, your true work over these four weeks is internal and private. Expect deep, bonding moments with close family or chosen family mid-month. By the end of this cycle, you will step back into the world feeling emotionally fortified and vastly more secure in your own skin."
  ],
  yearly: [
    "This year is defined by a massive transit that will fundamentally restructure your approach to meaning and purpose. For the next twelve months, the universe is removing what is no longer aligned with your highest good, which may sometimes feel like upheaval, but is ultimately a liberating clearing process. You are being called to step into a leadership role within your own life, casting aside the victim narrative and embracing profound self-responsibility. Financially and professionally, this is a year of slow, steady building rather than overnight success; patience and discipline are your greatest allies. By the year's end, you will look back and barely recognize the person you used to be, having forged a resilient, deeply authentic version of yourself.",
    "The cosmic blueprint for your year is one of expansive social growth and the manifestation of long-held dreams through community. You will be pulled away from isolation and thrust into networks that resonate with your deeply held values. It's a year where who you know will beautifully intersect with what you know, leading to serendipitous opportunities that change your life trajectory. You must, however, guard against scattering your energy too widely; focus on the connections that truly feed your soul. This year promises joyful collaborative creations, unexpected benefactors, and the sweet realization that you are profoundly supported by the universe and the people within it."
  ]
};

const horoscopeTemplatesFa = {
  daily: [
    "موقعیت کنونی ماه اهمیت نیاز شما به اصالت عاطفی را برجسته می‌کند. امروز با خودتان صادق باشید؛ یک کشف درونی کوچک می‌تواند به آرامش عمیقی منجر شود. به ندای قلبی خود اعتماد کنید.",
    "یک هم‌ترازی سیاره‌ای موجی از انرژی خلاقانه را به برنامه‌های روزمره‌تان وارد می‌کند. در هنگام انجام کارها از زاویه‌ای جدید به مسائل نگاه کنید. فردی غیرمنتظره به شما راهنمایی خواهد داد.",
    "پویایی بین مریخ و ونوس، روزی پر از تعادل و هماهنگی در روابط شما را نوید می‌دهد. توانایی شما در واسطه‌گری مورد استفاده قرار می‌گیرد و تنش‌های باقی‌مانده را حل خواهد کرد.",
    "اورانوس امروز کمی غیرقابل پیش‌بینی بودن را به روز شما اضافه می‌کند. تغییرات ناگهانی در برنامه‌هایتان را در آغوش بگیرید؛ آن‌ها شما را به سمت یک تغییر زاویه دید ضروری هدایت می‌کنند.",
    "خورشید بخش مربوط به ارتباطات شما را روشن می‌کند. امروز روز بسیار قدرتمندی برای بیان احساسات پنهانتان یا مطرح کردن ایده‌های جدیدی است که تا به حال مسکوت گذاشته‌ بودید."
  ],
  weekly: [
    "این هفته، جریانات کیهانی از شما می‌خواهند از منطقه امن خود خارج شوید. موضوع تکرارشونده‌ی ارزش‌های درونی دوباره نمودار می‌شود. اواسط هفته، فرصت شگفت‌انگیزی درباره کارهای خلاقانه پیش می‌آید.",
    "یک زاویه تثلیث نادر در اوایل این هفته تمرکز احساسی و وضوح عمیقی در شرایط آشفته به ارمغان می‌آورد. شما وارد دوره‌ای می‌شوید که مهارت‌های حل مشکل‌تان به شدت می‌درخشد.",
    "آب و هوای کیهانی این هفته مملو از انرژی‌های دگرگون‌کننده‌ است. ممکن است به صورت غیرعادی به سمت امتحان کردن یک روش سلامتی جدید یا تغییر چیدمان فضای زندگی خود کشیده شوید.",
    "با تغییر مسیر عطارد در این هفته، خود را برای یک پیشرفت در پروژه‌ای ناتمام آماده کنید. اصطکاکی که اخیراً احساس می‌کردید، در نهایت به آتش یک پیشرفت واقعی تبدیل می‌شود."
  ],
  monthly: [
    "موضوع اصلی این چرخه قمری، دگرگونی عمیق و رها کردن هویت‌های منسوخ شده است. طی چهار هفته آینده، متوجه می‌شوید که به طور فزاینده‌ای از درگیری‌های سطحی دور می‌شوید.",
    "این ماه، تأکید سیاره‌ای به شدت به سمت بخش‌های یادگیری و رشد فلسفی شما متمایل می‌شود. شما در حال آغاز یک سفر سی روزه از توسعه ذهنی شدید هستید.",
    "یک تمرکز کیهانی قدرتمند روی پایه‌ها و امنیت عاطفی، نمودار شما را در این ماه در دست می‌گیرد. از شما خواسته شده که الگوهای قدیمی را التیام بخشید."
  ],
  yearly: [
    "این سال با یک گذر عظیم تعریف می‌شود که رویکرد شما به معنا و هدفمندی را به طور اساسی تغییر ساختار می‌دهد. برای دوازده ماه آینده، کیهان هر آنچه را که دیگر با بهترین حالت شما هم‌سو نیست، حذف می‌کند.",
    "طرح کیهانی سال شما شامل شکوفایی اجتماعی و تجلی آرزوهای دیرینه‌ است. شما از انزوا دور می‌شوید و به شبکه‌هایی کشیده می‌شوید که با ارزش‌های عمیق درونیتان طنین‌انداز می‌شوند."
  ]
};

chartRouter.post("/calendar", (req, res) => {
  const { userId, dateOfBirth, locale } = req.body;
  const baseId = userId || 'unknown';
  const dob = dateOfBirth || '1990-01-01';
  const isFa = locale === "fa";
  
  const now = new Date();
  const currentDay = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const currentWeek = `${now.getFullYear()}-W${Math.floor(now.getDate() / 7)}`;
  const currentMonth = `${now.getFullYear()}-${now.getMonth()}`;
  const currentYear = `${now.getFullYear()}`;

  const dayRng = seededRandom(hashString(baseId + dob + currentDay));
  const weekRng = seededRandom(hashString(baseId + dob + currentWeek));
  const monthRng = seededRandom(hashString(baseId + dob + currentMonth));
  const yearRng = seededRandom(hashString(baseId + dob + currentYear));

  const templates = isFa ? horoscopeTemplatesFa : horoscopeTemplates;

  const dText = templates.daily[Math.floor(dayRng() * templates.daily.length)];
  const wText = templates.weekly[Math.floor(weekRng() * templates.weekly.length)];
  const mText = templates.monthly[Math.floor(monthRng() * templates.monthly.length)];
  const yText = templates.yearly[Math.floor(yearRng() * templates.yearly.length)];

  res.json({ data: {
    daily: { title: isFa ? "نبض کیهانی روزانه" : "Daily Cosmic Pulse", content: dText },
    weekly: { title: isFa ? "کمان هفتگی" : "The Weekly Arc", content: wText },
    monthly: { title: isFa ? "تم کلی چرخه قمری" : "Lunar Cycle Overarching Theme", content: mText },
    yearly: { title: isFa ? "سفر اختری سالانه" : "Yearly Astral Journey", content: yText }
  }});
});

chartRouter.get("/deep", async (req, res) => {
  const { dob, userId, locale } = req.query;
  const inputDob = (dob as string) || '1990-01-01';
  const rng = seededRandom(hashString((userId as string || 'default') + inputDob));
  const isFa = locale === "fa";
  
  let sign = 'Aries';
  let signFa = 'حمل';
  if (inputDob.includes('-')) {
    const parts = inputDob.split('-');
    sign = getZodiacSign(parseInt(parts[2], 10), parseInt(parts[1], 10));
    const farsiMap: Record<string, string> = {
      Aries: 'حمل', Taurus: 'ثور', Gemini: 'جوزا', Cancer: 'سرطان', Leo: 'اسد', Virgo: 'سنبله',
      Libra: 'میزان', Scorpio: 'عقرب', Sagittarius: 'قوس', Capricorn: 'جدی', Aquarius: 'دلو', Pisces: 'حوت'
    };
    signFa = farsiMap[sign] || sign;
  }

  const cacheKey = `${sign}:${isFa ? 'fa' : 'en'}`;
  const cached = deepChartCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({ data: cached.data });
  }

  try {
    const ai = getGeminiClient();
    if (ai && !isGeminiRateLimited()) {
      const prompt = `You are a talented astrologer providing a "deep chart reading". 
Provide 4 short paragraphs (Core Identity, The Shadow Self, Career Path, Romantic Destiny) based on the sun sign: ${sign}.
Language: ${isFa ? 'Persian (Farsi)' : 'English'}.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              core: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING }
                },
                required: ["title", "content"]
              },
              shadow: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING }
                },
                required: ["title", "content"]
              },
              career: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING }
                },
                required: ["title", "content"]
              },
              romantic: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING }
                },
                required: ["title", "content"]
              }
            },
            required: ["core", "shadow", "career", "romantic"]
          }
        }
      });
      
      if (response.text) {
        const parsed = JSON.parse(response.text);
        deepChartCache.set(cacheKey, { data: parsed, expiresAt: Date.now() + DEEP_CHART_CACHE_TTL_MS });
        return res.json({ data: parsed });
      }
    }
  } catch (err: any) {
    if (isQuotaOrRateLimitError(err)) {
      markGeminiRateLimited(err);
    } else {
      console.error("AI Chart Error:", err?.message || err);
    }
  }

  const coreTexts = isFa ? [
    `خورشید شما در نشان ${signFa} به شما مخزنی از قدرت درونی و جذابیت غیرقابل انکار می‌دهد. شما با ترکیبی منحصر به فرد از شور و شوق و دیدگاه عمل‌گرایانه با زندگی روبرو می‌شوید.`,
    `با تأثیر قوی ${signFa} در نمودار تولد شما، هویت اصلی شما عمیقاً دلسوزانه و به شدت خلاقانه است. شما استعدادی ذاتی در درک چیزهایی دارید که دیگران نمی‌بینند.`,
    `انرژی پایه‌ای شما که ریشه در ${signFa} دارد، شما را تبدیل به یک پیشگام طبیعی می‌کند. کیهان هوشی به شما هدیه داده که ایده‌ها را به سرعت ترکیب می‌کند و از شما در میان هم‌نسلانتان یک انسان با دید باز می‌سازد.`
  ] : [
    `Your natal sun in ${sign} gives you an extraordinary reservoir of inner strength and undeniable magnetism. You approach life with a unique blend of passion and pragmatic vision.`,
    `With a strong ${sign} influence in your chart, your core identity is deeply compassionate and intensely creative. You have an innate ability to perceive what others miss.`,
    `Your foundational energy, rooted in ${sign}, marks you as a natural pioneer. The cosmos gifted you with an intellect that synthesizes ideas rapidly, making you a visionary among peers.`
  ];

  const shadowTexts = isFa ? [
    "بخش تاریک و سایه‌ی شما اغلب درگیر ترس از آسیب‌پذیری است. ممکن است برای پنهان کردن میل عمیق خود به صمیمیت عاطفی، زرهی از استقلال و بی‌نیازی به تن کنید.",
    "ماه پنهان در نمودار شما نشاندهنده‌ی تمایلی به کمال‌گرایی است که مانع اقدام می‌شود. پذیرفتن زیبایی ناقص بودن، مهم‌ترین تکلیف روح شماست.",
    "در زیر لایه‌های بیرونی، شکی تکرارشونده درباره ارزش واقعی خودتان وجود دارد. عمیق‌ترین التیام شما از تشخیص این موضوع حاصل می‌شود که ارزشتان ذاتی است، نه حاصل موفقیت‌های بی‌پایان."
  ] : [
    "Your shadow self often grapples with a fear of vulnerability. You may project an armor of independence to hide a deep yearning for true emotional intimacy.",
    "The hidden moon in your chart points to a tendency towards perfectionism that paralyzes action. Embracing the beauty of the flawed and incomplete is your soul's great homework.",
    "Beneath the surface, there is a recurring doubt regarding your true worth. Your deepest healing comes from recognizing that your value is intrinsic, not earned through endless achievement."
  ];

  const careerTexts = isFa ? [
    "نقطه Midheaven در نمودار شما نشان می‌دهد که شما برای مسیری تعیین شده‌اید که شامل راهنمایی یا شفای دیگران است. ساختارهای سنتی شرکتی ممکن است روح شما را آزار دهد.",
    "از نظر نجومی، بخش شغلی شما توسط مشتری حمایت می‌شود که نشان‌دهنده موفقیت در ارتباطات، نویسندگی یا تکنولوژی است. ثروت مالی زمانی به دنبالتان می‌آید که حقیقت معتبر خود را بیان کنید.",
    "شما یک سازنده تمام عیار هستید. نمودار شما صعودی کند اما غیرقابل شکست به سمت مهارت در یک زمینه بسیار تخصصی را نشان می‌دهد. در مسیر بمانید تا کائنات پاداش تمرکزتان را بدهد."
  ] : [
    "The Midheaven in your chart suggests you are destined for a path that involves guiding or healing others. Traditional corporate structures may chafe your spirit; look for roles that allow autonomy.",
    "Astrologically, your career sector is favored by Jupiter, indicating success in communications, writing, or technology. Financial abundance follows when you speak your authentic truth.",
    "You are a master builder. Your chart shows a slow but unbreakable ascent to mastery in a highly specialized field. Stay the course; the universe rewards your disciplined focus."
  ];

  res.json({ data: {
    core: { title: isFa ? "هویت اصلی و خورشید زمان تولد" : "Core Identity & Natal Sun", content: coreTexts[Math.floor(rng() * coreTexts.length)] },
    shadow: { title: isFa ? "بخش سایه و ناخودآگاه" : "The Shadow Self & Subconscious", content: shadowTexts[Math.floor(rng() * shadowTexts.length)] },
    career: { title: isFa ? "مسیر شغلی و سرنوشت" : "Career Path & Midheaven", content: careerTexts[Math.floor(rng() * careerTexts.length)] },
    romantic: { title: isFa ? "سرنوشت عاشقانه و ونوس" : "Romantic Destiny & Venus", content: isFa ? "عشق زمانی فرا می‌رسد که ونوس از خانه پنجم شما عبور کند. الگوهای ارتباطی شما نیاز عمیقی به ارتباط معنوی و فیزیکی نشان می‌دهد." : "Love awaits when Venus transits your 5th house. Your relational patterns show a deep need for spiritual as well as physical connection." }
  }});
});
