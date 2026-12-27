// Bei jeder neuen Version hochzählen, damit alle Geräte die neuen Dateien holen
const V = 'intervalltimer-2';
const FILES = ['./', 'manifest.webmanifest', 'icons/180.png', 'icons/192.png', 'icons/512.png',
  'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2'];
// Musik bleibt über Versionen hinweg gespeichert; fehlt sie, startet die App trotzdem
const M = 'intervalltimer-musik-1';
const SONGS = ['rock', 'party', 'klassik'].flatMap(g => [1, 2, 3, 4, 5, 6, 7].map(n => `musik/${g}-${n}.mp3`));
const music = async () => {
  const c = await caches.open(M);
  for (const s of SONGS) if (!await c.match(s)) await c.add(s).catch(() => {});
};
self.addEventListener('install', e => e.waitUntil(caches.open(V)
  .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('intervalltimer-') && n !== V && n !== M).map(n => caches.delete(n)))).then(() => self.clients.claim()).then(music)));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.match(key).then(r => r || fetch(e.request)));
});
