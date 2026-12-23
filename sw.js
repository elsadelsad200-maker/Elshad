// Keep each release complete. Activate after the previous game tabs close.
const version = 'awakening-v4.4.0';
const scope = self.registration.scope;
const prefix = 'soul:' + scope;
const cacheName = prefix + version;
const files = [
  './',
  './index.html',
  './vendor/three.min.js',
  './manifest.webmanifest',
  './src/game.css',
  './src/lobby.css',
  './src/modes.css',
  './vendor/peerjs.min.js',
  ...'boot engine rules geometry portrait locks outfits islands maps arsenal fighters match audio effects spirits domains abilities combat simulation camera controls multiplayer transport social challenges ui main'
    .split(' ')
    .map((n) => './src/' + n + '.js'),
  ...[
    'icon.svg',
    'horizon.svg',
    'barlow-condensed-latin-900-italic.woff2',
    'barlow-condensed-latin-ext-900-italic.woff2',
    'barlow-latin-600-normal.woff2',
    'barlow-latin-ext-600-normal.woff2',
  ].map((n) => './assets/' + n),
  ...[5, 6, 7].map((i) => './assets/trial' + i + '.webp'),
  ...Array.from({ length: 7 }, (_, i) => './assets/map' + i + '.webp'),
  ...Array.from({ length: 6 }, (_, i) => './assets/hero' + i + '.webp'),
];
const shell = new Set(files.map((f) => new URL(f, scope).href));
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches.open(cacheName).then((c) => c.addAll(files.map((f) => new Request(f, { cache: 'reload' })))),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !shell.has(req.url.split('?')[0])) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).catch(async () => {
      const fallback = await caches.match(req, { cacheName, ignoreSearch: true });
      return fallback || Response.error();
    }),
  );
});
