// Visning: utregnede blokker fra motor/fane.js → DOM. Ingen beregning her.

// h('div', { class: 'x', onclick: fn }, 'tekst', barn …)
export function h(tagg, attr = {}, ...barn) {
  const el = document.createElement(tagg);
  for (const [k, v] of Object.entries(attr)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;   // bare for betrodde tekster fra data/ (testet hviteliste)
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const b of barn.flat()) if (b !== undefined && b !== null && b !== false) el.append(b);
  return el;
}

function figur(rad) {
  return h('figure', { class: rad.klasse || undefined },
    h('figcaption', {}, rad.tittel),
    h('span', {}, rad.verdi));
}

function medikamentrad(rad, visInfo) {
  return h('div', { class: `rad k-${rad.klasse || 'default'}` },
    h('button', { type: 'button', class: 'navn', onclick: () => visInfo(rad) }, h('span', {}, rad.tittel)),
    h('div', { class: 'dose' }, rad.dose, rad.nåddMaks ? h('span', { class: 'maks', title: 'Maksdose nådd' }, 'maks') : null),
    h('div', { class: 'volum' }, rad.volum),
    h('div', { class: 'perkg' }, rad.perKg));
}

// Én blokk. kontekst: { visInfo, sloyfeLenke }
export function blokk(b, kontekst) {
  switch (b.type) {
    case 'tall':
      return h('div', { class: b.stor ? 'tall stor' : 'tall' }, b.rader.map(figur));
    case 'tabell':
      return h('div', { class: 'tabell' },
        b.overskrift ? h('div', { class: 'undertittel' }, b.overskrift) : null,
        b.rader.map(r => medikamentrad(r, kontekst.visInfo)));
    case 'overskrift':
      return h('div', { class: 'overskrift' }, b.tekst);
    case 'utvikling':
      return h('div', { class: 'utvikling' }, b.tekst ?? 'Under utvikling');
    case 'sloyfe':
      return h('a', { class: 'sloyfeknapp', href: kontekst.sloyfeLenke }, 'Start sløyfeguide');
    case 'varsel':
      return h('div', { class: 'varsel' }, h('strong', {}, b.tittel), h('span', {}, b.tekst));
    case 'merknad':
      return h('div', { class: 'merknad' }, b.tekst);
    case 'steg':
      return h('div', { class: 'steg-tittel' }, h('span', { class: 'nr' }, String(b.nr)), b.tekst);
    case 'liste':
      return h('ul', { class: 'liste' }, b.punkter.map(p => h('li', { html: p })));
    case 'kilde':
      return h('div', { class: 'kilde' }, b.tekst);
    default:
      throw new Error(`Ukjent blokktype «${b.type}»`);
  }
}

export function visFane(beregnet, kontekst) {
  return beregnet.blokker.map(b => blokk(b, kontekst));
}
