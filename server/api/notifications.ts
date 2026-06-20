import { Router } from "express";
import { getDb } from "../db/postgres";

export const notificationsRouter = Router();

notificationsRouter.get("/", async (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }

  const db = getDb();
  if (db) {
    try {
      // For demonstration, since we didn't add a notifications table in init, we'll try to sync or fallback
      const result = await db.query(
        "SELECT profile_data FROM global_social_profiles WHERE global_user_id = $1", 
        [userId]
      );
      // Dummy response based on DB successful query
      const notifications = [
        {
          id: "1",
          title: "Welcome to AstralMatcher!",
          body: "Your cosmic journey begins. Update your profile to get more matches.",
          type: "system",
          read: false,
          timestamp: new Date().toISOString()
        }
      ];
      return res.json({ notifications });
    } catch (e: any) {
      console.error('Notifications Error:', e);
      return res.status(500).json({ error: "Database error" });
    }
  }

  res.json({ notifications: [] });
});

notificationsRouter.post("/read", async (req, res) => {
  const { userId, notificationId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }
  
  // Acknowledge read in Neon (dummy update for now)
  const db = getDb();
  if (db) {
    try {
      await db.query("SELECT 1"); // Verify connection
    } catch (e: any) {
      return res.status(500).json({ error: "Database error" });
    }
  }

  res.json({ success: true });
});

notificationsRouter.post("/read-all", async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }

  res.json({ success: true });
});
