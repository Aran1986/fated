const fs = require('fs');
const path = require('path');
const translate = require('translate-google');

const languages = {
  en: 'en',
  es: 'es',
  fa: 'fa',
  fr: 'fr',
  de: 'de',
  pt: 'pt',
  id: 'id',
  it: 'it',
  hi: 'hi',
  ja: 'ja',
  zh: 'zh-cn',
  ru: 'ru',
  ar: 'ar',
  tr: 'tr',
  ko: 'ko'
};

function getAllFiles(dirPath, arrayOfFiles) {
  const files = fs.readdirSync(dirPath);
  arrayOfFiles = arrayOfFiles || [];
  files.forEach(function(file) {
    if (fs.statSync(dirPath + "/" + file).isDirectory()) {
      arrayOfFiles = getAllFiles(dirPath + "/" + file, arrayOfFiles);
    } else {
      if(file.endsWith('.tsx') || file.endsWith('.ts')) arrayOfFiles.push(dirPath + "/" + file);
    }
  });
  return arrayOfFiles;
}

async function run() {
  const allFiles = getAllFiles('src');
  const enDict = {};
  allFiles.forEach(f => {
      const text = fs.readFileSync(f, 'utf8');
      const regex = /t\(\s*['"]([a-zA-Z0-9.-]+)['"]\s*,\s*['"](.*?[^\\])['"]\s*\)/g;
      let match;
      while ((match = regex.exec(text)) !== null) enDict[match[1]] = match[2];
  });

  const fc = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');
  let currentDict = {};
  try {
      const startMarker = "const defaultDict: Record<string, Record<string, string>> = {";
      const endMarker = "export const LanguageContext";
      if (fc.indexOf(startMarker) !== -1) {
          const dictString = fc.substring(fc.indexOf(startMarker) + "const defaultDict: Record<string, Record<string, string>> = ".length, fc.lastIndexOf("};", fc.indexOf(endMarker)) + 1);
          currentDict = eval('(' + dictString + ')');
      }
  } catch (e) {
      console.error(e);
  }

  if (currentDict['en']) Object.assign(enDict, currentDict['en']);

  const finalDict = { en: enDict };
  for (const lang of Object.keys(languages)) {
      if (lang !== 'en') finalDict[lang] = currentDict[lang] || {};
  }

  const enKeys = Object.keys(enDict);

  for (const [langCode, gCode] of Object.entries(languages)) {
    if (langCode === 'en') continue;
    const missingKeys = enKeys.filter(k => !finalDict[langCode][k] || finalDict[langCode][k] === "");
    if (missingKeys.length === 0) continue;

    console.log(`[${langCode}] Translating ${missingKeys.length} missing keys...`);
    const missingValues = missingKeys.map(k => enDict[k]);
    let translatedValues = [];
    const chunkSize = 20;
    
    for (let i = 0; i < missingValues.length; i += chunkSize) {
      const chunk = missingValues.slice(i, i + chunkSize);
      try {
        const res = await translate(chunk, {to: gCode});
        const resArray = Array.isArray(res) ? res : [res];
        translatedValues.push(...resArray);
      } catch (err) {
        console.error(`[${langCode}] Error:`, err);
        translatedValues.push(...chunk);
      }
    }
    
    for (let i = 0; i < missingKeys.length; i++) {
        let txt = translatedValues[i] || missingValues[i];
        txt = txt.replace(/\{\s*/g, '{').replace(/\s*\}/g, '}');
        finalDict[langCode][missingKeys[i]] = txt;
    }
  }

  const startMarker = 'const defaultDict: Record<string, Record<string, string>> =';
  const startIdx = fc.indexOf(startMarker);
  const endIdx = fc.indexOf('export const LanguageContext');
  const sliceText = fc.substring(startIdx, endIdx);
  const lastBrace = sliceText.lastIndexOf('};');
  const newText = fc.substring(0, startIdx) +
    'const defaultDict: Record<string, Record<string, string>> = ' +
    JSON.stringify(finalDict, null, 2) + ';\n\n' +
    fc.substring(startIdx + lastBrace + 2);
    
  fs.writeFileSync('src/contexts/LanguageContext.tsx', newText, 'utf8');
  console.log("Translation injection done!");
}

run();
