import { Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const locales = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'fa', label: 'فارسی', flag: '🇮🇷' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'pt', label: 'Português', flag: '🇵🇹' },
  { code: 'id', label: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
    { code: 'ar', label: 'العربية', flag: '🇸🇦' },
    { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
    { code: 'ko', label: '한국어', flag: '🇰🇷' }
  ];

export default function LanguageSelector() {
  const { locale, setLocale, t } = useLanguage();
  
  return (
    <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-5 mb-6">
       <div className="flex items-center gap-3 mb-4">
         <div className="w-8 h-8 rounded-full bg-mystic-purple/20 flex items-center justify-center">
             <Globe className="w-4 h-4 text-mystic-purple" />
         </div>
         <h3 className="font-semibold text-gray-200">{t('profile.systemLanguage', 'System Language')}</h3>
       </div>
       <select
          value={locale}
          onChange={(e) => setLocale(e.target.value)}
          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cosmic-gold transition-colors text-white"
       >
         {locales.map(l => (
           <option key={l.code} value={l.code}>{l.flag} {l.label}</option>
         ))}
       </select>
    </div>
  );
}
