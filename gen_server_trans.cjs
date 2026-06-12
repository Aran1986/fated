const translate = require('translate-google');
const fs = require('fs');

const langs = {
  en: 'en',
  es: 'es',
  fa: 'fa',
  fr: 'fr',
  de: 'de',
  pt: 'pt',
  id: 'id',
  it: 'it',
  hi: 'hi',
  ja: 'ja',
  zh: 'zh-cn',
  ru: 'ru',
  ar: 'ar',
  tr: 'tr',
  ko: 'ko'
};

const templates = {
  core: {
    title: "Core Identity",
    content: "Your core identity is shaped by a powerful conjunction in your inner chart. People see you as confident, but internally, your ruling planet makes you deeply reflective and analytical.\n\nYou have an uncanny ability to read the room, although sometimes this hyper-awareness drains your social battery quickly.\n\nBorn in {YYYY}, you bring a unique generational energy. In your youth, this manifested as shyness, but as you mature, your cosmic alignment shows this as a foundational strength for leadership and quiet magnetism."
  },
  shadow: {
    title: "Shadow Work",
    content: "The unseen forces of your 8th house dictate your shadow self. You often repress your fiercest desires out of fear of judgment, burying your boldest creative impulses.\n\nYour karmic lesson is learning to embrace conflict instead of avoiding it. You tend to people-please, allowing energy vampires to drain your celestial aura.\n\nTo transcend, you must practice radical authenticity. Only by owning your 'darkness' will you unlock the profound psychic clarity meant for your lifetime."
  },
  career: {
    title: "Career & Wealth",
    content: "Your 2nd house of finances is illuminated by Jupiter, indicating periods of massive, sudden abundance followed by phases of necessary rebuilding.\n\nYou are not meant for a conventional 9-to-5. Your destiny aligns with disruptive industries or creative entrepreneurship where your unique vision isn't stifled by micromanagement.\n\nExpect a significant financial turning point around the time of your impending Saturn return. Trust your instinct when investing in your own skills."
  },
  romantic: {
    title: "Romantic Destiny",
    content: "Venus dictates an intense, almost cinematic love life. You do not do casual; your soul craves a profound, merged connection that transcends the physical plane.\n\nHowever, this intensity can lead to karmic entanglements with unevolved partners who mistake your depth for therapy. You must establish strict energetic boundaries.\n\nYour ultimate cosmic match will feel less like a firework explosion and more like coming home—a grounding earth or stable water placement who anchors your high-frequency vibrations."
  }
};

async function run() {
  const result = { en: templates };
  
  const entries = [
    { key: 'core.title', txt: templates.core.title },
    { key: 'core.content', txt: templates.core.content },
    { key: 'shadow.title', txt: templates.shadow.title },
    { key: 'shadow.content', txt: templates.shadow.content },
    { key: 'career.title', txt: templates.career.title },
    { key: 'career.content', txt: templates.career.content },
    { key: 'romantic.title', txt: templates.romantic.title },
    { key: 'romantic.content', txt: templates.romantic.content }
  ];

  for (const [l, g] of Object.entries(langs)) {
    if (l === 'en') continue;
    console.log(`Translating templates to ${l}...`);
    try {
      const translated = await translate(entries.map(e => e.txt), { to: g });
      const resArr = Array.isArray(translated) ? translated : [translated];
      
      result[l] = {
        core: { title: resArr[0], content: resArr[1].replace(/\{\s*YYYY\s*\}/g, '{YYYY}') },
        shadow: { title: resArr[2], content: resArr[3] },
        career: { title: resArr[4], content: resArr[5] },
        romantic: { title: resArr[6], content: resArr[7] }
      };
    } catch(e) {
      console.log('Error for', l, e);
      result[l] = templates; // fallback to English
    }
  }

  // Generate ts payload
  let ts = `const translations: Record<string, any> = {\n`;
  for (const [l, data] of Object.entries(result)) {
    ts += `  "${l}": {\n`;
    for (const [k, v] of Object.entries(data)) {
      ts += `    ${k}: {\n`;
      ts += `      title: ${JSON.stringify(v.title)},\n`;
      ts += `      content: \`${v.content.replace('{YYYY}', '${dob.split(\'-\')[0]}')}\`\n`;
      ts += `    },\n`;
    }
    ts += `  },\n`;
  }
  ts += `};\n`;
  
  fs.writeFileSync('server_translations.ts', ts);
  console.log('Done writing server_translations.ts');
}

run();
