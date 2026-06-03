const fs = require('fs');
let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

// Replace haven't inside single quotes to haven\'t
content = content.split("haven't").join("haven\\'t");

fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
