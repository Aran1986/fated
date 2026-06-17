import { Router } from "express";

export const notificationsRouter = Router();

// In-memory notifications store for simplicity
// In production this would be in a DB
const userNotifications: Record<string, any[]> = {};

notificationsRouter.get("/", (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }

  const notifications = userNotifications[userId] || [];
  
  // if no notifications, create some dummy ones for demonstration
  if (notifications.length === 0) {
    const defaultNotifs = [
      {
        id: "1",
        title: "Welcome to AstralMatcher!",
        body: "Your cosmic journey begins. Update your profile to get more matches.",
        type: "system",
        read: false,
        timestamp: new Date().toISOString()
      },
      {
        id: "2",
        title: "New Match",
        body: "A new highly-compatible match was found in your orbit. (Nova Starling)",
        type: "match",
        read: false,
        timestamp: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
      }
    ];
    userNotifications[userId] = defaultNotifs;
    return res.json({ notifications: defaultNotifs });
  }

  res.json({ notifications });
});

notificationsRouter.post("/read", (req, res) => {
  const { userId, notificationId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }

  if (userNotifications[userId]) {
    userNotifications[userId] = userNotifications[userId].map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    );
  }
  
  res.json({ success: true });
});

notificationsRouter.post("/read-all", (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }

  if (userNotifications[userId]) {
    userNotifications[userId] = userNotifications[userId].map(n => ({ ...n, read: true }));
  }
  
  res.json({ success: true });
});
