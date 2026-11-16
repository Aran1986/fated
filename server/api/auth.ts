import { Router } from 'express';
import { calculateSigns } from '../utils/astrology';
import { getDb } from '../db/postgres';

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const { birthDate, birthTime, birthPlace, username, fullName, photoUrl, bio } = req.body || {};
  const displayName = username || fullName || 'Stranger';
  const signs = calculateSigns(birthDate || '2000-01-01', birthTime || '12:00', birthPlace || 'Unknown');
  
  const db = getDb();
  if (db) {
    try {
      // Explicitly using Neon Postgres DB layer
      const userId = "user_" + Math.random().toString(36).substring(2, 10);
      await db.query(
        'INSERT INTO global_users (global_user_id, username) VALUES ($1, $2)',
        [userId, displayName]
      );
      
      const profilePayload = {
        bio: bio || '',
        photos: photoUrl ? [photoUrl] : [],
        sun_sign: signs.sun,
        moon_sign: signs.moon,
        ascendant_sign: signs.rising
      };
      await db.query(
        'INSERT INTO global_social_profiles (global_user_id, display_name, avatar_url, profile_data) VALUES ($1, $2, $3, $4)',
        [userId, displayName, photoUrl || '', JSON.stringify(profilePayload)]
      );

      res.json({ success: true, user: { id: userId, username: displayName }, signs });
    } catch (e: any) {
      console.error('Registration error:', e);
      res.status(500).json({ success: false, error: "Database error during registration" });
    }
  } else {
    // Fallback if no Neon DB mapped
    res.json({ success: true, user: { id: "new", username: displayName }, signs });
  }
});

authRouter.post("/profile", async (req, res) => {
  const { userId, ...profileData } = req.body || {};
  if (!userId) return res.status(400).json({ success: false, error: "Missing userId" });
  
  const avatarUrl = profileData.profile_picture_url || (Array.isArray(profileData.photos) ? profileData.photos[0] : '') || '';
  const db = getDb();
  if (db) {
    try {
      await db.query(
        'UPDATE global_social_profiles SET avatar_url = $1, profile_data = $2 WHERE global_user_id = $3',
        [avatarUrl, JSON.stringify(profileData), userId]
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
