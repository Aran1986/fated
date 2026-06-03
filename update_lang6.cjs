const fs = require('fs');
let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

// The file contains literal `\n` mixed with spaces, let's fix it
content = content.replace(/,\\n    '/g, ",\\n    '");

content = content.split("\\\\n").join("\\n");
fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
