/* Abre la app al instante con lo guardado en el teléfono y, por detrás, baja de GitHub la versión nueva.
   Si la página cambió, avisa para recargar. Los datos van directo al script de Google y no pasan por aquí. */
const CACHE = 'cyl-v16g';
const ARCHIVOS = ['./', './index.html', './config.js', './manifest.webmanifest', './logo.svg', './icono_192.png', './icono_512.png', './favicon.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ARCHIVOS.map(a => c.add(new Request(a, { cache: 'reload' })).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const esPagina = e.request.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname);
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(guardado => {
    const copia = guardado ? guardado.clone() : null;
    // no-cache: pregunta siempre a GitHub (sin usar la memoria del navegador de hasta 10 min)
    const nuevo = fetch(e.request, { cache: 'no-cache' }).then(async r => {
      if (!r.ok) return r;
      let cambio = false;
      if (esPagina && copia) { try { cambio = (await copia.text()) !== (await r.clone().text()); } catch (x) { /* sin comparar */ } }
      await c.put(e.request, r.clone());
      if (cambio) (await self.clients.matchAll({ includeUncontrolled: true })).forEach(cl => cl.postMessage('nueva'));
      return r;
    }).catch(() => guardado || c.match('./'));
    if (guardado) { e.waitUntil(nuevo.catch(() => {})); return guardado; }
    return nuevo;
  })));
});
