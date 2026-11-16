export const LOCALE_NAMES: Record<string, string> = {
  en: 'English',
  fa: 'Persian (Farsi)',
  ar: 'Arabic',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  pt: 'Portuguese',
  id: 'Indonesian',
  it: 'Italian',
  hi: 'Hindi',
  ja: 'Japanese',
  zh: 'Chinese',
  ru: 'Russian',
  tr: 'Turkish',
  ko: 'Korean',
};

export function normalizeLocale(raw: unknown): string {
  if (!raw || typeof raw !== 'string') return 'en';
  const base = raw.trim().toLowerCase().split(/[-_]/)[0];
  return LOCALE_NAMES[base] ? base : 'en';
}

export function detectLanguage(text: string, fallbackLocale = 'en'): string {
  const clean = (text || '').trim();
  const baseFallback = normalizeLocale(fallbackLocale);
  if (!clean) return baseFallback;

  // Persian/Arabic script
  if (/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(clean)) {
    if (/[پچژگکی۰-۹]/.test(clean) || baseFallback === 'fa') {
      return 'fa';
    }
    return baseFallback === 'ar' ? 'ar' : 'fa';
  }
  // Japanese (Hiragana / Katakana)
  if (/[\u3040-\u30FF]/.test(clean)) return 'ja';
  // Korean (Hangul)
  if (/[\uAC00-\uD7AF]/.test(clean)) return 'ko';
  // Chinese (Hanzi)
  if (/[\u4E00-\u9FFF]/.test(clean)) return 'zh';
  // Cyrillic script
  if (/[\u0400-\u04FF]/.test(clean)) return 'ru';
  // Devanagari script
  if (/[\u0900-\u097F]/.test(clean)) return 'hi';

  return baseFallback;
}

export function resolveResponseLocale(opts: {
  message?: string;
  appLocale?: unknown;
  forceAppLocale?: boolean;
}): {
  appLocale: string;
  targetLocale: string;
  appLanguageName: string;
  targetLanguageName: string;
  hasPersianScript: boolean;
} {
  const appLocale = normalizeLocale(opts.appLocale);
  const text = (opts.message || '').trim();
  const hasPersianScript = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
  const targetLocale = opts.forceAppLocale ? appLocale : detectLanguage(text, appLocale);

  return {
    appLocale,
    targetLocale,
    appLanguageName: LOCALE_NAMES[appLocale] || 'English',
    targetLanguageName: LOCALE_NAMES[targetLocale] || 'English',
    hasPersianScript,
  };
}

export function levenshteinDistance(a: string, b: string): number {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
        );
      }
    }
  }
  return matrix[b.length][a.length];
}
