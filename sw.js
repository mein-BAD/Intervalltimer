// Bei jeder neuen Version hochzählen, damit alle Geräte die neuen Dateien holen
const V = 'intervalltimer-28';
const FILES = ['./', 'manifest.webmanifest', 'stimme.bin', 'icons/stoppuhr-orange-180.png', 'icons/stoppuhr-orange-192.png', 'icons/stoppuhr-orange-512.png',
  'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V)
  .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('intervalltimer-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// Seite: Netz zuerst, damit neue Fassungen sofort ankommen; ohne oder bei langsamem Netz aus dem Speicher
const page = async e => {
  const c = await caches.open(V), saved = await c.match('./');
  const net = fetch(e.request, {cache: 'no-cache'}).then(r => { if (!r.ok) throw r; return r; });
  if (!saved) return net;
  return Promise.race([net, new Promise(r => setTimeout(r, 3000, saved))]).catch(() => saved);
};
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(e.request.mode === 'navigate' ? page(e) : caches.match(e.request).then(r => r || fetch(e.request)));
});
