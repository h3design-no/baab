// Setter sammen en fane: går gjennom blokkene i data/faner.js og regner ut
// hver rad for pasienten. Vet ingenting om hvordan resultatet vises.

import { medikamenter, fasteRader } from '../data/medikamenter.js';
import { BEREGNINGER } from './beregninger.js';
import { beregnDose, beregnFastRad } from './dose.js';
import { preparater } from '../data/preparater.js';
import { preparatlinjer, erEnhetsdose } from './preparater.js';

// Hva et radnavn i faner.js peker på. Kaster ved ukjent navn.
export function slåOpp(navn) {
  const [id, regime = 'standard'] = navn.split('.');
  if (medikamenter[id]) return { slag: 'medikament', type: 'tabell', id, regime };
  if (navn.includes('.')) throw new Error(`Ukjent medikament i «${navn}».`);
  if (fasteRader[id]) return { slag: 'fast', type: 'tabell', id };
  if (BEREGNINGER[id]) return { slag: 'beregning', type: BEREGNINGER[id].type, id };
  throw new Error(`Ukjent rad «${navn}» i data/faner.js.`);
}

export function beregnRader(navn, pasient) {
  const o = slåOpp(navn);
  if (o.slag === 'medikament') {
    const med = medikamenter[o.id];
    const regime = med.regimer[o.regime];
    // Ferdige enhetsdoser (autoinjektor) kan ikke trekkes opp: de vises på sin egen rad.
    const liste = (preparater[o.id]?.preparater ?? []).filter(p => !erEnhetsdose(p));
    const styrke = regime.styrke ?? med.styrke;
    return [{
      ...beregnDose(med, o.regime, pasient),
      gruppe: med.gruppe,
      styrke,
      preparater: preparatlinjer(liste, regime.form ?? med.form, styrke),
      kilde: navn,
    }];
  }
  if (o.slag === 'fast') {
    const rad = fasteRader[o.id];
    // preparaterFra: enhetsdosene (μg/penn) til et medikament, f.eks. adrenalin → autoinjektor.
    const liste = rad.preparaterFra ? (preparater[rad.preparaterFra]?.preparater ?? []).filter(erEnhetsdose) : [];
    return [{ ...beregnFastRad(rad, pasient), gruppe: rad.gruppe, preparater: preparatlinjer(liste), kilde: navn }];
  }
  return BEREGNINGER[o.id].fn(pasient).map(r => ({ ...r, kilde: navn }));
}

// Fanen med utregnede rader i hver blokk som har rader.
export function beregnFane(fane, pasient) {
  return {
    ...fane,
    blokker: fane.blokker.map(b => (b.rader ? { ...b, rader: b.rader.flatMap(n => beregnRader(n, pasient)) } : b)),
  };
}
