/* Service worker - 2026 Dubai Safety Officer Working Guide
   Served from https://esp046-cyber.github.io/safetyofficerworkingguude/ (all URLs relative to this file). */
const VERSION = "v2026.2.0";
const CACHE = "dubai-hse-guide-" + VERSION;

const PRECACHE = [
  "./",
  "./index.html",
  "./offline.html",
  "./manifest.webmanifest",
  "./css/styles.css",
  "./js/app.js",
  "./js/extras.js",
  "./js/manage.js",
  "./assets/data.js",
  "./assets/data-extra.js",
  "./favicon.ico",
  "./favicon.svg",
  "./apple-touch-icon.png",
  "./og-image.png",
  "./icons/favicon-16x16.png",
  "./icons/favicon-32x32.png",
  "./icons/icon-72.png",
  "./icons/icon-96.png",
  "./icons/icon-128.png",
  "./icons/icon-144.png",
  "./icons/icon-152.png",
  "./icons/icon-192.png",
  "./icons/icon-384.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./screenshots/screenshot-narrow.png",
  "./screenshots/screenshot-wide.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: "reload" }))))
  );
  /* No automatic skipWaiting: the page offers an "Update now" button which posts SKIP_WAITING.
     On the very first install there is no controller, so the worker activates right away. */
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("dubai-hse-guide-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* Navigations: network first, fall back to cached shell, then offline page. */
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("./index.html", copy)).catch(() => {});
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true })
            .then((hit) => hit || caches.match("./index.html"))
            .then((hit) => hit || caches.match("./offline.html"))
        )
    );
    return;
  }

  /* Static assets: cache first, then network (and store). */
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => {
          if (req.destination === "document") return caches.match("./offline.html");
          return new Response("", { status: 504, statusText: "Offline" });
        });
    })
  );
});
