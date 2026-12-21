// Innholdshash for alt service workeren forhåndscacher.
//
// Service workeren serverer filene fra cachen først (rask oppstart, også uten
// nett). Nettleseren henter da bare ny kode når service-worker.js selv endres.
// Hashen står derfor i service-worker.js (og i app/versjon.js, for bunnteksten):
// endres en fil, endres hashen, og dermed service workeren.
//
//   node tests/innhold.mjs   skriver ny hash inn i begge filene, og KODE (hash av
//                            .js/.css/.json, se service-worker.js) inn i service-worker.js
//
// tests/pwa.test.js feiler hvis hashen ikke stemmer med filene.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HASHFILER = ['service-worker.js', 'app/versjon.js'];
const MØNSTER = /const INNHOLD = '([0-9a-f]*)';/;
const KODEMØNSTER = /const KODE = '([0-9a-f]*)';/;

export function forhåndscachet() {
  const sw = readFileSync(join(ROT, 'service-worker.js'), 'utf8');
  return JSON.parse(sw.match(/const FILER = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
}

// Filene som hashes: alt i FILER unntatt './' og filene hashen selv står i.
export function beregnInnhold() {
  const h = createHash('sha256');
  for (const f of forhåndscachet().filter(f => f !== './' && !HASHFILER.includes(f)).sort()) {
    h.update(f).update('\0').update(readFileSync(join(ROT, f))).update('\0');
  }
  return h.digest('hex').slice(0, 16);
}

// Hash av kode og data (.js, .css, .json), som service workeren kontrollerer
// det den har lastet ned mot før den aktiveres (kodeHash i service-worker.js).
export function beregnKode() {
  const h = createHash('sha256');
  for (const f of forhåndscachet().filter(f => /\.(js|css|json)$/.test(f) && !HASHFILER.includes(f)).sort()) {
    h.update(f).update('\0').update(readFileSync(join(ROT, f))).update('\0');
  }
  return h.digest('hex').slice(0, 16);
}

export function lagretKode() {
  return readFileSync(join(ROT, 'service-worker.js'), 'utf8').match(KODEMØNSTER)?.[1];
}

export function lagretInnhold() {
  return Object.fromEntries(HASHFILER.map(f => [f, readFileSync(join(ROT, f), 'utf8').match(MØNSTER)?.[1]]));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ny = beregnInnhold();
  for (const f of HASHFILER) {
    const tekst = readFileSync(join(ROT, f), 'utf8');
    if (!MØNSTER.test(tekst)) throw new Error(`${f} mangler linjen const INNHOLD = '…';`);
    writeFileSync(join(ROT, f), tekst.replace(MØNSTER, `const INNHOLD = '${ny}';`));
  }
  const kode = beregnKode();
  const swSti = join(ROT, 'service-worker.js');
  const sw = readFileSync(swSti, 'utf8');
  if (!KODEMØNSTER.test(sw)) throw new Error('service-worker.js mangler linjen const KODE = \'…\';');
  writeFileSync(swSti, sw.replace(KODEMØNSTER, `const KODE = '${kode}';`));
  console.log(`INNHOLD = ${ny}, KODE = ${kode}`);
}
