// Hovedsiden: pasientlinje, redigering, faner og infodialog.
//
// Verdiene regnes ut på nytt ved hver endring. For at en endring aldri skal gå
// ubemerket hen:
//   - Pasientlinja øverst viser alltid alder, vekt og brannskade, og lyser opp
//     når noe endres.
//   - Redigeringen lukkes med «Ferdig». Da finnes det ingen felt på skjermen
//     som kan endres ved å skrolle eller komme borti noe.
//   - Ingen verdier vises før alder og vekt er bekreftet første gang.
//   - Ugyldig input viser en feilmelding i stedet for verdier.

import { faner } from '../data/faner.js';
import { grupper } from '../data/medikamenter.js';
import { aldere, standardAlderMnd } from '../data/tabeller.js';
import { lagPasient } from '../motor/pasient.js';
import { beregnFane } from '../motor/fane.js';
import { h, visFane } from './vis.js';
import { startFelles } from './felles.js';

const $ = id => document.getElementById(id);

const tilstand = {
  alderIndeks: aldere.indexOf(standardAlderMnd),
  fane: faner[0].id,
  bekreftet: false,
  åpen: true,
  forrigeLinje: '',
  søk: '',   // Medisiner-fanen; huskes ikke mellom besøk
};

// Rekkefølgen i Medisiner-fanen (A–Å eller gruppe) huskes.
const ORDNING = 'baab-medisiner-ordning';
let ordneEtter = 'navn';
try { if (localStorage.getItem(ORDNING) === 'gruppe') ordneEtter = 'gruppe'; } catch { /* privat modus */ }
function ordning() {
  return {
    søk: tilstand.søk, etter: ordneEtter, grupper,
    endret(søk, etter) {
      this.søk = tilstand.søk = søk;
      this.etter = ordneEtter = etter;
      try { localStorage.setItem(ORDNING, etter); } catch { /* privat modus */ }
    },
  };
}

const tall = n => String(n).replace('.', ',');

function lesPasient() {
  return lagPasient({
    alderMnd: aldere[tilstand.alderIndeks],
    vekt: $('vekt').value,
    brann: $('brann').value,
  });
}

function oppdaterPasientlinje(p) {
  $('pl-alder').textContent = p.alderTekst;
  const vekt = $('pl-vekt');
  vekt.replaceChildren();
  if (p.feil.some(f => f.startsWith('Vekt'))) vekt.append(h('span', { class: 'ugyldig' }, 'ugyldig vekt'));
  else if (p.vektAnslått) vekt.append(`~${tall(p.vektKg)} kg `, h('span', { class: 'anslaatt' }, '(anslått)'));
  else vekt.append(`${tall(p.vektKg)} kg`);
  // Brannskade vises bare når den er oppgitt (og ikke 0), eller er ugyldig.
  const brannFeil = p.feil.some(f => f.startsWith('Brann'));
  $('pl-brann').textContent = brannFeil ? 'ugyldig brann' : p.brannPst > 0 ? `brann ${tall(p.brannPst)} %` : '';
  $('pl-brann').className = brannFeil ? 'ugyldig' : '';
  $('pl-brann').hidden = $('pl-brann-skille').hidden = !$('pl-brann').textContent;

  // Lys opp linja når innholdet endres (etter første bekreftelse).
  const linje = ['pl-alder', 'pl-vekt', 'pl-brann'].map(id => $(id).textContent).join('|');
  if (tilstand.bekreftet && linje !== tilstand.forrigeLinje) {
    const el = $('pasientlinje');
    el.classList.remove('blink');
    void el.offsetWidth;   // start animasjonen på nytt
    el.classList.add('blink');
  }
  tilstand.forrigeLinje = linje;
}

function oppdaterRedigering(p) {
  $('alder').value = String(tilstand.alderIndeks);
  $('alder-vis').textContent = p.alderTekst;
  $('vekt').placeholder = p.estimatKg ? `~${tall(p.estimatKg)} (anslått)` : '';
  $('alder-minus').disabled = tilstand.alderIndeks === 0;
  $('alder-pluss').disabled = tilstand.alderIndeks === aldere.length - 1;
  $('redigering').hidden = !tilstand.åpen;
  $('pasientlinje').setAttribute('aria-expanded', String(tilstand.åpen));
  $('pl-endre').textContent = tilstand.åpen ? 'Lukk' : 'Endre';
  $('pl-endre').hidden = !tilstand.bekreftet;
  $('ferdig').textContent = tilstand.bekreftet ? 'Ferdig' : 'Vis verdier';
}

function oppdaterMeldinger(p) {
  $('meldinger').replaceChildren(
    ...p.feil.map(f => h('div', { class: 'melding feil', role: 'alert' }, f)),
    ...p.advarsler.map(a => h('div', { class: 'melding advarsel', role: 'status' }, a)),
  );
}

function visFaneknapper() {
  $('faner').replaceChildren(...faner.map(f => h('button', {
    type: 'button',
    role: 'tab',
    id: `fane-${f.id}`,
    'aria-selected': String(f.id === tilstand.fane),
    onclick: () => { tilstand.fane = f.id; oppdater(); },
  }, f.navn)));
}

function intro() {
  return h('div', { class: 'intro' },
    h('img', { src: 'media/logo.svg', alt: 'BAAB' }),
    h('div', { class: 'utvikling' }, 'Under utvikling – ikke kvalitetssikret – bruk med varsomhet'),
    h('p', {}, 'Velg alder, og skriv inn vekt og eventuelt % 2. og 3. grads forbrenning over. Uten oppgitt vekt brukes en anslått vekt for alderen.'),
    h('p', {}, 'Trykk «Vis verdier». Verdiene oppdateres når du endrer alder, vekt eller brannskade; trykk på pasientlinja øverst for å endre.'),
    h('p', {}, 'Dette er kun et hjelpemiddel. Oppgitte verdier er veiledende, og feil kan forekomme.'),
    h('p', {}, h('a', { href: 'om.html' }, 'Se her for hjelp til å installere som en app')));
}

function grunnlagListe(rad) {
  if (!rad.grunnlag?.length) return null;
  return h('div', { class: 'grunnlag' },
    h('div', { class: 'grunnlag-tittel' }, 'Grunnlag'),
    h('ul', {}, rad.grunnlag.map(l => h('li', {}, l))));
}

// Medikamentrad: utregningen og informasjonsteksten.
function visInfo(rad) {
  const d = $('info');
  d.className = `info k-${rad.klasse || 'default'}`;
  $('info-tittel').textContent = rad.tittel;
  const info = h('div', {});
  if (rad.info) info.innerHTML = rad.info;   // betrodd tekst fra data/ (hviteliste testet)
  else info.append(h('span', { class: 'mangler' }, 'Ingen informasjon lagt inn ennå.'));
  const merknad = rad.merknad ? h('p', { class: 'merknad' }, rad.merknad) : null;
  $('info-tekst').replaceChildren(...[merknad, preparatListe(rad), grunnlagListe(rad), info].filter(Boolean));
  d.showModal();
}

// Preparatnavn: de som finnes i formen og styrken raden bruker først, så de
// i annen styrke (varsel: volumet i raden gjelder ikke dem), så de andre samlet
// etter merknaden («Finnes bare som tabletter: …»).
function preparatListe(rad) {
  if (!rad.preparater?.length) return null;
  const navn = p => (p.ogsåStyrker ? `${p.navn} (også ${p.ogsåStyrker})` : p.styrker ? `${p.navn} (${p.styrker})` : p.navn);
  const samme = rad.preparater.filter(p => !p.merknad && !p.annenStyrke);
  const annenStyrke = rad.preparater.filter(p => !p.merknad && p.annenStyrke);
  const andre = new Map();
  for (const p of rad.preparater) if (p.merknad) andre.set(p.merknad, [...(andre.get(p.merknad) ?? []), p]);
  return h('div', { class: 'preparater' },
    h('div', { class: 'grunnlag-tittel' }, 'Preparater'),
    samme.length ? h('p', {}, samme.map(navn).join(', ')) : null,
    annenStyrke.length ? h('p', { class: 'annen-styrke' },
      h('span', {}, `Annen styrke – volumet gjelder ${rad.styrke}: `),
      annenStyrke.map(p => `${p.navn} (${p.annenStyrke})`).join(', ')) : null,
    [...andre].map(([merknad, liste]) => h('p', { class: 'andre-former' },
      h('span', {}, `${merknad[0].toUpperCase()}${merknad.slice(1)}: `), liste.map(p => p.navn).join(', '))));
}

// Figur (normalverdi o.l.): verdien og grunnlaget for den.
function visGrunnlag(rad) {
  const d = $('info');
  d.className = 'info k-default';
  $('info-tittel').textContent = rad.navn || rad.tittel || 'Grunnlag';
  $('info-tekst').replaceChildren(h('div', { class: `grunnlag-verdi ${rad.klasse}` }, rad.verdi), grunnlagListe(rad));
  d.showModal();
}

function oppdater() {
  const p = lesPasient();
  oppdaterPasientlinje(p);
  oppdaterRedigering(p);
  oppdaterMeldinger(p);
  visFaneknapper();

  const innhold = $('innhold');
  innhold.setAttribute('aria-labelledby', `fane-${tilstand.fane}`);
  if (!tilstand.bekreftet) {
    innhold.replaceChildren(intro());
    return;
  }
  if (p.feil.length) {
    innhold.replaceChildren(h('div', { class: 'ingen-verdier' }, 'Ingen verdier vises før alder, vekt og brannskade er gyldige.'));
    return;
  }
  const fane = faner.find(f => f.id === tilstand.fane);
  innhold.replaceChildren(...visFane(beregnFane(fane, p), { visInfo, visGrunnlag, ordning: ordning() }));
}

function settAlder(indeks) {
  tilstand.alderIndeks = Math.max(0, Math.min(aldere.length - 1, indeks));
  oppdater();
}

function lukkRedigering() {
  const p = lesPasient();
  if (p.feil.length) { oppdater(); return; }   // la feltene stå åpne til input er gyldig
  tilstand.bekreftet = true;
  tilstand.åpen = false;
  document.activeElement?.blur();
  oppdater();
}

// Kolonnen med dose per kg kan skjules for å gi plass. Dosen per kg står
// fortsatt i grunnlaget når man trykker på medikamentet. Valget huskes.
const PERKG = 'baab-vis-perkg';
function settPerKg(vis) {
  document.documentElement.classList.toggle('uten-perkg', !vis);
  $('vis-perkg').setAttribute('aria-pressed', String(vis));
  try { localStorage.setItem(PERKG, vis ? '1' : '0'); } catch { /* privat modus */ }
}

function start() {
  startFelles();
  let visPerKg = true;
  try { visPerKg = localStorage.getItem(PERKG) !== '0'; } catch { /* privat modus */ }
  settPerKg(visPerKg);
  $('vis-perkg').addEventListener('click', () => settPerKg(visPerKg = !visPerKg));
  $('alder').max = String(aldere.length - 1);
  $('alder').addEventListener('input', e => settAlder(Number(e.target.value)));
  $('alder-minus').addEventListener('click', () => settAlder(tilstand.alderIndeks - 1));
  $('alder-pluss').addEventListener('click', () => settAlder(tilstand.alderIndeks + 1));
  for (const id of ['vekt', 'brann']) {
    $(id).addEventListener('input', oppdater);
    $(id).addEventListener('keydown', e => { if (e.key === 'Enter') lukkRedigering(); });
  }
  $('ferdig').addEventListener('click', lukkRedigering);
  $('pasientlinje').addEventListener('click', () => {
    if (!tilstand.bekreftet) return;
    tilstand.åpen = !tilstand.åpen;
    oppdater();
    if (tilstand.åpen) $('alder').focus();
  });
  $('info-lukk').addEventListener('click', () => $('info').close());
  $('info').addEventListener('click', e => { if (e.target === $('info')) $('info').close(); });
  oppdater();
}

start();
