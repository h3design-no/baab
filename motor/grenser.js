// Oppslag i alders- og vektbånd fra data/.
//
// Et bånd har høyst én grense, og listen leses ovenfra: første bånd pasienten
// passer i, gjelder. Det siste båndet har ingen grense og tar resten. Slik kan
// det verken bli hull eller overlapp.
//
//   underMnd: 6     alder < 6 måneder          underKg: 7.5   vekt < 7,5 kg
//   opptilMnd: 12   alder ≤ 12 måneder         opptilKg: 30   vekt ≤ 30 kg
//   underÅr: 13     alder < 13 år (156 mnd)
//   opptilÅr: 1     alder ≤ 1 år (12 mnd)
//
// Alder sammenlignes i hele måneder; år ganges med 12.

export const GRENSER = {
  underMnd: (p, g) => p.alderMnd < g,
  opptilMnd: (p, g) => p.alderMnd <= g,
  underÅr: (p, g) => p.alderMnd < g * 12,
  opptilÅr: (p, g) => p.alderMnd <= g * 12,
  underKg: (p, g) => p.vektKg < g,
  opptilKg: (p, g) => p.vektKg <= g,
};

export function grenseAv(bånd) {
  const nøkler = Object.keys(bånd).filter(k => k in GRENSER);
  if (nøkler.length > 1) throw new Error(`Et bånd kan bare ha én grense: ${nøkler.join(', ')}`);
  return nøkler[0];
}

// Sjekker at listen er gyldig: grensene stiger, er av samme slag (alder eller
// vekt), og bare det siste båndet mangler grense.
export function sjekkBånd(liste) {
  if (!Array.isArray(liste) || liste.length === 0) throw new Error('Båndlisten er tom.');
  let forrige = -Infinity;
  let forrigeNøkkel;
  let slag;
  liste.forEach((bånd, i) => {
    const nøkkel = grenseAv(bånd);
    const sist = i === liste.length - 1;
    if (sist) {
      if (nøkkel) throw new Error('Det siste båndet skal ikke ha grense (det tar resten).');
      return;
    }
    if (!nøkkel) throw new Error(`Bånd nr. ${i + 1} mangler grense; bare det siste kan mangle den.`);
    const s = nøkkel.endsWith('Kg') ? 'vekt' : 'alder';
    if (slag && s !== slag) throw new Error('Alders- og vektgrenser kan ikke blandes i samme liste.');
    slag = s;
    const verdi = nøkkel.endsWith('År') ? bånd[nøkkel] * 12 : bånd[nøkkel];
    // Lik grense er bare lov når 'under' kommer rett før 'opptil' (< x, så = x).
    // To like 'opptil' (eller 'under') ville gjort det andre båndet umulig å nå.
    const stiger = verdi > forrige
      || (verdi === forrige && nøkkel.startsWith('opptil') && forrigeNøkkel.startsWith('under'));
    if (!stiger) throw new Error(`Grensene må stige nedover listen (bånd nr. ${i + 1}).`);
    forrige = verdi;
    forrigeNøkkel = nøkkel;
  });
  return true;
}

export function velg(liste, pasient) {
  sjekkBånd(liste);
  return liste.find(bånd => {
    const nøkkel = grenseAv(bånd);
    return !nøkkel || GRENSER[nøkkel](pasient, bånd[nøkkel]);
  });
}

// Hvilket bånd pasienten traff, som lesbar tekst: «alder > 1 år og ≤ 3 år»,
// «vekt ≥ 10 kg og < 20 kg», «alle aldre». Nedre grense er forrige bånds grense.
// Brukes for å vise grunnlaget for et tabelloppslag.
function grenseTekst(nøkkel, verdi) {
  if (nøkkel.endsWith('Kg')) return `${String(verdi).replace('.', ',')} kg`;
  const mnd = nøkkel.endsWith('År') ? verdi * 12 : verdi;
  if (mnd % 12 === 0 && mnd > 0) return `${mnd / 12} år`;
  return `${mnd} mnd`;
}

export function båndTekst(liste, pasient) {
  const bånd = velg(liste, pasient);
  const i = liste.indexOf(bånd);
  const deler = [];
  const forrige = i > 0 ? liste[i - 1] : null;
  if (forrige) {
    const n = grenseAv(forrige);
    deler.push(`${n.startsWith('under') ? '≥' : '>'} ${grenseTekst(n, forrige[n])}`);
  }
  const n = grenseAv(bånd);
  if (!forrige && n === 'opptilÅr' && bånd[n] === 0) return 'alder 0 mnd';
  if (n) deler.push(`${n.startsWith('under') ? '<' : '≤'} ${grenseTekst(n, bånd[n])}`);
  const hva = (n ?? grenseAv(forrige ?? {}) ?? '').endsWith('Kg') ? 'vekt' : 'alder';
  if (!deler.length) return hva === 'vekt' ? 'alle vekter' : 'alle aldre';
  return `${hva} ${deler.join(' og ')}`;
}
