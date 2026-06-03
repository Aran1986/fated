const fs = require('fs');
let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

// Replace all occurrences of literal backslash n with actual newline
content = content.replace(/\\\\n/g, '\\n');

fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
