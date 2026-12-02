// NEXLOOP App: einfacher Service Worker. Seiten: erst Netz, bei Offline aus dem Cache.
// Statische Dateien (Schriften, Icons, JS/CSS): erst Cache.
const CACHE = 'nexloop-app-v1';
const PRECACHE = ['/app/', '/app/scan/', '/app/hersteller/', '/app/datenbank/', '/app/labels/', '/favicon.svg', '/icon-192.png', '/fonts/bricolage-latin.woff2', '/fonts/plexmono-500-latin.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
        .catch(() => caches.match(req).then((r) => r || caches.match('/app/')))
    );
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })));
});
