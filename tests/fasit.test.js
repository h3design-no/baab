// v2 mot v1: hver rad i hver fane, for alle alderstrinn og mange vekter.
// Kjør: node --test tests/

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { V1_ALDERE, v1Faner, v1Slider } from './fasit-v1.js';
import { avvik } from './avvik.js';
import { faner } from '../data/faner.js';
import { aldere, vektGrenser } from '../data/tabeller.js';
import { lagPasient, anslåttVekt } from '../motor/pasient.js';
import { beregnFane } from '../motor/fane.js';

const FELT = ['title', 'dose', 'dose_volume', 'formula', 'class', 'dialogText'];
// Vekter under vektGrenser.minKg (2,5 kg) avvises i v2 (avvik under-2-5-kg) og sammenlignes ikke.
const HELE_KILO = Array.from({ length: 150 }, (_, i) => String(i + 1)).filter(v => Number(v) >= vektGrenser.minKg);
const DESIMALVEKTER = ['2.5', '2.6', '4.9', '5.1', '7.4', '7.5', '12.3', '12.7', '25.1', '29.9', '30.1', '32.9', '33.3', '53.5', '70.5', '99.9'];
const BRANN = ['', '0', '9', '10', '14', '15', '20', '50', '100'];

// v2-rad → samme form som v1
function somV1(rad) {
  if ('verdi' in rad) return { title: rad.tittel, dose: rad.verdi, class: rad.klasse };   // figur: ingen dose_volume
  return { title: rad.tittel, dose: rad.dose, dose_volume: rad.volum, formula: rad.perKg, class: rad.klasse, dialogText: rad.info };
}

function norm(verdi, felt) {
  let s = String(verdi ?? '');
  if (felt === 'class' && (s === '' || s === 'default')) s = 'default';
  return s.replace(/,/g, '.').replace(/\s+/g, ' ').trim();
}

const flyttallsstøy = s => /\d\.\d{6,}/.test(s);
// v1-teksten har flyttallsstøy («738.0000000000001 ml»), v2 er avrundet: godtas bare
// når v2 har samme tekst rundt tallene og hvert tall er v1-tallet avrundet.
function avrundetAv(v1, v2) {
  const tall = /\d+(?:\.\d+)?/g;
  if (v1.replace(tall, '#') !== v2.replace(tall, '#')) return false;
  const a = v1.match(tall) ?? [];
  const b = v2.match(tall) ?? [];
  return b.every((t, i) => Math.abs(Number(a[i]) - Number(t)) <= 0.5 * 10 ** -((t.split('.')[1] ?? '').length) + 1e-9);
}
const bruktAvvik = new Map();
let støy = 0;
let avrunding = 0;

// Samme tekst med tall som skiller seg med høyst én enhet i siste viste desimal.
// Brukes bare for vekter med desimaler, som v1 ikke tok imot (skjemaet godtok
// bare hele kilo). Der regnet v1 enkelte volum fra en allerede avrundet dose.
function næreTall(x, y) {
  const tall = /\d+(?:\.\d+)?/g;
  if (x.replace(tall, '#') !== y.replace(tall, '#')) return false;
  const a = x.match(tall) ?? [];
  const b = y.match(tall) ?? [];
  return a.every((t, i) => {
    if (t !== b[i] && Number(t) === Number(b[i])) return false;   // «00» mot «0» er ikke samme tall
    const d = Math.max((t.split('.')[1] ?? '').length, (b[i].split('.')[1] ?? '').length);
    return Math.abs(Number(t) - Number(b[i])) <= 10 ** -d + 1e-9;
  });
}

// Tittelen v2 skal vise for en v1-rad: v1-tittelen etter et eventuelt avvik i 'title'.
function forventetTittel(a) {
  const x = String(a.title ?? '');
  const av = avvik.find(av => av.felt.includes('title') && (!av.tittel || av.tittel.test(x)) && av.forvent(x, 'title') !== x);
  return norm(av ? av.forvent(x, 'title') : x, 'title');
}

// Figurer (normalverdier o.l.) kan stå i en annen rekkefølge og gruppering enn
// i v1; medikamentradene skal stå i samme rekkefølge. Radene sorteres derfor på
// (forventet) tittel før de sammenlignes felt for felt, og rekkefølgen av
// medikamentradene sjekkes for seg.
function ordne(fane, v1før, v2alle, hvor, pasient) {
  // Rader som er nye i v2 (avvik med nyRad), er ikke med i sammenligningen.
  const v2rader = v2alle.filter(b => {
    const av = avvik.find(av => av.nyRad && av.faner.includes(fane) && av.tittel.test(String(b.title)));
    if (av) bruktAvvik.set(av.id, (bruktAvvik.get(av.id) ?? 0) + 1);
    return !av;
  });
  // delRad kan returnere null: da gjelder ikke avviket for denne pasienten.
  const v1rader = v1før.flatMap(a => {
    for (const av of avvik.filter(av => av.delRad && av.tittel.test(String(a.title)))) {
      const deler = av.delRad(a, pasient);
      if (!deler) continue;
      bruktAvvik.set(av.id, (bruktAvvik.get(av.id) ?? 0) + 1);
      return deler;
    }
    return [a];
  });
  // fjernRad gjelder alle faner, eller bare fanene i `faner`.
  const fjernes = (av, a) => av.fjernRad && (!av.faner || av.faner.includes(fane)) && av.tittel.test(String(a.title));
  const fjernet = v1rader.filter(a => avvik.some(av => fjernes(av, a)));
  for (const a of fjernet) {
    const av = avvik.find(av => fjernes(av, a));
    bruktAvvik.set(av.id, (bruktAvvik.get(av.id) ?? 0) + 1);
  }
  const v1 = v1rader.filter(a => !fjernet.includes(a));
  const erMed = a => 'dose_volume' in a;
  assert.deepEqual(v2rader.filter(erMed).map(b => norm(b.title, 'title')), v1.filter(erMed).map(forventetTittel),
    `${hvor} ${fane}: medikamentrekkefølgen`);
  const sorter = (rader, tittel) => rader.map((r, i) => ({ r, t: tittel(r), i }))
    .sort((x, y) => (x.t < y.t ? -1 : x.t > y.t ? 1 : x.i - y.i)).map(x => x.r);
  return [sorter(v1, forventetTittel), sorter(v2rader, b => norm(b.title, 'title'))];
}

function sammenlign(fane, v1alle, v2alle, hvor, desimalvekt, pasient) {
  const [v1rader, v2rader] = ordne(fane, v1alle, v2alle, hvor, pasient);
  assert.equal(v2rader.length, v1rader.length, `${hvor} ${fane}: antall rader`);
  v1rader.forEach((a, i) => {
    const b = v2rader[i];
    for (const felt of FELT) {
      const x = norm(a[felt], felt);
      const y = norm(b[felt], felt);
      if (x === y) continue;
      if (flyttallsstøy(x) && !flyttallsstøy(y) && avrundetAv(x, y)) { støy++; continue; }
      if (desimalvekt && næreTall(x, y)) { avrunding++; continue; }
      const lik = z => z === y || (flyttallsstøy(z) && !flyttallsstøy(y) && avrundetAv(z, y));
      const av = avvik.find(av => av.felt.includes(felt) && (!av.tittel || av.tittel.test(String(a.title)))
        && (av.godta ? av.godta(x, y, felt, pasient) : lik(norm(av.forvent(String(a[felt] ?? ''), felt, pasient), felt))));
      if (av) { bruktAvvik.set(av.id, (bruktAvvik.get(av.id) ?? 0) + 1); continue; }
      assert.fail(`${hvor} ${fane} rad ${i + 1} «${a.title}» felt ${felt}:\n  v1: ${JSON.stringify(a[felt])}\n  v2: ${JSON.stringify(b[felt])}`);
    }
  });
}

function v2Faner(pasient) {
  const ut = {};
  for (const fane of faner) {
    ut[fane.id] = beregnFane(fane, pasient).blokker.flatMap(b => b.rader ?? []).map(somV1);
  }
  return ut;
}

// Vektestimatet er nytt (avvik vektestimat-vekststudien): aldrene er de samme som i v1,
// og hver alder har ett anslag, men tallet er ikke v1s. Faneinnholdet ved anslått vekt
// sammenlignes derfor med v1 regnet ut ved v2s anslag.
test('aldrene er de samme som i v1, og hver alder har ett vektanslag', () => {
  assert.deepEqual(aldere, V1_ALDERE);
  const v1Mnd = new Set();
  for (let v = 0; v <= 1000; v++) v1Mnd.add(v1Slider(v).months);
  assert.deepEqual([...v1Mnd].sort((a, b) => a - b), V1_ALDERE);
  for (const mnd of aldere) assert.ok(anslåttVekt(mnd) >= 2.5 && Number.isInteger(anslåttVekt(mnd) * 2), `${mnd} mnd`);
  bruktAvvik.set('vektestimat-vekststudien', 1);
});

test('alle faner: hver alder × anslått vekt og 1–150 kg og desimalvekter', () => {
  let n = 0;
  for (const mnd of V1_ALDERE) {
    const vekter = [null, ...HELE_KILO, ...DESIMALVEKTER];
    for (const vekt of vekter) {
      const v1vekt = vekt ?? anslåttVekt(mnd);   // som i v1: oppgitt vekt er tekst, anslått er tall (v2s anslag)
      const v1 = v1Faner(String(mnd), v1vekt, '');
      const p = lagPasient({ alderMnd: mnd, vekt: vekt ?? '', brann: '' });
      assert.deepEqual(p.feil, []);
      const v2 = v2Faner(p);
      assert.deepEqual(Object.keys(v2), Object.keys(v1));
      for (const fane of Object.keys(v1)) {
        const desimal = DESIMALVEKTER.includes(vekt) || !Number.isInteger(Number(v1vekt));
        sammenlign(fane, v1[fane], v2[fane], `${mnd} mnd, ${vekt ?? '~'} kg:`, desimal, p);
      }
      n++;
    }
  }
  assert.ok(n > 5000);
});

test('brannfanen: brannprosenter × vekter', () => {
  for (const vekt of [...HELE_KILO, ...DESIMALVEKTER]) {
    for (const brann of BRANN) {
      for (const mnd of [0, 36, 216]) {
        const v1 = v1Faner(String(mnd), vekt, brann).brann;
        const p = lagPasient({ alderMnd: mnd, vekt, brann });
        sammenlign('brann', v1, v2Faner(p).brann, `${mnd} mnd, ${vekt} kg, ${brann} %:`, DESIMALVEKTER.includes(vekt), p);
      }
    }
  }
});

test('hvert avvik i avvik.js er i bruk', () => {
  for (const av of avvik) {
    if (av.brukesIkkeAvRader) continue;
    assert.ok(bruktAvvik.get(av.id) > 0, `avviket «${av.id}» ble aldri brukt – fjern det eller rett det`);
  }
  console.log('Avvik brukt:', Object.fromEntries(bruktAvvik), '· flyttallsstøy i v1 erstattet:', støy,
    '· avrunding ved desimalvekt (±1 i siste siffer):', avrunding);
});
