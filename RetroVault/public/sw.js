/* PWA cache + service worker registration.
 *
 * Strategy per resource type:
 *   /api/...    never cached - a stale game list is worse than a spinner
 *   navigation  network first, cached fallback, so offline still loads
 *   assets      cache first - Vite fingerprints filenames, so they cannot go stale
 */

const CACHE = 'retrovault-v2';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(['/', '/index.html', '/manifest.json']))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const response = await fetch('/index.html', { cache: 'no-store' });
        const html = await response.text();
        const assetUrls = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
        if (assetUrls.length) {
          const cache = await caches.open(CACHE);
          await cache.addAll(assetUrls);
        }
      } catch {
        // Offline during activation: the next online visit fills the cache.
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (new URL(request.url).pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          caches.open(CACHE).then((c) => c.put('/index.html', res.clone()));
          return res;
        })
        .catch(() => caches.match('/index.html')),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(
      (hit) =>
        hit ||
        fetch(request).then((res) => {
          if (res.ok) caches.open(CACHE).then((c) => c.put(request, res.clone()));
          return res;
        }),
    ),
  );
});
