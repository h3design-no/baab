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
// - Kontroll før aktivering: KODE er en hash av kode og data (.js, .css, .json)
//   slik de skal være. Stemmer ikke det som ble lastet ned (f.eks. filer fra to
//   utrullinger), forkastes installasjonen, og den forrige versjonen fortsetter.
//   Nettleseren prøver igjen ved neste sjekk. HTML er ikke med i kontrollen:
//   Cloudflare kan skrive om HTML (e-postskjuling, skript), og da ville
//   installasjonen alltid feilet.
// - Ved aktivering slettes BAABs eldre cacher, også v1s «pwa-cache», men ingen andre.
//
// VERSJON og INNHOLD skal være like app/versjon.js, INNHOLD skal stemme med
// filene, og FILER skal liste hver fil som serveres (tests/pwa.test.js).

const VERSJON = '2.0.0-dev.1';
const INNHOLD = 'efeee2306038583a';
const KODE = '2da34bc52c6ccda9';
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

// Samme beregning som tests/innhold.mjs (kodeHash), på det som ligger i cachen.
const HASHFILER = ['service-worker.js', 'app/versjon.js'];
async function kodeHash(cache) {
  const deler = [];
  const tekst = new TextEncoder();
  const null0 = new Uint8Array([0]);
  for (const f of FILER.filter(f => /\.(js|css|json)$/.test(f) && !HASHFILER.includes(f)).sort()) {
    const svar = await cache.match(f);
    if (!svar) throw new Error(`${f} mangler i cachen`);
    deler.push(tekst.encode(f), null0, new Uint8Array(await svar.arrayBuffer()), null0);
  }
  const sum = await crypto.subtle.digest('SHA-256', await new Blob(deler).arrayBuffer());
  return [...new Uint8Array(sum)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILER.map(f => new Request(f, { cache: 'reload' })));
    const fått = await kodeHash(cache);
    if (fått !== KODE) {
      await caches.delete(CACHE);
      throw new Error(`Nedlastet kode stemmer ikke med versjonen (${fått} ≠ ${KODE}); beholder forrige versjon.`);
    }
    await self.skipWaiting();
  })());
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
