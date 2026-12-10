// Push notifications for The Kayas (loaded into the generated service worker).
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "The Kayas", body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "The Kayas";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      tag: data.tag,
      renotify: Boolean(data.tag),
      icon: "icon-192.png",
      badge: "icon-192.png",
      data: { url: data.url || "#/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const hash = (event.notification.data && event.notification.data.url) || "#/";
  const target = new URL(self.registration.scope).href + hash;
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const w of wins) {
        if (w.url.startsWith(self.registration.scope)) {
          await w.focus();
          w.postMessage({ type: "open", hash });
          return;
        }
      }
      await self.clients.openWindow(target);
    })(),
  );
});
