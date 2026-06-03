const fs = require('fs');

const fileContent = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

const additions = {
  en: {
    'feed.discover': 'Discover',
    'feed.chats': 'Chats',
    'feed.empty': 'The cosmos haven\\'t whispered any messages yet. Start a chat from the Discover page.',
    'feed.btn': 'Discover Matches',
    'nearby.desc': 'Discover energies in your immediate orbit.',
    'nearby.scanning': 'Scanning celestial frequencies nearby...',
    'profile.title': 'My Profile',
    'profile.photos': 'Cosmic Manifestations',
    'profile.add': 'Add Aura',
    'profile.bio': 'Cosmic Bio',
    'profile.save': 'Save',
    'profile.edit': 'Edit',
    'profile.placeholder': 'Write something about your cosmic journey...',
    'profile.empty': 'No bio written yet. Add some mystique.',
    'profile.sun': 'Sun',
    'profile.moon': 'Moon',
    'profile.ascendant': 'Ascendant',
    'profile.lifepath': 'Life Path',
    'wallet.starter': 'Starter Pack',
    'wallet.standard': 'Perfect for daily oracle readings and tarot exploration.',
    'wallet.premium': 'Best value for massive cosmic testing and gifting.',
    'wallet.popular': 'Popular',
    'wallet.vip': 'Pure VIP (30 Days)',
    'wallet.vip_desc': 'Includes: Unlimited profile unblurs + Free precision nearby location unlocks.',
    'wallet.vip_plus': 'VIP Plus Bundle',
    'wallet.vip_plus_desc': 'Includes: 30 Days VIP Access + 180 Bonus Stardust Tokens (Save 60%+).',
    'wallet.payment': 'Select Payment Method',
    'wallet.paypal': 'Pay with PayPal',
    'wallet.crypto': 'Pay with Crypto',
    'wallet.back': 'Back'
  },
  fa: {
    'feed.discover': 'کشف',
    'feed.chats': 'چت‌ها',
    'feed.empty': 'کائنات هنوز پیامی زمزمه نکرده‌اند. از صفحه کشف یک چت شروع کنید.',
    'feed.btn': 'کشف افراد',
    'nearby.desc': 'انرژی‌های مدار نزدیک خود را کشف کنید.',
    'nearby.scanning': 'در حال اسکن فرکانس‌های کیهانی اطراف...',
    'profile.title': 'پروفایل من',
    'profile.photos': 'تجلی‌های کیهانی',
    'profile.add': 'افزودن هاله',
    'profile.bio': 'بایو کیهانی',
    'profile.save': 'ذخیره',
    'profile.edit': 'ویرایش',
    'profile.placeholder': 'چیزی درباره سفر کیهانی خود بنویسید...',
    'profile.empty': 'هنوز بایویی نوشته نشده است. کمی رازآلودگی اضافه کنید.',
    'profile.sun': 'خورشید',
    'profile.moon': 'ماه',
    'profile.ascendant': 'صاعد',
    'profile.lifepath': 'مسیر زندگی',
    'wallet.starter': 'بسته شروع',
    'wallet.standard': 'عالی برای خوانش‌های روزانه اوراکل و کاوش تاروت.',
    'wallet.premium': 'بهترین انتخاب برای تست‌های گسترده و هدیه دادن.',
    'wallet.popular': 'محبوب',
    'wallet.vip': 'وی‌آی‌پی خالص (۳۰ روز)',
    'wallet.vip_desc': 'شامل: باز کردن نامحدود تاری پروفایل‌ها + آزادسازی مکان‌یابی دقیق.',
    'wallet.vip_plus': 'بسته وی‌آی‌پی پلاس',
    'wallet.vip_plus_desc': 'شامل: ۳۰ روز دسترسی وی‌آی‌پی + ۱۸۰ توکن استارداست هدیه.',
    'wallet.payment': 'انتخاب روش پرداخت',
    'wallet.paypal': 'پرداخت با پی‌پال',
    'wallet.crypto': 'پرداخت با کریپتو',
    'wallet.back': 'بازگشت'
  },
  es: {
    'feed.discover': 'Descubrir',
    'feed.chats': 'Chats',
    'feed.empty': 'El cosmos aún no ha susurrado mensajes. Comienza un chat desde la página de Descubrimiento.',
    'feed.btn': 'Descubrir Coincidencias',
    'nearby.desc': 'Descubre energías en tu órbita inmediata.',
    'nearby.scanning': 'Escaneando frecuencias celestiales cercanas...',
    'profile.title': 'Mi Perfil',
    'profile.photos': 'Manifestaciones Cósmicas',
    'profile.add': 'Agregar Aura',
    'profile.bio': 'Bio Cósmica',
    'profile.save': 'Guardar',
    'profile.edit': 'Editar',
    'profile.placeholder': 'Escribe algo sobre tu viaje cósmico...',
    'profile.empty': 'Aún no has escrito una biografía. Añade algo de misticismo.',
    'profile.sun': 'Sol',
    'profile.moon': 'Luna',
    'profile.ascendant': 'Ascendente',
    'profile.lifepath': 'Camino de Vida',
    'wallet.starter': 'Paquete de inicio',
    'wallet.standard': 'Perfecto para lecturas diarias del oráculo y exploración del tarot.',
    'wallet.premium': 'Mejor valor para pruebas cósmicas masivas y regalos.',
    'wallet.popular': 'Popular',
    'wallet.vip': 'VIP Puro (30 Días)',
    'wallet.vip_desc': 'Incluye: Desenfocar perfiles ilimitados + desbloqueos de ubicación precisa.',
    'wallet.vip_plus': 'Paquete VIP Plus',
    'wallet.vip_plus_desc': 'Incluye: 30 Días de Acceso VIP + 180 Fichas Stardust de Regalo.',
    'wallet.payment': 'Seleccionar Método de Pago',
    'wallet.paypal': 'Pagar con PayPal',
    'wallet.crypto': 'Pagar con Criptomonedas',
    'wallet.back': 'Volver'
  }
};

let lines = fileContent.split("\\n");
for (let lang of ['en', 'fa', 'es', 'fr', 'de', 'hi', 'ja', 'zh', 'ru']) {
   const langAdditions = additions[lang] || additions['en'];
   const keys = Object.keys(langAdditions);
   
   const startIdx = lines.findIndex(l => l.startsWith(\`  \${lang}: {\`));
   if (startIdx === -1) continue;
   
   let insertIdx = startIdx + 1;
   while (insertIdx < lines.length && !lines[insertIdx].startsWith('  },') && !lines[insertIdx].startsWith('  }')) {
       insertIdx++;
   }
   
   const prevLine = lines[insertIdx - 1];
   if (!prevLine.trim().endsWith(',')) {
       lines[insertIdx - 1] = prevLine + ',';
   }
   
   const newLines = keys.map(k => {
       const escapeStr = langAdditions[k].replace(/'/g, "\\\\'");
       return \`    '\${k}': '\${escapeStr}'\`;
   }).join(",\\n");
   lines.splice(insertIdx, 0, newLines);
}

fs.writeFileSync('src/contexts/LanguageContext.tsx', lines.join("\\n"), 'utf8');
