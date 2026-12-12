/* Word farm service worker: it lets Chrome offer "Install app". The game page always comes from the internet;
   a saved copy is used only when there is no connection. Nothing else is cached. Scope: garden.html only. */
var CACHE = 'pollan-farm-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r && r.ok) { var c = r.clone(); caches.open(CACHE).then(function (k) { k.put('garden.html', c); }); }
    return r;
  }).catch(function () { return caches.match('garden.html').then(function (r) { return r || Response.error(); }); }));
});
