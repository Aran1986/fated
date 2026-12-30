import { Router } from "express";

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
const readNotificationIds = new Map<string, Set<string>>();

function getReadSet(userId: string): Set<string> {
  let set = readNotificationIds.get(userId);
  if (!set) {
    set = new Set<string>();
    readNotificationIds.set(userId, set);
  }
  return set;
}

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
  const readSet = getReadSet(userId);

  const userDynamic = dynamicNotifications
    .filter(
      (n) => n.userId === userId || (userId === "guest_user" && n.userId === "mock-user-id")
    )
    .map((n) => ({
      ...n,
      read: n.read || readSet.has(n.id),
    }));

  const welcomeNotification: AppNotification = {
    id: "welcome_1",
    userId,
    title: "Welcome to AstralMatcher!",
    body: "Your cosmic journey begins. Update your profile to get more matches.",
    type: "system",
    read: readSet.has("welcome_1"),
    timestamp: new Date(Date.now() - 3600 * 1000).toISOString(),
  };

  const notifications = [...userDynamic, welcomeNotification].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return res.json({ notifications });
});

notificationsRouter.post("/read", async (req, res) => {
  const { userId, notificationId } = req.body || {};
  if (!userId || !notificationId) {
    return res.status(400).json({ error: "Missing userId or notificationId" });
  }

  getReadSet(userId).add(notificationId);
  const target = dynamicNotifications.find((n) => n.id === notificationId);
  if (target) {
    target.read = true;
  }

  res.json({ success: true });
});

notificationsRouter.post("/read-all", async (req, res) => {
  const { userId } = req.body || {};
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }

  const readSet = getReadSet(userId);
  readSet.add("welcome_1");
  dynamicNotifications.forEach((n) => {
    if (n.userId === userId || (userId === "guest_user" && n.userId === "mock-user-id")) {
      n.read = true;
      readSet.add(n.id);
    }
  });

  res.json({ success: true });
});
