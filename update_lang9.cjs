const fs = require('fs');
let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

content = content.replace(/\\n    /g, "\n    ");

fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
