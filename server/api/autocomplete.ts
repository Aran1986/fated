import { Router } from 'express';
import { AutocompleteService } from '../services/AutocompleteService';

export const autocompleteRouter = Router();

autocompleteRouter.post('/celebrity', async (req, res) => {
  const { query } = req.body;
  
  if (!query) {
    return res.json({ results: [] });
  }

  const results = await AutocompleteService.searchCelebrity(query);
  res.json({ results });
});
