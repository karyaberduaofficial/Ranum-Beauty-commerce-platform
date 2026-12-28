const CACHE_VERSION = 'ranum-pwa-v7';
const APP_SHELL_CACHE = `${CACHE_VERSION}-shell`;
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/favicon-64.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/brand/logo-primary.png',
  '/brand/logo-secondary.png',
  '/brand/logo-symbol.png',
  '/images/hero-editorial.webp',
  '/images/banner-skincare.webp',
  '/images/banner-makeup.webp',
  '/images/bundles/bundle-acne-care.webp',
  '/images/bundles/bundle-complete-skincare.webp',
  '/images/bundles/bundle-complete-makeup.webp',
  '/images/swatches/swatch-01-lipstick-light.webp',
  '/images/products/sk-serum.webp',
  '/images/products/mk-cushion.webp',
  '/images/products/mk-lipcream.webp',
  '/images/products/sk-sunscreen.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_SHELL_CACHE).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => !key.startsWith(CACHE_VERSION))
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Safe caching policy: only cache GET public static assets & app shell; never cache sensitive API/checkout POST requests
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(APP_SHELL_CACHE).then((cache) => cache.put('/index.html', copy));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200 && networkRes.type === 'basic') {
            const clone = networkRes.clone();
            caches.open(APP_SHELL_CACHE).then((cache) => cache.put(request, clone));
          }
          return networkRes;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
