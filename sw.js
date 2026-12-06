const CACHE = "pantry-cookbooks-vca6f94e2ce";
const PHOTOS = "pantry-cookbooks-photos";
const FILES = ["./", "index.html", "dishes.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];
const THUMBS = ["thumbs/air-fryer-french-toast-sticks.webp", "thumbs/apple-fritters.webp", "thumbs/bacon-butty.webp", "thumbs/bacon-egg-and-sausage-breakfast-sandwiches.webp", "thumbs/beef-bacon-and-broccoli-frittata.webp", "thumbs/biscuits-and-beef-sausage-gravy.webp", "thumbs/breakfast-burritos.webp", "thumbs/buttermilk-sandwich-loaf.webp", "thumbs/champorado.webp", "thumbs/chicken-and-waffles.webp", "thumbs/chicken-congee.webp", "thumbs/cinnamon-roll-pancakes.webp", "thumbs/classic-buttermilk-pancakes.webp", "thumbs/classic-custard-french-toast.webp", "thumbs/classic-vanilla-pound-cake.webp", "thumbs/classic-white-sandwich-loaf.webp", "thumbs/cornmeal-mush-soft-or-fried.webp", "thumbs/crepes-suzette.webp", "thumbs/crispy-mashed-potato-cakes.webp", "thumbs/diner-style-beef-bacon-omelet.webp", "thumbs/egg-in-a-hole.webp", "thumbs/eggs-benedict-with-beef-bacon.webp", "thumbs/fluffy-japanese-souffle-pancakes.webp", "thumbs/french-toast-casserole-for-two.webp", "thumbs/fried-eggs-four-ways.webp", "thumbs/frosted-flake-crunch-french-toast.webp", "thumbs/honey-butter-sandwich-loaf.webp", "thumbs/huevos-rancheros.webp", "thumbs/jamaican-fried-dumplings.webp", "thumbs/jammy-soy-eggs.webp", "thumbs/johnnycakes.webp", "thumbs/korean-steamed-egg.webp", "thumbs/lemon-sugar-crepes.webp", "thumbs/loco-moco.webp", "thumbs/milk-bread-tangzhong-method.webp", "thumbs/new-orleans-calas.webp", "thumbs/oven-baked-beef-bacon.webp", "thumbs/potato-sandwich-bread.webp", "thumbs/puffed-skillet-pancake-dutch-baby.webp", "thumbs/sausage-and-egg-breakfast-strata.webp", "thumbs/shakshuka.webp", "thumbs/soft-scrambled-eggs.webp", "thumbs/southern-chicken-biscuits-with-honey-butter.webp", "thumbs/spaghetti-frittata.webp", "thumbs/steak-and-eggs.webp", "thumbs/syrup-glazed-beef-sausage-links.webp", "thumbs/tamagoyaki.webp", "thumbs/tapsilog.webp", "thumbs/tex-mex-migas.webp", "thumbs/toad-in-the-hole.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES).then(() => Promise.all(THUMBS.map(t => c.add(t).catch(() => null))))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== PHOTOS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// recipe photos: keep every one you have opened (or saved for offline) so it shows without internet
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (/\/photos\//.test(url.pathname)) {
    e.respondWith(caches.open(PHOTOS).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (/\/thumbs\//.test(url.pathname)) { e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request))); return; }
  const page = e.request.mode === "navigate";
  // the page itself: try the network first so updates arrive, fall back to the saved copy offline
  e.respondWith(page
    ? fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put("index.html", copy)); return r; }).catch(() => caches.match("index.html"))
    : caches.match(e.request).then(hit => hit || fetch(e.request)));
});
