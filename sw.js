/* Abre la app al instante: entrega lo guardado en el teléfono y, por detrás, baja la versión nueva de GitHub
   (la verás la siguiente vez que abras). Los datos van directo al script de Google y no pasan por aquí. */
const CACHE = 'cyl-v16d';
const ARCHIVOS = ['./', './index.html', './config.js', './manifest.webmanifest', './logo.svg', './icono_192.png', './icono_512.png', './favicon.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ARCHIVOS.map(a => c.add(a).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(guardado => {
    const nuevo = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })
      .catch(() => guardado || c.match('./'));
    if (guardado) { e.waitUntil(nuevo.catch(() => {})); return guardado; }
    return nuevo;
  })));
});
