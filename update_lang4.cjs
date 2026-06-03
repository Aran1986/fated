const fs = require('fs');
let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

const t = {
  en: {
    'feed.discover': "Discover", 'feed.chats': "Chats", 'feed.empty': "The cosmos haven't whispered any messages yet. Start a chat from the Discover page.", 'feed.btn': "Discover Matches",
    'nearby.desc': "Discover energies in your immediate orbit.", 'nearby.scanning': "Scanning celestial frequencies nearby...",
    'profile.title': "My Profile", 'profile.photos': "Cosmic Manifestations", 'profile.add': "Add Aura", 'profile.bio': "Cosmic Bio", 'profile.save': "Save", 'profile.edit': "Edit", 'profile.placeholder': "Write something about your cosmic journey...", 'profile.empty': "No bio written yet. Add some mystique.", 'profile.sun': "Sun", 'profile.moon': "Moon", 'profile.ascendant': "Ascendant", 'profile.lifepath': "Life Path",
    'wallet.starter': "Starter Pack", 'wallet.standard': "Perfect for daily oracle readings and tarot exploration.", 'wallet.premium': "Best value for massive cosmic testing and gifting.", 'wallet.popular': "Popular", 'wallet.vip': "Pure VIP (30 Days)", 'wallet.vip_desc': "Includes: Unlimited profile unblurs + Free precision nearby location unlocks.", 'wallet.vip_plus': "VIP Plus Bundle", 'wallet.vip_plus_desc': "Includes: 30 Days VIP Access + 180 Bonus Stardust Tokens (Save 60%+).", 'wallet.payment': "Select Payment Method", 'wallet.paypal': "Pay with PayPal", 'wallet.crypto': "Pay with Crypto", 'wallet.back': "Back"
  },
  fa: {
    'feed.discover': "کشف", 'feed.chats': "چت‌ها", 'feed.empty': "کائنات هنوز پیامی زمزمه نکرده‌اند. از صفحه کشف یک چت شروع کنید.", 'feed.btn': "کشف افراد",
    'nearby.desc': "انرژی‌های مدار نزدیک خود را کشف کنید.", 'nearby.scanning': "در حال اسکن فرکانس‌های کیهانی اطراف...",
    'profile.title': "پروفایل من", 'profile.photos': "تجلی‌های کیهانی", 'profile.add': "افزودن هاله", 'profile.bio': "بایو کیهانی", 'profile.save': "ذخیره", 'profile.edit': "ویرایش", 'profile.placeholder': "چیزی درباره سفر کیهانی خود بنویسید...", 'profile.empty': "هنوز بایویی نوشته نشده است. کمی رازآلودگی اضافه کنید.", 'profile.sun': "خورشید", 'profile.moon': "ماه", 'profile.ascendant': "صاعد", 'profile.lifepath': "مسیر زندگی",
    'wallet.starter': "بسته شروع", 'wallet.standard': "عالی برای خوانش‌های روزانه اوراکل و کاوش تاروت.", 'wallet.premium': "بهترین انتخاب برای تست‌های گسترده و هدیه دادن.", 'wallet.popular': "محبوب", 'wallet.vip': "وی‌آی‌پی خالص (۳۰ روز)", 'wallet.vip_desc': "شامل: باز کردن نامحدود تاری پروفایل‌ها + آزادسازی مکان‌یابی دقیق.", 'wallet.vip_plus': "بسته وی‌آی‌پی پلاس", 'wallet.vip_plus_desc': "شامل: ۳۰ روز دسترسی وی‌آی‌پی + ۱۸۰ توکن استارداست هدیه.", 'wallet.payment': "انتخاب روش پرداخت", 'wallet.paypal': "پرداخت با پی‌پال", 'wallet.crypto': "پرداخت با کریپتو", 'wallet.back': "بازگشت"
  }
};

let extraEN = Object.keys(t.en).map(k => "    '" + k + "': '" + t.en[k].replace(/'/g, "\\\\'") + "',").join('\\n');
content = content.replace("    'wallet.desc': 'Use Stardust to unlock deep chart readings, Oracle chats, and send cosmic gifts.'", 
  "    'wallet.desc': 'Use Stardust to unlock deep chart readings, Oracle chats, and send cosmic gifts.',\\n" + extraEN);

let extraFA = Object.keys(t.fa).map(k => "    '" + k + "': '" + t.fa[k].replace(/'/g, "\\\\'") + "',").join('\\n');
content = content.replace("    'wallet.desc': 'از استارداست برای باز کردن قفل چارت، چت با اوراکل و ارسال هدایای کیهانی استفاده کنید.'", 
  "    'wallet.desc': 'از استارداست برای باز کردن قفل چارت، چت با اوراکل و ارسال هدایای کیهانی استفاده کنید.',\\n" + extraFA);

// Let's also do placeholders for es, fr, de, hi, ja, zh, ru using English strings
for (let lang of ['es', 'fr', 'de', 'hi', 'ja', 'zh', 'ru']) {
  let searchStr = "";
  if (lang === 'es') searchStr = "'wallet.desc': 'Usa Polvo de Estrellas para desbloquear lecturas profundas, chats con el Oráculo y enviar regalos cósmicos.'";
  if (lang === 'fr') searchStr = "'wallet.desc': 'Utilisez la poussière d\\'étoiles pour débloquer des lectures de cartes, discuter avec l\\'Oracle et envoyer des cadeaux cosmiques.'";
  if (lang === 'de') searchStr = "'wallet.desc': 'Verwenden Sie Sternenstaub, um tiefe Diagrammlesungen und Orakel-Chats freizuschalten oder kosmische Geschenke zu senden.'";
  if (lang === 'hi') searchStr = "'wallet.desc': 'गहन कुंडली वाचन, देववाणी चैट को अनलॉक करने और ब्रह्मांडीय उपहार भेजने के लिए स्टारडस्ट का उपयोग करें।'";
  if (lang === 'ja') searchStr = "'wallet.desc': 'チャートの読み取り、オラクルチャットのロック解除、宇宙ギフトの送信にスターダストを使用します。'";
  if (lang === 'zh') searchStr = "'wallet.desc': '使用星尘可以解锁深层星盘解读、进行神谕聊天以及发送宇宙礼物。'";
  if (lang === 'ru') searchStr = "'wallet.desc': 'Используйте звездную пыль, чтобы разблокировать чтение карт, общаться с Оракулом и отправлять космические подарки.'";
  
  if (searchStr) {
    content = content.replace("    " + searchStr, "    " + searchStr + ",\\n" + extraEN);
  }
}

fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
