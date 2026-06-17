const fs = require('fs');
const path = require('path');

const localesDir = path.join(process.cwd(), 'src', 'locales');
const files = fs.readdirSync(localesDir).filter((f: string) => f.endsWith('.json'));

const newKeys: any = {
  "en": {
    "cattell.no": "No / Disagree",
    "cattell.depends": "Depends / Neutral",
    "cattell.yes": "Yes / Agree",
    "discover.cosmicStories": "Cosmic Stories",
    "discover.socialAndMatches": "Social & Matches",
    "time.minsAgo": "{mins} mins ago",
    "time.hoursAgo": "{hours}h ago",
    "time.justNow": "just now",
    "chat.typing": "typing...",
    "chat.online": "Online",
    "crush.dateFormatPlaceholder": "MM/DD/YYYY"
  },
  "fa": {
    "cattell.no": "خیر (مخالفم)",
    "cattell.depends": "تا حدودی / ممتنع",
    "cattell.yes": "بله (موافقم)",
    "discover.cosmicStories": "داستان‌های کیهانی",
    "discover.socialAndMatches": "اجتماعی و علاقه‌مندی‌ها",
    "time.minsAgo": "{mins} دقیقه پیش",
    "time.hoursAgo": "{hours} ساعت پیش",
    "time.justNow": "همین الان",
    "chat.typing": "در حال نوشتن...",
    "chat.online": "آنلاین",
    "crush.dateFormatPlaceholder": "روز / ماه / سال"
  },
  "es": {
    "cattell.no": "No / En desacuerdo",
    "cattell.depends": "Depende / Neutral",
    "cattell.yes": "Sí / De acuerdo",
    "discover.cosmicStories": "Historias Cósmicas",
    "discover.socialAndMatches": "Social y Coincidencias",
    "time.minsAgo": "Hace {mins} mins",
    "time.hoursAgo": "Hace {hours}h",
    "time.justNow": "ahora mismo",
    "chat.typing": "escribiendo...",
    "chat.online": "En línea",
    "crush.dateFormatPlaceholder": "DD/MM/AAAA"
  },
  "fr": {
    "cattell.no": "Non / Pas d'accord",
    "cattell.depends": "Dépend / Neutre",
    "cattell.yes": "Oui / D'accord",
    "discover.cosmicStories": "Histoires Cosmiques",
    "discover.socialAndMatches": "Social & Matchs",
    "time.minsAgo": "il y a {mins} mins",
    "time.hoursAgo": "il y a {hours}h",
    "time.justNow": "à l'instant",
    "chat.typing": "en train d'écrire...",
    "chat.online": "En ligne",
    "crush.dateFormatPlaceholder": "JJ/MM/AAAA"
  },
  "de": {
    "cattell.no": "Nein / Stimme nicht zu",
    "cattell.depends": "Vielleicht / Neutral",
    "cattell.yes": "Ja / Stimme zu",
    "discover.cosmicStories": "Kosmische Geschichten",
    "discover.socialAndMatches": "Soziales & Treffer",
    "time.minsAgo": "vor {mins} Min",
    "time.hoursAgo": "vor {hours} Std",
    "time.justNow": "gerade jetzt",
    "chat.typing": "schreibt...",
    "chat.online": "Online",
    "crush.dateFormatPlaceholder": "TT.MM.JJJJ"
  },
  "ar": {
    "cattell.no": "لا / أعارض",
    "cattell.depends": "يعتمد / محايد",
    "cattell.yes": "نعم / أوافق",
    "discover.cosmicStories": "قصص كونية",
    "discover.socialAndMatches": "اجتماعي ومطابقات",
    "time.minsAgo": "منذ {mins} دقيقة",
    "time.hoursAgo": "منذ {hours} ساعة",
    "time.justNow": "الآن",
    "chat.typing": "يكتب...",
    "chat.online": "متصل",
    "crush.dateFormatPlaceholder": "يوم/شهر/سنة"
  },
  "hi": {
    "cattell.no": "नहीं / असहमत",
    "cattell.depends": "निर्भर है / तटस्थ",
    "cattell.yes": "हाँ / सहमत",
    "discover.cosmicStories": "लौकिक कहानियाँ",
    "discover.socialAndMatches": "सामाजिक और मिलान",
    "time.minsAgo": "{mins} मिनट पहले",
    "time.hoursAgo": "{hours} घंटे पहले",
    "time.justNow": "अभी",
    "chat.typing": "टाइप कर रहा है...",
    "chat.online": "ऑनलाइन",
    "crush.dateFormatPlaceholder": "DD/MM/YYYY"
  },
  "zh": {
    "cattell.no": "否 / 不同意",
    "cattell.depends": "看情况 / 中立",
    "cattell.yes": "是 / 同意",
    "discover.cosmicStories": "星际故事",
    "discover.socialAndMatches": "社交与匹配",
    "time.minsAgo": "{mins} 分钟前",
    "time.hoursAgo": "{hours} 小时前",
    "time.justNow": "刚刚",
    "chat.typing": "正在输入...",
    "chat.online": "在线",
    "crush.dateFormatPlaceholder": "年/月/日"
  },
  "ja": {
    "cattell.no": "いいえ / 同意しない",
    "cattell.depends": "場合による / 中立",
    "cattell.yes": "はい / 同意する",
    "discover.cosmicStories": "コズミックストーリー",
    "discover.socialAndMatches": "ソーシャル＆マッチ",
    "time.minsAgo": "{mins}分前",
    "time.hoursAgo": "{hours}時間前",
    "time.justNow": "たった今",
    "chat.typing": "入力中...",
    "chat.online": "オンライン",
    "crush.dateFormatPlaceholder": "年/月/日"
  },
  "ko": {
    "cattell.no": "아니요 / 비동의",
    "cattell.depends": "상황에 따라 / 중립",
    "cattell.yes": "예 / 동의",
    "discover.cosmicStories": "코즈믹 스토리",
    "discover.socialAndMatches": "소셜 및 매치",
    "time.minsAgo": "{mins}분 전",
    "time.hoursAgo": "{hours}시간 전",
    "time.justNow": "방금",
    "chat.typing": "입력 중...",
    "chat.online": "온라인",
    "crush.dateFormatPlaceholder": "년/월/일"
  },
  "ru": {
    "cattell.no": "Нет / Не согласен",
    "cattell.depends": "Зависит / Нейтрально",
    "cattell.yes": "Да / Согласен",
    "discover.cosmicStories": "Космические истории",
    "discover.socialAndMatches": "Общение и совпадения",
    "time.minsAgo": "{mins} мин назад",
    "time.hoursAgo": "{hours} ч назад",
    "time.justNow": "только что",
    "chat.typing": "печатает...",
    "chat.online": "В сети",
    "crush.dateFormatPlaceholder": "ДД.ММ.ГГГГ"
  },
  "tr": {
    "cattell.no": "Hayır / Katılmıyorum",
    "cattell.depends": "Bağlı / Tarafsız",
    "cattell.yes": "Evet / Katılıyorum",
    "discover.cosmicStories": "Kozmik Hikayeler",
    "discover.socialAndMatches": "Sosyal ve Eşleşmeler",
    "time.minsAgo": "{mins} dk önce",
    "time.hoursAgo": "{hours} saat önce",
    "time.justNow": "şimdi",
    "chat.typing": "yazıyor...",
    "chat.online": "Çevrimiçi",
    "crush.dateFormatPlaceholder": "GG/AA/YYYY"
  },
  "pt": {
    "cattell.no": "Não / Discordo",
    "cattell.depends": "Depende / Neutro",
    "cattell.yes": "Sim / Concordo",
    "discover.cosmicStories": "Histórias Cósmicas",
    "discover.socialAndMatches": "Social e Matches",
    "time.minsAgo": "há {mins} mins",
    "time.hoursAgo": "há {hours}h",
    "time.justNow": "agora mesmo",
    "chat.typing": "digitando...",
    "chat.online": "Online",
    "crush.dateFormatPlaceholder": "DD/MM/AAAA"
  },
  "id": {
    "cattell.no": "Tidak / Tidak Setuju",
    "cattell.depends": "Bergantung / Netral",
    "cattell.yes": "Ya / Setuju",
    "discover.cosmicStories": "Kisah Kosmik",
    "discover.socialAndMatches": "Sosial & Kecocokan",
    "time.minsAgo": "{mins} mnt lalu",
    "time.hoursAgo": "{hours} jam lalu",
    "time.justNow": "baru saja",
    "chat.typing": "mengetik...",
    "chat.online": "Online",
    "crush.dateFormatPlaceholder": "HH/BB/TTTT"
  },
  "it": {
    "cattell.no": "No / In disaccordo",
    "cattell.depends": "Dipende / Neutrale",
    "cattell.yes": "Sì / D'accordo",
    "discover.cosmicStories": "Storie Cosmiche",
    "discover.socialAndMatches": "Social e Affinità",
    "time.minsAgo": "{mins} min fa",
    "time.hoursAgo": "{hours}h fa",
    "time.justNow": "adesso",
    "chat.typing": "sta scrivendo...",
    "chat.online": "Online",
    "crush.dateFormatPlaceholder": "GG/MM/AAAA"
  }
};

for (const file of files) {
  const lang = file.replace('.json', '');
  const keys = newKeys[lang] || newKeys['en'];
  
  const filePath = path.join(localesDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  for (const [k, v] of Object.entries(keys)) {
    data[k] = v;
  }
  
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

console.log('Fixed locales');
