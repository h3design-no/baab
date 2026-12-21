// Egenskaper som skal holde for alle medikamenter, aldre og vekter, uavhengig
// av hva v1 gjorde.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { medikamenter } from '../data/medikamenter.js';
import { aldere } from '../data/tabeller.js';
import { faner } from '../data/faner.js';
import { beregnDose, løsRegime } from '../motor/dose.js';
import { beregnFane } from '../motor/fane.js';
import { tolkMengde, tolkStyrke, TRINN } from '../motor/enheter.js';
import { lagPasient, tolkTall } from '../motor/pasient.js';
import { intervall } from '../motor/format.js';
import { defibrillering, defibrilleringJ } from '../motor/beregninger.js';

// 0,3–10 kg i steg på 0,1, deretter 0,5 til 50 og 1 til 200
const VEKTER = [];
for (let v = 3; v <= 100; v++) VEKTER.push(v / 10);
for (let v = 21; v <= 100; v++) VEKTER.push(v / 2);
for (let v = 51; v <= 200; v++) VEKTER.push(v);
// Desimalvekter der enhetsskiftet μg → mg → g ga flyttallsstøy (sugammadex, lidokain)
VEKTER.push(64.1, 66.7, 99.9, 142.9, 187.3);

const nær = (a, b, rel = 1e-9) => Math.abs(a - b) <= rel * Math.max(1, Math.abs(a), Math.abs(b));
const tallI = s => (s.replace(/,/g, '.').match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

test('medikamenter: dose, maks, volum og visning henger sammen', () => {
  let n = 0;
  for (const [id, med] of Object.entries(medikamenter)) {
    for (const rn of Object.keys(med.regimer)) {
      for (const alderMnd of aldere) {
        for (const vektKg of VEKTER) {
          const p = { alderMnd, vektKg };
          const rad = beregnDose(med, rn, p);
          const hvor = `${id}.${rn} ${alderMnd} mnd ${vektKg} kg`;
          for (const tekst of [rad.tittel, rad.dose, rad.volum, rad.perKg, ...(rad.grunnlag ?? [])]) {
            assert.doesNotMatch(String(tekst), /NaN|undefined|Infinity|null|\d[.,]\d{6,}/, hvor);
          }
          if (rad.underAldersgrense) continue;
          const r = løsRegime(med, rn, p);
          const dose = tolkMengde(r.dose);
          const maks = r.maks ? tolkMengde(r.maks).verdier[0] : Infinity;

          // dose = per kg × vekt (eller fast dose), med tak
          rad.doseGrunn.forEach((d, i) => {
            const forventet = Math.min(dose.perKg ? dose.verdier[i] * vektKg : dose.verdier[i], maks);
            assert.ok(nær(d, forventet), `${hvor}: dose ${d} ≠ ${forventet}`);
            assert.ok(d <= maks, `${hvor}: over maks`);
          });
          if (rad.doseGrunn.length === 2) assert.ok(rad.doseGrunn[0] <= rad.doseGrunn[1], `${hvor}: lav > høy`);

          // volum × styrke = dose
          if (r.styrke) {
            const s = tolkStyrke(r.styrke);
            rad.volumMl.forEach((ml, i) => {
              assert.ok(nær(ml * s.verdi * 10 ** s.skift, rad.doseGrunn[i]), `${hvor}: volum × styrke ≠ dose`);
            });
            // Vist volum: høyst 5 % fra det utregnede (pluss dødvolum), eller så nær som
            // 2 desimaler kan vise det. Aldri 0 for en dose over 0. Under 0,1 ml: «fortynn».
            const dv = r.dodvolum ? tolkMengde(r.dodvolum).verdier[0] / 1000 : 0;
            const deler = rad.volum.replace(/ ml$/, '').split(' - ');
            // To like ender vises som ett tall (se intervall og volum i motor/format.js).
            assert.ok(deler.length === rad.volumMl.length || deler.length === 1, `${hvor}: antall volum`);
            rad.volumMl.forEach((ml, i) => {
              const tekst = deler[Math.min(i, deler.length - 1)];
              const rå = ml + dv;
              if (tekst === '< 0,01') { assert.ok(rå < 0.005, `${hvor}: «< 0,01» for ${rå}`); return; }
              const v = Number(tekst.replace(',', '.'));
              assert.ok(v > 0, `${hvor}: vist volum ${tekst}`);
              assert.ok(Math.abs(v - rå) <= Math.max(0.05 * rå, 0.005) + 1e-9, `${hvor}: vist volum ${v} for ${rå}`);
              // Ved maksdosen gir det viste volumet aldri mer enn maks.
              if (rad.doseGrunn[i] === maks) assert.ok((v - dv) * s.verdi * 10 ** s.skift <= maks * (1 + 1e-9), `${hvor}: ${v} ml gir mer enn maks`);
            });
            assert.equal(rad.fortynn, rad.volumMl.some(ml => ml + dv < 0.1), `${hvor}: fortynn`);
          }

          // Vist dose ligger innenfor avrundingen (2 desimaler i vist enhet)
          const enheter = TRINN[dose.type];
          const m = rad.dose.replace(/,/g, '.').match(/^([\d.]+)(?: - ([\d.]+))? (\S+)$/);
          assert.ok(m, `${hvor}: uventet doseformat «${rad.dose}»`);
          const trinn = enheter.indexOf(m[3]);
          assert.ok(trinn >= 0, `${hvor}: ukjent enhet «${m[3]}»`);
          const visteGrunn = [m[1], m[2]].filter(Boolean).map(Number).map(x => x * 1000 ** trinn);
          assert.ok(!/^(\S+) - \1 /.test(rad.dose) && !/^(\S+) - \1 /.test(rad.volum ?? ''), `${hvor}: like ender «${rad.dose}» «${rad.volum}»`);
          rad.doseGrunn.forEach((_, i) => {
            const x = visteGrunn[Math.min(i, visteGrunn.length - 1)];
            assert.ok(Math.abs(x - rad.doseGrunn[i]) <= 0.005 * 1000 ** trinn + 1e-9, `${hvor}: vist dose ${x} ≠ ${rad.doseGrunn[i]}`);
          });
          n++;
        }
      }
    }
  }
  assert.ok(n > 100000);
});

test('alle faner: ingen NaN/undefined for noen alder, vekt eller brannprosent', () => {
  for (const alderMnd of aldere) {
    for (const vekt of ['', '2,5', '2.6', '3', '12,5', '30', '33', '70', '200']) {
      for (const brann of ['', '5', '25', '100']) {
        const p = lagPasient({ alderMnd, vekt, brann });
        assert.deepEqual(p.feil, [], `${alderMnd} mnd ${vekt} kg ${brann} %`);
        for (const fane of faner) {
          const tekst = beregnFane(fane, p).blokker.flatMap(b => b.rader ?? [])
            .map(r => [r.tittel, r.verdi, r.dose, r.volum, r.perKg, ...(r.grunnlag ?? [])].filter(x => x !== undefined).join(' | ')).join('\n');
          assert.doesNotMatch(tekst, /NaN|undefined|Infinity|"null"|\d\.\d{6,}/, `${fane.id} ${alderMnd} mnd ${vekt} kg ${brann} %`);
        }
      }
    }
  }
});

test('grunnlag: hver figur som er regnet ut eller slått opp, viser grunnlaget', () => {
  const faste = new Set(['5 innblåsninger', 'Frekvens']);   // HLR: faste tall, ikke beregnet
  for (const alderMnd of aldere) {
    const p = lagPasient({ alderMnd, vekt: '', brann: '20' });
    for (const fane of faner) {
      for (const r of beregnFane(fane, p).blokker.flatMap(b => b.rader ?? [])) {
        if ('verdi' in r && faste.has(r.tittel)) continue;
        assert.ok(Array.isArray(r.grunnlag) && (r.grunnlag.length > 0 || !('verdi' in r)),
          `${fane.id} «${r.tittel}» mangler grunnlag`);
        for (const linje of r.grunnlag) assert.ok(typeof linje === 'string' && linje.length > 0);
      }
    }
  }
});

test('pasient: tolkning og grenser for vekt og brannskade', () => {
  assert.equal(tolkTall('12,5'), 12.5);
  assert.equal(tolkTall(' 12.5 '), 12.5);
  assert.equal(tolkTall(''), null);
  assert.ok(Number.isNaN(tolkTall('12,5,1')));
  assert.ok(Number.isNaN(tolkTall('-3')));
  assert.ok(Number.isNaN(tolkTall('1e2')));

  const anslått = lagPasient({ alderMnd: 36 });
  assert.equal(anslått.vektKg, 15);
  assert.equal(anslått.vektAnslått, true);
  assert.deepEqual(anslått.feil, []);

  assert.equal(lagPasient({ alderMnd: 36, vekt: '16' }).vektAnslått, false);
  assert.ok(lagPasient({ alderMnd: 36, vekt: '0,2' }).feil.length);
  assert.match(lagPasient({ alderMnd: 0, vekt: '2,4' }).feil[0], /dekker ikke premature/);
  assert.deepEqual(lagPasient({ alderMnd: 0, vekt: '2,5' }).feil, []);
  assert.match(lagPasient({ alderMnd: 0 }).advarsler.join(), /Nyfødt/, 'nyfødt gir merknad');
  assert.equal(lagPasient({ alderMnd: 1 }).advarsler.length, 0);
  assert.match(lagPasient({ alderMnd: 216, vekt: '101' }).advarsler.join(), /Over 100 kg/);
  assert.doesNotMatch(lagPasient({ alderMnd: 216, vekt: '100' }).advarsler.join(), /Over 100 kg/);
  assert.ok(lagPasient({ alderMnd: 36, vekt: '201' }).feil.length);
  assert.ok(lagPasient({ alderMnd: 36, vekt: 'abc' }).feil.length);
  assert.ok(lagPasient({ alderMnd: 37 }).feil.length, 'ugyldig alderstrinn');
  assert.ok(lagPasient({ alderMnd: 36, brann: '101' }).feil.length);
  assert.equal(lagPasient({ alderMnd: 36, vekt: '90' }).advarsler.length, 1, 'stort avvik fra anslått vekt gir advarsel');
  assert.equal(lagPasient({ alderMnd: 36, vekt: '18' }).advarsler.length, 0);
});

test('defibrillering: hele joule, høyst 200 J', () => {
  for (let v = 0.5; v <= 150; v = Math.round((v + 0.1) * 10) / 10) {
    const p = lagPasient({ alderMnd: 36, vekt: String(v) });
    const j = defibrilleringJ(p);
    assert.equal(defibrillering(p)[0].verdi, `${j} J`, `${v} kg`);
    assert.ok(Number.isInteger(j) && j <= 200 && j >= Math.min(200, Math.floor(4 * v)), `${v} kg: ${j} J`);
  }
});

test('format: intervall med ulike enheter viser det laveste i det høyestes enhet', () => {
  assert.equal(intervall([{ num: 700, enhet: 'μg' }, { num: 1, enhet: 'mg' }]), '0,7 - 1 mg');
  assert.equal(intervall([{ num: 256.4, enhet: 'mg' }, { num: 1.03, enhet: 'g' }]), '0,2564 - 1,03 g');
  assert.equal(intervall([{ num: 1, enhet: 'μg' }, { num: 1, enhet: 'g' }]), '0,000001 - 1 g');
  assert.equal(intervall([{ num: 400, enhet: 'mg' }, { num: 400, enhet: 'mg' }]), '400 mg');
});
