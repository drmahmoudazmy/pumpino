const CACHE_NAME = 'pumpino-standalone-v2-5';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(CACHE_NAME).then(function(c) { return c.addAll(ASSETS); }));
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(
      keys
        .filter(function(k) { return k.indexOf('pumpino-') === 0 && k !== CACHE_NAME; })
        .map(function(k) { return caches.delete(k); })
    );
  }));
  self.clients.claim();
});

self.addEventListener('fetch', function(e) {
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(function(res) {
      const cl = res.clone();
      caches.open(CACHE_NAME).then(function(c) { c.put(e.request, cl); });
      return res;
    }).catch(function() { return caches.match(e.request); })
  );
});
