const fs = require('fs');
const dict = JSON.parse(fs.readFileSync('full_dict.json', 'utf8'));

let fc = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

const startMarker = 'const defaultDict: Record<string, Record<string, string>> = {';
const startIndex = fc.indexOf(startMarker);
if (startIndex === -1) {
    console.error("Could not find defaultDict start!");
    process.exit(1);
}

// Find the end of the defaultDict object
// It should be followed by `export const LanguageContext` or similar
const endMarker = 'export const LanguageContext';
const endIndex = fc.indexOf(endMarker);
if (endIndex === -1) {
    console.error("Could not find end marker!");
    process.exit(1);
}

// Ensure we find the exact `};` before the export
const sliceText = fc.substring(startIndex, endIndex);
let lastBrace = sliceText.lastIndexOf('};');

if (lastBrace === -1) {
    console.error("Could not find closing brace!");
    process.exit(1);
}

// Replace the block
const injectedObjectStr = JSON.stringify(dict, null, 2);
const newText = fc.substring(0, startIndex) +
    'const defaultDict: Record<string, Record<string, string>> = ' +
    injectedObjectStr + ';\n\n' +
    fc.substring(startIndex + lastBrace + 2);

fs.writeFileSync('src/contexts/LanguageContext.tsx', newText, 'utf8');
console.log('Successfully injected translated dictionary!');
