/* Gjør at appen virker uten nett. Henter siste versjon når det er nett. */
const LAGER = 'stodig-filer-1';
const FILER = ['./', 'index.html', 'stil.css', 'ovelser.js', 'app.js', 'skrift.woff2', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png', 'paaminnelser.ics'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(FILER)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(n => Promise.all(n.filter(x => x.startsWith('stodig-filer-') && x !== LAGER).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(LAGER).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
