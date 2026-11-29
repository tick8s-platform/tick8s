const STATIC_CACHE = "tick8s-static-v1";
const SHELL_CACHE = "tick8s-shell-v1";

const PRECACHE_URLS = [
  "/",
  "/profile?tab=orders",
  "/profile",
  "/manifest.json",
  "/assets/brand/logo-teal.svg",
  "/assets/icons/icon-192.png",
  "/assets/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {})),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  const keep = new Set([STATIC_CACHE, SHELL_CACHE]);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache authenticated pass secrets, auth routes, or order endpoints in HTTP Cache
  if (
    url.pathname.startsWith("/api/v1/tickets/") ||
    url.pathname.startsWith("/api/v1/orders") ||
    url.pathname.startsWith("/api/v1/users") ||
    url.pathname.startsWith("/sign-in") ||
    url.pathname.startsWith("/sign-up") ||
    url.pathname.startsWith("/login") ||
    url.pathname.startsWith("/sso-callback")
  ) {
    return;
  }

  // Cache-first for hashed Next static chunks & local visual assets
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/assets/")
  ) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const fresh = await fetch(request);
        if (fresh.ok) cache.put(request, fresh.clone());
        return fresh;
      }),
    );
    return;
  }

  // Stale-while-revalidate for navigation pages (/tickets/*, /profile, /, /events/*)
  if (request.mode === "navigate") {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        try {
          const fresh = await fetch(request);
          if (fresh.ok) cache.put(request, fresh.clone());
          return fresh;
        } catch {
          const cached = await cache.match(request);
          if (cached) return cached;
          if (
            url.pathname.startsWith("/tickets") ||
            url.pathname.startsWith("/orders")
          ) {
            return (
              (await cache.match("/profile?tab=orders")) ??
              (await cache.match("/profile")) ??
              Response.error()
            );
          }
          return (await cache.match("/")) ?? Response.error();
        }
      }),
    );
    return;
  }
});
