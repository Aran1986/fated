const fs = require('fs');
const translate = require('translate-google');

const enDict = JSON.parse(fs.readFileSync('en_dict.json', 'utf8'));

// The languages to translate
const languages = {
  es: 'es',
  pt: 'pt',
  id: 'id',
  ar: 'ar',
  fr: 'fr',
  de: 'de',
  hi: 'hi',
  ja: 'ja',
  zh: 'zh-cn',
  'zh-TW': 'zh-tw',
  ru: 'ru',
  tr: 'tr',
  ko: 'ko',
  fa: 'fa'
};

const finalDict = { en: enDict };
// Check if we already have partial progress
if (fs.existsSync('full_dict.json')) {
    Object.assign(finalDict, JSON.parse(fs.readFileSync('full_dict.json', 'utf8')));
}

const keys = Object.keys(enDict);
const values = keys.map(k => enDict[k]);

async function run() {
  for (const [langCode, gCode] of Object.entries(languages)) {
    if (finalDict[langCode]) {
        console.log(`Skipping ${langCode}, already done.`);
        continue;
    }
    console.log(`Translating to ${langCode} (${gCode})...`);
    finalDict[langCode] = {};
    
    const chunkSize = 50;
    let translatedValues = [];
    
    for (let i = 0; i < values.length; i += chunkSize) {
      const chunk = values.slice(i, i + chunkSize);
      try {
        const res = await translate(chunk, {to: gCode});
        const resArray = Array.isArray(res) ? res : [res];
        translatedValues.push(...resArray);
      } catch (err) {
        console.error(`Error translating chunk to ${gCode}:`, err);
        translatedValues.push(...chunk);
      }
    }
    
    for (let i = 0; i < keys.length; i++) {
        let txt = translatedValues[i] || enDict[keys[i]];
        txt = txt.replace(/\{\s*/g, '{').replace(/\s*\}/g, '}');
        finalDict[langCode][keys[i]] = txt;
    }
    console.log(`Finished ${langCode}. Writing to disk.`);
    fs.writeFileSync('full_dict.json', JSON.stringify(finalDict, null, 2));
  }
  console.log('All done!');
}

run();
