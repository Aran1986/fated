import { Router } from 'express';
import { calculateSigns } from '../utils/astrology';
import { getDb } from '../db/postgres';

export const authRouter = Router();

authRouter.post("/register", (req, res) => {
  const { birthDate, birthTime, birthPlace } = req.body;
  const signs = calculateSigns(birthDate || '2000-01-01', birthTime || '12:00', birthPlace || 'Unknown');
  res.json({ success: true, user: { id: "new" }, signs });
});

authRouter.post("/profile", async (req, res) => {
  const { userId, ...profileData } = req.body;
  if (!userId) return res.json({ success: false });
  
  const db = getDb();
  if (db) {
    try {
      await db.query(
        'UPDATE global_social_profiles SET avatar_url = $1, profile_data = $2 WHERE global_user_id = $3',
        [profileData.profile_picture_url || '', JSON.stringify(profileData), userId]
      );
      res.json({ success: true });
    } catch (e) {
      console.error(e);
      res.json({ success: false });
    }
  } else {
    res.json({ success: true });
  }
});
