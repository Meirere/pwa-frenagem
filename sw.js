
/* ==========================================
   SERVICE WORKER - FRENAGEM
   VERSÃO 11
   ========================================== */

const CACHE_NAME = 'laudo-cache-v11';

const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon.png',
  './jspdf.min.js',
  './formula_frenagem.png'
];

/* ==========================================
   INSTALAÇÃO
   ========================================== */

self.addEventListener('install', event => {

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );

});

/* ==========================================
   ATIVAÇÃO
   ========================================== */

self.addEventListener('activate', event => {

  event.waitUntil(
    caches.keys()
      .then(keys => {

        return Promise.all(
          keys
            .filter(key =>
              key.startsWith('laudo-cache-') &&
              key !== CACHE_NAME
            )
            .map(key => caches.delete(key))
        );

      })
      .then(() => self.clients.claim())
  );

});

/* ==========================================
   REQUISIÇÕES
   CACHE FIRST + NAVEGAÇÃO OFFLINE
   ========================================== */

self.addEventListener('fetch', event => {

  const request = event.request;
  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  if (!url.href.startsWith(self.registration.scope)) {
    return;
  }

  if (request.method !== 'GET') {
    return;
  }

  event.respondWith((async () => {

    const cache = await caches.open(CACHE_NAME);

    const arquivo = await cache.match(request);

    if (arquivo) {
      return arquivo;
    }

    try {

      return await fetch(request);

    } catch (erro) {

      if (request.mode === 'navigate') {

        const pagina = await cache.match(
          new URL('./index.html', self.registration.scope).href
        );

        if (pagina) {
          return pagina;
        }

      }

      return Response.error();

    }

  })());

});
