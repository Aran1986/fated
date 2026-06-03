const fs = require('fs');
let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

const t = {
  en: {
    'feed.admirers': "Secret Admirers", 'feed.alignments': "Cosmic Alignments", 'feed.unlock': "Unlock More", 'feed.new': "New",
    'nearby.entities': "Entities Nearby", 'nearby.away': "km away", 'nearby.connect': "Connect",
    'profile.allowed': "Allowed"
  },
  fa: {
    'feed.admirers': "علاقه‌مندان پنهان", 'feed.alignments': "همسویی‌های کیهانی", 'feed.unlock': "اسرار بیشتر", 'feed.new': "جدید",
    'nearby.entities': "انرژی‌های نزدیک", 'nearby.away': "کیلومتر دورتر", 'nearby.connect': "ارتباط",
    'profile.allowed': "مجاز"
  }
};

let extraEN = Object.keys(t.en).map(k => "    '" + k + "': '" + t.en[k].replace(/'/g, "\\\\'") + "',").join('\\n');
content = content.replace("    'feed.btn': 'Discover Matches',", 
  "    'feed.btn': 'Discover Matches',\\n" + extraEN);

let extraFA = Object.keys(t.fa).map(k => "    '" + k + "': '" + t.fa[k].replace(/'/g, "\\\\'") + "',").join('\\n');
content = content.replace("    'feed.btn': 'کشف افراد',", 
  "    'feed.btn': 'کشف افراد',\\n" + extraFA);

for (let lang of ['es', 'fr', 'de', 'hi', 'ja', 'zh', 'ru']) {
  let searchStr = "";
  if (lang === 'es') searchStr = "'feed.btn': 'Descubrir Coincidencias',";
  if (lang === 'fr') searchStr = "'feed.btn': 'Discover Matches',";
  if (lang === 'de') searchStr = "'feed.btn': 'Discover Matches',";
  if (lang === 'hi') searchStr = "'feed.btn': 'Discover Matches',";
  if (lang === 'ja') searchStr = "'feed.btn': 'Discover Matches',";
  if (lang === 'zh') searchStr = "'feed.btn': 'Discover Matches',";
  if (lang === 'ru') searchStr = "'feed.btn': 'Discover Matches',";
  
  if (content.includes("    " + searchStr)) {
    content = content.replace("    " + searchStr, "    " + searchStr + "\\n" + extraEN);
  }
}

fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
