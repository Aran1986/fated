const fs = require('fs');
let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

content = content.replace(/haven\\\\\\'t/g, "haven\\'t");
content = content.replace(/haven\\\\'t/g, "haven\\\\'t");
// Actually, it has "haven\\'t". Let's replace anything that looks like "haven..'t" with "haven\\'t"
content = content.replace(/haven.*t/g, "haven\\'t");

fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
