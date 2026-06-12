const fs = require('fs');

function getAllFiles(dirPath, arrayOfFiles) {
  const files = fs.readdirSync(dirPath);

  arrayOfFiles = arrayOfFiles || [];

  files.forEach(function(file) {
    if (fs.statSync(dirPath + "/" + file).isDirectory()) {
      arrayOfFiles = getAllFiles(dirPath + "/" + file, arrayOfFiles);
    } else {
      if(file.endsWith('.tsx') || file.endsWith('.ts')) {
        if (!file.includes('LanguageContext.tsx')) {
            arrayOfFiles.push(dirPath + "/" + file);
        }
      }
    }
  });

  return arrayOfFiles;
}

const allFiles = getAllFiles('src');
let allKeys = new Set();
let keyToValue = {};

allFiles.forEach(f => {
    const text = fs.readFileSync(f, 'utf8');
    const regex = /t\(\s*['"]([a-zA-Z0-9.-]+)['"]\s*,\s*['"](.*?[^\\])['"]\s*\)/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
        allKeys.add(match[1]);
        keyToValue[match[1]] = match[2];
    }
});

let enDict = JSON.parse(fs.readFileSync('en_dict.json', 'utf8'));

let missing = [];
let missingObj = {};
allKeys.forEach(k => {
    if (!enDict.hasOwnProperty(k)) {
        missing.push(k);
        missingObj[k] = keyToValue[k];
    }
});

console.log("Missing keys:");
console.log(missing.join(', '));
fs.writeFileSync('missing_defaults.json', JSON.stringify(missingObj, null, 2));
