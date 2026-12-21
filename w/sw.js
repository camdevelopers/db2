const CACHE = 'wl-shell:' + self.registration.scope;
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (req.mode !== 'navigate' && !/\/(index\.html)?$/.test(url.pathname)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(url.pathname.replace(/index\.html$/, ''), res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(url.pathname.replace(/index\.html$/, ''));
      if (hit) return hit;
      throw err;
    }
  })());
});
