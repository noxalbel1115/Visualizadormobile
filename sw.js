const CACHE = 'autos-v6';
const URLS = [
  './',
  './index.html',
  './lib.js',
  './tests.html',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.9.155/pdf.min.mjs',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.9.155/pdf.worker.min.mjs',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js',
  'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap'
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(URLS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

function notifyUpdate() {
  self.clients.matchAll().then(cs => cs.forEach(c => c.postMessage({ type: 'sw-updated' })));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const isDoc = req.mode === 'navigate' || req.destination === 'document' ||
    /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (isDoc) {
    // stale-while-revalidate: serve cache fast, refresh in background, notify on change
    e.respondWith(caches.match(req).then(cached => {
      const net = fetch(req).then(res => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(req, clone));
          if (cached) {
            cached.clone().text().then(oldT => res.clone().text().then(newT => {
              if (oldT !== newT) notifyUpdate();
            }).catch(() => {})).catch(() => {});
          }
        }
        return res;
      }).catch(() => cached || caches.match('./index.html'));
      return cached || net;
    }));
    return;
  }
  // everything else: cache-first
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
    if (res.ok && req.url.startsWith('http')) {
      const clone = res.clone();
      caches.open(CACHE).then(c => c.put(req, clone));
    }
    return res;
  }).catch(() => caches.match('./index.html'))));
});
