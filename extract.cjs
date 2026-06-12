const fs = require('fs');
const dict = JSON.parse(fs.readFileSync('master_dict.json', 'utf8'));

const languages = ['en', 'es', 'fa', 'fr', 'de', 'pt', 'id', 'it', 'hi', 'ja', 'zh', 'ru', 'ar', 'tr', 'ko'];
const dicts = {};
for (const l of languages) dicts[l] = {};

for (const [key, trans] of Object.entries(dict)) {
  for (const [lang, text] of Object.entries(trans)) {
    if (dicts[lang]) {
      dicts[lang][key] = text;
    }
  }
}

for (const l of languages) {
  fs.writeFileSync('src/locales/' + l + '.json', JSON.stringify(dicts[l], null, 2));
}

console.log('Saved all languages.');
