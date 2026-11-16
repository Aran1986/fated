import { Router } from 'express';
import { AutocompleteService } from '../services/AutocompleteService';

export const autocompleteRouter = Router();

autocompleteRouter.post('/celebrity', async (req, res) => {
  try {
    const { query, locale, userLocale } = req.body || {};

    if (!query || typeof query !== 'string') {
      return res.json({ results: [] });
    }

    const activeLocale = locale || userLocale || req.headers['x-user-locale'] || 'en';
    const results = await AutocompleteService.searchCelebrity(query, String(activeLocale));
    return res.json({ results });
  } catch (err) {
    console.error('Celebrity autocomplete route error:', err);
    return res.json({ results: [] });
  }
});
