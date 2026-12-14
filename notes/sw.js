/* School Notes service worker. Scope: /notes/ only. Bump VERSION on every change. */
const VERSION = "sn-v1.0.0";
const SHELL = ["./", "./index.html", "./styles.css", "./app.js", "./config.js", "./manifest.webmanifest"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  // Only clean up our own caches (sn-*); never touch Hustle Tracker's (ht-*).
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.indexOf("sn-") === 0 && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  // Supabase + Google AI calls (other origins) go straight to the network.
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope).pathname;
  if (url.pathname.indexOf(scope) !== 0) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then((x) => x.put("./index.html", c)); } return r; })
      .catch(() => caches.open(VERSION).then((c) => c.match("./index.html"))));
    return;
  }
  e.respondWith(caches.open(VERSION).then((c) => c.match(req, { ignoreSearch: true })).then((hit) => hit || fetch(req)));
});
