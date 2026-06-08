const fs = require('fs');
const path = require('path');

function walk(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      if(file !== 'node_modules' && file !== 'dist') walk(filePath, fileList);
    } else if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
      fileList.push(filePath);
    }
  }
  return fileList;
}

const files = walk('src');
const keysFound = {};

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  // matches t('some.key', 'Some text') or t("some.key", "Some text")
  const regex = /t\(['"]([^'"]+)['"]\s*,\s*['"](.*?[^\\])['"]\)/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    keysFound[match[1]] = match[2];
  }
}

const existingContext = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');
const enRegex = /en:\s*\{([^}]*)\}/;
let existingKeys = [];
const match = existingContext.match(enRegex);
if(match) {
  const lines = match[1].split('\n');
  for (const line of lines) {
    const kMatch = line.match(/^\s*['"]?([a-zA-Z0-9_\-\.]+)['"]?\s*:/);
    if (kMatch) {
      existingKeys.push(kMatch[1]);
    }
  }
}

const missing = [];
for (const [key, defaultText] of Object.entries(keysFound)) {
  if (!existingKeys.includes(key)) {
    missing.push({key, defaultText});
  }
}

console.log("Found " + missing.length + " missing keys");
console.log(JSON.stringify(missing, null, 2));
