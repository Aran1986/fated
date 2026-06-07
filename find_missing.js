const fs = require('fs');
const file = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

const match = file.match(/export const defaultDict[\s\S]*?(=\{[\s\S]*?\n  \});/);

if (match) {
  let dictStr = match[1].substring(1);
  // remove type annotations if any, but it's an object literal
  // Wait, let's just parse it manually
  // This is a bit unsafe to eval directly, but it's our own code.
  console.log("Found dict, extracting...");
} else {
  console.log("Could not find defaultDict");
}
