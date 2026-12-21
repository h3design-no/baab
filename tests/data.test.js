// Validering av datafilene i data/. Fanger skrivefeil før de blir feildoser.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { medikamenter, fasteRader, grupper } from '../data/medikamenter.js';
import { preparater } from '../data/preparater.js';
import { FORMER } from '../motor/preparater.js';
import * as tabeller from '../data/tabeller.js';
import { faner } from '../data/faner.js';
import { BEREGNINGER } from '../motor/beregninger.js';
import { FELT, beregnDose } from '../motor/dose.js';
import { GRENSER, sjekkBånd } from '../motor/grenser.js';
import { slåOpp } from '../motor/fane.js';
import { tolkMengde, tolkStyrke } from '../motor/enheter.js';

const KLASSER = ['default', 'opioid', 'sedative', 'nmbd', 'antinmbd', 'vaso', 'benzo', 'antimuscarinic', 'local'];
const TILLATTE_TAGGER = ['br', 'b', 'i'];
const BÅNDFELT = Object.keys(GRENSER);

function sjekkInfo(tekst, hvor) {
  assert.equal(typeof tekst, 'string', `${hvor}: info må være tekst`);
  assert.doesNotMatch(tekst, /^\s*test\b|dialog text|<h\d/i, `${hvor}: plassholdertekst i info`);
  for (const [, tagg] of tekst.matchAll(/<\/?([a-z0-9]+)[^>]*>/gi)) {
    assert.ok(TILLATTE_TAGGER.includes(tagg.toLowerCase()), `${hvor}: taggen <${tagg}> er ikke tillatt i info`);
  }
}

test('medikamenter: bare kjente felt, gyldige enheter og klasser', () => {
  for (const [id, med] of Object.entries(medikamenter)) {
    for (const k of Object.keys(med)) assert.ok([...FELT, 'regimer', 'gruppe'].includes(k), `${id}: ukjent felt «${k}»`);
    assert.ok(med.regimer && Object.keys(med.regimer).length, `${id}: mangler regimer`);
    for (const [rn, r] of Object.entries(med.regimer)) {
      const hvor = `${id}.${rn}`;
      for (const k of Object.keys(r)) assert.ok([...FELT, 'etterAlder', 'etterVekt'].includes(k), `${hvor}: ukjent felt «${k}»`);
      assert.ok(!(r.etterAlder && r.etterVekt), `${hvor}: bruk enten etterAlder eller etterVekt`);
      const bånd = r.etterAlder ?? r.etterVekt ?? [];
      if (bånd.length) {
        sjekkBånd(bånd);
        const slag = r.etterAlder ? /Mnd|År/ : /Kg/;
        for (const b of bånd) {
          for (const k of Object.keys(b)) {
            assert.ok([...FELT, ...BÅNDFELT].includes(k), `${hvor}: ukjent felt «${k}» i bånd`);
            if (BÅNDFELT.includes(k)) assert.match(k, slag, `${hvor}: feil slags grense «${k}»`);
          }
        }
      }
      for (const variant of bånd.length ? bånd : [r]) {
        const felt = { ...med, ...r, ...variant };
        assert.ok(felt.navn, `${hvor}: mangler navn`);
        assert.ok(KLASSER.includes(felt.klasse ?? 'default'), `${hvor}: ukjent klasse «${felt.klasse}»`);
        tolkMengde(felt.dose);
        if (felt.maks) tolkMengde(felt.maks);
        if (felt.styrke) tolkStyrke(felt.styrke);
        if (felt.dodvolum) assert.equal(tolkMengde(felt.dodvolum).type, 'volum', `${hvor}: dødvolum må være ml`);
        if (felt.volumDesimaler !== undefined) assert.ok([0, 1, 2].includes(felt.volumDesimaler), `${hvor}: volumDesimaler`);
        sjekkInfo(felt.info ?? '', hvor);
      }
    }
  }
});

test('medikamenter: hvert regime kan regnes ut for alle aldre og vekter', () => {
  for (const [id, med] of Object.entries(medikamenter)) {
    for (const rn of Object.keys(med.regimer)) {
      for (const alderMnd of tabeller.aldere) {
        for (const vektKg of [0.3, 1, 5, 7.5, 25, 30, 70, 200]) beregnDose(med, rn, { alderMnd, vektKg });
      }
    }
  }
});

test('faste rader: gyldige bånd, klasser og info', () => {
  for (const [id, rad] of Object.entries(fasteRader)) {
    for (const k of Object.keys(rad)) assert.ok(['tittel', 'klasse', 'info', 'kolonner', 'etterAlder', 'etterVekt', 'instruks', 'gruppe', 'preparaterFra'].includes(k), `${id}: ukjent felt «${k}»`);
    assert.ok(KLASSER.includes(rad.klasse ?? 'default'), `${id}: ukjent klasse`);
    sjekkInfo(rad.info ?? '', id);
    assert.ok(rad.gruppe === undefined || grupper.includes(rad.gruppe), `${id}: ukjent gruppe «${rad.gruppe}»`);
    assert.ok(rad.preparaterFra === undefined || medikamenter[rad.preparaterFra], `${id}: preparaterFra «${rad.preparaterFra}» finnes ikke`);
    const bånd = rad.etterAlder ?? rad.etterVekt;
    if (bånd) {
      sjekkBånd(bånd);
      for (const b of bånd) assert.equal(b.kolonner?.length, 3, `${id}: hvert bånd trenger 3 kolonner`);
    } else {
      assert.equal(rad.kolonner?.length, 3, `${id}: trenger 3 kolonner`);
    }
  }
});

test('tabeller: alle båndlister er gyldige', () => {
  let n = 0;
  for (const [navn, verdi] of Object.entries(tabeller)) {
    if (Array.isArray(verdi) && verdi.some(b => b && typeof b === 'object' && BÅNDFELT.some(k => k in b))) {
      assert.doesNotThrow(() => sjekkBånd(verdi), `tabeller.${navn}`);
      n++;
    }
  }
  assert.ok(n >= 9);
  for (const mnd of tabeller.aldere) assert.ok(tabeller.vektEstimat[mnd] > 0, `vektestimat for ${mnd} mnd`);
  assert.deepEqual(Object.keys(tabeller.vektEstimat).map(Number), tabeller.aldere, 'vektestimat har de samme aldrene som aldere');
});

test('faner: hver rad finnes og hører til riktig blokktype; ingen navn i flere registre', () => {
  for (const id of Object.keys(fasteRader)) assert.ok(!medikamenter[id] && !BEREGNINGER[id], `«${id}» finnes i flere registre`);
  for (const id of Object.keys(BEREGNINGER)) assert.ok(!medikamenter[id], `«${id}» finnes i flere registre`);

  const brukt = new Set();
  for (const fane of faner) {
    for (const blokk of fane.blokker) {
      for (const navn of blokk.rader ?? []) {
        const o = slåOpp(navn);
        assert.equal(o.type, blokk.type, `${fane.id}: «${navn}» hører ikke hjemme i en «${blokk.type}»-blokk`);
        if (o.slag === 'medikament') {
          assert.ok(medikamenter[o.id].regimer[o.regime], `${fane.id}: «${navn}» – regimet finnes ikke`);
          brukt.add(`${o.id}.${o.regime}`);
        }
      }
    }
  }
  for (const [id, med] of Object.entries(medikamenter)) {
    for (const rn of Object.keys(med.regimer)) assert.ok(brukt.has(`${id}.${rn}`), `${id}.${rn} vises ikke i noen fane`);
  }
});

test('medikamenter: hvert medikament har en kjent gruppe, og hver gruppe er i bruk', () => {
  for (const [id, med] of Object.entries(medikamenter)) {
    assert.ok(grupper.includes(med.gruppe), `${id}: ukjent eller manglende gruppe «${med.gruppe}»`);
  }
  for (const g of grupper) assert.ok(Object.values(medikamenter).some(m => m.gruppe === g), `gruppen «${g}» er tom`);
  assert.equal(new Set(grupper).size, grupper.length, 'gruppenavn to ganger');
});

test('preparater: hvert medikament har ATC-kode og gyldige preparater, og alle former er kjente', () => {
  assert.deepEqual(Object.keys(preparater).sort(), Object.keys(medikamenter).sort(), 'data/preparater.js og data/medikamenter.js har ulike nøkler');
  for (const [id, d] of Object.entries(preparater)) {
    for (const k of Object.keys(d)) assert.ok(['atc', 'utelatt', 'preparater'].includes(k), `${id}: ukjent felt «${k}»`);
    for (const a of [d.atc].flat()) assert.match(a ?? '', /^[A-Z]\d\d[A-Z]{2}\d\d$/, `${id}: ugyldig ATC-kode «${a}»`);
    const sett = new Set();
    for (const p of d.preparater) {
      for (const k of Object.keys(p)) assert.ok(['navn', 'former', 'styrker', 'kilde', 'utgått'].includes(k), `${id} ${p.navn}: ukjent felt «${k}»`);
      for (const s of p.styrker ?? []) {
        // per ml (sammenlignes med radens styrke), per penn (enhetsdose) eller kombinasjon («0,5/2,5 mg/ml»,
        // «10 mg/ml + 5 μg/ml»)
        const perMl = x => { try { return tolkStyrke(x); } catch { return false; } };
        const gyldig = /^\d+(,\d+)? (μg|mg)\/penn$/.test(s) || /^[\d,]+\/[\d,]+ (μg|mg)\/ml$/.test(s)
          || s.split(' + ').every(perMl);
        assert.ok(gyldig, `${id} ${p.navn}: ugyldig styrke «${s}»`);
      }
      assert.ok(p.utgått === undefined || (p.utgått === true && p.kilde), `${id} ${p.navn}: utgått: true krever kilde`);
      assert.ok(p.navn?.trim(), `${id}: preparat uten navn`);
      assert.ok(!sett.has(p.navn.toLowerCase()), `${id}: ${p.navn} står to ganger`);
      sett.add(p.navn.toLowerCase());
      assert.ok(p.former?.length, `${id} ${p.navn}: mangler former`);
      for (const f of p.former) assert.ok(f in FORMER, `${id} ${p.navn}: ukjent form «${f}»`);
      assert.ok(p.kilde === undefined || p.kilde.trim(), `${id} ${p.navn}: tom kilde`);
      assert.ok(!(d.utelatt ?? []).some(u => u.toLowerCase() === p.navn.toLowerCase()), `${id} ${p.navn}: både utelatt og med`);
    }
  }
  for (const [id, med] of Object.entries(medikamenter)) {
    for (const [rn, r] of Object.entries(med.regimer)) {
      const form = r.form ?? med.form;
      assert.ok(form === undefined || form in FORMER, `${id}.${rn}: ukjent form «${form}»`);
    }
  }
});

test('faner: kjente blokktyper og bare tillatte tagger i punktlister', () => {
  const TYPER = ['tall', 'tabell', 'overskrift', 'utvikling', 'varsel', 'merknad', 'steg', 'liste', 'kilde'];
  for (const fane of faner) {
    assert.ok(fane.id && fane.navn, 'fane mangler id eller navn');
    for (const b of fane.blokker) {
      assert.ok(TYPER.includes(b.type), `${fane.id}: ukjent blokktype «${b.type}»`);
      for (const p of b.punkter ?? []) sjekkInfo(p, `${fane.id} liste`);
    }
  }
});

test('hver klasse har farge i css/app.css', { skip: !exists('css/app.css') }, () => {
  const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
  for (const k of KLASSER) assert.match(css, new RegExp(`\\.k-${k}\\b`), `css mangler .k-${k}`);
});

function exists(sti) {
  try { readFileSync(new URL(`../${sti}`, import.meta.url)); return true; } catch { return false; }
}

// Feil som tidligere ville gitt en stille feildose (kvalitetskontroll K22, K24).
test('validering: tvetydige eller tomme felt i et regime avvises', () => {
  const p = { alderMnd: 1, vektKg: 5 };
  const med = r => ({ navn: 'Test', styrke: '1 mg/ml', regimer: { standard: { dose: '1 mg/kg', ...r } } });
  assert.doesNotThrow(() => beregnDose(med({ dodvolum: '0,1 ml', minAlderMnd: 6, maks: '5 mg' }), 'standard', p));
  for (const r of [
    { dodvolum: '0,1 ml/kg' }, { dodvolum: '0,1–0,9 ml' }, { dodvolum: '0,1 mg' }, { dodvolum: '' },
    { minAlderMnd: '6 mnd' }, { minAlderMnd: 6.5 }, { minAlderMnd: -1 },
    { maks: '' }, { maks: ' ' }, { styrke: '' }, { volumDesimaler: 3 },
  ]) {
    assert.throws(() => beregnDose(med(r), 'standard', p), undefined, JSON.stringify(r));
  }
});

test('validering: to like grenser i en båndliste avvises, unntatt «under x» rett før «opptil x»', () => {
  assert.ok(sjekkBånd([{ underKg: 30 }, { opptilKg: 30 }, {}]));
  assert.throws(() => sjekkBånd([{ opptilKg: 30 }, { opptilKg: 30 }, {}]));
  assert.throws(() => sjekkBånd([{ underKg: 30 }, { underKg: 30 }, {}]));
  assert.throws(() => sjekkBånd([{ opptilKg: 30 }, { underKg: 30 }, {}]));
  assert.throws(() => sjekkBånd([{ opptilÅr: 1 }, { opptilMnd: 12 }, {}]));
});

test('preparater: annen styrke enn raden merkes, enhetsdoser hører til autoinjektor', async () => {
  const { preparatlinjer } = await import('../motor/preparater.js');
  const { beregnRader } = await import('../motor/fane.js');
  const [spinal, vanlig, kombi, tablett] = preparatlinjer([
    { navn: 'Marcain Spinal', former: ['injeksjon'], styrker: ['5 mg/ml'] },
    { navn: 'Marcain', former: ['injeksjon'], styrker: ['2,5 mg/ml', '5 mg/ml'] },
    { navn: 'Kombi', former: ['injeksjon'], styrker: ['0,5/2,5 mg/ml'] },
    { navn: 'Tablett', former: ['tabletter'] },
  ], 'injeksjon', '2,5 mg/ml');
  assert.equal(spinal.annenStyrke, '5 mg/ml');
  assert.deepEqual([vanlig.annenStyrke, vanlig.ogsåStyrker], ['', '5 mg/ml']);
  assert.deepEqual([kombi.annenStyrke, kombi.ogsåStyrker], ['', '']);
  assert.equal(preparatlinjer([{ navn: 'X', former: ['injeksjon'], styrker: ['100 μg/ml'] }], 'injeksjon', '0,1 mg/ml')[0].annenStyrke, '', 'μg/ml og mg/ml sammenlignes');
  assert.deepEqual([tablett.merknad, tablett.annenStyrke], ['finnes bare som tabletter', '']);
  // Lidokain med adrenalin: lidokaindelen sammenlignes med radens styrke.
  const [ti, tjue] = preparatlinjer([
    { navn: 'Med adr 10', former: ['injeksjon'], styrker: ['10 mg/ml + 5 μg/ml'] },
    { navn: 'Med adr 20', former: ['injeksjon'], styrker: ['20 mg/ml + 5 μg/ml'] },
  ], 'injeksjon', '10 mg/ml');
  assert.deepEqual([ti.annenStyrke, tjue.annenStyrke], ['', '20 mg/ml + 5 μg/ml']);
  const { styrkerFra } = await import('../verktoy/preparater.mjs');
  assert.deepEqual(styrkerFra('inj, oppl 10 mg/ml/5 mikrog/ml'), ['10 mg/ml + 5 μg/ml']);
  assert.deepEqual(styrkerFra('inj, oppl 1 % w/v/0,005 mg/ml'), ['10 mg/ml + 5 μg/ml']);
  assert.deepEqual(styrkerFra('inj, oppl 0,5 mg/ml/2,5 mg/ml'), ['0,5/2,5 mg/ml']);

  const p = { alderMnd: 60, vektKg: 20, brannPst: 0 };
  const navn = n => beregnRader(n, p)[0].preparater.map(x => x.navn);
  assert.ok(navn('adrenalinAutoinjektor').includes('EpiPen'));
  for (const r of ['adrenalin', 'adrenalin.stans', 'adrenalin.anafylaksiIm']) assert.ok(!navn(r).includes('EpiPen'), r);
  const nacl = beregnRader('nacl', p)[0].preparater.find(x => x.navn === 'Addex-Natriumklorid');
  assert.equal(nacl.ogsåStyrker, '4 mmol/ml');
});
