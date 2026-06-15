import { detectLanguage, levenshteinDistance } from '../utils/languageDetector';

export class AutocompleteService {
  static async searchCelebrity(query: string) {
    if (!query || query.length < 2) return [];

    try {
      const lang = detectLanguage(query);
      // Increased limit to get more raw potential matches for our local fuzzy sort
      const searchUrl = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=${lang}&uselang=${lang}&format=json&limit=15`;
      const searchReq = await fetch(searchUrl);
      const searchData = await searchReq.json();

      if (!searchData.search || searchData.search.length === 0) {
        return [];
      }

      const results = [];
      const entities = searchData.search.map((s: any) => s.id).join('|');

      const propsUrl = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${entities}&props=claims&format=json`;
      const propsReq = await fetch(propsUrl);
      const propsData = await propsReq.json();

      for (const item of searchData.search) {
        const entityId = item.id;
        const claims = propsData.entities[entityId]?.claims;
        if (!claims) continue;

        // Human check (P31 instance of Q5 human)
        let isHuman = false;
        if (claims.P31) {
          for (const p31 of claims.P31) {
            if (p31.mainsnak?.datavalue?.value?.id === 'Q5') isHuman = true;
          }
        }
        if (!isHuman && !claims.P569) continue;

        let dobStr = '';
        if (claims.P569 && claims.P569[0]?.mainsnak?.datavalue?.value?.time) {
          const timeStr = claims.P569[0].mainsnak.datavalue.value.time;
          const match = timeStr.match(/\+?(-?\d{4}-\d{2}-\d{2})/);
          if (match) dobStr = match[1];
        } else {
          continue; // Skip if no DOB
        }

        let imageUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80';
        if (claims.P18 && claims.P18[0]?.mainsnak?.datavalue?.value) {
          const fileName = claims.P18[0].mainsnak.datavalue.value.replace(/ /g, '_');
          imageUrl = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=400`;
        }

        results.push({
          id: entityId,
          name: item.label,
          description: item.description,
          dob: dobStr,
          image: imageUrl
        });
        
        if (results.length >= 6) break;
      }

      // Fuzzy sort based on Levenshtein distance
      results.sort((a, b) => {
        const distA = levenshteinDistance(query.toLowerCase(), a.name.toLowerCase());
        const distB = levenshteinDistance(query.toLowerCase(), b.name.toLowerCase());
        return distA - distB;
      });

      return results;
    } catch (error) {
      console.error("Autocomplete search error:", error);
      return [];
    }
  }
}
