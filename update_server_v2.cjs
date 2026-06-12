const fs = require('fs');
const dict = JSON.parse(fs.readFileSync('server_master_dict.json', 'utf8'));

let s = fs.readFileSync('server.ts', 'utf8');

// replace translations at 104
{
  const p = 'const translations: Record<string, { daily: string[], weekly: string[], monthly: string[], yearly: string[] }> = {';
  const start = s.indexOf(p);
  const endStr = 'const seedBase =';
  const end = s.indexOf(endStr, start);
  if (start > -1 && end > -1) {
    const jsonStr = JSON.stringify(dict.calendar, null, 2);
    s = s.substring(0, start) + 
        'const translations: Record<string, { daily: string[], weekly: string[], monthly: string[], yearly: string[] }> = ' +
        jsonStr + ';\n\n  ' + endStr + s.substring(end + endStr.length);
  }
}

// replace tarotCardTranslations
{
  const p = 'const tarotCardTranslations: Record<string, Record<string, { name: string; meaning: string }>> = {';
  const start = s.indexOf(p);
  const endStr = '\nconst positionTranslations:';
  const end = s.indexOf(endStr, start);
  if (start > -1 && end > -1) {
    const jsonStr = JSON.stringify(dict.tarot, null, 2);
    s = s.substring(0, start) + 
        'const tarotCardTranslations: Record<string, Record<string, { name: string; meaning: string }>> = ' +
        jsonStr + ';' + s.substring(end);
  }
}

// replace positionTranslations
{
  const p = 'const positionTranslations: Record<string, Record<string, string>> = {';
  const start = s.indexOf(p);
  const endStr = '\nfunction deduplicateResponse(';
  const end = s.indexOf(endStr, start);
  if (start > -1 && end > -1) {
    const jsonStr = JSON.stringify(dict.positions, null, 2);
    s = s.substring(0, start) + 
        'const positionTranslations: Record<string, Record<string, string>> = ' +
        jsonStr + ';' + s.substring(end);
  }
}

// replace translations at 938
{
  const p = 'const translations: Record<string, any> = {';
  const start = s.indexOf(p, s.indexOf('app.get("/api/chart/deep"'));
  const endStr = '  res.json({';
  const end = s.indexOf(endStr, start);
  if (start > -1 && end > -1) {
    let ts = "const translations: Record<string, any> = {";
    for (const [l, data] of Object.entries(dict.deep)) {
      ts += `\n    ${JSON.stringify(l)}: {\n`;
      for (const [k, v] of Object.entries(data)) {
        ts += `      ${JSON.stringify(k)}: {\n`;
        ts += `        title: ${JSON.stringify(v.title)},\n`;
        let cStr = JSON.stringify(v.content).replace('{YYYY}', '" + dob.split("-")[0] + "');
        ts += `        content: ${cStr}\n`;
        ts += `      },\n`;
      }
      ts += `    },\n`;
    }
    ts += `  };\n\n`;
    s = s.substring(0, start) + ts + s.substring(end);
  }
}

// replace fallbackTexts
{
  const p = 'const fallbackTexts: Record<string, string> = {';
  const start = s.indexOf(p, s.indexOf('app.post("/api/oracle/chat"'));
  if (start > -1) {
    const endStr = '\n    // Always prepend instructions';
    const end = s.indexOf(endStr, start);
    if (end > -1) {
      let ts = "const fallbackTexts: Record<string, string> = {\n";
      for(const [l, v] of Object.entries(dict.fallbacks)) {
        ts += `      ${JSON.stringify(l)}: ${JSON.stringify(v.msg)},\n`;
      }
      ts += "    };";
      s = s.substring(0, start) + ts + s.substring(end);
    }
  }
}

fs.writeFileSync('server.ts', s);
console.log('Done securely');
