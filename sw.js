// Guarda o app para abrir sem internet. Rede primeiro: com internet, sempre a versão nova.
const CACHE = 'treinador-piano';
const BASE = ['./', './manifest.webmanifest', './icone-192.png', './icone-512.png', './icone.svg'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request,
    u = new URL(r.url);
  if (r.method !== 'GET' || !(u.origin === location.origin || /(^|\.)(gstatic|googleapis)\.com$/.test(u.hostname)))
    return;
  e.respondWith(
    fetch(r)
      .then((res) => {
        if (res.ok || res.type === 'opaque') {
          const c = res.clone();
          caches.open(CACHE).then((x) => x.put(r, c));
        }
        return res;
      })
      .catch(() =>
        caches
          .match(r, { ignoreSearch: true })
          .then((x) => x || (r.mode === 'navigate' ? caches.match('./') : Response.error())),
      ),
  );
});
