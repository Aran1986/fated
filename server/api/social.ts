import { Router } from 'express';
import { coreDB } from '../db/core';
import { getDb } from '../db/postgres';
import { TokenService } from '../services/TokenService';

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
interface BountySubmission {
  id: string;
  userId: string;
  url: string;
  type: string;
  reward: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
}

const bountyStore: BountySubmission[] = [];

function detectBountyType(url: string): { type: string; reward: number } {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) {
    return { type: 'youtube_video', reward: 100 };
  }
  if (lower.includes('instagram.com/stories') || lower.includes('reddit.com')) {
    return { type: 'ig_story', reward: 2 };
  }
  if (lower.includes('instagram.com') || lower.includes('tiktok.com') || lower.includes('x.com') || lower.includes('twitter.com')) {
    return { type: 'social_post', reward: 20 };
  }
  return { type: 'social_post', reward: 20 };
}

socialRouter.get("/wallet/:id", (req, res) => res.json({ balance: TokenService.getBalance(req.params.id) }));

socialRouter.get("/bounties", (req, res) => res.json({ bounties: bountyStore }));

socialRouter.get("/bounties/:userId", (req, res) => {
  const userBounties = bountyStore.filter(b => b.userId === req.params.userId);
  res.json({ bounties: userBounties });
});

socialRouter.post("/bounties", (req, res) => {
  const { userId, url } = req.body || {};
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: "Please provide a valid URL." });
  }
  const trimmedUrl = url.trim();
  if (!/^https?:\/\/.+/i.test(trimmedUrl)) {
    return res.status(400).json({ error: "URL must start with http:// or https://" });
  }
  const actualUserId = userId || 'guest_user';
  const duplicate = bountyStore.find(b => b.url === trimmedUrl);
  if (duplicate) {
    return res.status(400).json({ error: "This link has already been submitted." });
  }

  const { type, reward } = detectBountyType(trimmedUrl);
  const submission: BountySubmission = {
    id: `bounty_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId: actualUserId,
    url: trimmedUrl,
    type,
    reward,
    status: 'pending',
    createdAt: Date.now()
  };
  bountyStore.push(submission);
  res.json({ success: true, bounty: submission });
});

socialRouter.get("/admin/bounties", (req, res) => res.json({ bounties: bountyStore }));

socialRouter.post("/admin/bounties/:id/:action", (req, res) => {
  const { id, action } = req.params;
  const bounty = bountyStore.find(b => b.id === id);
  if (!bounty) {
    return res.status(404).json({ error: "Bounty not found" });
  }
  if (action !== 'approve' && action !== 'reject') {
    return res.status(400).json({ error: "Invalid action" });
  }
  if (bounty.status === 'pending') {
    bounty.status = action === 'approve' ? 'approved' : 'rejected';
    if (action === 'approve') {
      TokenService.addTransaction(bounty.userId, bounty.reward, `Social bounty approved (${bounty.type})`, 'social_share');
    }
  }
  res.json({ success: true, bounty });
});

socialRouter.post("/likes/unblur", (req, res) => res.json({ success: true }));
socialRouter.post("/nearby/unlock-location", (req, res) => res.json({ success: true }));
socialRouter.get("/likes", (req, res) => res.json({ likes: [] }));
