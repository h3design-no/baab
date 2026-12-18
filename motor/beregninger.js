// Beregninger som ikke er medikamentdoser: vitalia, luftvei, væske, brann,
// diurese, blod og anafylaksiprotokollen. Tallene står i data/tabeller.js.
//
// Hver funksjon tar pasienten og returnerer en liste med rader:
//   figurer (type 'tall'):   { tittel, verdi, klasse }
//   tabellrader ('tabell'):  { tittel, dose, volum, perKg, klasse, info }

import * as T from '../data/tabeller.js';
import { velg } from './grenser.js';
import { tall, rund } from './format.js';

const år = p => p.alderMnd / 12;

// ---------- Vitalia ----------

export function respirasjon(p) {
  return [{ tittel: 'RF', verdi: velg(T.respirasjonsfrekvens, p).verdi, klasse: 'blue' }];
}

export function tidalvolum(p) {
  const { tittel, fraMlPerKg, tilMlPerKg } = T.tidalvolum;
  const fra = rund(p.vektKg * fraMlPerKg);
  const til = rund(p.vektKg * tilMlPerKg);
  return [{ tittel, verdi: `${tall(fra)} - ${tall(til)}`, klasse: 'blue' }];
}

export function sirkulasjon(p) {
  const { hr, sbt } = velg(T.sirkulasjon, p);
  return [
    { tittel: 'HR', verdi: hr, klasse: 'green' },
    { tittel: 'SBT', verdi: sbt, klasse: 'green' },
  ];
}

export function blodvolum(p) {
  const { mlPerKg } = velg(T.blodvolum, p);
  return [{ tittel: `Blodvolum ${mlPerKg} ml/kg`, verdi: tall(rund(p.vektKg * mlPerKg)), klasse: 'red' }];
}

// ---------- Luftveier ----------

export function luftvei(p) {
  const l = velg(T.luftvei, p);
  const lma = velg(T.larynxmaske, p).str;
  return [
    { tittel: 'Tube størrelse', verdi: l.tube, klasse: '' },
    { tittel: 'Lengde', verdi: `${l.lengde} cm`, klasse: '' },
    { tittel: 'MAC', verdi: l.blad, klasse: '' },
    { tittel: 'Maske', verdi: `# ${l.maske}`, klasse: '' },
    { tittel: 'Svelgtube', verdi: l.svelgtube, klasse: '' },
    { tittel: 'LMA', verdi: `# ${lma}`, klasse: '' },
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
  const j = defibrilleringJ(p, T.defibrillering.maksJStansfane);
  return [{ tittel: `Defibrillering: ${T.defibrillering.jPerKg} J/kg`, verdi: `${tall(j)} J`, klasse: 'cpr green' }];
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

export function vaeske(p) {
  const hs = hollidaySegarMlDøgn(p.vektKg);
  return [
    { tittel: 'Basalt væskebehov', verdi: 'Holliday & Segar :', klasse: '' },
    { tittel: 'Plasmalyte Glucos', verdi: `${tall(rund(hs))} ml/døgn`, klasse: '' },
    { tittel: 'Hastighet', verdi: `${tall((hs / 24).toFixed(1))} ml/t`, klasse: '' },
  ];
}

// ---------- Brannskade (Parkland første døgn) ----------

export function brann(p) {
  const k = T.parkland;
  const b = p.brannPst;
  const ingen = [{ tittel: '', verdi: 'Ikke behov for spesiell væskebehandling', klasse: '' }];
  if (b < k.minsteProsent) return ingen;
  if (p.vektKg > k.grenseKg && b < k.minsteProsentOverGrense) return ingen;

  const parkland = p.vektKg * k.mlPerKgPerProsent * b;
  const første8 = (parkland / 2) / 8;
  const neste16 = (parkland / 2) / 16;
  const hs50 = hollidaySegarMlDøgn(p.vektKg) / 2;

  if (p.vektKg > k.grenseKg) {
    return [
      { tittel: 'Parkland: Ringer-Ac.', verdi: `${tall(rund(parkland))} ml`, klasse: '' },
      { tittel: 'Hastighet: første 8t / neste 16t', verdi: `${tall(første8.toFixed(0))} ml/t / ${tall(neste16.toFixed(0))} ml/t`, klasse: '' },
      { tittel: 'Basalbehov', verdi: 'Vanligvis ikke nødvendig', klasse: '' },
    ];
  }
  const d = p.vektKg > k.smaabarnKg ? 0 : 1;
  return [
    { tittel: 'Parkland: Ringer-Ac./Plasmalyte', verdi: `${tall(rund(parkland))} ml`, klasse: '' },
    { tittel: 'Hastighet: første 8t | neste 16t', verdi: `${tall(første8.toFixed(d))} ml/t | ${tall(neste16.toFixed(d))} ml/t`, klasse: '' },
    { tittel: 'Basalbehov(H&S50%): Plasmalyte Glucos', verdi: `${tall(rund(hs50))} ml/døgn`, klasse: '' },
    { tittel: 'Hastighet H&S50%', verdi: `${tall((hs50 / 24).toFixed(1))} ml/t`, klasse: '' },
  ];
}

// ---------- Diurese ----------

export function diurese(p) {
  const { mlPerKgT } = velg(T.urinproduksjon, p);
  const blære = Math.round(år(p) * T.blaerevolum.mlPerÅr + T.blaerevolum.tilleggMl);
  return [
    { tittel: `Urinproduksjon ${tall(mlPerKgT)} ml/kg/t`, verdi: `${tall(rund(p.vektKg * mlPerKgT))} ml/t`, klasse: 'yellow' },
    { tittel: 'Blærevolum', verdi: `${blære} ml`, klasse: 'yellow' },
    { tittel: 'Kateterstørrelse', verdi: `${velg(T.kateter, p).fr} fr`, klasse: 'yellow' },
  ];
}

// ---------- Blod ----------

export function blodprodukter(p) {
  const b = T.blodprodukter;
  const ml = rund(p.vektKg * b.mlPerKg);
  return [{
    tittel: 'Blodprodukter', klasse: 'default', info: '',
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
    dose: hele ? `${m.sagEnheter} SAG` : `SAG: ${ml} ml x 4`,
    volum: hele ? `${m.plasmaEnheter} Plasma` : `Plasma: ${ml} ml x 4`,
    perKg: hele ? `${m.tbcEnheter} TBC` : `TBC: ${ml} ml x 1`,
  }];
}

// ---------- Anafylaksi ----------

export function hypotensjon(p) {
  const b = velg(T.hypotensjon, p);
  const verdi = b.tekst ?? `< ${b.grunnverdi + b.perÅr * Math.floor(år(p))}`;
  return [{ tittel: 'Hypotensjon SBT', verdi, klasse: 'red' }];
}

export function anafylaksiVaeske(p) {
  const v = T.anafylaksiVaeske;
  const rad = { tittel: 'Ringer-acetat / NaCl 9 mg/ml', klasse: 'default', info: v.info };
  if (år(p) > v.voksenOverÅr) {
    return [{ ...rad, dose: `${v.voksenbolusMl} ml`, volum: 'deretter 1-2 l', perKg: `> ${v.voksenOverÅr} år` }];
  }
  const ml = p.vektKg * v.mlPerKg;
  const tak = ml >= v.voksenbolusMl;
  return [{
    ...rad,
    dose: `${tall(tak ? v.voksenbolusMl : Math.round(ml * 100) / 100)} ml`,
    volum: `inntil ${p.vektKg >= v.boluserFraKg ? v.boluserTung : v.boluser} boluser/t`,
    perKg: tak ? '= voksenbolus' : `${v.mlPerKg} ml/kg`,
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
