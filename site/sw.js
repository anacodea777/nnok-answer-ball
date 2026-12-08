// Network first, so updates show at once; the cache is only for offline use.
const CACHE = 'answer-ball-3';
const FILES = ['./', 'privacy.html', 'terms.html', 'contact.html', 'style.css', 'app.js', 'logo.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k.startsWith('answer-ball-') && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }))
    .then((r) => r || Response.error())));
});
