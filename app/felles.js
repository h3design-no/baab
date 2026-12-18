// Felles for alle sider: tekststørrelse, versjon og service worker.

import { VERSJON } from './versjon.js';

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

export function startFelles() {
  testbanner();
  let trinn = STANDARD;
  try {
    const lagret = Number(localStorage.getItem(NØKKEL));
    if (Number.isInteger(lagret)) trinn = lagret;
  } catch { /* privat modus */ }
  trinn = settSkala(trinn);
  document.getElementById('tekst-minus')?.addEventListener('click', () => { trinn = settSkala(trinn - 1); });
  document.getElementById('tekst-pluss')?.addEventListener('click', () => { trinn = settSkala(trinn + 1); });

  const v = document.getElementById('versjon');
  if (v) v.textContent = `v${VERSJON}`;

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('service-worker.js').catch(() => { /* offline-støtte er valgfri */ });
  }
}
