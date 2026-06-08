import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import clsx from 'clsx';
import { Globe, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface LanguageDropdownProps {
  className?: string;
}

export default function LanguageDropdown({ className }: LanguageDropdownProps) {
  const { locale, setLocale } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'es', label: 'Español' },
    { code: 'fa', label: 'فارسی' },
    { code: 'fr', label: 'Français' },
    { code: 'de', label: 'Deutsch' },
    { code: 'pt', label: 'Português' },
    { code: 'id', label: 'Bahasa Indonesia' },
    { code: 'it', label: 'Italiano' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'ja', label: '日本語' },
    { code: 'zh', label: '中文' },
    { code: 'ru', label: 'Русский' },
    { code: 'ar', label: 'العربية' },
    { code: 'tr', label: 'Türkçe' },
    { code: 'ko', label: '한국어' }
  ];

  const currentLang = languages.find(l => l.code === locale)?.label || 'English';

  return (
    <div className={clsx("relative", className)}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 bg-black/40 text-gray-200 text-xs font-bold px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-cosmic-gold/50 transition-colors"
      >
        <Globe className="w-3.5 h-3.5 text-gray-400" />
        <span>{currentLang}</span>
        <ChevronDown className="w-3 h-3 text-gray-400" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-full left-0 mt-2 bg-[#1a1a24] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50 w-36"
            >
              <div className="py-1 max-h-48 overflow-y-auto custom-scrollbar">
                {languages.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLocale(lang.code);
                      setIsOpen(false);
                    }}
                    className={clsx(
                      "w-full text-left px-3 py-2 text-xs font-bold transition-colors",
                      locale === lang.code 
                        ? "bg-mystic-purple/20 text-mystic-purple" 
                        : "text-gray-300 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
