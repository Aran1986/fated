self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || "New Activity from Cosmic Hub";
  const options = {
    body: data.body || "New update available.",
    icon: "/icon.png", // Assume we have an icon
    badge: "/icon.png",
    data: data.url || "/",
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data || "/";

  event.waitUntil(
    clients.matchAll({ type: "window" }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url === urlToOpen && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

self.addEventListener("message", (event) => {
  // Allow the frontend to trigger notifications manually if push server is not set
  if (event.data && event.data.type === "SHOW_NOTIFICATION") {
    const { title, body, url } = event.data.payload;
    event.waitUntil(
      self.registration.showNotification(title, {
        body,
        icon: "/icon.png",
        badge: "/icon.png",
        data: url || "/"
      })
    );
  }
});
