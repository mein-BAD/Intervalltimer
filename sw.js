// Bei jeder neuen Version hochzählen, damit alle Geräte die neuen Dateien holen
const V = 'intervalltimer-11';
const FILES = ['./', 'manifest.webmanifest', 'icons/stoppuhr-orange-180.png', 'icons/stoppuhr-orange-192.png', 'icons/stoppuhr-orange-512.png',
  'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V)
  .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('intervalltimer-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.match(key).then(r => r || fetch(e.request)));
});
