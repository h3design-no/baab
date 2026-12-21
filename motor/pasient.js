// Pasientmodellen: alder, vekt og brannskade fra input → ett pasientobjekt
// som alle beregninger tar inn. Ingen global tilstand.

import {
  aldere, vektEstimat, vektGrenser, vektAvvikVarselAndel,
} from '../data/tabeller.js';

const komma = n => String(n).replace('.', ',');

export function alderTekst(alderMnd) {
  if (alderMnd < 19) return alderMnd === 1 ? '1 måned' : `${alderMnd} måneder`;
  return `${Math.ceil(alderMnd / 12)} år`;
}

export function anslåttVekt(alderMnd) {
  const kg = vektEstimat[alderMnd];
  if (kg === undefined) throw new Error(`Ingen vektestimat for ${alderMnd} måneder.`);
  return kg;
}

// '12,5' / '12.5' / ' 12 ' → 12.5. Tom tekst → null. Ugyldig → NaN.
export function tolkTall(tekst) {
  const t = String(tekst ?? '').trim().replace(',', '.');
  if (t === '') return null;
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

// Lager pasienten. Ved feil i input er `feil` satt og ingen verdier skal vises.
//   alderMnd   ett av trinnene i data/tabeller.js (aldere)
//   vekt       tekst fra feltet; tomt = anslått vekt
//   brann      tekst fra feltet; tomt = 0 %
export function lagPasient({ alderMnd, vekt = '', brann = '' }) {
  const feil = [];
  const advarsler = [];
  if (!aldere.includes(alderMnd)) feil.push(`Ugyldig alder: ${alderMnd}`);

  const estimatKg = feil.length ? null : anslåttVekt(alderMnd);
  const oppgitt = tolkTall(vekt);
  let vektKg = estimatKg;
  if (oppgitt !== null) {
    if (Number.isNaN(oppgitt)) feil.push('Vekten må være et tall, f.eks. 12,5.');
    else if (oppgitt < vektGrenser.minKg) {
      feil.push(`BAAB dekker ikke premature eller barn under ${komma(vektGrenser.minKg)} kg. Bruk nyfødtveilederen (Norsk barnelegeforening).`);
    } else if (oppgitt > vektGrenser.maksKg) {
      feil.push(`Vekten må være mellom ${komma(vektGrenser.minKg)} og ${vektGrenser.maksKg} kg.`);
    } else {
      vektKg = oppgitt;
      if (oppgitt > vektGrenser.varselOverKg) {
        advarsler.push(`Over ${vektGrenser.varselOverKg} kg er utenfor det BAAB er laget for. Kontroller doser og utstyr mot voksenpraksis.`);
      }
      if (estimatKg && Math.abs(oppgitt - estimatKg) / estimatKg > vektAvvikVarselAndel) {
        advarsler.push(`Oppgitt vekt (${komma(oppgitt)} kg) avviker mye fra anslått vekt for alderen (~${komma(estimatKg)} kg). Kontroller vekt og alder.`);
      }
    }
  }

  if (alderMnd === 0) {
    advarsler.push('Nyfødt: verdiene gjelder fullbårne barn. Væske og utstyr tar ikke hensyn til levedøgn og '
      + 'svangerskapsalder. Se nyfødtveilederen (Norsk barnelegeforening).');
  }

  const brannTall = tolkTall(brann);
  let brannPst = 0;
  if (brannTall !== null) {
    if (Number.isNaN(brannTall) || brannTall > 100) feil.push('Brannskade må være et tall mellom 0 og 100 %.');
    else brannPst = brannTall;
  }

  return {
    alderMnd,
    alderTekst: feil.length && !aldere.includes(alderMnd) ? '' : alderTekst(alderMnd),
    vektKg,
    vektAnslått: oppgitt === null,
    estimatKg,
    brannPst,
    brannOppgitt: brannTall !== null && !Number.isNaN(brannTall),
    feil,
    advarsler,
  };
}
