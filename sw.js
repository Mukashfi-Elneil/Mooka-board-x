const C = "mooka-v1";
const SHELL = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];
const CDN = /^https:\/\/(fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)\//;
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("mooka-") && n !== C).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const own = r.url.startsWith(self.registration.scope);
  if (!own && !CDN.test(r.url)) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(r, { ignoreSearch: own });
    if (!own && hit) return hit;
    try { const res = await fetch(r, own ? { cache: "no-cache" } : undefined); if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res; }
    catch (err) { const back = hit || (r.mode === "navigate" && await c.match("index.html")); if (back) return back; throw err; }
  }));
});
