const CACHE = "pantry-cookbooks-v8852ead91e";
const PHOTOS = "pantry-cookbooks-webphotos";
const FILES = ["./", "index.html", "dishes.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== PHOTOS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// web photos from Wikimedia Commons: keep the ones you have seen so they still show offline (newest 250)
function keepPhoto(req, res) {
  if (!res || !res.ok) return;
  caches.open(PHOTOS).then(c => c.put(req, res).then(() => c.keys()).then(ks => { if (ks.length > 250) return Promise.all(ks.slice(0, ks.length - 250).map(k => c.delete(k))); }));
}
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.hostname === "upload.wikimedia.org") {
    e.respondWith(caches.open(PHOTOS).then(c => c.match(e.request)).then(hit => hit || fetch(e.request).then(r => { keepPhoto(e.request, r.clone()); return r; })));
    return;
  }
  if (url.origin !== location.origin) return;
  const page = e.request.mode === "navigate";
  // the page itself: try the network first so updates arrive, fall back to the saved copy offline
  e.respondWith(page
    ? fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put("index.html", copy)); return r; }).catch(() => caches.match("index.html"))
    : caches.match(e.request).then(hit => hit || fetch(e.request)));
});
