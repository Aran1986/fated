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
  const { userId, ...incomingData } = req.body || {};
  if (!userId || typeof userId !== 'string') {
    return res.status(400).json({ success: false, error: "Missing userId" });
  }

  const db = getDb();
  if (db) {
    try {
      const existingRes = await db.query(
        'SELECT display_name, avatar_url, profile_data FROM global_social_profiles WHERE global_user_id = $1',
        [userId]
      );
      const existingRow = existingRes.rows[0];
      const existingData = existingRow?.profile_data
        ? (typeof existingRow.profile_data === 'string'
            ? JSON.parse(existingRow.profile_data)
            : existingRow.profile_data)
        : {};

      const mergedData = { ...existingData, ...incomingData };
      const avatarUrl =
        incomingData.profile_picture_url ||
        (Array.isArray(incomingData.photos) && incomingData.photos[0]) ||
        existingRow?.avatar_url ||
        '';
      const displayName =
        incomingData.full_name ||
        existingRow?.display_name ||
        (userId === 'guest_user' ? 'Cosmic Explorer' : 'Explorer');

      await db.query(
        `INSERT INTO global_social_profiles (global_user_id, display_name, avatar_url, profile_data)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (global_user_id) DO UPDATE
         SET display_name = EXCLUDED.display_name,
             avatar_url = EXCLUDED.avatar_url,
             profile_data = EXCLUDED.profile_data`,
        [userId, displayName, avatarUrl, JSON.stringify(mergedData)]
      );
      res.json({ success: true, profile: mergedData });
    } catch (e: any) {
      console.error('Profile update error:', e);
      res.status(500).json({ success: false, error: "Database error" });
    }
  } else {
    res.json({ success: true, profile: incomingData });
  }
});
