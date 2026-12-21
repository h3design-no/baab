// Dosekalkulatoren: (medikament, regime, pasient) → én rad i medikamenttabellen.
//
// Ren funksjon uten tilstand. Alle tall kommer fra data/medikamenter.js, og
// all avrunding fra format.js.

import { tolkMengde, tolkStyrke, TRINN } from './enheter.js';
import { skaler, intervall, volum, tall, MINSTE_MÅLBARE_ML } from './format.js';
import { velg, båndTekst } from './grenser.js';

// Felt som kan stå på medikamentet og overstyres i regimet eller i et bånd.
export const FELT = [
  'navn', 'styrke', 'klasse', 'info', 'kilde', 'dose', 'maks', 'minAlderMnd',
  'volumDesimaler', 'dodvolum', 'visEnhet', 'etikett', 'tittel', 'form', 'merknad', 'bareMaks',
];

// Slår sammen medikament → regime → alders-/vektbånd til ett sett felt.
export function løsRegime(med, regimNavn, pasient) {
  const regime = med.regimer?.[regimNavn];
  if (!regime) throw new Error(`${med.navn} har ikke regimet «${regimNavn}».`);
  const felt = {};
  for (const kilde of [med, regime]) {
    for (const f of FELT) if (kilde[f] !== undefined) felt[f] = kilde[f];
  }
  const bånd = [];
  for (const båndliste of [regime.etterAlder, regime.etterVekt]) {
    if (!båndliste) continue;
    const b = velg(båndliste, pasient);
    for (const f of FELT) if (b[f] !== undefined) felt[f] = b[f];
    bånd.push(båndTekst(båndliste, pasient));
  }
  return Object.defineProperty(felt, 'bånd', { value: bånd });   // ikke-tellbar: ikke et datafelt
}

// Felt som ellers ville blitt tolket stille feil, avvises (en skrivefeil i data/
// skal stoppe testene, ikke gi en feildose):
//   maks/styrke/dodvolum som tom tekst ville vært «ingen grense»/«ingen volum»,
//   dodvolum '0,1 ml/kg' eller '0,1–0,9 ml' ville gitt første tall,
//   minAlderMnd '6 mnd' ville aldri sperret (sammenligning med tekst).
function sjekkFelt(r) {
  for (const f of ['dose', 'maks', 'styrke', 'dodvolum', 'visEnhet', 'etikett', 'tittel', 'navn', 'merknad']) {
    if (r[f] !== undefined && (typeof r[f] !== 'string' || !r[f].trim())) {
      throw new Error(`${r.navn}: ${f} må være tekst og ikke tom (${JSON.stringify(r[f])}); fjern feltet i stedet.`);
    }
  }
  if (r.dodvolum !== undefined) {
    const dv = tolkMengde(r.dodvolum);
    if (dv.type !== 'volum' || dv.perKg || dv.verdier.length !== 1) {
      throw new Error(`${r.navn}: dødvolum «${r.dodvolum}» må være ett fast volum i ml, f.eks. '0,1 ml'.`);
    }
  }
  if (r.minAlderMnd !== undefined && !(Number.isInteger(r.minAlderMnd) && r.minAlderMnd >= 0)) {
    throw new Error(`${r.navn}: minAlderMnd må være et helt antall måneder (tall), ikke ${JSON.stringify(r.minAlderMnd)}.`);
  }
  if (r.bareMaks !== undefined && r.bareMaks !== true) throw new Error(`${r.navn}: bareMaks må være true eller utelates.`);
  if (r.volumDesimaler !== undefined && ![0, 1, 2].includes(r.volumDesimaler)) {
    throw new Error(`${r.navn}: volumDesimaler må være 0, 1 eller 2.`);
  }
}

const mnd = n => `${n} ${n === 1 ? 'måned' : 'måneder'}`;

// Beregner én medikamentrad. Returnerer både tekstene som vises og tallene
// bak dem (doseGrunn i μg/μmol, volumMl), som testene kontrollerer mot hverandre.
export function beregnDose(med, regimNavn, pasient) {
  const r = løsRegime(med, regimNavn, pasient);
  sjekkFelt(r);
  const tittel = r.tittel ?? (r.styrke ? `${r.navn} ${r.styrke}` : r.navn);
  const klasse = r.klasse || 'default';
  const info = r.info || '';

  if (r.minAlderMnd !== undefined && pasient.alderMnd < r.minAlderMnd) {
    return {
      tittel, klasse: 'default', info: '',
      dose: 'Nedre aldersgrense:', volum: mnd(r.minAlderMnd), perKg: '',
      grunnlag: [`Gis ikke under ${mnd(r.minAlderMnd)} (pasienten er ${mnd(pasient.alderMnd)})`],
      underAldersgrense: true,
    };
  }

  const dose = tolkMengde(r.dose);
  const maks = r.maks !== undefined ? tolkMengde(r.maks) : null;
  if (maks && (maks.type !== dose.type || maks.perKg || maks.verdier.length !== 1)) {
    throw new Error(`${r.navn}: maks «${r.maks}» passer ikke til dosen «${r.dose}».`);
  }
  const fastTrinn = r.visEnhet ? TRINN[dose.type].indexOf(r.visEnhet) : undefined;
  if (fastTrinn === -1) throw new Error(`${r.navn}: visEnhet «${r.visEnhet}» passer ikke til dosen.`);

  // Dose i grunnenhet, med tak.
  const doseGrunn = dose.verdier
    .map(v => (dose.perKg ? v * pasient.vektKg : v))
    .map(v => (maks && v > maks.verdier[0] ? maks.verdier[0] : v));

  // Volum: dose / styrke. Delt i to trinn som i v1 (først på styrken slik den
  // er skrevet, så fra μ-trinnet til ml), for identiske flyttall.
  let volumMl = null;
  let volumTekst = '';
  let fortynn = false;
  if (r.styrke !== undefined) {
    const s = tolkStyrke(r.styrke);
    if (s.type !== dose.type) throw new Error(`${r.navn}: styrken «${r.styrke}» passer ikke til dosen «${r.dose}».`);
    volumMl = doseGrunn.map(v => v / s.verdi / 10 ** s.skift);
    const dodvolumMl = r.dodvolum !== undefined ? tolkMengde(r.dodvolum).verdier[0] / 1000 : 0;
    const tak = doseGrunn.map(v => Boolean(maks) && v === maks.verdier[0]);
    volumTekst = volum(volumMl, { volumDesimaler: r.volumDesimaler, dodvolumMl, vektKg: pasient.vektKg, tak });
    fortynn = volumMl.some(v => v + dodvolumMl < MINSTE_MÅLBARE_ML);
  }

  let perKg = r.etikett || '';
  if (!r.etikett && dose.perKg) {
    perKg = intervall(dose.verdier.map(v => skaler(v, dose.type, fastTrinn))) + '/kg';
    if (r.bareMaks) perKg = `maks ${perKg}`;
  }

  // Grunnlaget for tallene, vist i infodialogen.
  const grunnlag = [
    r.bareMaks ? 'Dosen er maksdosen (høyeste dose), ikke en anbefalt dose' : null,
    dose.perKg ? `${r.bareMaks ? 'Maksdose' : 'Dose'} ${r.dose} × ${tall(pasient.vektKg)} kg` : `Fast dose ${r.dose}`,
    ...(maks ? [`Maks ${r.maks}`] : []),
    ...(r.styrke ? [`Volum = dose ÷ ${r.styrke}`] : []),
    ...(r.dodvolum ? [`+ ${r.dodvolum} dødvolum (nasal)`] : []),
    ...(fortynn ? ['Under 0,1 ml: vanskelig å måle opp nøyaktig – vurder fortynning'] : []),
    ...r.bånd.map(b => `Dosering for ${b}`),
  ].filter(Boolean);

  return {
    tittel, klasse, info, grunnlag,
    merknad: r.merknad ?? '',
    dose: intervall(doseGrunn.map(v => skaler(v, dose.type, fastTrinn))),
    volum: volumTekst,
    fortynn,   // et volum under 0,1 ml: vanskelig å måle opp nøyaktig
    perKg,
    doseGrunn, doseType: dose.type, volumMl,
    nåddMaks: Boolean(maks) && doseGrunn.some(v => v === maks.verdier[0]),
    bareMaks: Boolean(r.bareMaks),   // dosen er en øvre grense (lokalanestetika), ikke en anbefalt dose
  };
}

// En fast rad: teksten står ferdig i data, eventuelt valgt etter alder eller vekt.
export function beregnFastRad(rad, pasient) {
  let kolonner = rad.kolonner;
  for (const båndliste of [rad.etterAlder, rad.etterVekt]) {
    if (båndliste) kolonner = velg(båndliste, pasient).kolonner;
  }
  const [dose, volum, perKg] = kolonner;
  const grunnlag = [rad.etterAlder, rad.etterVekt].filter(Boolean).map(l => `Gjelder ${båndTekst(l, pasient)}`);
  return { tittel: rad.tittel, klasse: rad.klasse || 'default', info: rad.info || '', dose, volum, perKg, grunnlag, instruks: Boolean(rad.instruks) };
}

