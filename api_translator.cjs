const fs = require('fs');
const translate = require('translate-google');

const langs = ['en', 'es', 'fa', 'fr', 'de', 'pt', 'id', 'it', 'hi', 'ja', 'zh-cn', 'ru', 'ar', 'tr', 'ko'];

const src = {
  calendar: {
    daily: [
      `The planetary alignment today suggests a breakthrough in how you connect with others. Venus favors your sign, bringing a magnetic aura.`,
      `Words flow effortlessly today. It's a powerful time to express your deepest desires and trust your intuition.`,
      `The cosmic energy pushes you towards profound self-discovery today. A sudden realization will clear your path forward.`,
      `Jupiter's expansive energy is amplifying your natural charm. This is an excellent day for romantic endeavors.`,
      `Use this celestial pause to understand what you truly need. You are vibrating at a frequency that attracts what you focus on.`,
      `Uranus adds a spark of unpredictability to your day. You might feel drawn to the unknown. Embrace the electric energy.`
    ],
    weekly: [
      `This week brings a massive shift in your emotional sectors. You'll find yourself revisiting old hobbies that ground you. Keep an eye out for meaningful coincidences around Thursday.`,
      `Career and public image take the spotlight this week. The stars align to offer you a supportive network. Do not shy away from voicing your ambition.`,
      `A week of profound inner work. As the moon waxes, you'll shed outdated beliefs. Take extra rest and drink plenty of water to process the energetic upgrades.`,
      `Passionate encounters and deep conversations define your week. Expect someone to mirror your exact frequency, leading to an intense exchange of ideas.`
    ],
    monthly: [
      `This month is a marathon of spiritual growth. The sun transiting through your supportive houses means you're building a foundation. Expect out-of-the-blue messages from distant friends.`,
      `A month characterized by rapid transformation. What starts as a minor inconvenience will redirect you to a much better path. Trust the universe's rerouting.`,
      `Financial and material stability are your key themes for this month. The cosmic weather supports long-term planning and establishing new, healthy routines.`,
      `A profoundly romantic and creative month. Your ruling planets are harmonizing, illuminating your path with joy and synchronicities. Stay open to unexpected invitations.`
    ],
    yearly: [
      `This year is a foundational pillar for your next decade. The North Node moves into a prominent sector of your chart, forcing you out of your comfort zone and into your true purpose.`,
      `A year of karmic balancing. What you put into the universe over the last three years will return to you manifold. Focus on giving freely and loving deeply.`,
      `You are entering a powerful cycle of manifestation. Saturn's aspect teaches you discipline, but the reward is lasting success. Build your empire slowly.`,
      `Relationships are the crucible of your growth this year. You will shed superficial connections and magnetize soul-level bonds. Prepare for profound emotional intimacy.`
    ]
  },
  tarot: {
    "The Fool": { name: "The Fool", meaning: "A fresh start, new adventures, and blind faith. Step into the unknown without fear." },
    "The Magician": { name: "The Magician", meaning: "Willpower, desire, creation, and manifestation. You have the tools you need." },
    "The High Priestess": { name: "The High Priestess", meaning: "Intuition, sacred knowledge, and the divine feminine. Trust your inner voice." },
    "The Empress": { name: "The Empress", meaning: "Femininity, beauty, nature, nurturing, and abundance." },
    "The Emperor": { name: "The Emperor", meaning: "Authority, establishment, structure, and father figure." },
    "The Hierophant": { name: "The Hierophant", meaning: "Spiritual wisdom, religious beliefs, conformity, and tradition." },
    "The Lovers": { name: "The Lovers", meaning: "Love, harmony, relationships, values alignment, and choices." },
    "The Chariot": { name: "The Chariot", meaning: "Control, willpower, success, action, and determination." },
    "Strength": { name: "Strength", meaning: "Strength, courage, persuasion, influence, and compassion." },
    "The Hermit": { name: "The Hermit", meaning: "Soul-searching, introspection, being alone, and inner guidance." }
  },
  positions: {
    "Past": "Past",
    "Present": "Present",
    "Future": "Future"
  },
  deep: {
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
  },
  fallbacks: {
    msg: "A cosmic disruption occurred. The Oracle is meditating. Please try again."
  }
};

async function run() {
  const result = {
    calendar: { en: src.calendar },
    tarot: { en: src.tarot },
    positions: { en: src.positions },
    deep: { en: src.deep },
    fallbacks: { en: src.fallbacks }
  };

  const toTranslate = [];
  
  // flattening strings to send
  src.calendar.daily.forEach(x => toTranslate.push(x));
  src.calendar.weekly.forEach(x => toTranslate.push(x));
  src.calendar.monthly.forEach(x => toTranslate.push(x));
  src.calendar.yearly.forEach(x => toTranslate.push(x));
  
  Object.values(src.tarot).forEach(v => {
    toTranslate.push(v.name);
    toTranslate.push(v.meaning);
  });
  
  toTranslate.push(...Object.values(src.positions));
  
  Object.values(src.deep).forEach(v => {
    toTranslate.push(v.title);
    toTranslate.push(v.content);
  });
  
  toTranslate.push(src.fallbacks.msg);

  for (const l of langs) {
    if (l === 'en') continue;
    
    // Check if we can salvage from server.ts directly, for speed/rate limits, or we just translate all.
    // Screw it, translate all with small chunks
    console.log("Translating to", l);
    let translatedVals = [];
    
    try {
      // Chunk it to 10 strings at a time
      for (let i = 0; i < toTranslate.length; i += 10) {
         const chunk = toTranslate.slice(i, i + 10);
         const t = await translate(chunk, { to: l });
         translatedVals.push(...(Array.isArray(t) ? t : [t]));
      }
    } catch(e) {
      console.log('Error', l, e.message);
      translatedVals = toTranslate;
    }
    
    // unpack
    let ptr = 0;
    const c = {};
    c.daily = translatedVals.slice(ptr, ptr + src.calendar.daily.length); ptr += src.calendar.daily.length;
    c.weekly = translatedVals.slice(ptr, ptr + src.calendar.weekly.length); ptr += src.calendar.weekly.length;
    c.monthly = translatedVals.slice(ptr, ptr + src.calendar.monthly.length); ptr += src.calendar.monthly.length;
    c.yearly = translatedVals.slice(ptr, ptr + src.calendar.yearly.length); ptr += src.calendar.yearly.length;
    
    const t_dict = {};
    for (const [k, v] of Object.entries(src.tarot)) {
       t_dict[k] = { name: translatedVals[ptr++], meaning: translatedVals[ptr++] };
    }
    
    const p_dict = {};
    for (const [k, v] of Object.entries(src.positions)) {
       p_dict[k] = translatedVals[ptr++];
    }
    
    const d_dict = {};
    for (const [k, v] of Object.entries(src.deep)) {
       d_dict[k] = { 
          title: translatedVals[ptr++], 
          content: translatedVals[ptr++].replace(/\{\s*YYYY\s*\}/g, '{YYYY}')
       };
    }
    
    const f_dict = {
       msg: translatedVals[ptr++]
    };
    
    result.calendar[l.replace('-cn', '')] = c;
    result.tarot[l.replace('-cn', '')] = t_dict;
    result.positions[l.replace('-cn', '')] = p_dict;
    result.deep[l.replace('-cn', '')] = d_dict;
    result.fallbacks[l.replace('-cn', '')] = f_dict;
  }
  
  fs.writeFileSync('server_master_dict.json', JSON.stringify(result, null, 2));
  console.log("Done");
}

run();
