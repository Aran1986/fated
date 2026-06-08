const fs = require('fs');

const extraDict = {
  en: {"chat.reply": "Reply", "chat.emoji": "Emoji", "chat.followUser": "Follow User", "chat.likeProfile": "Like Profile", "chat.sendGift": "Send Cosmic Gift", "report.inappropriate": "Inappropriate Content", "report.other": "Other", "report.cancel": "Cancel", "chat.tarotDrawn": "Tarot Drawn", "onboard.gateway": "Astral Gateway", "onboard.secureConn": "Secure Encrypted Connection", "onboard.cosmicTwin": "Cosmic Twin", "onboard.fullName": "Full Name", "onboard.birthDate": "Birth Date", "onboard.analysisComplete": "Analysis Complete", "bounty.submitLink": "Submit Link", "bounty.yourSubmissions": "Your Submissions", "bounty.pending": "Pending Review", "bounty.rejected": "Rejected", "admin.exit": "Exit", "admin.manualVerify": "Manual Verification Queue", "admin.recentlyProcessed": "Recently Processed", "admin.approved": "Approved"},
  es: {"chat.reply": "Responder", "chat.emoji": "Emoji", "chat.followUser": "Seguir Usuario", "chat.likeProfile": "Dar Me Gusta", "chat.sendGift": "Enviar Regalo", "report.inappropriate": "Contenido inapropiado", "report.other": "Otro", "report.cancel": "Cancelar", "chat.tarotDrawn": "Tarot Revelado", "onboard.gateway": "Portal Astral", "onboard.secureConn": "Conexión Segura", "onboard.cosmicTwin": "Gemelo Cósmico", "onboard.fullName": "Nombre Completo", "onboard.birthDate": "Fecha de Nacimiento", "onboard.analysisComplete": "Análisis Completo", "bounty.submitLink": "Enviar Enlace", "bounty.yourSubmissions": "Tus Envíos", "bounty.pending": "Pendiente", "bounty.rejected": "Rechazado", "admin.exit": "Salir", "admin.manualVerify": "Verificación Manual", "admin.recentlyProcessed": "Procesado Recientemente", "admin.approved": "Aprobado"},
  fa: {"chat.reply": "پاسخ", "chat.emoji": "ایموجی", "chat.followUser": "دنبال کردن", "chat.likeProfile": "پسندیدن", "chat.sendGift": "ارسال هدیه کیهانی", "report.inappropriate": "محتوای نامناسب", "report.other": "سایر", "report.cancel": "لغو", "chat.tarotDrawn": "تاروت کشیده شد", "onboard.gateway": "دروازه اختری", "onboard.secureConn": "اتصال رمزنگاری شده امن", "onboard.cosmicTwin": "همزاد کیهانی", "onboard.fullName": "نام کامل", "onboard.birthDate": "تاریخ تولد", "onboard.analysisComplete": "تحلیل کامل شد", "bounty.submitLink": "ارسال لینک", "bounty.yourSubmissions": "ارسالی‌های شما", "bounty.pending": "در انتظار تایید", "bounty.rejected": "رد شده", "admin.exit": "خروج", "admin.manualVerify": "صف تایید دستی", "admin.recentlyProcessed": "اخیرا پردازش شده", "admin.approved": "تایید شد"},
  fr: {"chat.reply": "Répondre", "chat.emoji": "Emoji", "chat.followUser": "Suivre l'utilisateur", "chat.likeProfile": "Aimer le profil", "chat.sendGift": "Envoyer un cadeau cosmique", "report.inappropriate": "Contenu inapproprié", "report.other": "Autre", "report.cancel": "Annuler", "chat.tarotDrawn": "Tarot Tiré", "onboard.gateway": "Portail Astral", "onboard.secureConn": "Connexion sécurisée", "onboard.cosmicTwin": "Jumeau Cosmique", "onboard.fullName": "Nom Complet", "onboard.birthDate": "Date de Naissance", "onboard.analysisComplete": "Analyse Complète", "bounty.submitLink": "Soumettre le lien", "bounty.yourSubmissions": "Vos soumissions", "bounty.pending": "En attente", "bounty.rejected": "Rejeté", "admin.exit": "Quitter", "admin.manualVerify": "Vérification Manuelle", "admin.recentlyProcessed": "Récemment Traité", "admin.approved": "Approuvé"},
  de: {"chat.reply": "Antworten", "chat.emoji": "Emoji", "chat.followUser": "Benutzer folgen", "chat.likeProfile": "Profil liken", "chat.sendGift": "Geschenk senden", "report.inappropriate": "Unangemessener Inhalt", "report.other": "Andere", "report.cancel": "Abbrechen", "chat.tarotDrawn": "Tarot Gezogen", "onboard.gateway": "Astrales Portal", "onboard.secureConn": "Sichere Verbindung", "onboard.cosmicTwin": "Kosmischer Zwilling", "onboard.fullName": "Vollständiger Name", "onboard.birthDate": "Geburtsdatum", "onboard.analysisComplete": "Analyse Abgeschlossen", "bounty.submitLink": "Link einreichen", "bounty.yourSubmissions": "Ihre Einreichungen", "bounty.pending": "Ausstehend", "bounty.rejected": "Abgelehnt", "admin.exit": "Beenden", "admin.manualVerify": "Manuelle Überprüfung", "admin.recentlyProcessed": "Kürzlich Verarbeitet", "admin.approved": "Genehmigt"},
  pt: {"chat.reply": "Responder", "chat.emoji": "Emoji", "chat.followUser": "Seguir Usuário", "chat.likeProfile": "Curtir Perfil", "chat.sendGift": "Enviar Presente", "report.inappropriate": "Conteúdo Inadequado", "report.other": "Outro", "report.cancel": "Cancelar", "chat.tarotDrawn": "Tarô Tirado", "onboard.gateway": "Portal Astral", "onboard.secureConn": "Conexão Segura", "onboard.cosmicTwin": "Gêmeo Cósmico", "onboard.fullName": "Nome Completo", "onboard.birthDate": "Data de Nascimento", "onboard.analysisComplete": "Análise Concluída", "bounty.submitLink": "Enviar Link", "bounty.yourSubmissions": "Seus Envios", "bounty.pending": "Pendente", "bounty.rejected": "Rejeitado", "admin.exit": "Sair", "admin.manualVerify": "Verificação Manual", "admin.recentlyProcessed": "Processado Recentemente", "admin.approved": "Aprovado"},
  id: {"chat.reply": "Balas", "chat.emoji": "Emoji", "chat.followUser": "Ikuti Pengguna", "chat.likeProfile": "Sukai Profil", "chat.sendGift": "Kirim Hadiah Kosmik", "report.inappropriate": "Konten Tidak Pantas", "report.other": "Lainnya", "report.cancel": "Batal", "chat.tarotDrawn": "Tarot Ditarik", "onboard.gateway": "Gerbang Astral", "onboard.secureConn": "Koneksi Aman Terenkripsi", "onboard.cosmicTwin": "Kembaran Kosmik", "onboard.fullName": "Nama Lengkap", "onboard.birthDate": "Tanggal Lahir", "onboard.analysisComplete": "Analisis Selesai", "bounty.submitLink": "Kirim Tautan", "bounty.yourSubmissions": "Kiriman Anda", "bounty.pending": "Menunggu Tinjauan", "bounty.rejected": "Ditolak", "admin.exit": "Keluar", "admin.manualVerify": "Antrean Verifikasi Manual", "admin.recentlyProcessed": "Baru Saja Diproses", "admin.approved": "Disetujui"},
  it: {"chat.reply": "Rispondi", "chat.emoji": "Emoji", "chat.followUser": "Segui Utente", "chat.likeProfile": "Mi Piace al Profilo", "chat.sendGift": "Invia Regalo", "report.inappropriate": "Contenuto Inappropriato", "report.other": "Altro", "report.cancel": "Annulla", "chat.tarotDrawn": "Tarocchi Estratti", "onboard.gateway": "Portale Astrale", "onboard.secureConn": "Connessione Sicura", "onboard.cosmicTwin": "Gemello Cosmico", "onboard.fullName": "Nome Completo", "onboard.birthDate": "Data di Nascita", "onboard.analysisComplete": "Analisi Completata", "bounty.submitLink": "Invia Link", "bounty.yourSubmissions": "I tuoi invii", "bounty.pending": "In attesa", "bounty.rejected": "Rifiutato", "admin.exit": "Esci", "admin.manualVerify": "Verifica Manuale", "admin.recentlyProcessed": "Elaborato di recente", "admin.approved": "Approvato"},
  hi: {"chat.reply": "उत्तर दें", "chat.emoji": "इमोजी", "chat.followUser": "फॉलो करें", "chat.likeProfile": "प्रोफाइल लाइक करें", "chat.sendGift": "उपहार भेजें", "report.inappropriate": "अनुचित सामग्री", "report.other": "अन्य", "report.cancel": "रद्द करें", "chat.tarotDrawn": "टैरो निकाला गया", "onboard.gateway": "Astral Gateway", "onboard.secureConn": "Secure Encrypted Connection", "onboard.cosmicTwin": "Cosmic Twin", "onboard.fullName": "Full Name", "onboard.birthDate": "Birth Date", "onboard.analysisComplete": "Analysis Complete", "bounty.submitLink": "Submissions", "bounty.yourSubmissions": "Your Submissions", "bounty.pending": "Pending", "bounty.rejected": "Rejected", "admin.exit": "Exit", "admin.manualVerify": "Manual Verify", "admin.recentlyProcessed": "Processed", "admin.approved": "Approved"},
  ja: {"chat.reply": "返信", "chat.emoji": "絵文字", "chat.followUser": "フォローする", "chat.likeProfile": "いいね", "chat.sendGift": "ギフトを贈る", "report.inappropriate": "不適切なコンテンツ", "report.other": "その他", "report.cancel": "キャンセル", "chat.tarotDrawn": "タロットを引きました", "onboard.gateway": "Astral Gateway", "onboard.secureConn": "Secure Connection", "onboard.cosmicTwin": "Cosmic Twin", "onboard.fullName": "Full Name", "onboard.birthDate": "Birth Date", "onboard.analysisComplete": "Analysis Complete", "bounty.submitLink": "Submissions", "bounty.yourSubmissions": "Your Submissions", "bounty.pending": "Pending", "bounty.rejected": "Rejected", "admin.exit": "Exit", "admin.manualVerify": "Manual Verify", "admin.recentlyProcessed": "Processed", "admin.approved": "Approved"},
  zh: {"chat.reply": "回复", "chat.emoji": "表情", "chat.followUser": "关注用户", "chat.likeProfile": "点赞资料", "chat.sendGift": "发送礼物", "report.inappropriate": "不当内容", "report.other": "其他", "report.cancel": "取消", "chat.tarotDrawn": "塔罗牌已抽取", "onboard.gateway": "Astral Gateway", "onboard.secureConn": "Secure Connection", "onboard.cosmicTwin": "Cosmic Twin", "onboard.fullName": "Full Name", "onboard.birthDate": "Birth Date", "onboard.analysisComplete": "Analysis Complete", "bounty.submitLink": "Submissions", "bounty.yourSubmissions": "Your Submissions", "bounty.pending": "Pending", "bounty.rejected": "Rejected", "admin.exit": "Exit", "admin.manualVerify": "Manual Verify", "admin.recentlyProcessed": "Processed", "admin.approved": "Approved"},
  ru: {"chat.reply": "Ответить", "chat.emoji": "Эмодзи", "chat.followUser": "Подписаться", "chat.likeProfile": "Лайкнуть", "chat.sendGift": "Отправить подарок", "report.inappropriate": "Неприемлемый контент", "report.other": "Другое", "report.cancel": "Отмена", "chat.tarotDrawn": "Таро вытянуто", "onboard.gateway": "Astral Gateway", "onboard.secureConn": "Secure Connection", "onboard.cosmicTwin": "Cosmic Twin", "onboard.fullName": "Full Name", "onboard.birthDate": "Birth Date", "onboard.analysisComplete": "Analysis Complete", "bounty.submitLink": "Submissions", "bounty.yourSubmissions": "Your Submissions", "bounty.pending": "Pending", "bounty.rejected": "Rejected", "admin.exit": "Exit", "admin.manualVerify": "Manual Verify", "admin.recentlyProcessed": "Processed", "admin.approved": "Approved"},
  ar: { "chat.reply": "رد", "chat.emoji": "إيموجي", "chat.followUser": "متابعة", "chat.likeProfile": "إعجاب بالملف", "chat.sendGift": "إرسال هدية", "report.inappropriate": "محتوى غير لائق", "report.other": "آخر", "report.cancel": "إلغاء", "chat.tarotDrawn": "تم سحب التاروت", "onboard.gateway": "البوابة النجمية", "onboard.secureConn": "اتصال آمن للبيانات", "onboard.cosmicTwin": "التوأم الكوني", "onboard.fullName": "الاسم الكامل", "onboard.birthDate": "تاريخ الميلاد", "onboard.analysisComplete": "اكتمل التحليل", "bounty.submitLink": "إرسال الرابط", "bounty.yourSubmissions": "إرسالاتك", "bounty.pending": "قيد المراجعة", "bounty.rejected": "مرفوض", "admin.exit": "خروج", "admin.manualVerify": "المراجعة اليدوية", "admin.recentlyProcessed": "معالجة حديثة", "admin.approved": "مقبول", "dashboard.title": "لوحة القيادة", "dashboard.users": "المستخدمين", "dashboard.settings": "الإعدادات"},
  tr: { "chat.reply": "Yanıtla", "chat.emoji": "Emoji", "chat.followUser": "Takip Et", "chat.likeProfile": "Profili Beğen", "chat.sendGift": "Hediye Gönder", "report.inappropriate": "Uygunsuz İçerik", "report.other": "Diğer", "report.cancel": "İptal", "chat.tarotDrawn": "Tarot Çekildi", "onboard.gateway": "Astral Geçit", "onboard.secureConn": "Güvenli Bağlantı", "onboard.cosmicTwin": "Kozmik İkiz", "onboard.fullName": "Ad Soyad", "onboard.birthDate": "Doğum Tarihi", "onboard.analysisComplete": "Analiz Tamamlandı", "bounty.submitLink": "Bağlantı Gönder", "bounty.yourSubmissions": "Gönderimleriniz", "bounty.pending": "Beklemede", "bounty.rejected": "Reddedildi", "admin.exit": "Çıkış", "admin.manualVerify": "Manuel Doğrulama", "admin.recentlyProcessed": "Son İşlemler", "admin.approved": "Onaylandı" },
  ko: { "chat.reply": "답장", "chat.emoji": "이모티콘", "chat.followUser": "팔로우", "chat.likeProfile": "프로필 좋아요", "chat.sendGift": "선물 보내기", "report.inappropriate": "부적절한 콘텐츠", "report.other": "기타", "report.cancel": "취소", "chat.tarotDrawn": "타로 뽑힘", "onboard.gateway": "아스트랄 게이트웨이", "onboard.secureConn": "보안 연결", "onboard.cosmicTwin": "코즈믹 트윈", "onboard.fullName": "성명", "onboard.birthDate": "생년월일", "onboard.analysisComplete": "분석 완료", "bounty.submitLink": "링크 제출", "bounty.yourSubmissions": "내 제출 목록", "bounty.pending": "검토 중", "bounty.rejected": "거절됨", "admin.exit": "나가기", "admin.manualVerify": "수동 승인 대기", "admin.recentlyProcessed": "최근 처리됨", "admin.approved": "승인됨"}
};

let file = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

// Insert ar, tr, ko blocks
Object.keys(extraDict).forEach(lang => {
  if (lang === 'ar' || lang === 'tr' || lang === 'ko') {
    if (!file.includes(`${lang}: {`)) {
       const ruRegex = /ru: \{([\s\S]*?)\n  \}/;
       const match = file.match(ruRegex);
       if (match) {
         let newBlock = `,\n  ${lang}: {\n`;
         const enRegex = /en: \{([\s\S]*?)\n  \}/;
         const enMatch = file.match(enRegex);
         if (enMatch) {
            newBlock += enMatch[1] + `\n  }`;
            file = file.replace(ruRegex, `ru: {${match[1]}\n  }${newBlock}`);
         }
       }
    }
  }
});

Object.keys(extraDict).forEach(lang => {
  const rs = '\\n  ' + lang + ': {\\n';
  const pieces = file.split(rs);
  if (pieces.length === 2) {
    const subpieces = pieces[1].split('\\n  },');
    let blockContent = subpieces[0];
    Object.keys(extraDict[lang]).forEach(key => {
       const keyRegex = new RegExp('"\\\\s*' + key + '\\\\s*"\\\\s*:\\s*".*?"(,?)', 'g');
       if (blockContent.match(keyRegex)) {
           blockContent = blockContent.replace(keyRegex, '"' + key + '": "' + extraDict[lang][key] + '"$1');
       } else {
           blockContent += ',\\n    "' + key + '": "' + extraDict[lang][key] + '"';
       }
    });
    file = pieces[0] + rs + blockContent + '\\n  },' + subpieces.slice(1).join('\\n  },');
  }
});

fs.writeFileSync('src/contexts/LanguageContext.tsx', file, 'utf8');

function r(path, regex, replacement) {
  let cnt = fs.readFileSync(path, 'utf8');
  if (!cnt.includes('useLanguage')) {
    // Only import if required
    cnt = "import { useLanguage } from '../../contexts/LanguageContext';\n" + cnt;
    cnt = cnt.replace(/export default function\s+[a-zA-Z0-9_]+\s*\([^)]*\)\s*\{/, (m) => m + "\n  const { t } = useLanguage();\n");
  }
  cnt = cnt.replace(regex, replacement);
  fs.writeFileSync(path, cnt);
}

function rs(path, regex, replacement) {
  let cnt = fs.readFileSync(path, 'utf8');
  cnt = cnt.replace(regex, replacement);
  fs.writeFileSync(path, cnt);
}

// 1. ChatOptionsModal.tsx
let com = 'src/components/ChatOptionsModal.tsx';
rs(com, />Follow User</g, '>{t("chat.followUser", "Follow User")}<');
rs(com, />Like Profile</g, '>{t("chat.likeProfile", "Like Profile")}<');
rs(com, />Send Cosmic Gift</g, '>{t("chat.sendGift", "Send Cosmic Gift")}<');
rs(com, />Inappropriate Content</g, '>{t("report.inappropriate", "Inappropriate Content")}<');
rs(com, />Other</g, '>{t("report.other", "Other")}<');
rs(com, />Cancel</g, '>{t("report.cancel", "Cancel")}<');

// 2. ChatRoom.tsx
let cr = 'src/components/ChatRoom.tsx';
rs(cr, />Reply</g, '>{t("chat.reply", "Reply")}<');
rs(cr, />Emoji</g, '>{t("chat.emoji", "Emoji")}<');

// 3. AdminDashboard.tsx
let ad = 'src/components/admin/AdminDashboard.tsx';
r(ad, />Exit</g, '>{t("admin.exit", "Exit")}<');
r(ad, />Manual Verification Queue</g, '>{t("admin.manualVerify", "Manual Verification Queue")}<');
r(ad, />Recently Processed</g, '>{t("admin.recentlyProcessed", "Recently Processed")}<');
r(ad, />Approved</g, '>{t("admin.approved", "Approved")}<');

// 4. ChatOptionsDropdown.tsx
let cod = 'src/components/chat/ChatOptionsDropdown.tsx';
rs(cod, />Underage User</g, '>{t("report.underage", "Underage User")}<');
rs(cod, />Other</g, '>{t("report.other", "Other")}<');

// 5. TarotShareView.tsx
let tsv = 'src/components/chat/TarotShareView.tsx';
r(tsv, />Tarot Drawn</g, '>{t("chat.tarotDrawn", "Tarot Drawn")}<');

// 6. AIChatInvite.tsx
let aci = 'src/components/onboarding/AIChatInvite.tsx';
r(aci, />Astral Gateway</g, '>{t("onboard.gateway", "Astral Gateway")}<');
r(aci, />Secure Encrypted Connection</g, '>{t("onboard.secureConn", "Secure Encrypted Connection")}<');

// 7. CelebrityInvite.tsx
let ci = 'src/components/onboarding/CelebrityInvite.tsx';
r(ci, />Cosmic Twin</g, '>{t("onboard.cosmicTwin", "Cosmic Twin")}<');
r(ci, />Full Name</g, '>{t("onboard.fullName", "Full Name")}<');
r(ci, />Birth Date</g, '>{t("onboard.birthDate", "Birth Date")}<');
r(ci, />Analysis Complete</g, '>{t("onboard.analysisComplete", "Analysis Complete")}<');

// 8. SocialBountyDisplay.tsx
let sbd = 'src/components/referral/SocialBountyDisplay.tsx';
r(sbd, />Submit Link</g, '>{t("bounty.submitLink", "Submit Link")}<');
r(sbd, />Your Submissions</g, '>{t("bounty.yourSubmissions", "Your Submissions")}<');
r(sbd, />Pending Review</g, '>{t("bounty.pending", "Pending Review")}<');
r(sbd, />Rejected</g, '>{t("bounty.rejected", "Rejected")}<');

console.log("Files patched.");
