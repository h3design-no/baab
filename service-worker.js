// Service worker: gjør appen tilgjengelig uten nett.
//
// - Ved installasjon lastes ALLE filene appen trenger inn i en cache med
//   versjonen i navnet. Da virker appen offline fra første besøk.
// - Henting: nettet først (uten nettleserens HTTP-cache), med kort tidsavbrudd;
//   cachen brukes bare når nettet ikke svarer. Svar fra nettet oppdaterer cachen.
// - Ved aktivering slettes eldre cacher, også v1s «pwa-cache».
//
// VERSJON skal være lik app/versjon.js (tests/pwa.test.js sjekker det), og
// FILER skal liste hver fil som serveres (samme test).

const VERSJON = '2.0.0-dev.1';
const CACHE = `baab-${VERSJON}`;
const TIDSAVBRUDD_MS = 4000;

const FILER = [
  './',
  'index.html',
  'sloyfe.html',
  'om.html',
  'kontroll.html',
  'manifest.json',
  'service-worker.js',
  'css/app.css',
  'css/sloyfe.css',
  'app/felles.js',
  'app/kontroll.js',
  'app/main.js',
  'app/side.js',
  'app/sloyfe.js',
  'app/versjon.js',
  'app/vis.js',
  'motor/beregninger.js',
  'motor/dose.js',
  'motor/enheter.js',
  'motor/fane.js',
  'motor/format.js',
  'motor/grenser.js',
  'motor/pasient.js',
  'motor/sloyfe.js',
  'data/faner.js',
  'data/medikamenter.js',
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

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(navn => Promise.all(navn.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

function medTidsavbrudd(løfte, ms) {
  return new Promise((ok, feil) => {
    const t = setTimeout(() => feil(new Error('tidsavbrudd')), ms);
    løfte.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); feil(e); });
  });
}

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const svar = await medTidsavbrudd(fetch(req, { cache: 'no-store' }), TIDSAVBRUDD_MS);
      // Lagres uten spørrestreng, så sloyfe.html?alder=… ikke gir én kopi per pasient.
      if (svar.ok) await cache.put(url.origin + url.pathname, svar.clone());
      return svar;
    } catch {
      // sloyfe.html?alder=… skal treffe sloyfe.html i cachen
      const lagret = await cache.match(req, { ignoreSearch: true });
      if (lagret) return lagret;
      throw new Error(`Ikke tilgjengelig uten nett: ${url.pathname}`);
    }
  })());
});
