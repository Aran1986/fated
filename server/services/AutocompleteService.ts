import { detectLanguage, levenshteinDistance, normalizeLocale } from '../utils/languageDetector';

export interface CelebritySuggestion {
  id: string;
  name: string;
  description?: string;
  dob: string;
  image: string;
}

const WIKIDATA_HEADERS = {
  'User-Agent': 'AstralMatcher/1.0 (https://astralmatcher.app; support@astralmatcher.app)',
  'Accept': 'application/json',
};

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80';

// Curated multilingual fallback celebrities so popular searches in Persian, English, etc. are always instant & reliable
const CURATED_CELEBRITIES: Array<{
  id: string;
  names: { en: string; fa: string; aliases?: string[] };
  description: { en: string; fa: string };
  dob: string;
  image: string;
}> = [
  {
    id: 'Q317521',
    names: { en: 'Elon Musk', fa: 'ایلان ماسک', aliases: ['elon', 'musk', 'ایلان'] },
    description: { en: 'Entrepreneur & CEO', fa: 'کارآفرین و مدیرعامل تسلا و اسپیس‌ایکس' },
    dob: '1971-06-28',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Elon_Musk_Royal_Society_(crop2).jpg?width=400',
  },
  {
    id: 'Q26876',
    names: { en: 'Taylor Swift', fa: 'تیلور سوئیفت', aliases: ['taylor', 'swift', 'تیلور', 'تیلور سویفت'] },
    description: { en: 'American singer-songwriter', fa: 'خواننده و ترانه‌سرای آمریکایی' },
    dob: '1989-12-13',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_(3).png?width=400',
  },
  {
    id: 'Q83287',
    names: { en: 'Selena Gomez', fa: 'سلنا گومز', aliases: ['selena', 'gomez', 'سلنا'] },
    description: { en: 'American singer and actress', fa: 'خواننده و بازیگر آمریکایی' },
    dob: '1992-07-22',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Selena_Gomez_-_2019_(cropped).jpg?width=400',
  },
  {
    id: 'Q11571',
    names: { en: 'Cristiano Ronaldo', fa: 'کریستیانو رونالدو', aliases: ['ronaldo', 'cristiano', 'رونالدو', 'کریستیانو'] },
    description: { en: 'Portuguese footballer', fa: 'فوتبالیست پرتغالی' },
    dob: '1985-02-05',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cristiano_Ronaldo_playing_for_Al_Nassr_FC_against_Persepolis,_September_2023_(cropped).jpg?width=400',
  },
  {
    id: 'Q615',
    names: { en: 'Lionel Messi', fa: 'لیونل مسی', aliases: ['messi', 'lionel', 'مسی', 'لیونل'] },
    description: { en: 'Argentine footballer', fa: 'فوتبالیست آرژانتینی' },
    dob: '1987-06-24',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Lionel-Messi-Argentina-2022-FIFA-World-Cup_(cropped).jpg?width=400',
  },
  {
    id: 'Q38111',
    names: { en: 'Leonardo DiCaprio', fa: 'لئوناردو دی‌کاپریو', aliases: ['dicaprio', 'leonardo', 'لئوناردو', 'دیکاپریو'] },
    description: { en: 'American actor and producer', fa: 'بازیگر و تهیه‌کننده آمریکایی' },
    dob: '1974-11-11',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Leonardo_DiCaprio_2014.jpg?width=400',
  },
  {
    id: 'Q13909',
    names: { en: 'Angelina Jolie', fa: 'آنجلینا جولی', aliases: ['angelina', 'jolie', 'آنجلینا'] },
    description: { en: 'American actress and filmmaker', fa: 'بازیگر و فیلم‌ساز آمریکایی' },
    dob: '1975-06-04',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Angelina_Jolie_2_June_2014_(cropped).jpg?width=400',
  },
  {
    id: 'Q43416',
    names: { en: 'Keanu Reeves', fa: 'کیانو ریوز', aliases: ['keanu', 'reeves', 'کیانو'] },
    description: { en: 'Canadian actor', fa: 'بازیگر کانادایی' },
    dob: '1964-09-02',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Keanu_Reeves_at_TIFF_2025_02_(Cropped).jpg?width=400',
  },
  {
    id: 'Q151892',
    names: { en: 'Ariana Grande', fa: 'آریانا گرانده', aliases: ['ariana', 'grande', 'آریانا'] },
    description: { en: 'American singer and actress', fa: 'خواننده و بازیگر آمریکایی' },
    dob: '1993-06-26',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ariana_Grande_promoting_Wicked_(2024).jpg?width=400',
  },
  {
    id: 'Q37079',
    names: { en: 'Tom Cruise', fa: 'تام کروز', aliases: ['tom cruise', 'تام کروز'] },
    description: { en: 'American actor', fa: 'بازیگر آمریکایی' },
    dob: '1962-07-03',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Tom_Cruise_by_Gage_Skidmore_2.jpg?width=400',
  },
  {
    id: 'Q189167',
    names: { en: 'Zendaya', fa: 'زندایا', aliases: ['zendaya', 'زندایا'] },
    description: { en: 'American actress and singer', fa: 'بازیگر و خواننده آمریکایی' },
    dob: '1996-09-01',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Zendaya_at_2019_Cannes.jpg?width=400',
  },
  {
    id: 'Q49000516',
    names: { en: 'Billie Eilish', fa: 'بیلی آیلیش', aliases: ['billie', 'eilish', 'بیلی آیلیش', 'بیلی'] },
    description: { en: 'American singer-songwriter', fa: 'خواننده و ترانه‌سرای آمریکایی' },
    dob: '2001-12-18',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Billie_Eilish_at_Pukkelpop_Festival_-_18_AUGUST_2019_(01)_(cropped).jpg?width=400',
  },
  {
    id: 'Q239784',
    names: { en: 'Golshifteh Farahani', fa: 'گلشیفته فراهانی', aliases: ['golshifteh', 'farahani', 'گلشیفته'] },
    description: { en: 'Iranian actress', fa: 'بازیگر ایرانی' },
    dob: '1983-07-10',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Golshifteh_Farahani_Cannes_2018.jpg?width=400',
  },
  {
    id: 'Q348171',
    names: { en: 'Shahab Hosseini', fa: 'شهاب حسینی', aliases: ['shahab', 'hosseini', 'شهاب حسینی'] },
    description: { en: 'Iranian actor and director', fa: 'بازیگر و کارگردان ایرانی' },
    dob: '1974-02-03',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Shahab_Hosseini_2016.jpg?width=400',
  },
  {
    id: 'Q558145',
    names: { en: 'Homayoun Shajarian', fa: 'همایون شجریان', aliases: ['homayoun', 'shajarian', 'همایون شجریان'] },
    description: { en: 'Iranian vocalist', fa: 'خواننده موسیقی سنتی ایرانی' },
    dob: '1975-05-21',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Homayoun_Shajarian.jpg?width=400',
  },
];

const searchCache = new Map<string, { results: CelebritySuggestion[]; expiresAt: number }>();
const CACHE_TTL_MS = 15 * 60 * 1000;

function normalizeWikidataDob(timeStr: string): string {
  const match = timeStr.match(/\+?(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return '';
  const year = match[1];
  const month = match[2] === '00' ? '01' : match[2];
  const day = match[3] === '00' ? '01' : match[3];
  return `${year}-${month}-${day}`;
}

async function fetchJsonSafe(url: string, timeoutMs = 4500): Promise<any | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: WIKIDATA_HEADERS,
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json') && !contentType.includes('text/javascript')) {
      return null;
    }
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function searchWikidataEntities(query: string, searchLang: string, displayLang: string): Promise<CelebritySuggestion[]> {
  const searchUrl = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=${searchLang}&uselang=${displayLang}&format=json&limit=12`;
  const searchData = await fetchJsonSafe(searchUrl);

  let rawItems: Array<{ id: string; label: string; description?: string }> = [];
  if (searchData?.search?.length) {
    rawItems = searchData.search.map((s: any) => ({
      id: s.id,
      label: s.label,
      description: s.description,
    }));
  } else {
    // Fallback to Wikipedia search in that language to map article -> Wikidata Q-ID
    const wikiLang = searchLang || 'en';
    const wikiUrl = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=8&prop=pageprops&ppprop=wikibase_item&format=json`;
    const wikiData = await fetchJsonSafe(wikiUrl);
    const pages = wikiData?.query?.pages ? Object.values(wikiData.query.pages) : [];
    for (const p of pages as any[]) {
      const qid = p?.pageprops?.wikibase_item;
      if (qid) {
        rawItems.push({ id: qid, label: p.title, description: '' });
      }
    }
  }

  if (rawItems.length === 0) return [];

  const entitiesParam = rawItems.slice(0, 12).map((s) => s.id).join('|');
  const propsUrl = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${entitiesParam}&props=claims|labels|descriptions&languages=${displayLang}|en&format=json`;
  const propsData = await fetchJsonSafe(propsUrl);
  if (!propsData?.entities) return [];

  const results: CelebritySuggestion[] = [];

  for (const item of rawItems) {
    const entity = propsData.entities[item.id];
    const claims = entity?.claims;
    if (!claims) continue;

    // Must be a human (Q5) or have a birth date (P569)
    let isHuman = false;
    if (claims.P31) {
      for (const p31 of claims.P31) {
        if (p31.mainsnak?.datavalue?.value?.id === 'Q5') {
          isHuman = true;
          break;
        }
      }
    }
    if (!isHuman && !claims.P569) continue;

    const rawTime = claims.P569?.[0]?.mainsnak?.datavalue?.value?.time;
    const dobStr = rawTime ? normalizeWikidataDob(rawTime) : '';
    if (!dobStr) continue;

    let imageUrl = DEFAULT_AVATAR;
    if (claims.P18?.[0]?.mainsnak?.datavalue?.value) {
      const fileName = String(claims.P18[0].mainsnak.datavalue.value).replace(/ /g, '_');
      imageUrl = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=400`;
    }

    const localizedLabel =
      entity?.labels?.[displayLang]?.value ||
      item.label ||
      entity?.labels?.en?.value ||
      '';
    const localizedDesc =
      entity?.descriptions?.[displayLang]?.value ||
      item.description ||
      entity?.descriptions?.en?.value ||
      '';

    if (!localizedLabel) continue;

    results.push({
      id: item.id,
      name: localizedLabel,
      description: localizedDesc,
      dob: dobStr,
      image: imageUrl,
    });

    if (results.length >= 6) break;
  }

  return results;
}

function searchCuratedFallback(query: string, displayLang: string): CelebritySuggestion[] {
  const q = query.trim().toLowerCase();
  const isFa = displayLang === 'fa';
  return CURATED_CELEBRITIES.filter((c) => {
    const enMatch = c.names.en.toLowerCase().includes(q);
    const faMatch = c.names.fa.toLowerCase().includes(q);
    const aliasMatch = c.names.aliases?.some((a) => a.toLowerCase().includes(q) || q.includes(a.toLowerCase()));
    return enMatch || faMatch || aliasMatch;
  }).map((c) => ({
    id: c.id,
    name: isFa ? c.names.fa : c.names.en,
    description: isFa ? c.description.fa : c.description.en,
    dob: c.dob,
    image: c.image,
  }));
}

export class AutocompleteService {
  static async searchCelebrity(query: string, appLocale = 'en'): Promise<CelebritySuggestion[]> {
    const trimmed = (query || '').trim();
    if (trimmed.length < 2) return [];

    const displayLang = normalizeLocale(appLocale);
    const queryLang = detectLanguage(trimmed, displayLang);
    const cacheKey = `${queryLang}:${displayLang}:${trimmed.toLowerCase()}`;

    const cached = searchCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.results;
    }

    const curatedMatches = searchCuratedFallback(trimmed, displayLang);

    try {
      let wikiResults = await searchWikidataEntities(trimmed, queryLang, displayLang);

      // If no results in detected language (e.g. non-English name searched in Latin or vice-versa), try English Wikidata too
      if (wikiResults.length === 0 && queryLang !== 'en') {
        wikiResults = await searchWikidataEntities(trimmed, 'en', displayLang);
      }

      // Merge curated matches + Wikidata results without duplicates
      const mergedMap = new Map<string, CelebritySuggestion>();
      for (const item of [...curatedMatches, ...wikiResults]) {
        if (!mergedMap.has(item.id)) {
          mergedMap.set(item.id, item);
        }
      }

      const merged = Array.from(mergedMap.values());
      merged.sort((a, b) => {
        const distA = levenshteinDistance(trimmed.toLowerCase(), a.name.toLowerCase());
        const distB = levenshteinDistance(trimmed.toLowerCase(), b.name.toLowerCase());
        return distA - distB;
      });

      const finalResults = merged.slice(0, 6);
      searchCache.set(cacheKey, { results: finalResults, expiresAt: Date.now() + CACHE_TTL_MS });
      return finalResults;
    } catch (error) {
      console.error("Autocomplete search error:", error);
      return curatedMatches.slice(0, 6);
    }
  }
}
