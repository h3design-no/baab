// Preparatnavn og merknad om legemiddelform.
//
// Hvert preparat i data/medikamenter.js har formene det finnes i (former), og
// hvert regime har formen som faktisk trekkes opp (form, standard 'injeksjon').
// Former i samme gruppe regnes som samme bruk. Finnes et preparat ikke i noen
// form i regimets gruppe, får det en merknad, f.eks. «finnes bare som tabletter».
// Da kan et preparatnavn tas med selv om det bare finnes som tabletter, uten
// at noen tror det finnes til injeksjon.

// Form → gruppe. Nasale regimer bruker injeksjonsvæske gitt i nesen: form 'injeksjon'.
export const FORMER = {
  injeksjon: 'parenteral',
  tabletter: 'peroral',
  kapsler: 'peroral',
  mikstur: 'peroral',
  sublingvaltabletter: 'sublingval',
  smeltefilm: 'peroral',
  stikkpiller: 'rektal',
  nesespray: 'nasal',
  inhalasjon: 'inhalasjon',
  munnhulepreparat: 'lokal',
  spray: 'lokal',
  plaster: 'kutan',
  'krem/salve': 'kutan',
  'øye-/øredråper': 'øye/øre',
};

export const STANDARDFORM = 'injeksjon';

const ogListe = deler => (deler.length < 2 ? deler.join('') : `${deler.slice(0, -1).join(', ')} og ${deler[deler.length - 1]}`);

// [{ navn, former, utgått? }] + regimets form → [{ navn, merknad }].
// Utgåtte preparater (ikke markedsført lenger, men navnet brukes) får «(utgått)» i navnet.
export function preparatlinjer(preparater = [], form = STANDARDFORM) {
  const gruppe = FORMER[form];
  return preparater.map(p => ({
    navn: p.utgått ? `${p.navn} (utgått)` : p.navn,
    merknad: p.former.some(f => FORMER[f] === gruppe) ? '' : `finnes bare som ${ogListe(p.former)}`,
  }));
}
