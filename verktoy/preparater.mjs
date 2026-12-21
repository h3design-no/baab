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
//
// For injeksjoner leses styrken fra FEST («NavnFormStyrke»: «Marcain Spinal inj,
// oppl 5 mg/ml») og lagres per ml («10 mg/2 ml» → '5 mg/ml', «10 % w/v» →
// '100 mg/ml') eller per enhetsdose ('300 μg/penn'). Mengder uten volum (pulver,
// «40 mg») lagres ikke: styrken avhenger da av hvordan det løses opp.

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

// «… inj, oppl 10 mg/2 ml» → ['5 mg/ml']. Se øverst.
const DESIMAL = t => Number(t.replace(',', '.'));
const komma = n => String(parseFloat(n.toFixed(6))).replace('.', ',');
// Enheten FEST bruker beholdes (mikrog → μg), men g regnes om til mg.
const ENHET = { mikrog: ['μg', 1], mg: ['mg', 1], g: ['mg', 1000], mmol: ['mmol', 1] };
export function styrkerFra(tekst) {
  // Kombinasjonspreparat («0,5 mg/ml/2,5 mg/ml»): én styrke per virkestoff, lagres
  // samlet («0,5/2,5 mg/ml») og sammenlignes ikke med radens styrke.
  const kombi = tekst.match(/(\d+(?:,\d+)?)\s*(mg|mikrog)\/ml\/(\d+(?:,\d+)?)\s*\2\/ml/);
  if (kombi) return [`${kombi[1]}/${kombi[3]} ${ENHET[kombi[2]][0]}/ml`];
  // Med ulike enheter («10 mg/ml/5 mikrog/ml», «1 % w/v/0,005 mg/ml»: lidokain med adrenalin):
  // «10 mg/ml + 5 μg/ml». Første virkestoff sammenlignes med radens styrke.
  const del = '(\\d+(?:,\\d+)?)\\s*(?:(mikrog|mg)\\/ml|%(?: w\\/v)?)';
  const blandet = tekst.match(new RegExp(`${del}\\/${del}`));
  if (blandet) {
    const perMl = (tall, enhet) => {
      const mg = enhet ? DESIMAL(tall) * (enhet === 'mikrog' ? 1e-3 : 1) : DESIMAL(tall) * 10;   // % w/v = g/100 ml
      return mg < 0.1 ? `${komma(parseFloat((mg * 1000).toFixed(6)))} μg/ml` : `${komma(mg)} mg/ml`;
    };
    return [`${perMl(blandet[1], blandet[2])} + ${perMl(blandet[3], blandet[4])}`];
  }
  const ut = [];
  for (const m of tekst.matchAll(/(\d+(?:,\d+)?)\s*(mikrog|mg|g|mmol)\s*\/\s*(?:(\d+(?:,\d+)?)\s*)?(ml|penn)\b/g)) {
    const [, tall, enhet, volum, per] = m;
    const [navn, faktor] = ENHET[enhet];
    ut.push(`${komma(DESIMAL(tall) * faktor / (volum ? DESIMAL(volum) : 1))} ${navn}/${per}`);
  }
  for (const m of tekst.matchAll(/(\d+(?:,\d+)?)\s*%/g)) ut.push(`${komma(DESIMAL(m[1]) * 10)} mg/ml`);   // % w/v = g/100 ml
  return ut;
}

// ATC → { virkestoff, preparater: Map(varenavn → { former: Set, styrker: Set }) }. Bare aktive oppføringer.
// Samme navn med ulik skrivemåte («Ketamin abcur» / «Ketamin Abcur») slås sammen.
function lesFest(xml) {
  const atc = new Map();
  const ukjente = new Map();   // FEST-form → ATC-koder den står på
  for (const [blokk] of xml.matchAll(/<OppfLegemiddelMerkevare>[\s\S]*?<\/OppfLegemiddelMerkevare>/g)) {
    if (!/<Status V="A"/.test(blokk)) continue;
    const kode = blokk.match(/<Atc V="([^"]+)"[^>]*DN="([^"]*)"/);
    const navn = blokk.match(/<Varenavn>([^<]+)<\/Varenavn>/)?.[1]?.trim();
    const festForm = blokk.match(/<LegemiddelformKort [^>]*DN="([^"]*)"/)?.[1];
    const nfs = blokk.match(/<NavnFormStyrke>([^<]+)<\/NavnFormStyrke>/)?.[1] ?? '';
    if (!kode || !navn || !festForm) continue;
    const form = OVERSETT.find(([re]) => re.test(festForm))?.[1];
    if (!form) ukjente.set(festForm, new Set([...(ukjente.get(festForm) ?? []), kode[1]]));
    if (!atc.has(kode[1])) atc.set(kode[1], { virkestoff: kode[2], preparater: new Map() });
    const p = atc.get(kode[1]).preparater;
    const forrige = [...p.keys()].find(n => lik(n, navn));
    const gammel = forrige ? p.get(forrige) : { former: new Set(), styrker: new Set() };
    gammel.former.add(form ?? `?${festForm}`);
    if (form === 'injeksjon') for (const s of styrkerFra(nfs.slice(nfs.startsWith(navn) ? navn.length : 0))) gammel.styrker.add(s);
    if (forrige) p.delete(forrige);
    p.set(forrige && store(forrige) >= store(navn) ? forrige : navn, gammel);
  }
  return { atc, ukjente };
}

const liste = v => (Array.isArray(v) ? v : v ? [v] : []);
const sorter = s => [...s].sort((a, b) => a.localeCompare(b, 'nb'));

// Styrker sortert etter verdi: '0,1 mg/ml' før '1 mg/ml'.
const mengde = s => parseFloat(s.replace(',', '.')) * (s.includes('μg') ? 1e-3 : 1);
const sorterStyrker = s => [...s].sort((a, b) => mengde(a) - mengde(b) || a.localeCompare(b));

// Det FEST har for et medikament: Map(navn → { former, styrker }), uten utelatte navn.
function festFor(id, atc) {
  const ut = new Map();
  for (const k of liste(data[id]?.atc)) {
    for (const [n, f] of atc.get(k)?.preparater ?? []) {
      if ((data[id].utelatt ?? []).some(u => lik(u, n))) continue;
      const forrige = [...ut.keys()].find(m => lik(m, n));
      const g = forrige ? ut.get(forrige) : { former: [], styrker: [] };
      const ny = { former: sorter(new Set([...g.former, ...f.former])), styrker: sorterStyrker(new Set([...g.styrker, ...f.styrker])) };
      if (forrige) ut.delete(forrige);
      ut.set(forrige && store(forrige) >= store(n) ? forrige : n, ny);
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
    const endret = har.filter(p => fest.has(p.navn) && (fest.get(p.navn).former.join() !== sorter(p.former).join()
      || fest.get(p.navn).styrker.join() !== (p.styrker ?? []).join()));
    if (!nye.length && !borte.length && !endret.length && !tilbake.length) continue;
    antall++;
    console.log(`\n${id} (${koder.join(', ')}):`);
    const vis = f => [...f.former, ...f.styrker].join(', ');
    for (const n of nye) console.log(`  + ${n} [${vis(fest.get(n))}]`);
    for (const n of borte) console.log(`  - ${n} finnes ikke lenger i FEST (gi den kilde: '…' for å beholde den)`);
    for (const p of endret) console.log(`  ~ ${p.navn}: [${vis({ former: p.former, styrker: p.styrker ?? [] })}] → [${vis(fest.get(p.navn))}]`);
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
      ...[...festFor(id, atc)].filter(([n]) => !manuelle.some(p => lik(p.navn, n))).map(([navn, f]) => ({ navn, ...f })),
      ...manuelle,
    ].sort((a, b) => a.navn.localeCompare(b.navn, 'nb'));
    const linjer = [`  ${id}: {`];
    if (d.atc) linjer.push(`    atc: ${js(d.atc)},`);
    if (d.utelatt?.length) linjer.push(`    utelatt: ${js(d.utelatt)},`);
    linjer.push('    preparater: [');
    for (const p of alle) {
      const styrker = p.styrker?.length ? `, styrker: ${js(p.styrker)}` : '';
      linjer.push(`      { navn: ${js(p.navn)}, former: ${js(p.former)}${styrker}${p.kilde ? `, kilde: ${js(p.kilde)}` : ''}${p.utgått ? ', utgått: true' : ''} },`);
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

if (process.argv[1] !== fileURLToPath(import.meta.url)) { /* importert (tester): ikke kjør */ } else {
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
}
