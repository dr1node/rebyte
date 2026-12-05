const CACHE_NAME = 'rebyte-app-v7';
const RUNTIME_CACHE_NAME = 'rebyte-ai-runtime-v1';
const APP_SHELL = [
  '/',
  '/id',
  '/tools',
  '/blog',
  '/id/blog',
  '/about',
  '/privacy',
  '/terms',
  '/offline.html',
  '/offline-assets.json',
  '/favicon.png',
  '/manifest.json',
];

function routeCacheKey(url) {
  const pathname = url.pathname.endsWith('/') && url.pathname !== '/'
    ? url.pathname.slice(0, -1)
    : url.pathname;
  const search = new URLSearchParams(url.searchParams);
  search.delete('_rsc');
  const query = search.toString();
  return new Request(`${url.origin}${pathname}${query ? `?${query}` : ''}`, { method: 'GET' });
}

async function cacheRoute(path) {
  const url = new URL(path, self.location.origin);
  if (url.origin !== self.location.origin) return false;

  const cache = await caches.open(CACHE_NAME);
  const key = routeCacheKey(url);
  if (await cache.match(key, { ignoreVary: true })) return true;

  const response = await fetch(url.href, { headers: { Accept: 'text/html' } });
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return false;

  try {
    await cache.put(key, response.clone());
  } catch (error) {
    console.warn('Unable to store page for offline use:', path, error);
    return false;
  }
  return true;
}

async function precacheRoutes(paths) {
  const uniquePaths = [...new Set(paths.filter((path) => typeof path === 'string'))];
  let failed = 0;
  for (let index = 0; index < uniquePaths.length; index += 4) {
    const batchResults = await Promise.all(uniquePaths.slice(index, index + 4).map(async (path) => {
      try {
        return await cacheRoute(path);
      } catch (error) {
        console.warn('Unable to cache page for offline use:', path, error);
        return false;
      }
    }));
    failed += batchResults.filter((cached) => !cached).length;
  }
  return { failed };
}

async function cacheShellAsset(path) {
  const url = new URL(path, self.location.origin);
  try {
    const response = await fetch(url.href);
    if (!response.ok) return;
    const cache = await caches.open(CACHE_NAME);
    await cache.put(url.href, response);
  } catch (error) {
    console.warn('Unable to cache app shell asset:', path, error);
  }
}

async function cacheStaticAssets(paths) {
  const assets = [...new Set(paths.filter((asset) => (
    typeof asset === 'string'
      && (asset.startsWith('/_next/static/') || asset.startsWith('/icons/'))
  )))];
  const cache = await caches.open(CACHE_NAME);
  let failed = 0;

  for (let index = 0; index < assets.length; index += 8) {
    await Promise.all(assets.slice(index, index + 8).map(async (asset) => {
      const url = new URL(asset, self.location.origin);
      try {
        if (await cache.match(url.href, { ignoreVary: true })) return;
        const assetResponse = await fetch(url.href);
        if (!assetResponse.ok) {
          failed += 1;
          console.warn('Unable to cache static asset for offline use:', asset, assetResponse.status);
          return;
        }
        await cache.put(url.href, assetResponse);
      } catch (error) {
        failed += 1;
        console.warn('Unable to cache static asset for offline use:', asset, error);
      }
    }));
  }
  return { failed };
}

function isAiRuntimeAsset(url) {
  return url.origin === 'https://cdn.jsdelivr.net'
    && /\/@huggingface\/transformers@[^/]+\/dist\/ort-wasm-simd-threaded(?:\.jsep)?\.(?:mjs|wasm)$/.test(url.pathname);
}

function isAppAsset(request, url) {
  return url.pathname.startsWith('/_next/static/')
    || url.pathname.startsWith('/icons/')
    || url.pathname === '/manifest.json'
    || url.pathname === '/favicon.png'
    || request.destination === 'image';
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    await Promise.all(APP_SHELL.map((path) => (
      path.endsWith('.html') || !path.includes('.')
        ? cacheRoute(path)
        : cacheShellAsset(path)
    )));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key !== CACHE_NAME && (/^rebyte-app-v\d+$/.test(key) || /^rebyte-v\d+$/.test(key)))
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  const reply = (result) => event.ports[0]?.postMessage({ success: true, ...result });
  const fail = (error) => {
    console.warn('Unable to prepare offline resources:', error);
    event.ports[0]?.postMessage({ success: false });
  };

  if (event.data?.type === 'PRECACHE_ROUTES' && Array.isArray(event.data.paths)) {
    event.waitUntil(precacheRoutes(event.data.paths).then(reply).catch(fail));
  } else if (event.data?.type === 'PRECACHE_ASSETS' && Array.isArray(event.data.paths)) {
    event.waitUntil(cacheStaticAssets(event.data.paths).then(reply).catch(fail));
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    if (isAiRuntimeAsset(url)) {
      event.respondWith((async () => {
        const cache = await caches.open(RUNTIME_CACHE_NAME);
        const cached = await cache.match(request);
        if (cached) return cached;

        const response = await fetch(request);
        if (response.ok) {
          try {
            await cache.put(request, response.clone());
          } catch (error) {
            console.warn('Unable to cache AI runtime asset:', request.url, error);
          }
        }
        return response;
      })().catch(() => Response.error()));
    }
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
          const cache = await caches.open(CACHE_NAME);
          try {
            await cache.put(routeCacheKey(url), response.clone());
          } catch (error) {
            console.warn('Unable to store navigation for offline use:', url.pathname, error);
          }
        }
        return response;
      } catch {
        const cache = await caches.open(CACHE_NAME);
        const cachedPage = await cache.match(routeCacheKey(url), { ignoreVary: true });
        if (cachedPage) return cachedPage;

        const offlinePage = await cache.match('/offline.html');
        return offlinePage ?? new Response('This page is not available offline.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
    })());
    return;
  }

  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          try {
            await cache.put(request, response.clone());
          } catch (error) {
            console.warn('Unable to update cached Next.js asset:', url.pathname, error);
          }
          return response;
        }

        const cached = await caches.match(request, { ignoreVary: true });
        return cached ?? response;
      } catch {
        const cached = await caches.match(request, { ignoreVary: true });
        return cached ?? Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request, { ignoreVary: true });
    if (cached) return cached;

    const response = await fetch(request);
    if (response.ok && isAppAsset(request, url)) {
      const cache = await caches.open(CACHE_NAME);
      try {
        await cache.put(request, response.clone());
      } catch (error) {
        console.warn('Unable to cache app asset:', url.pathname, error);
      }
    }
    return response;
  })().catch(async () => {
    const cached = await caches.match(request, { ignoreVary: true });
    return cached ?? Response.error();
  }));
});
