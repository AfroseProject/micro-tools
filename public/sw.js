const CACHE_NAME = 'quicktools-vault-offline-v3';
const MAX_CACHED_ROUTES = 150;

const CORE_PRECACHE = [
  '/',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/vendor/pdfjs/pdf.worker.min.mjs',
];

const CORE_PRECACHE_SET = new Set(CORE_PRECACHE);

function isAssetPathname(pathname) {
  return (
    pathname.startsWith('/_next/static/') ||
    pathname.startsWith('/vendor/') ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.svg') ||
    pathname === '/manifest.webmanifest'
  );
}

async function trimRouteCache(cache) {
  const keys = await cache.keys();
  const routeKeys = keys.filter((req) => {
    const p = new URL(req.url).pathname;
    return !CORE_PRECACHE_SET.has(p) && !isAssetPathname(p);
  });

  if (routeKeys.length <= MAX_CACHED_ROUTES) return;

  const excess = routeKeys.length - MAX_CACHED_ROUTES;
  for (let i = 0; i < excess; i++) {
    await cache.delete(routeKeys[i]);
  }
}

async function putRouteWithLru(cache, cleanKey, response) {
  // Delete and re-insert so CacheStorage preserves recency ordering for LRU eviction
  await cache.delete(cleanKey);
  await cache.put(cleanKey, response);
  await trimRouteCache(cache);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(CORE_PRECACHE.map((url) => cache.add(url)))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isLocalhost =
    url.hostname === 'localhost' || url.hostname === '127.0.0.1';

  // 1. Page navigations (including #qt= shared state URLs):
  // Network-first when online; falls back to exact pathname cache offline, capped at MAX_CACHED_ROUTES (LRU).
  if (request.mode === 'navigate') {
    const cleanKey = new Request(url.pathname, { method: 'GET' });
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => putRouteWithLru(cache, cleanKey, copy));
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const cachedPage = await cache.match(cleanKey);
          if (cachedPage) return cachedPage;
          const cachedHome = await cache.match('/');
          return cachedHome || Response.error();
        })
    );
    return;
  }

  // 2. Static assets, lazy tool engine chunks (/_next/static/*), and local /vendor/*:
  // Network-first on localhost so dev rebuilds stay fresh; Cache-first on HTTPS production.
  const isImmutableAsset =
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/vendor/') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.svg');

  if (isImmutableAsset) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        if (!isLocalhost) {
          const cached = await cache.match(request);
          if (cached) return cached;
        }
        try {
          const fresh = await fetch(request);
          if (fresh && fresh.ok) {
            cache.put(request, fresh.clone());
          }
          return fresh;
        } catch {
          const cached = await cache.match(request);
          return cached || Response.error();
        }
      })()
    );
    return;
  }

  // 3. Next.js App Router RSC navigation payloads & misc same-origin GETs
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        return cached || Response.error();
      })
  );
});
