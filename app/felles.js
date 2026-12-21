// Felles for alle sider: tekststørrelse, versjon og service worker.

import { VERSJON, INNHOLD } from './versjon.js';

// Minste trinn gir medikamentradene på én linje også på smal mobil (se css/app.css).
const TRINN = [0.75, 0.875, 1, 1.125, 1.25];
const STANDARD = 2;
const NØKKEL = 'baab-tekststorrelse';

function settSkala(i) {
  const trinn = Math.max(0, Math.min(TRINN.length - 1, i));
  document.documentElement.style.setProperty('--skala', TRINN[trinn]);
  try { localStorage.setItem(NØKKEL, String(trinn)); } catch { /* privat modus */ }
  return trinn;
}

// Produksjonsadressen. Alle andre verter (test-URL, lokal utvikling) får et
// rødt «TESTVERSJON»-banner øverst, så en testversjon aldri forveksles med
// den som er i bruk. Banneret forsvinner av seg selv når koden kjører i produksjon.
export const PRODUKSJON = 'baab.863.no';

function testbanner() {
  if (location.hostname === PRODUKSJON) return;
  const b = document.createElement('div');
  b.className = 'testversjon';
  b.setAttribute('role', 'note');
  b.textContent = `TESTVERSJON – ikke ${PRODUKSJON}`;
  document.body.prepend(b);
}

// Lagret tekststørrelse → trinn. Første besøk gir null, og Number(null) er 0
// (minste trinn); da, og ved alt annet enn et gyldig trinn, brukes STANDARD.
export function lagretTrinn(tekst) {
  const n = tekst === null ? NaN : Number(tekst);
  return Number.isInteger(n) && n >= 0 && n < TRINN.length ? n : STANDARD;
}

export function startFelles() {
  testbanner();
  let trinn = STANDARD;
  try {
    trinn = lagretTrinn(localStorage.getItem(NØKKEL));
  } catch { /* privat modus */ }
  trinn = settSkala(trinn);
  document.getElementById('tekst-minus')?.addEventListener('click', () => { trinn = settSkala(trinn - 1); });
  document.getElementById('tekst-pluss')?.addEventListener('click', () => { trinn = settSkala(trinn + 1); });

  const v = document.getElementById('versjon');
  if (v) v.textContent = `v${VERSJON} · ${INNHOLD.slice(0, 7)}`;

  startServiceWorker();
}

// Service workeren serverer appen fra cachen (se service-worker.js). En ny versjon
// installeres i bakgrunnen og gjelder fra neste innlasting. Siden lastes aldri inn
// på nytt av seg selv, for da kunne pasientdata forsvinne midt i bruk; brukeren
// får en beskjed og bestemmer selv når.
function startServiceWorker() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const sw = navigator.serviceWorker;
  const haddeVersjon = Boolean(sw.controller);
  sw.addEventListener('controllerchange', () => { if (haddeVersjon) visOppdatering(); });
  sw.register('service-worker.js')
    .then(reg => {
      // En installert app kan ligge åpen i dagevis: se etter ny versjon når den vises igjen.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => { /* uten nett */ });
      });
    })
    .catch(() => { /* offline-støtte er valgfri */ });
}

function visOppdatering() {
  if (document.querySelector('.oppdatering')) return;
  const boks = document.createElement('div');
  boks.className = 'oppdatering';
  boks.setAttribute('role', 'status');
  const tekst = document.createElement('span');
  tekst.textContent = 'Ny versjon er lastet ned.';
  const knapp = document.createElement('button');
  knapp.type = 'button';
  knapp.textContent = 'Last inn på nytt';
  knapp.addEventListener('click', () => location.reload());
  boks.append(tekst, knapp);
  document.body.append(boks);
}
