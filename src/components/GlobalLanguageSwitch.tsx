import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Globe } from 'lucide-react';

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

export default function GlobalLanguageSwitch() {
  const { locale, setLocale } = useLanguage();
  
  return (
    <div className="absolute top-4 right-4 z-50 flex items-center gap-2 bg-black/40 backdrop-blur-md rounded-full px-3 py-1.5 border border-white/10 shadow-lg">
      <Globe className="w-4 h-4 text-gray-300" />
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value)}
        className="bg-transparent text-xs font-medium text-white focus:outline-none appearance-none cursor-pointer max-w-[120px] truncate"
        style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
      >
        {locales.map(l => (
          <option key={l.code} value={l.code} className="bg-[#1a1a24] text-white">
            {l.flag} {l.label}
          </option>
        ))}
      </select>
    </div>
  );
}
