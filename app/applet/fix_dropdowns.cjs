const fs = require('fs');

const extraLangs = `
    { code: 'ar', label: 'العربية', flag: '🇸🇦' },
    { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
    { code: 'ko', label: '한국어', flag: '🇰🇷' }
  ];`;

const extraLangsNoFlag = `
    { code: 'ar', label: 'العربية' },
    { code: 'tr', label: 'Türkçe' },
    { code: 'ko', label: '한국어' }
  ];`;

function appendLangs(path, isNoFlag = false) {
  let cnt = fs.readFileSync(path, 'utf8');
  if (cnt.includes("code: 'ar'")) return;
  cnt = cnt.replace(/\];/, isNoFlag ? extraLangsNoFlag : extraLangs);
  // Need to fix the comma manually if the regex replacement left a syntax error.
  // The original has: { code: 'ru', label: 'Русский', flag: '🇷🇺' }\n  ];
  const ruRegex = /\{ code: 'ru', label: 'Русский'(?:, flag: '🇷🇺')? \}\s*\n\s*\];/;
  const originalRuMatch = cnt.match(/\{ code: 'ru', label: 'Русский'(?:, flag: '🇷🇺')? \}/);
  if (originalRuMatch) {
    // Just replace the original block
    let newStr = "";
    if (isNoFlag) {
      newStr = `{ code: 'ru', label: 'Русский' },
    { code: 'ar', label: 'العربية' },
    { code: 'tr', label: 'Türkçe' },
    { code: 'ko', label: '한국어' }
  ];`;
    } else {
      newStr = `{ code: 'ru', label: 'Русский', flag: '🇷🇺' },
    { code: 'ar', label: 'العربية', flag: '🇸🇦' },
    { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
    { code: 'ko', label: '한국어', flag: '🇰🇷' }
  ];`;
    }
    // Only replace if matched
    cnt = fs.readFileSync(path, 'utf8').replace(ruRegex, newStr);
    fs.writeFileSync(path, cnt);
  }
}

appendLangs('src/components/ui/LanguageDropdown.tsx', true);
appendLangs('src/components/LanguageSelector.tsx', false);
appendLangs('src/components/GlobalLanguageSwitch.tsx', false);

console.log("Locales arrays updated.");
