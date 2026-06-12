const fs = require('fs');

const code = `import React, { createContext, useContext, useState, useEffect } from "react";

import enDict from "../locales/en.json";
import esDict from "../locales/es.json";
import faDict from "../locales/fa.json";
import frDict from "../locales/fr.json";
import deDict from "../locales/de.json";
import ptDict from "../locales/pt.json";
import idDict from "../locales/id.json";
import itDict from "../locales/it.json";
import hiDict from "../locales/hi.json";
import jaDict from "../locales/ja.json";
import zhDict from "../locales/zh.json";
import ruDict from "../locales/ru.json";
import arDict from "../locales/ar.json";
import trDict from "../locales/tr.json";
import koDict from "../locales/ko.json";

const dicts: Record<string, Record<string, string>> = {
  en: enDict, es: esDict, fa: faDict, fr: frDict, de: deDict, pt: ptDict, id: idDict,
  it: itDict, hi: hiDict, ja: jaDict, zh: zhDict, ru: ruDict, ar: arDict, tr: trDict, ko: koDict
};

type LanguageContextType = {
  locale: string;
  setLocale: (l: string) => void;
  t: (key: string, fallback?: string) => string;
};

export const LanguageContext = createContext<LanguageContextType>({
  locale: "en",
  setLocale: () => {},
  t: (key: string, fallback?: string) => fallback || key,
});

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [locale, setLocale] = useState<string>("en");

  useEffect(() => {
    const saved = localStorage.getItem("preferred_lang");
    if (saved) {
      setLocale(saved);
    } else {
      const browserLang = typeof navigator !== "undefined" ? navigator.language.split("-")[0] : "en";
      const supported = ["en","es","fa","fr","de","pt","id","it","hi","ja","zh","ru","ar","tr","ko"];
      if (supported.includes(browserLang)) {
        setLocale(browserLang);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("preferred_lang", locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = ["fa", "ar"].includes(locale) ? "rtl" : "ltr";
  }, [locale]);

  const t = (key: string, fallback?: string) => {
    return dicts[locale]?.[key] || 
           dicts["en"]?.[key] || 
           fallback || 
           key;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
`;

fs.writeFileSync('src/contexts/LanguageContext.tsx', code);
console.log('LanguageContext.tsx successfully rewritten.');
