// PWA og sikkerhet: versjon, forhåndscache, ingen eksterne ressurser, CSP.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

import { VERSJON, INNHOLD } from '../app/versjon.js';
import { beregnInnhold, lagretInnhold, beregnKode, lagretKode } from './innhold.mjs';
import { lagretTrinn } from '../app/felles.js';

const ROT = join(dirname(fileURLToPath(import.meta.url)), '..');
const les = f => readFileSync(join(ROT, f), 'utf8');
const sw = les('service-worker.js');
const FILER = JSON.parse(sw.match(/const FILER = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));

// Filer som ligger i repoet, men som appen ikke bruker.
const UBRUKT = ['media/baab.png', 'media/baab.svg', 'media/icon.svg', 'media/icon512.png', 'media/support.svg', 'media/favicon-16x16.png'];

// Filene som utrulles: alt Git sporer eller ville spore (ikke det .gitignore utelater),
// unntatt Markdown og dotfiler, som heller ikke tas med i integritetsreferansen.
function alleFiler() {
  return execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROT, encoding: 'utf8' })
    .split('\n')
    .filter(f => f && !f.endsWith('.md') && !f.split('/').some(d => d.startsWith('.')) && existsSync(join(ROT, f)));
}

// .dockerignore bestemmer hva som kommer med i imaget (Dockerfile: COPY . …).
// Enkel tolkning av formatet: navn, mappe/, * innenfor ett ledd og !unntak;
// siste regel som treffer, gjelder.
const IGNORER = les('.dockerignore').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))
  .map(l => {
    const ikke = l.startsWith('!');
    const m = (ikke ? l.slice(1) : l).replace(/\/$/, '');
    const re = new RegExp(`^${m.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*')}(/.*)?$`);
    return { ikke, re };
  });
// drift/ (nginx-oppsettet) er med i byggekonteksten, men Dockerfile fjerner den fra webroten.
assert.match(les('Dockerfile'), /^RUN rm -r \/usr\/share\/nginx\/html\/drift$/m);
const iImaget = f => !f.startsWith('drift/') && !IGNORER.reduce((ute, r) => (r.re.test(f) ? !r.ikke : ute), false);
const SERVERT = alleFiler().filter(iImaget);
const HTML = SERVERT.filter(f => f.endsWith('.html'));

test('versjonen i service-worker.js er lik app/versjon.js', () => {
  assert.equal(sw.match(/const VERSJON = '([^']+)'/)[1], VERSJON);
});

// Service workeren serverer fra cachen først. Uten ny hash ville en rettet dose
// aldri nådd en telefon som allerede har appen.
test('innholdshashen stemmer med filene (ellers: node tests/innhold.mjs)', () => {
  const ny = beregnInnhold();
  assert.deepEqual(lagretInnhold(), { 'service-worker.js': ny, 'app/versjon.js': ny },
    'filer er endret uten ny hash: kjør node tests/innhold.mjs');
  assert.equal(INNHOLD, ny);
  assert.match(sw, /const CACHE = `baab-\$\{VERSJON\}-\$\{INNHOLD\}`;/);
});

test('forhåndscachen har nøyaktig filene appen bruker', () => {
  for (const f of FILER) if (f !== './') assert.ok(existsSync(join(ROT, f)), `${f} finnes ikke`);
  // Alt som forhåndscaches, må finnes i imaget, ellers feiler installasjonen av service workeren.
  for (const f of FILER) if (f !== './') assert.ok(iImaget(f), `${f} er i FILER, men holdes utenfor imaget av .dockerignore`);
  const appfiler = SERVERT.filter(f => !UBRUKT.includes(f));
  const mangler = appfiler.filter(f => !FILER.includes(f));
  assert.deepEqual(mangler, [], 'filer som serveres, men ikke forhåndscaches');

  // Følg alle lokale import-er og src/href fra HTML: alt skal være i cachen.
  const sett = new Set();
  const kø = [...HTML];
  while (kø.length) {
    const f = kø.pop();
    if (sett.has(f)) continue;
    sett.add(f);
    const tekst = les(f);
    const refs = f.endsWith('.js')
      ? [...tekst.matchAll(/(?:import|from)\s*['"](\.[^'"]+)['"]/g)].map(m => m[1])
      : f.endsWith('.html')
        ? [...tekst.matchAll(/(?:src|href)="([^"#?:]+)(?:[?#][^"]*)?"/g)].map(m => m[1])
        : f.endsWith('.css') ? [...tekst.matchAll(/url\(([^)]+)\)/g)].map(m => m[1].replace(/['"]/g, '')) : [];
    for (const r of refs) {
      const mål = normalize(join(dirname(f), r));
      assert.ok(FILER.includes(mål), `${f} bruker ${mål}, som ikke er i FILER i service-worker.js`);
      if (/\.(js|css|html)$/.test(mål)) kø.push(mål);
    }
  }
});

test('ingen eksterne ressurser lastes', () => {
  for (const f of HTML) {
    const t = les(f);
    for (const m of t.matchAll(/<(script|link|img|iframe|source)\b[^>]*>/g)) {
      assert.doesNotMatch(m[0], /(src|href)="(https?:)?\/\//, `${f}: ekstern ressurs ${m[0]}`);
    }
  }
  for (const f of alleFiler().filter(f => /\.(js|css)$/.test(f) && !f.startsWith('tests/'))) {
    const kode = les(f).replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(kode, /from\s*['"]https?:|import\(\s*['"]https?:|url\(\s*['"]?https?:/, `${f}: ekstern import`);
  }
});

test('HTML følger CSP: meta-policy, ingen inline-script eller -stil', () => {
  for (const f of HTML) {
    const t = les(f);
    assert.match(t, /<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self';/, `${f}: CSP mangler`);
    assert.doesNotMatch(t, /<script(?![^>]*\bsrc=)[^>]*>/, `${f}: inline <script>`);
    assert.doesNotMatch(t, /<style\b/, `${f}: <style>`);
    assert.doesNotMatch(t, /\sstyle="/, `${f}: style-attributt`);
    assert.doesNotMatch(t, /\son[a-z]+="/, `${f}: inline hendelse (onclick=…)`);
  }
});

test('JS bruker ikke setAttribute("style") eller eval', () => {
  for (const f of alleFiler().filter(f => f.endsWith('.js') && !f.startsWith('tests/'))) {
    const t = les(f);
    assert.doesNotMatch(t, /setAttribute\(\s*['"]style|\beval\(|new Function\(/, f);
  }
});

test('ingen rester av v1 (Lit, CDN, Google Fonts)', () => {
  for (const f of alleFiler().filter(f => !f.startsWith('tests/'))) {
    if (!/\.(js|css|html|json)$/.test(f)) continue;
    assert.doesNotMatch(les(f), /jsdelivr|googleapis|gstatic|lit-core|LitElement/, f);
  }
});


test('tekststørrelse: første besøk (ingenting lagret) gir standardtrinnet, ikke det minste', () => {
  assert.equal(lagretTrinn(null), 2);
  assert.equal(lagretTrinn('0'), 0);
  assert.equal(lagretTrinn('4'), 4);
  assert.equal(lagretTrinn('9'), 2);
  assert.equal(lagretTrinn('x'), 2);
});

test('service workeren sletter bare BAABs egne cacher', () => {
  const f = new Function('CACHE', `${sw.match(/function erGammelBaab[\s\S]*?\n}/)[0]}; return erGammelBaab;`)('baab-2-ny');
  assert.equal(f('baab-2-ny'), false);
  assert.equal(f('baab-2-gammel'), true);
  assert.equal(f('pwa-cache'), true);
  assert.equal(f('other-app'), false);
  assert.match(sw, /navn\.filter\(erGammelBaab\)/);
});

// Service workeren forkaster en installasjon der det nedlastede ikke gir KODE.
// Kjør dens egen kodeHash på filene i repoet: den skal gi det samme som Node.
test('service workeren kontrollerer nedlastet kode mot KODE før aktivering', async () => {
  assert.equal(lagretKode(), beregnKode(), 'KODE er utdatert: kjør node tests/innhold.mjs');
  const kilde = sw.match(/const HASHFILER = [\s\S]*?\nasync function kodeHash[\s\S]*?\n}/)[0];
  const kodeHash = new Function('FILER', `${kilde}; return kodeHash;`)(FILER);
  const cache = { match: async f => new Response(readFileSync(join(ROT, f))) };
  assert.equal(await kodeHash(cache), beregnKode());
  const endret = { match: async f => new Response(f === 'data/medikamenter.js' ? 'feil' : readFileSync(join(ROT, f))) };
  assert.notEqual(await kodeHash(endret), beregnKode());
  assert.match(sw, /if \(fått !== KODE\) \{\s*await caches\.delete\(CACHE\);\s*throw/);
});
