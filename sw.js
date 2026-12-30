// Permite abrir TrekCheck sin internet.
// Con conexión usa la versión nueva; sin conexión usa la copia guardada.
const CACHE = 'trekcheck-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(['./', './index.html']))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith('http')) return;

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      try {
        const response = await fetch(request);
        // Guarda archivos propios, fuentes y librerías externas
        const isAsset = ['document', 'script', 'style', 'font', 'image'].includes(request.destination);
        if (isAsset && (response.ok || response.type === 'opaque')) {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch (error) {
        const saved = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
        if (saved) return saved;
        throw error;
      }
    })
  );
});
