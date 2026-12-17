/* QuantCamp Stage V offline app shell. Learner data remains in browser storage, not in Cache Storage. */
const CACHE_PREFIX = 'quantcamp-shell-';
const CACHE_NAME = `${CACHE_PREFIX}v3`;
const MAX_RUNTIME_ENTRIES = 240;
const PRECACHE_URLS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './offline.html',
  './icons/quantcamp-192.png',
  './icons/quantcamp-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE_URLS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function trimRuntimeCache(cache) {
  const keys = await cache.keys();
  const protectedUrls = new Set(PRECACHE_URLS.map(url => new URL(url, self.registration.scope).href));
  const runtimeKeys = keys.filter(request => !protectedUrls.has(request.url));
  if (runtimeKeys.length <= MAX_RUNTIME_ENTRIES) return;
  await Promise.all(runtimeKeys.slice(0, runtimeKeys.length - MAX_RUNTIME_ENTRIES).map(request => cache.delete(request)));
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (url.pathname.split('/').some(part => part.startsWith('.'))) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put('./index.html', response.clone());
        }
        return response;
      } catch {
        return (await caches.match('./index.html')) || (await caches.match('./offline.html')) || Response.error();
      }
    })());
    return;
  }

  const isStaticResource = /\.(?:js|mjs|css|json|svg|png|jpg|jpeg|webp|woff2?)$/i.test(url.pathname);
  if (!isStaticResource) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok && response.type !== 'opaque') {
        await cache.put(request, response.clone());
        await trimRuntimeCache(cache);
      }
      return response;
    } catch {
      return (await cache.match(request)) || Response.error();
    }
  })());
});
