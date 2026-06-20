import { Router } from 'express';
import { coreDB } from '../db/core';

export const socialRouter = Router();

socialRouter.get("/matches", (req, res) => res.json({ matches: [
  { id: '1', full_name: 'Aria Nova', compatibility: 95, location: 'Los Angeles, CA', age: 25, bio: 'Manifesting positive vibes. Always looking at the stars.', profile_picture_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&q=80', sun_sign: 'Leo', moon_sign: 'Cancer' },
  { id: '2', full_name: 'Kai Orion', compatibility: 88, location: 'New York, NY', age: 28, bio: 'Just your average earth sign trying to grow. Coffee & cosmos.', profile_picture_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80', sun_sign: 'Taurus', moon_sign: 'Libra' },
  { id: '3', full_name: 'Luna Celeste', compatibility: 92, location: 'Austin, TX', age: 24, bio: 'A true water sign. Let\'s go to a museum and talk about past lives.', profile_picture_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80', sun_sign: 'Pisces', moon_sign: 'Scorpio' },
  { id: '4', full_name: 'Jax Zenith', compatibility: 81, location: 'London, UK', age: 29, bio: 'Air sign dominant. I probably have too many ideas and not enough time.', profile_picture_url: 'https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=400&q=80', sun_sign: 'Aquarius', moon_sign: 'Gemini' },
  { id: '5', full_name: 'Nova Starling', compatibility: 97, location: 'Miami, FL', age: 26, bio: 'Fiery and passionate. I\'ll bring the spark if you bring the grounding.', profile_picture_url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&q=80', sun_sign: 'Aries', moon_sign: 'Sagittarius' },
] }));

socialRouter.get("/me", async (req, res) => {
  const userId = req.query.userId as string || 'me';
  try {
    const profile = await coreDB.getSocialProfile(userId);
    const { getDb } = await import('../db/postgres');
    const db = getDb();
    let additionalProps = {};
    if (db) {
      const resDb = await db.query('SELECT profile_data FROM global_social_profiles WHERE global_user_id = $1', [userId]);
      if (resDb.rows.length > 0 && resDb.rows[0].profile_data) {
        additionalProps = typeof resDb.rows[0].profile_data === 'string' ? JSON.parse(resDb.rows[0].profile_data) : resDb.rows[0].profile_data;
      }
    }
    
    res.json({ 
      user: {
        id: profile.global_user_id, 
        full_name: profile.display_name, 
        profile_picture_url: profile.avatar_url || "",
        sun_sign: 'Leo',
        moon_sign: 'Cancer',
        ascendant_sign: 'Scorpio',
        life_path_number: 7,
        bio: '',
        photos: [],
        ...additionalProps // Merge in saved data like bio, signs, photos
      }
    });
  } catch (error) {
    res.json({ user: { id: "me", full_name: "Cosmic Explorer", profile_picture_url: "", sun_sign: 'Leo', moon_sign: 'Cancer', ascendant_sign: 'Scorpio', life_path_number: 7, bio: '', photos: [] }});
  }
});
socialRouter.get("/wallet/:id", (req, res) => res.json({ balance: 1500 }));
socialRouter.get("/bounties", (req, res) => res.json({ items: [] }));
socialRouter.get("/admin/bounties", (req, res) => res.json({ items: [] }));

socialRouter.post("/likes/unblur", (req, res) => res.json({ success: true }));
socialRouter.post("/nearby/unlock-location", (req, res) => res.json({ success: true }));
socialRouter.get("/likes", (req, res) => res.json({ likes: [] }));
