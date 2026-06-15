import { Router } from 'express';
import { calculateSigns } from '../utils/astrology';

export const authRouter = Router();

authRouter.post("/register", (req, res) => {
  const { birthDate, birthTime, birthPlace } = req.body;
  const signs = calculateSigns(birthDate || '2000-01-01', birthTime || '12:00', birthPlace || 'Unknown');
  res.json({ success: true, user: { id: "new" }, signs });
});

authRouter.post("/profile", (req, res) => res.json({ success: true }));
