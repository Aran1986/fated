const fs = require('fs');
let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

content = content.split("haven\\\\'t").join("haven't");

fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
