const fs = require('fs');

const additionsEN = {
  "zodiac.aries": "Aries",
  "zodiac.taurus": "Taurus",
  "zodiac.gemini": "Gemini",
  "zodiac.cancer": "Cancer",
  "zodiac.leo": "Leo",
  "zodiac.virgo": "Virgo",
  "zodiac.libra": "Libra",
  "zodiac.scorpio": "Scorpio",
  "zodiac.sagittarius": "Sagittarius",
  "zodiac.capricorn": "Capricorn",
  "zodiac.aquarius": "Aquarius",
  "zodiac.pisces": "Pisces",
  "loc.la": "Los Angeles, USA",
  "loc.london": "London, UK",
  "loc.paris": "Paris, France",
  "format.name_age": "{name}, {age}"
};

const additionsFA = {
  "zodiac.aries": "فروردین (Aries)",
  "zodiac.taurus": "اردیبهشت (Taurus)",
  "zodiac.gemini": "خرداد (Gemini)",
  "zodiac.cancer": "تیر (Cancer)",
  "zodiac.leo": "مرداد (Leo)",
  "zodiac.virgo": "شهریور (Virgo)",
  "zodiac.libra": "مهر (Libra)",
  "zodiac.scorpio": "آبان (Scorpio)",
  "zodiac.sagittarius": "آذر (Sagittarius)",
  "zodiac.capricorn": "دی (Capricorn)",
  "zodiac.aquarius": "بهمن (Aquarius)",
  "zodiac.pisces": "اسفند (Pisces)",
  "loc.la": "لس آنجلس، آمریکا",
  "loc.london": "لندن، انگلیس",
  "loc.paris": "پاریس، فرانسه",
  "format.name_age": "{name}، {age}"
};

let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

function addKeys(content, lang, additions) {
  const jsonStr = JSON.stringify(additions, null, 4);
  const insertStr = jsonStr.slice(jsonStr.indexOf('\n') + 1, jsonStr.lastIndexOf('\n')) + ',';
  
  const langKeyPos = content.indexOf(`  ${lang}: {`);
  if (langKeyPos !== -1) {
    const insertPos = content.indexOf('}', langKeyPos);
    content = content.slice(0, insertPos) + insertStr + '\n  ' + content.slice(insertPos);
  }
  return content;
}

content = addKeys(content, 'en', additionsEN);
content = addKeys(content, 'fa', additionsFA);

const others = ['es', 'fr', 'de', 'hi', 'ja', 'zh', 'ru'];
for (const lang of others) {
  content = addKeys(content, lang, additionsEN);
}

fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
