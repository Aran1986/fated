import { Router } from 'express';
import { calculateSigns } from '../utils/astrology';
import { getDb } from '../db/postgres';

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const { birthDate, birthTime, birthPlace, username } = req.body;
  const signs = calculateSigns(birthDate || '2000-01-01', birthTime || '12:00', birthPlace || 'Unknown');
  
  const db = getDb();
  if (db) {
    try {
      // Explicitly using Neon Postgres DB layer
      const userId = "user_" + Math.random().toString(36).substring(2, 10);
      await db.query(
        'INSERT INTO global_users (global_user_id, username) VALUES ($1, $2)',
        [userId, username || 'Stranger']
      );
      
      await db.query(
        'INSERT INTO global_social_profiles (global_user_id, display_name) VALUES ($1, $2)',
        [userId, username || 'Stranger']
      );

      res.json({ success: true, user: { id: userId, username }, signs });
    } catch (e: any) {
      console.error('Registration error:', e);
      res.status(500).json({ success: false, error: "Database error during registration" });
    }
  } else {
    // Fallback if no Neon DB mapped
    res.json({ success: true, user: { id: "new" }, signs });
  }
});

authRouter.post("/profile", async (req, res) => {
  const { userId, ...profileData } = req.body;
  if (!userId) return res.status(400).json({ success: false, error: "Missing userId" });
  
  const db = getDb();
  if (db) {
    try {
      await db.query(
        'UPDATE global_social_profiles SET avatar_url = $1, profile_data = $2 WHERE global_user_id = $3',
        [profileData.profile_picture_url || '', JSON.stringify(profileData), userId]
      );
      res.json({ success: true });
    } catch (e: any) {
      console.error('Profile update error:', e);
      res.status(500).json({ success: false, error: "Database error" });
    }
  } else {
    res.json({ success: true });
  }
});
