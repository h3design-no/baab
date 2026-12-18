// Felles for alle sider: tekststørrelse, versjon og service worker.

import { VERSJON } from './versjon.js';

const TRINN = [0.875, 1, 1.125, 1.25];
const NØKKEL = 'baab-tekststorrelse';

function settSkala(i) {
  const trinn = Math.max(0, Math.min(TRINN.length - 1, i));
  document.documentElement.style.setProperty('--skala', TRINN[trinn]);
  try { localStorage.setItem(NØKKEL, String(trinn)); } catch { /* privat modus */ }
  return trinn;
}

export function startFelles() {
  let trinn = 1;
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
