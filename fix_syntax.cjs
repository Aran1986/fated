const fs = require('fs');

let file = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

// 1. Remove the misplaced pt: and id: blocks at the bottom, which is from:
//   pt: {
// to:
//   },
// };
// Then 
const suffixStr = file.match(/  pt: \{\n[\s\S]*?  \},\n};\n/);
if (suffixStr) {
  const extracted = suffixStr[0];
  file = file.replace(suffixStr[0], ''); // completely remove from bottom

  // 2. Insert it before export const LanguageContext
  // The line export const LanguageContext = createContext
  file = file.replace(/export const LanguageContext = createContext/, extracted.replace('};\n', '') + '\nexport const LanguageContext = createContext');
  
  fs.writeFileSync('src/contexts/LanguageContext.tsx', file, 'utf8');
  console.log("Fixed syntax");
} else {
  console.log("Could not find blocks to fix");
}
