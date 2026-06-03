const fs = require('fs');
let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

// The file has characters: slash n literally. Let's find them and replace with actual newline.
content = content.split("\\\\n").join("\\n");
content = content.replace(/\\\\n/g, "\\n");

fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
