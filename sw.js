// Offline cache. The page is served from this cache first, then refreshed from
// the network for the next launch. GitHub Pages caches files for 10 minutes, so
// install and refresh both bypass the HTTP cache. A query string on targets.js
// does not bust this cache (matches ignore the query). Bump CACHE on every
// programme change so the phone installs a new cache instead of waiting a launch.
const CACHE = 'training-v1.11';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './data.js', './targets.js', './manifest.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

async function fillCache() {
  const cache = await caches.open(CACHE);
  await Promise.all(ASSETS.map(async (path) => {
    const res = await fetch(path, { cache: 'reload' });
    if (!res.ok) throw new Error(path + ' ' + res.status);
    await cache.put(path, res);
  }));
}
self.addEventListener('install', (e) => {
  e.waitUntil(fillCache().then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const net = fetch(req, { cache: 'reload' }).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => hit || caches.match('./index.html'));
      return hit || net;
    })
  );
});
