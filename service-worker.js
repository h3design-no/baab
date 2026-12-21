// Service worker: gjør appen tilgjengelig uten nett, og rask å starte.
//
// - Ved installasjon lastes ALLE filene appen trenger inn i en cache med
//   versjon og innholdshash i navnet. Da virker appen offline fra første besøk.
// - Henting: cachen først. Appen starter like fort med og uten nett, og alle
//   filene som vises, er fra samme versjon. Bare det som ikke er i cachen,
//   hentes fra nettet.
// - Oppdatering: nettleseren sjekker service-worker.js ved hver åpning. Endres
//   en fil, endres INNHOLD her (node tests/innhold.mjs), og den nye versjonen
//   installeres i bakgrunnen. Siden som er åpen, får beskjed (app/felles.js).
// - Ved aktivering slettes BAABs eldre cacher, også v1s «pwa-cache», men ingen andre.
//
// VERSJON og INNHOLD skal være like app/versjon.js, INNHOLD skal stemme med
// filene, og FILER skal liste hver fil som serveres (tests/pwa.test.js).

const VERSJON = '2.0.0-dev.1';
const INNHOLD = '038eb886b3ba30aa';
const CACHE = `baab-${VERSJON}-${INNHOLD}`;

const FILER = [
  './',
  'index.html',
  'om.html',
  'kontroll.html',
  'manifest.json',
  'service-worker.js',
  'css/app.css',
  'app/felles.js',
  'app/kontroll.js',
  'app/main.js',
  'app/side.js',
  'app/versjon.js',
  'app/vis.js',
  'motor/beregninger.js',
  'motor/dose.js',
  'motor/enheter.js',
  'motor/fane.js',
  'motor/format.js',
  'motor/grenser.js',
  'motor/pasient.js',
  'motor/preparater.js',
  'data/faner.js',
  'data/medikamenter.js',
  'data/preparater.js',
  'data/tabeller.js',
  'tests/avvik.js',
  'media/863neo-outline-tl.svg',
  'media/android-chrome-192x192.png',
  'media/android-chrome-512x512.png',
  'media/apple-touch-icon.png',
  'media/bakgrunn.jpg',
  'media/favicon-32x32.png',
  'media/favicon.ico',
  'media/logo.svg',
  'media/maskable-192x192.png',
  'media/maskable-512x512.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILER.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

// Bare BAABs egne, eldre cacher slettes (v2: baab-…, v1: pwa-cache). Andre
// apper på samme adresse kan ha egne cacher.
function erGammelBaab(navn) {
  return navn !== CACHE && (navn.startsWith('baab-') || navn === 'pwa-cache');
}

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(navn => Promise.all(navn.filter(erGammelBaab).map(n => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    // index.html?… skal treffe index.html i cachen
    const lagret = await caches.match(req, { cacheName: CACHE, ignoreSearch: true });
    return lagret || fetch(req);
  })());
});
