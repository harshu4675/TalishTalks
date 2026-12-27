import { clientsClaim } from "workbox-core";
import {
  cleanupOutdatedCaches,
  matchPrecache,
  precacheAndRoute,
} from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";

clientsClaim();
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

const isLiveRequest = (url) =>
  url.pathname.startsWith("/api") ||
  url.pathname.startsWith("/socket.io") ||
  url.pathname.startsWith("/socket.io/");

registerRoute(
  new NavigationRoute(
    async ({ request }) => {
      try {
        return await fetch(request);
      } catch {
        const shell = await matchPrecache("/index.html");
        return shell ?? Response.error();
      }
    },
    {
      denylist: [/^\/api\//, /^\/socket\.io\//],
    },
  ),
);

registerRoute(
  ({ url }) => isLiveRequest(url),
  async ({ request }) => fetch(request),
  "GET",
);

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : "" };
  }
  const options = {
    body: payload.body || "You have a new notification",
    icon: payload.icon || "/pwa-192x192.png",
    badge: payload.badge || "/pwa-192x192.png",
    tag: payload.tag || "talish-notification",
    data: payload.data || {},
  };
  event.waitUntil(self.registration.showNotification(payload.title || "Talish Talks", options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/";
  event.waitUntil(
    (async () => {
      const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const target = clients.find((client) => client.url.includes(url)) || clients.find((client) => "focus" in client);
      if (target) {
        await target.focus();
        if ("navigate" in target && !target.url.endsWith(url)) await target.navigate(url);
        return;
      }
      if (self.clients.openWindow) await self.clients.openWindow(url);
    })(),
  );
});
