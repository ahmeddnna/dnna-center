const CACHE_PREFIX = 'dnna-center-';
const CACHE_NAME = 'dnna-center-v1';
const FILES = ['index.html', 'dnna-center-manifest.webmanifest', 'dnna-center-register-sw.js', 'dnna-center-sw.js', 'dnna-center-touch-icon.png', 'dnna-center-icon-192.png', 'dnna-center-icon-512.png'];
const assetUrl = (name) => new URL(name, self.registration.scope).href;
self.addEventListener('install', (event) => event.waitUntil((async () => {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(FILES.map((name) => new Request(assetUrl(name), {cache: 'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const appRoot = new URL('./', self.registration.scope).pathname;
  if (url.pathname === appRoot || url.pathname === appRoot + 'index.html') {
    event.respondWith(caches.match(assetUrl('index.html'), {cacheName: CACHE_NAME}).then((cached) => cached || fetch(request)));
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request, {cacheName: CACHE_NAME});
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok) (await caches.open(CACHE_NAME)).put(request, response.clone());
      return response;
    } catch (_) { return Response.error(); }
  })());
});
