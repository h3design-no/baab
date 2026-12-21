// Preparatnavn og merknad om legemiddelform.
//
// Hvert preparat i data/medikamenter.js har formene det finnes i (former), og
// hvert regime har formen som faktisk trekkes opp (form, standard 'injeksjon').
// Former i samme gruppe regnes som samme bruk. Finnes et preparat ikke i noen
// form i regimets gruppe, får det en merknad, f.eks. «finnes bare som tabletter».
// Da kan et preparatnavn tas med selv om det bare finnes som tabletter, uten
// at noen tror det finnes til injeksjon.
//
// Styrke: injeksjoner har styrkene fra FEST (styrker). Har et preparat bare
// andre styrker enn raden regner med, merkes det «annen styrke» (Marcain Spinal
// 5 mg/ml under bupivakain 2,5 mg/ml), så et søk på preparatnavnet ikke gir et
// volum for feil styrke. Finnes det også i andre styrker, vises de («også
// 4 mmol/ml»). Preparater som bare finnes som ferdig enhetsdose (μg/penn), kan
// ikke trekkes opp og vises på raden for autoinjektor (se motor/fane.js).

import { tolkStyrke } from './enheter.js';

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

// '2,5 mg/ml' → mengde per ml i grunnenhet, eller null hvis den ikke kan sammenlignes
// (per penn, eller en annen type enn raden: mg mot mmol).
// «10 mg/ml + 5 μg/ml» (lidokain med adrenalin): det første virkestoffet sammenlignes.
function perMl(styrke, type) {
  try {
    const s = tolkStyrke(styrke.split(' + ')[0]);
    return s.type === type ? s.verdi * 10 ** s.skift : null;
  } catch { return null; }
}

export const erEnhetsdose = p => Boolean(p.styrker?.length) && p.styrker.every(s => s.endsWith('/penn'));

// [{ navn, former, styrker?, utgått? }] + regimets form og styrke →
//   [{ navn, merknad, annenStyrke, ogsåStyrker, styrker }]
//   merknad       '' eller «finnes bare som tabletter» (annen form)
//   annenStyrke   '' eller «5 mg/ml»: finnes ikke i radens styrke
//   ogsåStyrker   '' eller «4 mmol/ml»: finnes i radens styrke, men også i disse
//   styrker       raden har ingen styrke (faste rader): alle styrkene («150 og 300 μg/penn»)
// Utgåtte preparater (ikke markedsført lenger, men navnet brukes) får «(utgått)» i navnet.
export function preparatlinjer(preparater = [], form = STANDARDFORM, styrke) {
  const gruppe = FORMER[form];
  const rad = styrke ? tolkStyrke(styrke) : null;
  const radMengde = rad && rad.verdi * 10 ** rad.skift;
  return preparater.map(p => {
    const sammeForm = p.former.some(f => FORMER[f] === gruppe);
    let annenStyrke = '';
    let ogsåStyrker = '';
    let styrker = '';
    if (sammeForm && rad) {
      const sammenlignbare = (p.styrker ?? []).filter(s => perMl(s, rad.type) !== null);
      const andre = sammenlignbare.filter(s => Math.abs(perMl(s, rad.type) - radMengde) > 1e-9 * radMengde);
      if (andre.length === sammenlignbare.length) annenStyrke = ogListe(andre);
      else ogsåStyrker = ogListe(andre);
    } else if (sammeForm && !rad) {
      styrker = ogListe(p.styrker ?? []);
    }
    return {
      navn: p.utgått ? `${p.navn} (utgått)` : p.navn,
      merknad: sammeForm ? '' : `finnes bare som ${ogListe(p.former)}`,
      annenStyrke,
      ogsåStyrker,
      styrker,
    };
  });
}
