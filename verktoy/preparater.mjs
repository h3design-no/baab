// Preparatnavn fra FEST (Direktoratet for medisinske produkter) → data/preparater.js.
//
//   node verktoy/preparater.mjs [fest251.xml]           sammenligner og skriver ut forskjellene
//   node verktoy/preparater.mjs [fest251.xml] --skriv   oppdaterer data/preparater.js fra FEST
//   node verktoy/preparater.mjs [fest251.xml] --atc     foreslår ATC-kode for medikamenter uten
//
// Uten filnavn lastes FEST ned (offentlig, oppdateres 1. og 15. hver måned):
// https://www.dmp.no/om-oss/distribusjon-av-legemiddeldata/fest/nedlasting-av-fest-og-safest
//
// --skriv beholder ATC-kodene, navn lagt inn for hånd (med kilde, evt. utgått: true) og navn som er
// utelatt med vilje (utelatt), og erstatter resten med det FEST har nå. Se over
// endringene med «git diff data/preparater.js» før de committes.
//
// FEST-formene oversettes til de korte formnavnene i motor/preparater.js (FORMER).
// Former uten oversettelse skrives ut, så OVERSETT under kan utvides.

import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

import { medikamenter } from '../data/medikamenter.js';
import { preparater as data } from '../data/preparater.js';
import { FORMER } from '../motor/preparater.js';

const ROT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FEST_URL = 'https://www.dmp.no/globalassets/documents/om-oss/distribusjon-av-legemiddeldata/fest/festfiler/fest251.zip';

// FEST «LegemiddelformKort» → formnavn (nøkkel i FORMER). Første treff gjelder.
const OVERSETT = [
  [/sublingval/i, 'sublingvaltabletter'],
  [/munnsmeltende film/i, 'smeltefilm'],
  [/injeksjon|infusjon/i, 'injeksjon'],
  [/tablett|drasjé/i, 'tabletter'],
  [/kapsel/i, 'kapsler'],
  [/mikstur|sirup|oral(e)? (oppløsning|suspensjon|dråper)|dråper, oppløsning|granulat|pulver til oral/i, 'mikstur'],
  [/stikkpille|rektal/i, 'stikkpiller'],
  [/nesespray|nasal/i, 'nesespray'],
  [/inhalasjon|forstøver/i, 'inhalasjon'],
  [/munnvann|munnpasta|munnspray|munnhule/i, 'munnhulepreparat'],
  [/^spray/i, 'spray'],
  [/plaster/i, 'plaster'],
  [/krem|salve|gel|liniment|kutan/i, 'krem/salve'],
  [/øyedråper|øyesalve|øre/i, 'øye-/øredråper'],
];

function hentFest(sti) {
  if (sti) return readFileSync(sti, 'utf8');
  const zip = join(mkdtempSync(join(tmpdir(), 'fest-')), 'fest251.zip');
  console.error(`Laster ned ${FEST_URL} …`);
  execFileSync('curl', ['-sSfLo', zip, FEST_URL]);
  return execFileSync('unzip', ['-p', zip], { maxBuffer: 1 << 30, encoding: 'utf8' });
}

const lik = (a, b) => a.toLocaleLowerCase('nb') === b.toLocaleLowerCase('nb');
const store = t => (t.match(/\p{Lu}/gu) ?? []).length;

// ATC → { virkestoff, preparater: Map(varenavn → Set(form)) }. Bare aktive oppføringer.
// Samme navn med ulik skrivemåte («Ketamin abcur» / «Ketamin Abcur») slås sammen.
function lesFest(xml) {
  const atc = new Map();
  const ukjente = new Map();   // FEST-form → ATC-koder den står på
  for (const [blokk] of xml.matchAll(/<OppfLegemiddelMerkevare>[\s\S]*?<\/OppfLegemiddelMerkevare>/g)) {
    if (!/<Status V="A"/.test(blokk)) continue;
    const kode = blokk.match(/<Atc V="([^"]+)"[^>]*DN="([^"]*)"/);
    const navn = blokk.match(/<Varenavn>([^<]+)<\/Varenavn>/)?.[1]?.trim();
    const festForm = blokk.match(/<LegemiddelformKort [^>]*DN="([^"]*)"/)?.[1];
    if (!kode || !navn || !festForm) continue;
    const form = OVERSETT.find(([re]) => re.test(festForm))?.[1];
    if (!form) ukjente.set(festForm, new Set([...(ukjente.get(festForm) ?? []), kode[1]]));
    if (!atc.has(kode[1])) atc.set(kode[1], { virkestoff: kode[2], preparater: new Map() });
    const p = atc.get(kode[1]).preparater;
    const forrige = [...p.keys()].find(n => lik(n, navn));
    const former = new Set([...(forrige ? p.get(forrige) : []), form ?? `?${festForm}`]);
    if (forrige) p.delete(forrige);
    p.set(forrige && store(forrige) >= store(navn) ? forrige : navn, former);
  }
  return { atc, ukjente };
}

const liste = v => (Array.isArray(v) ? v : v ? [v] : []);
const sorter = s => [...s].sort((a, b) => a.localeCompare(b, 'nb'));

// Det FEST har for et medikament: Map(navn → [former]), uten utelatte navn.
function festFor(id, atc) {
  const ut = new Map();
  for (const k of liste(data[id]?.atc)) {
    for (const [n, f] of atc.get(k)?.preparater ?? []) {
      if ((data[id].utelatt ?? []).some(u => lik(u, n))) continue;
      const forrige = [...ut.keys()].find(m => lik(m, n));
      const former = sorter(new Set([...(forrige ? ut.get(forrige) : []), ...f]));
      if (forrige) ut.delete(forrige);
      ut.set(forrige && store(forrige) >= store(n) ? forrige : n, former);
    }
  }
  return ut;
}

function sammenlign(atc) {
  let antall = 0;
  for (const id of Object.keys(medikamenter)) {
    const koder = liste(data[id]?.atc);
    if (!koder.length) { console.log(`\n${id}: mangler atc i data/preparater.js`); continue; }
    for (const k of koder) if (!atc.has(k)) console.log(`\n${id}: ATC ${k} finnes ikke i FEST`);
    const fest = festFor(id, atc);
    const har = data[id].preparater ?? [];
    const nye = sorter(fest.keys()).filter(n => !har.some(p => lik(p.navn, n)));
    const borte = har.filter(p => !p.kilde && ![...fest.keys()].some(n => lik(n, p.navn))).map(p => p.navn);
    const tilbake = har.filter(p => p.utgått && [...fest.keys()].some(n => lik(n, p.navn))).map(p => p.navn);
    const endret = har.filter(p => fest.has(p.navn) && fest.get(p.navn).join() !== sorter(p.former).join());
    if (!nye.length && !borte.length && !endret.length && !tilbake.length) continue;
    antall++;
    console.log(`\n${id} (${koder.join(', ')}):`);
    for (const n of nye) console.log(`  + ${n} [${fest.get(n).join(', ')}]`);
    for (const n of borte) console.log(`  - ${n} finnes ikke lenger i FEST (gi den kilde: '…' for å beholde den)`);
    for (const p of endret) console.log(`  ~ ${p.navn}: [${p.former.join(', ')}] → [${fest.get(p.navn).join(', ')}]`);
    for (const n of tilbake) console.log(`  ! ${n} er merket utgått, men finnes i FEST igjen`);
  }
  console.log(`\n${antall ? `${antall} medikamenter har forskjeller fra FEST. Oppdater med --skriv.` : 'data/preparater.js stemmer med FEST.'}`);
}

const js = v => (typeof v === 'string' ? `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'` : `[${v.map(js).join(', ')}]`);

function skriv(atc) {
  const fil = join(ROT, 'data/preparater.js');
  const tekst = readFileSync(fil, 'utf8');
  const hode = tekst.slice(0, tekst.indexOf('export const preparater'));
  const blokker = Object.keys(medikamenter).map(id => {
    const d = data[id] ?? {};
    const manuelle = (d.preparater ?? []).filter(p => p.kilde);
    const alle = [
      ...[...festFor(id, atc)].filter(([n]) => !manuelle.some(p => lik(p.navn, n))).map(([navn, former]) => ({ navn, former })),
      ...manuelle,
    ].sort((a, b) => a.navn.localeCompare(b.navn, 'nb'));
    const linjer = [`  ${id}: {`];
    if (d.atc) linjer.push(`    atc: ${js(d.atc)},`);
    if (d.utelatt?.length) linjer.push(`    utelatt: ${js(d.utelatt)},`);
    linjer.push('    preparater: [');
    for (const p of alle) {
      linjer.push(`      { navn: ${js(p.navn)}, former: ${js(p.former)}${p.kilde ? `, kilde: ${js(p.kilde)}` : ''}${p.utgått ? ', utgått: true' : ''} },`);
    }
    linjer.push('    ],', '  },');
    return linjer.join('\n');
  });
  writeFileSync(fil, `${hode}export const preparater = {\n${blokker.join('\n')}\n};\n`);
  console.log('Skrev data/preparater.js. Se over endringene: git diff data/preparater.js');
}

function foreslåAtc(atc) {
  for (const [id, med] of Object.entries(medikamenter)) {
    if (data[id]?.atc) continue;
    const stamme = med.navn.toLocaleLowerCase('nb').split(/[ /-]/)[0];
    const treff = [...atc].filter(([, a]) => a.virkestoff.toLocaleLowerCase('nb').includes(stamme));
    console.log(`${id}: ${treff.map(([k, a]) => `${k} ${a.virkestoff}`).join(' | ') || 'ingen treff'}`);
  }
}

const args = process.argv.slice(2);
const { atc, ukjente } = lesFest(hentFest(args.find(a => !a.startsWith('--'))));
if (args.includes('--atc')) foreslåAtc(atc);
else if (args.includes('--skriv')) skriv(atc);
else sammenlign(atc);

const våre = new Set(Object.values(data).flatMap(d => liste(d.atc)));
const uoversatt = [...ukjente].filter(([, koder]) => [...koder].some(k => våre.has(k))).map(([f]) => f);
if (uoversatt.length) console.log(`\nFEST-former uten oversettelse (utvid OVERSETT): ${uoversatt.join(' | ')}`);
const ukjentForm = Object.entries(data).flatMap(([id, d]) => (d.preparater ?? [])
  .flatMap(p => p.former.filter(f => !(f in FORMER)).map(f => `${id}: ${p.navn} «${f}»`)));
if (ukjentForm.length) console.log(`\nFormer motor/preparater.js ikke kjenner: ${ukjentForm.join(', ')}`);
