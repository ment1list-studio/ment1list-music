// Fait marcher l'appli hors ligne. Les musiques sont gérées par index.html.
const COQUE = 'm1-coque-1';
const FICHIERS = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(COQUE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('m1-coque-') && k !== COQUE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  if (r.mode === 'navigate') { // réseau d'abord : les mises à jour arrivent toutes seules
    e.respondWith(fetch(r).then(x => { if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(COQUE).then(c => c.put('./', y))); } return x; }).catch(() => caches.match('./', { cacheName: COQUE })));
  } else if (new URL(r.url).origin === location.origin) e.respondWith(caches.match(r, { cacheName: COQUE }).then(x => x || fetch(r)));
  else if (r.destination === 'image') e.respondWith(caches.match(r.url, { cacheName: 'm1-images' }).then(x => x || fetch(r)));
});
