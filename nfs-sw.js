/*
 * Grand Trunk '97 — GT Pakistan offline cache
 *
 * This worker deliberately handles only the game's own shell, vendor code and
 * assets. It never removes caches owned by another application, and a failed
 * background refresh is always contained so it cannot surface as an unhandled
 * service-worker rejection.
 */
const CACHE_PREFIX = 'nfs2pk-offline-';
const CACHE_NAME = `${CACHE_PREFIX}v35`;
const GAME_ROOT = new URL(self.registration.scope);

const shellPath = path => new URL(path, GAME_ROOT).toString();
const SHELL = [
  './',
  './index.html',
  './NFS2PK.html',
  './manifest.webmanifest',
  './assets/app-icon.svg',
  './vendor/three.min.js',
  './vendor/peerjs.min.js',
  './vendor/multiplayer.js',
  './vendor/meshopt_decoder.js',
  './vendor/GLTFLoader.js',
  './vendor/three-shaders.js',
  './vendor/three-postfx.js',
  './vendor/car-models.js',
  './vendor/three-showroom.js',
  './vendor/nfs-platform.js',
  './vendor/nfs-audio-ext.js',
  './vendor/three-race.js',
  './vendor/districts.js',
  './vendor/people-models.js',
  './vendor/street-life.js',
  './vendor/env-models.js',
  './vendor/tracks/karachi.js',
  './vendor/tracks/lahore.js',
  './vendor/tracks/islamabad.js',
  './vendor/tracks/peshawar.js',
  './vendor/tracks/quetta.js',
  './vendor/tracks/murree.js'
].map(shellPath);

const gamePath = path => {
  const base = GAME_ROOT.pathname.endsWith('/') ? GAME_ROOT.pathname : `${GAME_ROOT.pathname}/`;
  return path === GAME_ROOT.pathname ||
    path === `${base}index.html` ||
    path === `${base}NFS2PK.html` ||
    path === `${base}manifest.webmanifest` ||
    path.startsWith(`${base}vendor/`) ||
    path.startsWith(`${base}assets/`);
};

const isGameRequest = request => {
  const url = new URL(request.url);
  return request.method === 'GET' && url.origin === GAME_ROOT.origin && gamePath(url.pathname);
};

const cacheResponse = async (request, response) => {
  if (!response || !response.ok) return response;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  } catch (_) {
    // Storage can be unavailable or full; the network response remains usable.
  }
  return response;
};

const offlineResponse = async request => {
  if (request.mode === 'navigate') {
    const cache = await caches.open(CACHE_NAME).catch(() => null);
    const fallback = cache && await cache.match(shellPath('./index.html'));
    if (fallback) return fallback;
  }
  return new Response('Offline resource not cached', {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
};

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (!isGameRequest(request)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME).catch(() => null);
    const cached = cache && await cache.match(request);
    const refresh = fetch(request).then(response => cacheResponse(request, response));

    if (cached) {
      // Stale-while-revalidate: retain instant offline-friendly loads without
      // allowing a failed refresh to become an unhandled rejected promise.
      event.waitUntil(refresh.then(() => undefined, () => undefined));
      return cached;
    }

    try {
      return await refresh;
    } catch (_) {
      return offlineResponse(request);
    }
  })());
});
