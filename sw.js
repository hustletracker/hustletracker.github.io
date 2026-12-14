/* Hustle Tracker service worker: caches the app shell so it works offline.
 * Bump VERSION whenever you change any app file so phones get the update. */
const VERSION = "ht-v1.4.2";
const SHELL = [
  "./", "./index.html", "./styles.css", "./app.js", "./config.js", "./manifest.webmanifest"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Only handle our own GET requests. License checks and AI calls go straight to the network.
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  // The School Notes app under /notes/ has its own service worker. Never touch it.
  const base = new URL("./", self.location.href).pathname;
  const rel = url.pathname.startsWith(base) ? url.pathname.slice(base.length) : null;
  if (rel === null || rel === "notes" || rel.startsWith("notes/")) return;
  if (req.mode === "navigate") {
    // Only the app's own page is cached as the offline index; other pages go straight to the network.
    if (rel !== "" && rel !== "index.html") return;
    e.respondWith(fetch(req).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put("./index.html", copy)); return r; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
    return r;
  })));
});
