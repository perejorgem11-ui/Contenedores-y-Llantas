/* Guarda la portada y los íconos para que la app abra aunque no haya señal.
   La captura en sí la maneja la app de Google (que ya guarda en el teléfono lo que no se pudo enviar). */
const CACHE = 'cyl-v1';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './iconos/logo.svg', './iconos/icono_192.png', './iconos/icono_512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./'))));
});
