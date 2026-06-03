const fs = require('fs');
let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

// The file has a syntax error. Let's fix the string literals carefully.
content = content.replace(/haven\\'t/g, "haven't");

fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
