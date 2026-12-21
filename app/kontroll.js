// Kontrollsiden: viser alle data som tabeller, slik at en kollega kan gå
// gjennom medikamenter, doser og grenser uten å lese kode.

import { preparater } from '../data/preparater.js';
import { medikamenter, fasteRader } from '../data/medikamenter.js';
import * as tabeller from '../data/tabeller.js';
import { faner } from '../data/faner.js';
import { avvik } from '../tests/avvik.js';
import { slåOpp } from '../motor/fane.js';
import { GRENSER } from '../motor/grenser.js';
import { h } from './vis.js';
import { startFelles } from './felles.js';
import { VERSJON } from './versjon.js';

startFelles();

const GRENSETEKST = {
  underMnd: x => `< ${x} mnd`, opptilMnd: x => `≤ ${x} mnd`,
  underÅr: x => `< ${x} år`, opptilÅr: x => `≤ ${x} år`,
  underKg: x => `< ${x} kg`, opptilKg: x => `≤ ${x} kg`,
};
const tall = v => (typeof v === 'number' ? String(v).replace('.', ',') : String(v));

function grense(bånd) {
  const k = Object.keys(bånd).find(n => n in GRENSER);
  return k ? GRENSETEKST[k](tall(bånd[k])) : 'resten';
}

function tabell(overskrifter, rader) {
  return h('table', {},
    h('thead', {}, h('tr', {}, overskrifter.map(o => h('th', {}, o)))),
    h('tbody', {}, rader.map(r => h('tr', {}, r.map(c => h('td', {}, c))))));
}

// Hvor hvert medikament-regime vises
const brukt = {};
for (const fane of faner) {
  for (const b of fane.blokker) {
    for (const navn of b.rader ?? []) {
      const o = slåOpp(navn);
      const nøkkel = o.slag === 'medikament' ? `${o.id}.${o.regime}` : o.id;
      (brukt[nøkkel] ??= new Set()).add(fane.navn);
    }
  }
}

function annet(f) {
  const deler = [];
  if (f.minAlderMnd !== undefined) deler.push(`fra ${f.minAlderMnd} mnd`);
  if (f.dodvolum) deler.push(`+ ${f.dodvolum} dødvolum`);
  if (f.volumDesimaler !== undefined) deler.push(`${f.volumDesimaler} des. i volum`);
  if (f.visEnhet) deler.push(`vises i ${f.visEnhet}`);
  if (f.bareMaks) deler.push('dosen er maksdose');
  if (f.merknad) deler.push(`merknad: «${f.merknad}»`);
  return deler.join(', ');
}

function medikamentrader() {
  const rader = [];
  for (const [id, med] of Object.entries(medikamenter)) {
    for (const [rn, r] of Object.entries(med.regimer)) {
      const f = { ...med, ...r };
      const bånd = r.etterAlder ?? r.etterVekt;
      const dose = bånd
        ? h('ul', {}, bånd.map(b => h('li', {}, `${grense(b)}: ${b.dose}${b.maks ? ` (maks ${b.maks})` : ''}${b.etikett ? ` «${b.etikett}»` : ''}`)))
        : f.dose;
      rader.push([
        h('code', {}, `${id}.${rn}`),
        f.tittel ? `${f.tittel} (styrke i utregningen: ${f.styrke})` : `${f.navn}${f.styrke ? ` ${f.styrke}` : ''}`,
        f.klasse ?? 'default',
        med.gruppe ?? h('span', { class: 'mangler' }, 'mangler'),
        dose,
        f.maks ?? '',
        annet(f),
        f.info ? 'ja' : h('span', { class: 'mangler' }, 'mangler'),
        [...(brukt[`${id}.${rn}`] ?? [])].join(', ') || h('span', { class: 'mangler' }, 'ingen'),
      ]);
    }
  }
  return rader;
}

function tabellerSeksjon() {
  return Object.entries(tabeller).map(([navn, verdi]) => {
    let innhold;
    if (Array.isArray(verdi) && verdi.some(b => b && typeof b === 'object')) {
      const felt = [...new Set(verdi.flatMap(b => Object.keys(b).filter(k => !(k in GRENSER))))];
      const harGrense = verdi.some(b => Object.keys(b).some(k => k in GRENSER));
      innhold = tabell(harGrense ? ['Grense', ...felt] : felt,
        verdi.map(b => [...(harGrense ? [grense(b)] : []), ...felt.map(k => tall(b[k] ?? ''))]));
    } else if (Array.isArray(verdi)) {
      innhold = h('p', {}, verdi.map(tall).join(', '));
    } else if (typeof verdi === 'object') {
      innhold = tabell(['Felt', 'Verdi'], Object.entries(verdi).map(([k, v]) => [k, v === null ? '–' : typeof v === 'string' ? h('span', { html: v }) : tall(v)]));
    } else {
      innhold = h('p', {}, tall(verdi));
    }
    return h('section', {}, h('h3', {}, h('code', {}, navn)), innhold);
  });
}

document.getElementById('innhold').append(
  h('p', {}, `Versjon ${VERSJON}. Alt på denne siden leses direkte fra datafilene appen bruker (data/medikamenter.js, data/tabeller.js, data/faner.js).`),

  h('h2', {}, 'Godkjente forskjeller fra v1'),
  tabell(['Avvik', 'Begrunnelse', 'Status'], avvik.map(a => [h('code', {}, a.id), a.grunn, a.status])),

  h('h2', {}, 'Medikamenter'),
  h('p', {}, 'Én rad per regime. Dose «/kg» ganges med vekten; maks gjelder hver ende av intervallet.'),
  tabell(['Nøkkel', 'Navn og styrke', 'Klasse', 'Gruppe', 'Dose', 'Maks', 'Annet', 'Info', 'Vises i'], medikamentrader()),

  h('h2', {}, 'Preparatnavn'),
  h('p', {}, 'Fra FEST (Direktoratet for medisinske produkter) via verktoy/preparater.mjs, og navn lagt inn for hånd med kilde. '
    + 'Vises i dialogen og brukes ved søk; påvirker ingen dose. Et preparat som bare finnes i andre styrker enn raden '
    + 'regner med, merkes «annen styrke»; ferdige enhetsdoser (μg/penn) vises på raden for autoinjektor.'),
  tabell(['Nøkkel', 'ATC', 'Preparater (former; styrker til injeksjon)', 'Utelatt'], Object.entries(preparater).map(([id, d]) => [
    h('code', {}, id),
    [d.atc].flat().join(', '),
    h('span', {}, d.preparater.map(p => `${p.navn} (${p.former.join(', ')}${p.styrker ? `; ${p.styrker.join(', ')}` : ''})${p.utgått ? ' – utgått' : ''}${p.kilde ? ` – kilde: ${p.kilde}` : ''}`).join(' · ')),
    (d.utelatt ?? []).join(', '),
  ])),

  h('h2', {}, 'Faste rader'),
  tabell(['Nøkkel', 'Tittel', 'Tekst (dose · volum · per kg)'], Object.entries(fasteRader).map(([id, r]) => [
    h('code', {}, id),
    r.tittel,
    r.kolonner
      ? r.kolonner.join(' · ')
      : h('ul', {}, (r.etterAlder ?? r.etterVekt).map(b => h('li', {}, `${grense(b)}: ${b.kolonner.join(' · ')}`))),
  ])),

  h('h2', {}, 'Tabeller'),
  ...tabellerSeksjon(),

  h('h2', {}, 'Faner'),
  ...faner.map(f => h('section', {},
    h('h3', {}, f.navn),
    h('ol', {}, f.blokker.filter(b => b.rader).map(b => h('li', {}, `${b.overskrift ? `${b.overskrift}: ` : ''}${b.rader.join(', ')}`))))),
);
