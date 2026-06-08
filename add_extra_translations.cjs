const fs = require('fs');

const extraDict = {
  es: {
    "feed.noChats": "Sin conversaciones", "feed.filters": "Filtros Astrales", "feed.minCompatibility": "Compatibilidad Única", "feed.ageRange": "Rango de Edad", "feed.sunSign": "Preferencia de Signo", "feed.anySign": "Cualquier Signo", "premium.title": "Premium", "premium.mortal": "Nivel Mortal", "premium.cosmic": "Nivel Cósmico", "premium.basic": "Alineaciones básicas", "premium.daily": "Horóscopos Diarios", "premium.hidden": "Admiradores", "premium.free": "Gratis", "premium.popular": "Popular", "premium.infinite": "Matches Infinitos", "premium.seeLikes": "Ver a quién le gustas", "premium.charts": "Cartas Avanzadas", "chat.stickers": "Stickers", "chat.emoji": "Emoji", "chat.gifs": "GIFs", "chat.smileys": "Smileys", "feed.maxDistance": "Distancia Máxima", "feed.preferredElements": "Elementos Preferidos", "feed.clear": "Limpiar", "feed.apply": "Aplicar Filtros", "feed.noStars": "No hay nuevas estrellas", "chat.reply": "Responder"
  },
  fa: {
    "feed.noChats": "هیچ گفتگویی وجود ندارد", "feed.filters": "فیلترهای کیهانی", "feed.minCompatibility": "حداقل سازگاری", "feed.ageRange": "محدوده سنی", "feed.sunSign": "نشان خورشید", "feed.anySign": "هر نشانی", "premium.title": "پرمیوم", "premium.mortal": "سطح فانی", "premium.cosmic": "سطح کیهانی", "premium.basic": "تطبیق‌های کیهانی", "premium.daily": "طالع‌بینی روزانه", "premium.hidden": "علاقه‌مندان پنهان", "premium.free": "رایگان", "premium.popular": "محبوب‌ترین", "premium.infinite": "تطبیق‌های بی‌نهایت", "premium.seeLikes": "چه کسی شما را پسندیده", "premium.charts": "نمودارهای پیشرفته", "chat.stickers": "استیکرها", "chat.emoji": "ایموجی", "chat.gifs": "گیف‌ها", "chat.smileys": "شکلک‌ها", "feed.maxDistance": "حداکثر فاصله", "feed.preferredElements": "عناصر ترجیحی", "feed.clear": "پاک کردن", "feed.apply": "اعمال فیلترها", "feed.noStars": "ستاره جدیدی یافت نشد", "chat.reply": "پاسخ"
  },
  fr: {
    "feed.noChats": "Aucune conversation", "feed.filters": "Filtres Astraux", "feed.minCompatibility": "Compatibilité min", "feed.ageRange": "Tranche d'âge", "feed.sunSign": "Signe Solaire", "feed.anySign": "Tout Signe", "premium.title": "Premium", "premium.mortal": "Niveau Mortel", "premium.cosmic": "Niveau Cosmique", "premium.basic": "Alignements basiques", "premium.daily": "Horoscopes Quotidiens", "premium.hidden": "Admirateurs Secrets", "premium.free": "Gratuit", "premium.popular": "Populaire", "premium.infinite": "Matchs Infinis", "premium.seeLikes": "Voir qui vous aime", "premium.charts": "Thèmes Avancés", "chat.stickers": "Autocollants", "chat.emoji": "Emoji", "chat.gifs": "GIFs", "chat.smileys": "Smileys", "feed.maxDistance": "Distance Max", "feed.preferredElements": "Éléments Préférés", "feed.clear": "Effacer", "feed.apply": "Appliquer", "feed.noStars": "Pas de nouvelles étoiles", "chat.reply": "Répondre"
  },
  de: {
    "feed.noChats": "Keine Chats", "feed.filters": "Astrale Filter", "feed.minCompatibility": "Min Kompatibilität", "feed.ageRange": "Altersgruppe", "feed.sunSign": "Sternzeichen", "feed.anySign": "Jedes Zeichen", "premium.title": "Premium", "premium.mortal": "Sterbliche Stufe", "premium.cosmic": "Kosmische Stufe", "premium.basic": "Grundausrichtungen", "premium.daily": "Tageshoroskope", "premium.hidden": "Heimliche Bewunderer", "premium.free": "Kostenlos", "premium.popular": "Beliebt", "premium.infinite": "Unbegrenzte Matches", "premium.seeLikes": "Wer mag dich", "premium.charts": "Erweiterte Charts", "chat.stickers": "Sticker", "chat.emoji": "Emoji", "chat.gifs": "GIFs", "chat.smileys": "Smileys", "feed.maxDistance": "Max Entfernung", "feed.preferredElements": "Bevorzugte Elemente", "feed.clear": "Löschen", "feed.apply": "Filter anwenden", "feed.noStars": "Keine neuen Sterne", "chat.reply": "Antworten"
  },
  pt: {
    "feed.noChats": "Nenhuma conversa ativa", "feed.filters": "Filtros Astrais", "feed.minCompatibility": "Compatibilidade Mínima", "feed.ageRange": "Faixa Etária", "feed.sunSign": "Preferência de Signo", "feed.anySign": "Qualquer Signo", "premium.title": "Premium Astral", "premium.mortal": "Nível Mortal", "premium.cosmic": "Nível Cósmico", "premium.basic": "Alinhamentos cósmicos", "premium.daily": "Horóscopos Diários", "premium.hidden": "Admiradores Secretos", "premium.free": "Grátis", "premium.popular": "Mais Popular", "premium.infinite": "Matches Infinitos", "premium.seeLikes": "Veja quem curtiu", "premium.charts": "Mapas Avançados", "chat.stickers": "Figurinhas", "chat.emoji": "Emoji", "chat.gifs": "GIFs", "chat.smileys": "Emoticons", "feed.maxDistance": "Distância Máxima", "feed.preferredElements": "Elementos Preferidos", "feed.clear": "Limpar", "feed.apply": "Aplicar Filtros", "feed.noStars": "Nenhuma nova estrela", "chat.reply": "Responder"
  },
  id: {
    "feed.noChats": "Tidak ada obrolan", "feed.filters": "Filter Astral", "feed.minCompatibility": "Kecocokan Minimum", "feed.ageRange": "Rentang Usia", "feed.sunSign": "Preferensi Zodiak", "feed.anySign": "Zodiak Apapun", "premium.title": "Premium Astral", "premium.mortal": "Tingkat Fana", "premium.cosmic": "Tingkat Kosmik", "premium.basic": "Penyelarasan dasar", "premium.daily": "Ramalan Harian", "premium.hidden": "Pengagum Rahasia", "premium.free": "Gratis", "premium.popular": "Paling Populer", "premium.infinite": "Kecocokan Tak Terbatas", "premium.seeLikes": "Lihat Siapa yang Suka", "premium.charts": "Bagan Lanjutan", "chat.stickers": "Stiker", "chat.emoji": "Emoji", "chat.gifs": "GIFs", "chat.smileys": "Emotikon", "feed.maxDistance": "Jarak Maksimum", "feed.preferredElements": "Elemen Pilihan", "feed.clear": "Hapus", "feed.apply": "Terapkan", "feed.noStars": "Bintang tidak ditemukan", "chat.reply": "Balas"
  },
  it: {
    "feed.noChats": "Nessuna conversazione", "feed.filters": "Filtri Astrali", "feed.minCompatibility": "Compatibilità Minima", "feed.ageRange": "Fascia d'età", "feed.sunSign": "Preferenza Segno", "feed.anySign": "Qualsiasi Segno", "premium.title": "Premium Astrale", "premium.mortal": "Livello Mortale", "premium.cosmic": "Livello Cosmico", "premium.basic": "Allineamenti base", "premium.daily": "Oroscopi", "premium.hidden": "Ammiratori Segreti", "premium.free": "Gratis", "premium.popular": "Più Popolare", "premium.infinite": "Match Infiniti", "premium.seeLikes": "Chi ti piace", "premium.charts": "Temi Avanzati", "chat.stickers": "Adesivi", "chat.emoji": "Emoji", "chat.gifs": "GIFs", "chat.smileys": "Faccine", "feed.maxDistance": "Distanza Massima", "feed.preferredElements": "Elementi Preferiti", "feed.clear": "Pulisci", "feed.apply": "Applica Filtri", "feed.noStars": "Nessuna stella trovata", "chat.reply": "Rispondi"
  }
};

let file = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');
let lines = file.split('\\n');
let inBlock = false;
let currentLang = '';

for (let i = 0; i < lines.length; i++) {
  const blockStartMatch = lines[i].match(/^\\s*([a-z]{2}): \\{/);
  if (blockStartMatch) {
    currentLang = blockStartMatch[1];
    inBlock = true;
    continue;
  }
  if (inBlock && lines[i].match(/^\\s*\\},?/)) {
    inBlock = false;
    currentLang = '';
    continue;
  }
  
  if (inBlock && currentLang && extraDict[currentLang]) {
     // append missing keys
     Object.keys(extraDict[currentLang]).forEach(key => {
        const keyPattern = new RegExp('^\\\\s*"?' + key + '"?\\\\s*:');
        let found = false;
        // check block lines (look ahead until end block)
        for(let j = i; j < lines.length; j++) {
           if (lines[j].match(/^\\s*\\},?/)) break;
           if (lines[j].match(keyPattern)) {
              found = true;
              break;
           }
        }
        if (!found) {
           // Insert just before current line (which is right after a match or at the end of some existing keys)
           // Actually, easiest is to append right before the closing brace.
        }
     });
  }
}

// Easier robust implementation:
Object.keys(extraDict).forEach(lang => {
  const rs = '\\n  ' + lang + ': {\\n';
  const pieces = file.split(rs);
  if (pieces.length === 2) {
    const subpieces = pieces[1].split('\\n  },');
    let blockContent = subpieces[0];
    Object.keys(extraDict[lang]).forEach(key => {
       const keyRegex = new RegExp('"\\\\s*' + key + '\\\\s*"\\\\s*:\\s*".*?"(,?)', 'g');
       if (blockContent.match(keyRegex)) {
           // update
           blockContent = blockContent.replace(keyRegex, '"' + key + '": "' + extraDict[lang][key] + '"$1');
       } else {
           // append
           blockContent += ',\\n    "' + key + '": "' + extraDict[lang][key] + '"';
       }
    });
    file = pieces[0] + rs + blockContent + '\\n  },' + subpieces.slice(1).join('\\n  },');
  }
});

fs.writeFileSync('src/contexts/LanguageContext.tsx', file, 'utf8');
console.log("Dictionary updated.");

function r(path, regex, replacement) {
  let cnt = fs.readFileSync(path, 'utf8');
  cnt = cnt.replace(regex, replacement);
  fs.writeFileSync(path, cnt);
}

const mf = 'src/components/MatchFeed.tsx';
r(mf, />No Active Converstations</g, '>{t("feed.noChats", "No Active Conversations")}<');
r(mf, />Astral Filters</g, '>{t("feed.filters", "Astral Filters")}<');
r(mf, />Minimum Compatibility</g, '>{t("feed.minCompatibility", "Minimum Compatibility")}<');
r(mf, />Age Range</g, '>{t("feed.ageRange", "Age Range")}<');
r(mf, />Sun Sign Preference</g, '>{t("feed.sunSign", "Sun Sign Preference")}<');
r(mf, />Any Sign</g, '>{t("feed.anySign", "Any Sign")}<');
r(mf, />Astral Premium</g, '>{t("premium.title", "Astral Premium")}<');
r(mf, />Mortal Tier</g, '>{t("premium.mortal", "Mortal Tier")}<');
r(mf, />Cosmic Tier</g, '>{t("premium.cosmic", "Cosmic Tier")}<');
r(mf, />Basic cosmic alignments</g, '>{t("premium.basic", "Basic cosmic alignments")}<');
r(mf, />Daily Horoscopes</g, '>{t("premium.daily", "Daily Horoscopes")}<');
r(mf, />Hidden Admirers</g, '>{t("premium.hidden", "Hidden Admirers")}<');
r(mf, />Free</g, '>{t("premium.free", "Free")}<');
r(mf, />Most Popular</g, '>{t("premium.popular", "Most Popular")}<');
r(mf, />Infinite Matches</g, '>{t("premium.infinite", "Infinite Matches")}<');
r(mf, />See Who Likes You</g, '>{t("premium.seeLikes", "See Who Likes You")}<');
r(mf, />Advanced Transit Charts</g, '>{t("premium.charts", "Advanced Transit Charts")}<');

const fd = 'src/components/feed/FilterDrawer.tsx';
r(fd, /import React \{/g, "import { useLanguage } from '../../contexts/LanguageContext';\\nimport React {");
r(fd, /export default function FilterDrawer.*\\{/, (match) => match + "\\n  const { t } = useLanguage();");
r(fd, />Maximum Distance</g, '>{t("feed.maxDistance", "Maximum Distance")}<');
r(fd, />Age Range</g, '>{t("feed.ageRange", "Age Range")}<');
r(fd, />Preferred Elements</g, '>{t("feed.preferredElements", "Preferred Elements")}<');
r(fd, />Clear</g, '>{t("feed.clear", "Clear")}<');
r(fd, />Apply Filters</g, '>{t("feed.apply", "Apply Filters")}<');

const cr = 'src/components/ChatRoom.tsx';
r(cr, />Stickers</g, '>{t("chat.stickers", "Stickers")}<');
r(cr, />GIFs</g, '>{t("chat.gifs", "GIFs")}<');
r(cr, />Smileys</g, '>{t("chat.smileys", "Smileys")}<');

const esm = 'src/components/chat/EmojiStickerMenu.tsx';
r(esm, /import React from 'react';/, "import React from 'react';\\nimport { useLanguage } from '../../contexts/LanguageContext';");
r(esm, /export default function EmojiStickerMenu.*\\{/, (match) => match + "\\n  const { t } = useLanguage();");
r(esm, />Emoji</g, '>{t("chat.emoji", "Emoji")}<');
r(esm, />Stickers</g, '>{t("chat.stickers", "Stickers")}<');
r(esm, />GIFs</g, '>{t("chat.gifs", "GIFs")}<');
r(esm, />Smileys</g, '>{t("chat.smileys", "Smileys")}<');

const mb = 'src/components/chat/MessageBubble.tsx';
r(mb, /import React from 'react';/, "import React from 'react';\\nimport { useLanguage } from '../../contexts/LanguageContext';");
r(mb, /export default function MessageBubble.*\\{/, (match) => match + "\\n  const { t } = useLanguage();");
r(mb, />Reply</g, '>{t("chat.reply", "Reply")}<');

const eds = 'src/components/feed/EmptyDiscoveryState.tsx';
r(eds, /import React from 'react';/, "import React from 'react';\\nimport { useLanguage } from '../../contexts/LanguageContext';");
r(eds, /export default function EmptyDiscoveryState.*\\{/, (match) => match + "\\n  const { t } = useLanguage();");
r(eds, />No New Stars Found</g, '>{t("feed.noStars", "No New Stars Found")}<');

console.log("TSX files updated.");
