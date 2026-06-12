const fs = require('fs');
const master = JSON.parse(fs.readFileSync('master_dict.json', 'utf8'));

const out = `import React, { createContext, useContext, useState, useEffect } from "react";

type LanguageContextType = {
  locale: string;
  setLocale: (l: string) => void;
  t: (key: string, fallback?: string) => string;
};

// Master schema generated table: Key -> { lang: translation }
const masterDict: Record<string, Record<string, string>> = ${JSON.stringify(master, null, 2)};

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
    const entry = masterDict[key];
    if (!entry) return fallback || key;
    return entry[locale] || entry["en"] || fallback || key;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
`;

fs.writeFileSync('src/contexts/LanguageContext.tsx', out);
console.log('Successfully updated LanguageContext.tsx using the master schema!');
