// Executive Packs Production Service Worker (v6)
const CACHE_VERSION = 'v6';
const CORE_CACHE = `ep-core-${CACHE_VERSION}`;
const PAGES_CACHE = `ep-pages-${CACHE_VERSION}`;
const STATIC_CACHE = `ep-static-${CACHE_VERSION}`;
const MEDIA_CACHE = `ep-media-${CACHE_VERSION}`;

const ACTIVE_CACHES = new Set([CORE_CACHE, PAGES_CACHE, STATIC_CACHE, MEDIA_CACHE]);

const PRECACHE_URLS = [
  '/',
  '/order',
  '/contact',
  '/get-a-quote',
  '/offline',
  '/manifest.webmanifest',
  '/icons/icon-192x192.png',
  '/icons/maskable-192x192.png',
  '/assets/executive-packs-logo.jpg',
];

const MAX_MEDIA_ENTRIES = 120;
const MAX_PAGE_ENTRIES = 35;

async function trimCache(cacheName, maxItems) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxItems) {
      const overflow = keys.length - maxItems;
      for (let i = 0; i < overflow; i++) {
        await cache.delete(keys[i]);
      }
    }
  } catch {
    // Ignore cache trim errors on storage quota constraints
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE_CACHE).then(async (cache) => {
      await Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          fetch(url, { cache: 'reload' }).then((res) => {
            if (res && res.ok) {
              return cache.put(url, res);
            }
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (!ACTIVE_CACHES.has(key)) {
              return caches.delete(key);
            }
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data.type === 'CLEAR_CACHES') {
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))));
  }
});

function isBypassedRequest(url, request) {
  if (request.method !== 'GET') return true;
  if (url.origin !== self.location.origin) return true;
  const p = url.pathname;
  if (
    p.startsWith('/api/') ||
    p.startsWith('/admin') ||
    p.includes('webpack-hmr') ||
    p.includes('hot-update') ||
    p === '/sw.js' ||
    p === '/sitemap.xml' ||
    p === '/robots.txt'
  ) {
    return true;
  }
  return false;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (isBypassedRequest(url, request)) {
    return;
  }

  const isLocalDev =
    self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';

  // 1. Page Navigations -> Network First with offline cached route + /offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(async (networkRes) => {
          if (networkRes && networkRes.ok && networkRes.status === 200) {
            const cache = await caches.open(PAGES_CACHE);
            cache.put(request, networkRes.clone());
            void trimCache(PAGES_CACHE, MAX_PAGE_ENTRIES);
          }
          return networkRes;
        })
        .catch(async () => {
          const cachedPage =
            (await caches.match(request)) ||
            (await caches.match(url.pathname)) ||
            (await caches.match('/offline')) ||
            (await caches.match('/'));
          if (cachedPage) return cachedPage;
          return new Response(
            '<!doctype html><html><body style="font-family:sans-serif;background:#03153B;color:#fff;padding:2rem;text-align:center"><h2>You are offline</h2><p>Please check your internet connection and reload.</p></body></html>',
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        })
    );
    return;
  }

  // 2. Images & Icons -> Stale-While-Revalidate (bounded cache)
  if (
    url.pathname.startsWith('/products/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/icons/') ||
    /\.(png|jpg|jpeg|webp|avif|svg|ico)$/i.test(url.pathname)
  ) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((res) => {
            if (res && res.ok && res.status === 200) {
              cache.put(request, res.clone());
              void trimCache(MEDIA_CACHE, MAX_MEDIA_ENTRIES);
            }
            return res;
          })
          .catch(() => null);

        if (cached) {
          void networkPromise;
          return cached;
        }
        const netRes = await networkPromise;
        return netRes || Response.error();
      })
    );
    return;
  }

  // 3. Static JS/CSS/Fonts -> NetworkFirst on localhost dev (prevents HMR stale chunks), CacheFirst/SWR in prod
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/fonts/')) {
    if (isLocalDev) {
      event.respondWith(
        fetch(request)
          .then(async (res) => {
            if (res && res.ok) {
              const cache = await caches.open(STATIC_CACHE);
              cache.put(request, res.clone());
            }
            return res;
          })
          .catch(async () => (await caches.match(request)) || Response.error())
      );
      return;
    }

    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const res = await fetch(request);
        if (res && res.ok) {
          cache.put(request, res.clone());
        }
        return res;
      })
    );
  }
});

// Push notification listener (activates cleanly once VAPID push server sends payloads)
self.addEventListener('push', (event) => {
  if (!event.data) return;
  let payload = {
    title: 'Executive Packs',
    body: 'Update on your custom packaging order.',
    url: '/order',
    tag: 'executive-packs-update',
  };

  try {
    const parsed = event.data.json();
    payload = { ...payload, ...parsed };
  } catch {
    payload.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-96x96.png',
      tag: payload.tag,
      data: { url: payload.url || '/' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client && client.url.includes(self.location.origin)) {
          if ('navigate' in client) {
            void client.navigate(targetUrl);
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
