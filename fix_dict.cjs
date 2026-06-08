const fs = require('fs');

let file = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

const dictionaries = {
  es: {
    "planet.sun": "Sol", "planet.moon": "Luna", "planet.mercury": "Mercurio", "planet.venus": "Venus", "planet.mars": "Marte", "planet.jupiter": "Júpiter", "planet.saturn": "Saturno",
    "deep.identity": "Identidad", "deep.emotions": "Emociones", "deep.intellect": "Intelecto", "deep.love": "Amor", "deep.action": "Acción", "deep.growth": "Crecimiento", "deep.structure": "Estructura",
    "deep.trine": "Trino", "deep.square": "Cuadratura", "deep.oppose": "Oposición", "deep.conjunct": "Conjunción",
    "deep.legendPlanets": "Planetas", "deep.legendAspects": "Aspectos", "deep.legendZodiac": "Anillo Zodiacal", "deep.placementsTitle": "Posiciones Planetarias", "deep.house": "Casa",
    "deep.core": "Núcleo", "deep.shadow": "Sombra", "deep.career": "Carrera", "deep.romantic": "Romántico",
    "zodiac.aries": "Aries", "zodiac.taurus": "Tauro", "zodiac.gemini": "Géminis", "zodiac.cancer": "Cáncer", "zodiac.leo": "Leo", "zodiac.virgo": "Virgo", "zodiac.libra": "Libra", "zodiac.scorpio": "Escorpio", "zodiac.sagittarius": "Sagitario", "zodiac.capricorn": "Capricornio", "zodiac.aquarius": "Acuario", "zodiac.pisces": "Piscis"
  },
  fa: {
    "planet.sun": "خورشید", "planet.moon": "ماه", "planet.mercury": "عطارد", "planet.venus": "زهره", "planet.mars": "مریخ", "planet.jupiter": "مشتری", "planet.saturn": "زحل",
    "deep.identity": "هویت", "deep.emotions": "احساسات", "deep.intellect": "عقل و هوش", "deep.love": "عشق", "deep.action": "عمل", "deep.growth": "رشد", "deep.structure": "ساختار",
    "deep.trine": "تثلیث", "deep.square": "تربیع", "deep.oppose": "مقابله", "deep.conjunct": "مقارنه",
    "deep.legendPlanets": "سیارات", "deep.legendAspects": "زوایا (خطوط)", "deep.legendZodiac": "حلقه نشان‌ها", "deep.placementsTitle": "موقعیت سیارات", "deep.house": "خانه",
    "deep.core": "هویت اصلی", "deep.shadow": "سایه درون", "deep.career": "کار و ثروت", "deep.romantic": "سرنوشت عاطفی",
    "zodiac.aries": "حمل (فروردین)", "zodiac.taurus": "ثور (اردیبهشت)", "zodiac.gemini": "جوزا (خرداد)", "zodiac.cancer": "سرطان (تیر)", "zodiac.leo": "اسد (مرداد)", "zodiac.virgo": "سنبله (شهریور)", "zodiac.libra": "میزان (مهر)", "zodiac.scorpio": "عقرب (آبان)", "zodiac.sagittarius": "قوس (آذر)", "zodiac.capricorn": "جدی (دی)", "zodiac.aquarius": "دلو (بهمن)", "zodiac.pisces": "حوت (اسفند)"
  },
  fr: {
    "planet.sun": "Soleil", "planet.moon": "Lune", "planet.mercury": "Mercure", "planet.venus": "Vénus", "planet.mars": "Mars", "planet.jupiter": "Jupiter", "planet.saturn": "Saturne",
    "deep.identity": "Identité", "deep.emotions": "Émotions", "deep.intellect": "Intellect", "deep.love": "Amour", "deep.action": "Action", "deep.growth": "Croissance", "deep.structure": "Structure",
    "deep.trine": "Trigone", "deep.square": "Carré", "deep.oppose": "Opposition", "deep.conjunct": "Conjonction",
    "deep.legendPlanets": "Planètes", "deep.legendAspects": "Aspects", "deep.legendZodiac": "Zodiaque", "deep.placementsTitle": "Placements Planétaires", "deep.house": "Maison",
    "deep.core": "Noyau", "deep.shadow": "Ombre", "deep.career": "Carrière", "deep.romantic": "Romantique",
    "zodiac.aries": "Bélier", "zodiac.taurus": "Taureau", "zodiac.gemini": "Gémeaux", "zodiac.cancer": "Cancer", "zodiac.leo": "Lion", "zodiac.virgo": "Vierge", "zodiac.libra": "Balance", "zodiac.scorpio": "Scorpion", "zodiac.sagittarius": "Sagittaire", "zodiac.capricorn": "Capricorne", "zodiac.aquarius": "Verseau", "zodiac.pisces": "Poissons"
  },
  de: {
    "planet.sun": "Sonne", "planet.moon": "Mond", "planet.mercury": "Merkur", "planet.venus": "Venus", "planet.mars": "Mars", "planet.jupiter": "Jupiter", "planet.saturn": "Saturn",
    "deep.identity": "Identität", "deep.emotions": "Emotionen", "deep.intellect": "Intellekt", "deep.love": "Liebe", "deep.action": "Aktion", "deep.growth": "Wachstum", "deep.structure": "Struktur",
    "deep.trine": "Trigon", "deep.square": "Quadrat", "deep.oppose": "Opposition", "deep.conjunct": "Konjunktion",
    "deep.legendPlanets": "Planeten", "deep.legendAspects": "Aspekte", "deep.legendZodiac": "Tierkreis", "deep.placementsTitle": "Planetenstellungen", "deep.house": "Haus",
    "deep.core": "Kern", "deep.shadow": "Schatten", "deep.career": "Karriere", "deep.romantic": "Romantik"
  },
  hi: {
    "planet.sun": "सूर्य", "planet.moon": "चंद्र", "planet.mercury": "बुध", "planet.venus": "शुक्र", "planet.mars": "मंगल", "planet.jupiter": "बृहस्पति", "planet.saturn": "शनि",
    "deep.identity": "पहचान", "deep.emotions": "भावनाएँ", "deep.intellect": "बुद्धि", "deep.love": "प्रेम", "deep.action": "कर्म", "deep.growth": "विकास", "deep.structure": "संरचना",
    "deep.trine": "त्रिकोण", "deep.square": "केंद्र", "deep.oppose": "विपक्ष", "deep.conjunct": "युति",
    "deep.legendPlanets": "ग्रह", "deep.legendAspects": "दृष्टि", "deep.legendZodiac": "राशि चक्र", "deep.placementsTitle": "ग्रहीय स्थिति", "deep.house": "भाव",
    "deep.core": "मूल पहचान", "deep.shadow": "भीतरी छाया", "deep.career": "करियर", "deep.romantic": "प्रेम संबंध",
    "zodiac.aries": "मेष", "zodiac.taurus": "वृषभ", "zodiac.gemini": "मिथुन", "zodiac.cancer": "कर्क", "zodiac.leo": "सिंह", "zodiac.virgo": "कन्या", "zodiac.libra": "तुला", "zodiac.scorpio": "वृश्चिक", "zodiac.sagittarius": "धनु", "zodiac.capricorn": "मकर", "zodiac.aquarius": "कुंभ", "zodiac.pisces": "मीन"
  },
  ja: {
    "planet.sun": "太陽", "planet.moon": "月", "planet.mercury": "水星", "planet.venus": "金星", "planet.mars": "火星", "planet.jupiter": "木星", "planet.saturn": "土星",
    "deep.identity": "アイデンティティ", "deep.emotions": "感情", "deep.intellect": "知性", "deep.love": "愛", "deep.action": "行動", "deep.growth": "成長", "deep.structure": "構造",
    "deep.core": "コア", "deep.shadow": "シャドウ", "deep.career": "キャリア", "deep.romantic": "恋愛",
    "zodiac.aries": "牡羊座", "zodiac.taurus": "牡牛座", "zodiac.gemini": "双子座", "zodiac.cancer": "蟹座", "zodiac.leo": "獅子座", "zodiac.virgo": "乙女座", "zodiac.libra": "天秤座", "zodiac.scorpio": "蠍座", "zodiac.sagittarius": "射手座", "zodiac.capricorn": "山羊座", "zodiac.aquarius": "水瓶座", "zodiac.pisces": "魚座"
  },
  zh: {
    "planet.sun": "太阳", "planet.moon": "月亮", "planet.mercury": "水星", "planet.venus": "金星", "planet.mars": "火星", "planet.jupiter": "木星", "planet.saturn": "土星",
    "deep.identity": "身份", "deep.emotions": "情感", "deep.intellect": "智力", "deep.love": "爱情", "deep.action": "行动", "deep.growth": "成长", "deep.structure": "结构",
    "deep.core": "核心", "deep.shadow": "阴暗面", "deep.career": "事业", "deep.romantic": "感情",
    "zodiac.aries": "白羊座", "zodiac.taurus": "金牛座", "zodiac.gemini": "双子座", "zodiac.cancer": "巨蟹座", "zodiac.leo": "狮子座", "zodiac.virgo": "处女座", "zodiac.libra": "天秤座", "zodiac.scorpio": "天蝎座", "zodiac.sagittarius": "射手座", "zodiac.capricorn": "摩羯座", "zodiac.aquarius": "水瓶座", "zodiac.pisces": "双鱼座"
  },
  ru: {
    "planet.sun": "Солнце", "planet.moon": "Луна", "planet.mercury": "Меркурий", "planet.venus": "Венера", "planet.mars": "Марс", "planet.jupiter": "Юпитер", "planet.saturn": "Сатурн",
    "deep.identity": "Идентичность", "deep.emotions": "Эмоции", "deep.intellect": "Интеллект", "deep.love": "Любовь", "deep.action": "Действие", "deep.growth": "Рост", "deep.structure": "Структура",
    "deep.core": "Суть", "deep.shadow": "Тень", "deep.career": "Карьера", "deep.romantic": "Романтика",
    "zodiac.aries": "Овен", "zodiac.taurus": "Телец", "zodiac.gemini": "Близнецы", "zodiac.cancer": "Рак", "zodiac.leo": "Лев", "zodiac.virgo": "Дева", "zodiac.libra": "Весы", "zodiac.scorpio": "Скорпион", "zodiac.sagittarius": "Стрелец", "zodiac.capricorn": "Козерог", "zodiac.aquarius": "Водолей", "zodiac.pisces": "Рыбы"
  },
  pt: {
    "planet.sun": "Sol", "planet.moon": "Lua", "planet.mercury": "Mercúrio", "planet.venus": "Vênus", "planet.mars": "Marte", "planet.jupiter": "Júpiter", "planet.saturn": "Saturno",
    "deep.identity": "Identidade", "deep.emotions": "Emoções", "deep.intellect": "Intelecto", "deep.love": "Amor", "deep.action": "Ação", "deep.growth": "Crescimento", "deep.structure": "Estrutura",
    "deep.trine": "Trígono", "deep.square": "Quadratura", "deep.oppose": "Oposição", "deep.conjunct": "Conjunção",
    "deep.legendPlanets": "Planetas", "deep.legendAspects": "Aspectos", "deep.legendZodiac": "Zodíaco", "deep.placementsTitle": "Posições", "deep.house": "Casa",
    "deep.core": "Núcleo", "deep.shadow": "Sombra", "deep.career": "Carreira", "deep.romantic": "Romance",
    "zodiac.aries": "Áries", "zodiac.taurus": "Touro", "zodiac.gemini": "Gêmeos", "zodiac.cancer": "Câncer", "zodiac.leo": "Leão", "zodiac.virgo": "Virgem", "zodiac.libra": "Libra", "zodiac.scorpio": "Escorpião", "zodiac.sagittarius": "Sagitário", "zodiac.capricorn": "Capricórnio", "zodiac.aquarius": "Aquário", "zodiac.pisces": "Peixes",
    // Added other missing tabs
    "tab.deep": "Aprofundado", "tab.calendar": "Calendário", "tab.tarot": "Tarô", "tab.oracle": "Oráculo", "tab.synastry": "Sinastria"
  },
  id: {
    "planet.sun": "Matahari", "planet.moon": "Bulan", "planet.mercury": "Merkurius", "planet.venus": "Venus", "planet.mars": "Mars", "planet.jupiter": "Jupiter", "planet.saturn": "Saturnus",
    "deep.identity": "Identitas", "deep.emotions": "Emosi", "deep.intellect": "Intelejen", "deep.love": "Cinta", "deep.action": "Aksi", "deep.growth": "Pertumbuhan", "deep.structure": "Struktur",
    "deep.trine": "Trine", "deep.square": "Square", "deep.oppose": "Oppose", "deep.conjunct": "Konjungsi",
    "deep.legendPlanets": "Planet", "deep.legendAspects": "Aspek", "deep.legendZodiac": "Zodiak", "deep.placementsTitle": "Posisi Planet", "deep.house": "Rumah",
    "deep.core": "Inti", "deep.shadow": "Bayangan", "deep.career": "Karier", "deep.romantic": "Romansa",
    "zodiac.aries": "Aries", "zodiac.taurus": "Taurus", "zodiac.gemini": "Gemini", "zodiac.cancer": "Cancer", "zodiac.leo": "Leo", "zodiac.virgo": "Virgo", "zodiac.libra": "Libra", "zodiac.scorpio": "Scorpio", "zodiac.sagittarius": "Sagitarius", "zodiac.capricorn": "Capricorn", "zodiac.aquarius": "Aquarius", "zodiac.pisces": "Pisces",
    "tab.deep": "Mendalam", "tab.calendar": "Kalender", "tab.tarot": "Tarot", "tab.oracle": "Orakel", "tab.synastry": "Sinastri"
  },
  it: {
    "planet.sun": "Sole", "planet.moon": "Luna", "planet.mercury": "Mercurio", "planet.venus": "Venere", "planet.mars": "Marte", "planet.jupiter": "Giove", "planet.saturn": "Saturno",
    "deep.identity": "Identità", "deep.emotions": "Emozioni", "deep.intellect": "Intelletto", "deep.love": "Amore", "deep.action": "Azione", "deep.growth": "Crescita", "deep.structure": "Struttura",
    "deep.trine": "Trigono", "deep.square": "Quadratura", "deep.oppose": "Opposizione", "deep.conjunct": "Congiunzione",
    "deep.legendPlanets": "Pianeti", "deep.legendAspects": "Aspetti", "deep.legendZodiac": "Zodiaco", "deep.placementsTitle": "Posizionamenti Pianeti", "deep.house": "Casa",
    "deep.core": "Nucleo", "deep.shadow": "Ombra", "deep.career": "Carriera", "deep.romantic": "Romantico",
    "zodiac.aries": "Ariete", "zodiac.taurus": "Toro", "zodiac.gemini": "Gemelli", "zodiac.cancer": "Cancro", "zodiac.leo": "Leone", "zodiac.virgo": "Vergine", "zodiac.libra": "Bilancia", "zodiac.scorpio": "Scorpione", "zodiac.sagittarius": "Sagittario", "zodiac.capricorn": "Capricorno", "zodiac.aquarius": "Acquario", "zodiac.pisces": "Pesci",
    "tab.deep": "Profondo", "tab.calendar": "Calendario", "tab.tarot": "Tarocco", "tab.oracle": "Oracolo", "tab.synastry": "Sinastria"
  }
};

let lines = file.split("\n");
let inBlock = false;
let currentLang = '';

for (let i = 0; i < lines.length; i++) {
  const blockStartMatch = lines[i].match(/^\s*([a-z]{2}): \{/);
  if (blockStartMatch) {
    currentLang = blockStartMatch[1];
    inBlock = true;
    continue;
  }
  if (inBlock && lines[i].match(/^\s*\},?/)) {
    inBlock = false;
    currentLang = '';
    continue;
  }
  
  if (inBlock && currentLang && dictionaries[currentLang]) {
     const kvMatch = lines[i].match(/^(\s*)"([^"]+)"\s*:\s*"(.*?)"(,?)(\s*)$/);
     if (kvMatch) {
        const key = kvMatch[2];
        if (dictionaries[currentLang][key]) {
           lines[i] = kvMatch[1] + '"' + key + '": "' + dictionaries[currentLang][key] + '"' + kvMatch[4] + kvMatch[5];
        }
     }
  }
}

let result = lines.join("\n");

if (!result.includes("  it: {")) {
   let enBlockMatch = result.match(/\n  en: \{\n([\s\S]*?)\n  \},/);
   if (enBlockMatch) {
     let newBlock = enBlockMatch[1];
     let newLines = newBlock.split("\n");
     for (let i=0; i<newLines.length; i++) {
        const kvMatch = newLines[i].match(/^(\s*)"([^"]+)"\s*:\s*"(.*?)"(,?)(\s*)$/);
        if (kvMatch) {
           const key = kvMatch[2];
           if (dictionaries['it'][key]) {
              newLines[i] = kvMatch[1] + '"' + key + '": "' + dictionaries['it'][key] + '"' + kvMatch[4] + kvMatch[5];
           }
        }
     }
     const itCode = "\n  it: {\n" + newLines.join("\n") + "\n  }\n};\n\nexport const LanguageContext";
     result = result.replace(/\s*\};\s*\nexport const LanguageContext/, itCode);
   }
}

fs.writeFileSync('src/contexts/LanguageContext.tsx', result, 'utf8');

console.log("Replaced successfully!");
