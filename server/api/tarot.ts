import { Router } from 'express';
import { seededRandom, hashString } from '../utils/crypto';

export const tarotRouter = Router();

tarotRouter.get("/3card", (req, res) => {
  const locale = req.query.locale as string || "en";
  const isFa = locale === "fa";
  
  const cards = [
    { name: isFa ? "ابله" : "The Fool", name_en: "The Fool", meaning: isFa ? "یک شروع تازه، جهشی جسورانه، ایمان به ناشناخته‌ها و رهایی از محدودیت‌های گذشته." : "A new beginning, taking a leap of faith, exploring the unknown.", image: "https://upload.wikimedia.org/wikipedia/en/9/90/RWS_Tarot_00_Fool.jpg" },
    { name: isFa ? "جادوگر" : "The Magician", name_en: "The Magician", meaning: isFa ? "قدرت اراده، تجلی خواسته‌ها، استفاده از مهارت‌ها برای آفرینش واقعیت جدید." : "Manifestation, resourcefulness, power, and creating your reality.", image: "https://upload.wikimedia.org/wikipedia/en/d/de/RWS_Tarot_01_Magician.jpg" },
    { name: isFa ? "کاهن اعظم" : "The High Priestess", name_en: "The High Priestess", meaning: isFa ? "شهود عمیق، خرد پنهان ضمیر ناخودآگاه و گوش دادن به ندای درون." : "Intuition, unconscious knowledge, listening to your inner voice.", image: "https://upload.wikimedia.org/wikipedia/en/8/88/RWS_Tarot_02_High_Priestess.jpg" },
    { name: isFa ? "امپراتور زن" : "The Empress", name_en: "The Empress", meaning: isFa ? "زایش، فراوانی، طبیعت، باروری و تغذیه جسم و روح." : "Femininity, nature, abundance, nurturing your creations.", image: "https://upload.wikimedia.org/wikipedia/en/d/d2/RWS_Tarot_03_Empress.jpg" },
    { name: isFa ? "امپراتور" : "The Emperor", name_en: "The Emperor", meaning: isFa ? "اقتدار، ساختار، ثبات، و ایجاد پایه های مستحکم برای آینده." : "Authority, establishment, structure, and solid foundations.", image: "https://upload.wikimedia.org/wikipedia/en/c/c3/RWS_Tarot_04_Emperor.jpg" },
    { name: isFa ? "عشاق" : "The Lovers", name_en: "The Lovers", meaning: isFa ? "عشق، هماهنگی قلبی، انتخاب‌های مهم در روابط و پیوندهای عمیق." : "Love, harmony, relationships, and important life choices.", image: "https://upload.wikimedia.org/wikipedia/en/d/db/RWS_Tarot_06_Lovers.jpg" },
    { name: isFa ? "برج" : "The Tower", name_en: "The Tower", meaning: isFa ? "تحولات ناگهانی، فروپاشی افتخارات دروغین و بیداری دردناک اما ضروری." : "Sudden upheaval, broken pride, inevitable but necessary change.", image: "https://upload.wikimedia.org/wikipedia/en/5/53/RWS_Tarot_16_Tower.jpg" },
    { name: isFa ? "ستاره" : "The Star", name_en: "The Star", meaning: isFa ? "امید تازه، ایمان، تجدید قوا و آرامش کیهانی پس از طوفان." : "Hope, faith, rejuvenation, and cosmic peace after the storm.", image: "https://upload.wikimedia.org/wikipedia/en/c/cd/RWS_Tarot_17_Star.jpg" },
  ];
  // Shuffle and pick 3
  const shuffled = cards.sort(() => 0.5 - Math.random());
  res.json({ spread: [
    { ...shuffled[0], position: isFa ? "گذشته" : "Past" },
    { ...shuffled[1], position: isFa ? "حال" : "Present" },
    { ...shuffled[2], position: isFa ? "آینده" : "Future" }
  ]});
});

tarotRouter.post("/interpret", (req, res) => {
  const { cards, userLocale } = req.body;
  let cardNamesStr = "";
  if (cards && Array.isArray(cards)) {
    cardNamesStr = cards.map(c => c.name).join(" و ");
  }
  const isFa = userLocale === "fa";
  
  const interpretationsFa = [
    `کارت‌های ${cardNamesStr} حامل پیامی روشن و قدرتمند هستند. این ترکیب نشان می‌دهد که کائنات با مسیر شما همراه و هماهنگ است. با قلبی گشوده تغییرات پیش رو را در آغوش بگیرید، زیرا این انرژی‌های کیهانی برای باز کردن درهای جدید در زندگی شما صف کشیده‌اند. شجاعت داشته باشید.`,
    `تأمل در کارت‌های ${cardNamesStr} نیاز شما را به سکوت و درون‌نگری در این مقطع از زندگی نشان می‌دهد. ستارگان اشاره می‌کنند که حقایقی پنهان از گذشته به زودی رخ می‌نماید. آماده باشید که لایه‌های عمیق‌تری از آگاهی را کشف کنید. صبوری و تمرکز درونی، کلید موفقیت شما در این مسیر است.`,
    `کارت‌های ${cardNamesStr} تأیید می‌کند که مسیر شما کاملاً با سرنوشت الهی‌تان تطابق دارد. حضور این کارت‌ها در کنار هم به معنای دعوت کیهان برای برداشتن قدم‌های جسورانه است، چرا که شما اکنون توسط انرژی‌های برتر پشتیبانی می‌شوید. زمان دست روی دست گذاشتن نیست؛ اقدام کنید.`,
    `این ترکیب از کارت‌های ${cardNamesStr} به شما هشدار می‌دهد که محتاط باشید. جریانات ستاره‌ای در اطراف شما در حال تغییر و جا‌به‌جایی است و ممکن است چالش‌های غیرمنتظره‌ای به همراه داشته باشد. با این حال، این دگرگونی‌ها برای رشد و ارتقای روحی شما ضروری هستند. قوی بمانید.`
  ];
  
  const interpretationsEn = [
    `Your draw of ${cardNamesStr} shows a powerful narrative. The cosmos favors your journey. Embrace the changes ahead with an open heart knowing these forces are at play.`,
    `Reflecting on ${cardNamesStr}, a period of introspection is needed. The stars indicate hidden truths related to your past will soon surface.`,
    `Your path is aligned with your destiny. The presence of ${cardNamesStr} suggests taking bold steps, for the universe supports you in this combination.`,
    `Caution is advised. The astral currents surrounding ${cardNamesStr} are shifting, bringing unexpected challenges but ultimately profound growth.`
  ];

  const interpretations = isFa ? interpretationsFa : interpretationsEn;
  // Make it deterministic based on the cards
  const rng = seededRandom(hashString(cardNamesStr || "tarot"));
  const interpretation = interpretations[Math.floor(rng() * interpretations.length)];
  res.json({ interpretation });
});
