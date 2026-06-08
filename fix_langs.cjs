const fs = require('fs');

const ptKeys = {
  // same as before...
  "app.title": "Cubo Cósmico"
};

const idKeys = {
  "app.title": "Koneksi Kosmik"
};

let file = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

// The easiest way is to append it just before `};\n` at the end of the file.
// Or just find where `ru: {` block ends.

file = file.replace(/export const defaultDict: Record<string, Record<string, string>> = \{/, 
  `export const defaultDict: Record<string, Record<string, string>> = {\n  pt: { "wallet": "Carteira" },\n  id: { "wallet": "Dompet" },`);

fs.writeFileSync('test_replace.cjs', file, 'utf8');
