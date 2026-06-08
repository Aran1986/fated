const fs = require('fs');
const f = fs.readFileSync('inject_fa.cjs', 'utf-8');
const faKeysCode = f.substring(0, f.indexOf('let file'));
eval(faKeysCode);

let fi = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');
fi = fi.replace(/(\n\s*)fa: \{([\s\S]*?\n\s*)\}/, (match, prefix, inner) => {
  let out = inner;
  for (let [k,v] of Object.entries(faKeys)) {
    let rgx = new RegExp('"' + k.replace(/\./g, "\\\\.") + '":\\s*".*?"(,?)\\n', 'g');
    if (out.match(rgx)) {
      out = out.replace(rgx, '"' + k + '": "' + v + '"$1\n');
    } else {
      out += '    "' + k + '": "' + v + '",\n';
    }
  }
  return prefix + "fa: {" + out + "}";
});
fs.writeFileSync('src/contexts/LanguageContext.tsx', fi);
console.log("Persian Updated");
