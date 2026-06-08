const fs = require('fs');

let file = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

file = file.replace(/  \},\n\};\n\n  pt: \{/, "  },\n  pt: {");

file = file.replace(/\nexport const LanguageContext = createContext/, "\n};\n\nexport const LanguageContext = createContext");

fs.writeFileSync('src/contexts/LanguageContext.tsx', file, 'utf8');
console.log("Structure fixed");
