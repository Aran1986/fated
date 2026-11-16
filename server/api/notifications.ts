import { Router } from "express";
import { getDb } from "../db/postgres";

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: "system" | "red_flag_alert" | "boycott_alert" | "report_notice";
  postId?: string;
  read: boolean;
  timestamp: string;
}

const dynamicNotifications: AppNotification[] = [];

export function pushNotification(
  userId: string,
  payload: {
    title: string;
    body: string;
    type: AppNotification["type"];
    postId?: string;
  }
): AppNotification {
  const notif: AppNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId: userId || "guest_user",
    title: payload.title,
    body: payload.body,
    type: payload.type,
    postId: payload.postId,
    read: false,
    timestamp: new Date().toISOString(),
  };
  dynamicNotifications.unshift(notif);
  return notif;
}

export const notificationsRouter = Router();

notificationsRouter.get("/", async (req, res) => {
  const userId = (req.query.userId as string) || "guest_user";

  const userDynamic = dynamicNotifications.filter(
    (n) => n.userId === userId || (userId === "guest_user" && n.userId === "mock-user-id")
  );

  const db = getDb();
  if (db) {
    try {
      await db.query(
        "SELECT profile_data FROM global_social_profiles WHERE global_user_id = $1",
        [userId]
      );
    } catch (e: any) {
      console.error("Notifications Error:", e);
    }
  }

  const welcomeNotification: AppNotification = {
    id: "welcome_1",
    userId,
    title: "Welcome to AstralMatcher!",
    body: "Your cosmic journey begins. Update your profile to get more matches.",
    type: "system",
    read: false,
    timestamp: new Date(Date.now() - 3600 * 1000).toISOString(),
  };

  const notifications = [...userDynamic, welcomeNotification].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return res.json({ notifications });
});

notificationsRouter.post("/read", async (req, res) => {
  const { userId, notificationId } = req.body || {};
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }

  const target = dynamicNotifications.find((n) => n.id === notificationId);
  if (target) {
    target.read = true;
  }

  const db = getDb();
  if (db) {
    try {
      await db.query("SELECT 1");
    } catch {
      // non-fatal
    }
  }

  res.json({ success: true });
});

notificationsRouter.post("/read-all", async (req, res) => {
  const { userId } = req.body || {};
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }

  dynamicNotifications.forEach((n) => {
    if (n.userId === userId) n.read = true;
  });

  res.json({ success: true });
});
