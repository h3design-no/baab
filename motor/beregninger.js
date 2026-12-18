// Beregninger som ikke er medikamentdoser: vitalia, luftvei, væske, brann,
// diurese, blod og anafylaksiprotokollen. Tallene står i data/tabeller.js.
//
// Hver funksjon tar pasienten og returnerer en liste med rader:
//   figurer (type 'tall'):   { tittel, verdi, klasse, navn?, grunnlag? }
//
// tittel er den korte overskriften på figuren (RF); navn er det fulle navnet
// (Respirasjonsfrekvens) som brukes i forklaringsdialogen.
//
// grunnlag er en liste med korte linjer som forklarer hvor verdien kommer fra
// (formel med pasientens tall, eller hvilket alders-/vektbånd et tabelloppslag
// traff). Den vises ved trykk på verdien.
//   tabellrader ('tabell'):  { tittel, dose, volum, perKg, klasse, info }

import * as T from '../data/tabeller.js';
import { velg, båndTekst } from './grenser.js';
import { tall, rund } from './format.js';

const år = p => p.alderMnd / 12;
const kg = p => `${tall(p.vektKg)} kg`;
const oppslag = (liste, p) => `Tabell: ${båndTekst(liste, p)}`;

// ---------- Vitalia ----------

export function respirasjon(p) {
  return [{
    tittel: 'RF', navn: 'Respirasjonsfrekvens', verdi: velg(T.respirasjonsfrekvens, p).verdi, klasse: 'blue',
    grunnlag: ['Normalverdi', oppslag(T.respirasjonsfrekvens, p)],
  }];
}

export function tidalvolum(p) {
  const { fraMlPerKg, tilMlPerKg } = T.tidalvolum;
  const fra = rund(p.vektKg * fraMlPerKg);
  const til = rund(p.vektKg * tilMlPerKg);
  return [{
    tittel: 'TV', navn: 'Tidalvolum', verdi: `${tall(fra)} - ${tall(til)}`, klasse: 'blue',
    grunnlag: [`${fraMlPerKg}–${tilMlPerKg} ml/kg × ${kg(p)}`],
  }];
}

export function sirkulasjon(p) {
  const { hr, sbt } = velg(T.sirkulasjon, p);
  const grunnlag = ['Normalverdi', oppslag(T.sirkulasjon, p)];
  return [
    { tittel: 'HR', navn: 'Hjertefrekvens', verdi: hr, klasse: 'green', grunnlag },
    { tittel: 'SBT', navn: 'Systolisk blodtrykk', verdi: sbt, klasse: 'green', grunnlag },
  ];
}

export function blodvolum(p) {
  const { mlPerKg } = velg(T.blodvolum, p);
  return [{
    tittel: 'Blodvolum', verdi: tall(rund(p.vektKg * mlPerKg)), klasse: 'red',
    grunnlag: [`${mlPerKg} ml/kg × ${kg(p)}`, `${mlPerKg} ml/kg: ${båndTekst(T.blodvolum, p)}`],
  }];
}

// ---------- Luftveier ----------

export function luftvei(p) {
  const l = velg(T.luftvei, p);
  const lma = velg(T.larynxmaske, p).str;
  const grunnlag = [oppslag(T.luftvei, p)];
  return [
    { tittel: 'Tube', navn: 'Endotrakealtube, størrelse', verdi: l.tube, klasse: '', grunnlag },
    { tittel: 'Lengde', navn: 'Tubelengde', verdi: `${l.lengde} cm`, klasse: '', grunnlag },
    { tittel: 'MAC', navn: 'Laryngoskopblad (Macintosh)', verdi: l.blad, klasse: '', grunnlag },
    { tittel: 'Maske', verdi: `# ${l.maske}`, klasse: '', grunnlag },
    { tittel: 'Svelgtube', verdi: l.svelgtube, klasse: '', grunnlag },
    { tittel: 'LMA', navn: 'Larynxmaske', verdi: `# ${lma}`, klasse: '', grunnlag: [oppslag(T.larynxmaske, p)] },
  ];
}

// ---------- Hjertestans ----------

export function hlr() {
  return T.hlr.map(r => ({ tittel: r.tittel, verdi: r.verdi, klasse: 'cpr' }));
}

export function defibrilleringJ(p, maksJ) {
  const j = p.vektKg * T.defibrillering.jPerKg;
  return maksJ ? Math.min(Math.round(j), maksJ) : rund(j);
}

export function defibrillering(p) {
  const { jPerKg, maksJStansfane } = T.defibrillering;
  const j = defibrilleringJ(p, maksJStansfane);
  return [{
    tittel: 'Defibrillering', verdi: `${tall(j)} J`, klasse: 'cpr green',
    grunnlag: [`${jPerKg} J/kg × ${kg(p)}`, maksJStansfane ? `Maks ${maksJStansfane} J` : 'Uten øvre grense'],
  }];
}

// ---------- Væske ----------

export function hollidaySegarMlDøgn(vektKg) {
  let sum = 0;
  let fra = 0;
  for (const seg of T.hollidaySegar) {
    const til = seg.opptilKg ?? Infinity;
    if (vektKg <= til) return sum + (vektKg - fra) * seg.mlPerKg;
    sum += (til - fra) * seg.mlPerKg;
    fra = til;
  }
  throw new Error('Holliday & Segar-tabellen mangler et siste segment.');
}

// «Holliday & Segar: 100 ml/kg for de første 10 kg, 50 ml/kg for de neste 10 kg, 20 ml/kg for resten»
function hollidaySegarTekst() {
  let fra = 0;
  const deler = T.hollidaySegar.map((seg, i) => {
    const til = seg.opptilKg;
    const del = til === undefined ? 'resten' : `${i === 0 ? 'de første' : 'de neste'} ${tall(til - fra)} kg`;
    fra = til;
    return `${seg.mlPerKg} ml/kg for ${del}`;
  });
  return `Holliday & Segar per døgn: ${deler.join(', ')}`;
}

export function vaeske(p) {
  const hs = hollidaySegarMlDøgn(p.vektKg);
  return [
    {
      tittel: 'Basalbehov Plasmalyte Glucos', verdi: `${tall(rund(hs))} ml/døgn`, klasse: '',
      grunnlag: [hollidaySegarTekst(), `Vekt ${kg(p)}`],
    },
    { tittel: 'Hastighet', verdi: `${tall((hs / 24).toFixed(1))} ml/t`, klasse: '', grunnlag: ['Basalbehov per døgn ÷ 24'] },
  ];
}

// ---------- Brannskade (Parkland første døgn) ----------

export function brann(p) {
  const k = T.parkland;
  const b = p.brannPst;
  const ingen = [{
    tittel: '', verdi: 'Ikke behov for spesiell væskebehandling', klasse: '',
    grunnlag: [`Parkland brukes fra ${k.minsteProsent} % brannskade, over ${k.grenseKg} kg fra ${k.minsteProsentOverGrense} %`],
  }];
  if (b < k.minsteProsent) return ingen;
  if (p.vektKg > k.grenseKg && b < k.minsteProsentOverGrense) return ingen;

  const parkland = p.vektKg * k.mlPerKgPerProsent * b;
  const første8 = (parkland / 2) / 8;
  const neste16 = (parkland / 2) / 16;
  const hs50 = hollidaySegarMlDøgn(p.vektKg) / 2;
  const formel = [`Parkland: ${k.mlPerKgPerProsent} ml/kg/% × ${kg(p)} × ${tall(b)} %`];
  const fordeling = ['Halvparten de første 8 t, resten de neste 16 t'];

  if (p.vektKg > k.grenseKg) {
    return [
      { tittel: 'Ringer-Ac.', navn: 'Ringer-acetat, første døgn', verdi: `${tall(rund(parkland))} ml`, klasse: '', grunnlag: formel },
      { tittel: 'Hastighet: første 8t / neste 16t', verdi: `${tall(første8.toFixed(0))} ml/t / ${tall(neste16.toFixed(0))} ml/t`, klasse: '', grunnlag: fordeling },
      { tittel: 'Basalbehov', verdi: 'Vanligvis ikke nødvendig', klasse: '', grunnlag: [`Vekt over ${k.grenseKg} kg`] },
    ];
  }
  const d = p.vektKg > k.smaabarnKg ? 0 : 1;
  return [
    { tittel: 'Ringer-Ac./Plasmalyte', navn: 'Ringer-acetat / Plasmalyte, første døgn', verdi: `${tall(rund(parkland))} ml`, klasse: '', grunnlag: formel },
    { tittel: 'Hastighet: første 8t | neste 16t', verdi: `${tall(første8.toFixed(d))} ml/t | ${tall(neste16.toFixed(d))} ml/t`, klasse: '', grunnlag: fordeling },
    {
      tittel: 'Basalbehov Plasmalyte Glucos', verdi: `${tall(rund(hs50))} ml/døgn`, klasse: '',
      grunnlag: ['50 % av Holliday & Segar', hollidaySegarTekst(), `Vekt ${kg(p)}`],
    },
    { tittel: 'Hastighet basalbehov', verdi: `${tall((hs50 / 24).toFixed(1))} ml/t`, klasse: '', grunnlag: ['Basalbehov per døgn ÷ 24'] },
  ];
}

// ---------- Diurese ----------

export function diurese(p) {
  const { mlPerKgT } = velg(T.urinproduksjon, p);
  const { mlPerÅr, tilleggMl } = T.blaerevolum;
  const blære = Math.round(år(p) * mlPerÅr + tilleggMl);
  return [
    {
      tittel: 'Urinproduksjon', verdi: `${tall(rund(p.vektKg * mlPerKgT))} ml/t`, klasse: 'yellow',
      grunnlag: [`${tall(mlPerKgT)} ml/kg/t × ${kg(p)}`, `${tall(mlPerKgT)} ml/kg/t: ${båndTekst(T.urinproduksjon, p)}`],
    },
    {
      tittel: 'Blærevolum', verdi: `${blære} ml`, klasse: 'yellow',
      grunnlag: [`Alder i år × ${mlPerÅr} + ${tilleggMl} ml = ${tall(rund(år(p)))} × ${mlPerÅr} + ${tilleggMl}`, 'Rundet til hele ml'],
    },
    { tittel: 'Kateterstørrelse', navn: 'Urinkateter, størrelse', verdi: `${velg(T.kateter, p).fr} fr`, klasse: 'yellow', grunnlag: [oppslag(T.kateter, p)] },
  ];
}

// ---------- Blod ----------

export function blodprodukter(p) {
  const b = T.blodprodukter;
  const ml = rund(p.vektKg * b.mlPerKg);
  return [{
    tittel: 'Blodprodukter', klasse: 'default', info: '',
    grunnlag: [`${b.mlPerKg} ml/kg × ${kg(p)}`, `SAG maks ${b.maksSagMl} ml, plasma maks ${b.maksPlasmaMl} ml`],
    dose: `SAG: ${tall(Math.min(ml, b.maksSagMl))} ml`,
    volum: `Plasma: ${tall(Math.min(ml, b.maksPlasmaMl))} ml`,
    perKg: `TBC: ${tall(ml)} ml`,
  }];
}

export function mtp(p) {
  const m = T.mtp;
  const ml = tall(rund(p.vektKg * m.mlPerKg));
  const hele = p.vektKg > m.grenseKg;
  return [{
    tittel: 'Blod: MTP', klasse: 'default', info: '',
    grunnlag: hele ? [`Over ${m.grenseKg} kg: hele enheter`] : [`${m.mlPerKg} ml/kg × ${kg(p)} per enhet`, `Til og med ${m.grenseKg} kg`],
    dose: hele ? `${m.sagEnheter} SAG` : `SAG: ${ml} ml x 4`,
    volum: hele ? `${m.plasmaEnheter} Plasma` : `Plasma: ${ml} ml x 4`,
    perKg: hele ? `${m.tbcEnheter} TBC` : `TBC: ${ml} ml x 1`,
  }];
}

// ---------- Anafylaksi ----------

export function hypotensjon(p) {
  const b = velg(T.hypotensjon, p);
  const verdi = b.tekst ?? `< ${b.grunnverdi + b.perÅr * Math.floor(år(p))}`;
  const grunnlag = [oppslag(T.hypotensjon, p)];
  if (b.tekst === undefined) grunnlag.unshift(`${b.grunnverdi} + ${b.perÅr} × alder i hele år (${Math.floor(år(p))})`);
  return [{ tittel: 'Hypotensjon SBT', navn: 'Hypotensjon, systolisk blodtrykk', verdi, klasse: 'red', grunnlag }];
}

export function anafylaksiVaeske(p) {
  const v = T.anafylaksiVaeske;
  const rad = { tittel: 'Ringer-acetat / NaCl 9 mg/ml', klasse: 'default', info: v.info };
  if (år(p) > v.voksenOverÅr) {
    return [{ ...rad, dose: `${v.voksenbolusMl} ml`, volum: 'deretter 1-2 l', perKg: `> ${v.voksenOverÅr} år`, grunnlag: [`Over ${v.voksenOverÅr} år: voksendosering`] }];
  }
  const ml = p.vektKg * v.mlPerKg;
  const tak = ml >= v.voksenbolusMl;
  return [{
    ...rad,
    dose: `${tall(tak ? v.voksenbolusMl : Math.round(ml * 100) / 100)} ml`,
    volum: `inntil ${p.vektKg >= v.boluserFraKg ? v.boluserTung : v.boluser} boluser/t`,
    perKg: tak ? '= voksenbolus' : `${v.mlPerKg} ml/kg`,
    grunnlag: [
      `Bolus ${v.mlPerKg} ml/kg × ${kg(p)}, høyst ${v.voksenbolusMl} ml`,
      `Fra ${v.boluserFraKg} kg inntil ${v.boluserTung} boluser, ellers ${v.boluser}`,
    ],
  }];
}

// Navnene data/faner.js kan bruke, og hvilken blokktype de hører til.
export const BEREGNINGER = {
  respirasjon: { type: 'tall', fn: respirasjon },
  tidalvolum: { type: 'tall', fn: tidalvolum },
  sirkulasjon: { type: 'tall', fn: sirkulasjon },
  blodvolum: { type: 'tall', fn: blodvolum },
  luftvei: { type: 'tall', fn: luftvei },
  hlr: { type: 'tall', fn: hlr },
  defibrillering: { type: 'tall', fn: defibrillering },
  vaeske: { type: 'tall', fn: vaeske },
  brann: { type: 'tall', fn: brann },
  diurese: { type: 'tall', fn: diurese },
  hypotensjon: { type: 'tall', fn: hypotensjon },
  blodprodukter: { type: 'tabell', fn: blodprodukter },
  mtp: { type: 'tabell', fn: mtp },
  anafylaksiVaeske: { type: 'tabell', fn: anafylaksiVaeske },
};
