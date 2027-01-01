/* Gjør at appen virker uten nett. Henter siste versjon når det er nett. */
const LAGER = 'stodig-filer-15';
const FILER = ['./', 'index.html', 'stil.css', 'ovelser.js', 'motivasjon.js', 'varsler.js', 'oppdatering.js', 'app.js', 'skrift.woff2', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(FILER)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(n => Promise.all(n.filter(x => x.startsWith('stodig-filer-') && x !== LAGER).map(x => caches.delete(x))))));
// Ikke vent på clients.claim() over: da kan en side som lastes samtidig, bli stående og henge
self.addEventListener('fetch', e => {
  if (e.request.url.includes('/musikk/')) return; // lyd strømmes rett fra nettet
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(LAGER).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

/* Varsler. iPhone krever at hvert varsel vises. */
self.addEventListener('push', e => {
  let v = {}; try { v = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(v.title || 'Stødig', { body: v.body || 'Tid for en øvelse?', tag: v.tag || 'stodig', icon: 'ikon-192.png', lang: 'nb' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(v => v.length ? v[0].focus() : self.clients.openWindow('./')));
});
