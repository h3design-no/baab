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

// En figur med grunnlag er en knapp: trykk viser grunnlaget, hover viser det som tooltip.
function figur(rad, visGrunnlag) {
  const innhold = [h('span', { class: 'figtittel' }, rad.tittel), h('span', { class: 'figverdi' }, rad.verdi)];
  if (!rad.grunnlag?.length) return h('div', { class: `figur ${rad.klasse || ''}` }, innhold);
  return h('button', {
    type: 'button',
    class: `figur ${rad.klasse || ''}`,
    title: [rad.navn, ...rad.grunnlag].filter(Boolean).join('\n'),
    onclick: () => visGrunnlag(rad),
  }, innhold);
}

// «0,525 - 1,05 g» kan bare brytes ved intervallstreken, aldri inne i et tall
// eller en enhet («mg/ kg»).
function verdi(tekst) {
  const deler = String(tekst).split(' - ');
  return deler.flatMap((d, i) => [i ? ' ' : null, h('span', { class: 'hel' }, i < deler.length - 1 ? `${d} -` : d)]);
}

// treff: preparatet søket traff (vises under navnet), fra motor/preparater.js.
// Finnes det ikke i radens styrke eller form, står det i varselfarge.
function treffTekst(p) {
  if (p.annenStyrke) return h('small', { class: 'treff-navn advarsel' }, `${p.navn} – annen styrke: ${p.annenStyrke}`);
  if (p.merknad) return h('small', { class: 'treff-navn advarsel' }, `${p.navn} – ${p.merknad}`);
  return h('small', { class: 'treff-navn' }, p.navn);
}

function medikamentrad(rad, visInfo, treff) {
  return h('div', { class: `rad k-${rad.klasse || 'default'}` },
    h('button', { type: 'button', class: 'navn', onclick: () => visInfo(rad) }, h('span', {}, rad.tittel),
      rad.merknad ? h('small', { class: 'merknad' }, rad.merknad) : null,
      treff ? treffTekst(treff) : null),
    h('div', { class: 'dose' },
      rad.bareMaks ? h('span', { class: 'maks', title: 'Maksdose (høyeste dose), ikke en anbefalt dose' }, 'maks')
        : rad.nåddMaks ? h('span', { class: 'maks', title: 'Maksdose nådd' }, 'maks') : null,
      verdi(rad.dose)),
    h('div', { class: 'volum' },
      rad.fortynn ? h('span', { class: 'fortynn', title: 'Under 0,1 ml: vanskelig å måle opp nøyaktig – vurder fortynning' }, 'fortynn') : null,
      verdi(rad.volum)),
    // En instruksjon («+ 4 ml NaCl») vises alltid; dose per kg kan skjules (bryteren «per kg»).
    h('div', { class: rad.instruks ? 'instruks' : 'perkg' }, verdi(rad.perKg)));
}

// Medikamenttabell med søk og valg av rekkefølge (Medisiner-fanen).
// kontekst.ordning: { søk, etter: 'navn' | 'gruppe', grupper, endret(søk, etter) }
// Bare tabellen tegnes på nytt ved søk, så søkefeltet beholder fokus.
const sortering = new Intl.Collator('nb');

function ordnetTabell(b, kontekst) {
  const o = kontekst.ordning;
  const rader = h('div', { class: 'rader' });
  const teller = h('span', { class: 'treff', 'aria-live': 'polite' });
  let q = '';
  const har = t => t.toLocaleLowerCase('nb').includes(q);
  // Treff i navn eller gruppe først; ellers preparatnavnet som traff.
  const preparatTreff = r => (q && !har(`${r.tittel} ${r.gruppe ?? ''}`)
    ? (r.preparater ?? []).find(p => har(p.navn)) : undefined);
  const rad = r => medikamentrad(r, kontekst.visInfo, preparatTreff(r));

  function tegn() {
    q = o.søk.trim().toLocaleLowerCase('nb');
    const treff = b.rader
      .filter(r => !q || har(`${r.tittel} ${r.gruppe ?? ''}`) || preparatTreff(r))
      .sort((x, y) => sortering.compare(x.tittel, y.tittel));
    let innhold = treff.map(rad);
    if (o.etter === 'gruppe') {
      // En rad uten kjent gruppe havner under «Annet», så den aldri forsvinner.
      const navn = [...o.grupper, 'Annet'];
      const gruppe = r => (o.grupper.includes(r.gruppe) ? r.gruppe : 'Annet');
      innhold = navn.flatMap(g => {
        const i = treff.filter(r => gruppe(r) === g);
        return i.length ? [h('div', { class: 'gruppe' }, g), ...i.map(rad)] : [];
      });
    }
    rader.replaceChildren(...(innhold.length ? innhold : [h('div', { class: 'ingen-treff' }, 'Ingen treff')]));
    teller.textContent = q ? `${treff.length} av ${b.rader.length}` : '';
  }

  const søk = h('input', {
    type: 'search', class: 'sok', value: o.søk, placeholder: 'Søk: navn, preparat eller gruppe',
    'aria-label': 'Søk i medisiner', autocomplete: 'off', enterkeyhint: 'search',
    oninput: e => { o.endret(e.target.value, o.etter); tegn(); },
    onkeydown: e => { if (e.key === 'Enter') e.target.blur(); },
  });
  const knapp = (etter, tekst) => h('button', {
    type: 'button', 'aria-pressed': String(o.etter === etter),
    onclick: e => {
      o.endret(o.søk, etter);
      for (const k of e.currentTarget.parentElement.children) k.setAttribute('aria-pressed', String(k === e.currentTarget));
      tegn();
    },
  }, tekst);

  tegn();
  return h('div', { class: 'tabell ordnet' },
    h('div', { class: 'ordning' },
      søk,
      h('div', { class: 'ordne', role: 'group', 'aria-label': 'Rekkefølge' }, knapp('navn', 'A–Å'), knapp('gruppe', 'Gruppe')),
      teller),
    rader);
}

// Én blokk. kontekst: { visInfo, visGrunnlag, ordning }
export function blokk(b, kontekst) {
  switch (b.type) {
    case 'tall':
      // Seks figurer eller flere: fast rutenett i to linjer (8 → 4 + 4). Ellers brytes linja fritt.
      // sisteForSeg: den siste figuren får en egen kolonne til høyre (6 + 1 → 3 + 3 | 1).
      const n = b.rader.length - (b.sisteForSeg ? 1 : 0);
      const rutenett = b.rader.length >= 6
        ? ` rutenett kol-${Math.ceil(n / 2) + (b.sisteForSeg ? 1 : 0)}${b.sisteForSeg ? ' siste-for-seg' : ''}` : '';
      return h('div', { class: `tall${b.stor ? ' stor' : ''}${rutenett}` },
        b.tittel ? h('div', { class: 'tall-tittel' }, b.tittel) : null,
        b.rader.map(r => figur(r, kontekst.visGrunnlag)));
    case 'tabell':
      if (b.ordnes) return ordnetTabell(b, kontekst);
      return h('div', { class: 'tabell' },
        b.overskrift ? h('div', { class: 'undertittel' }, b.overskrift) : null,
        h('div', { class: 'rader' }, b.rader.map(r => medikamentrad(r, kontekst.visInfo))));
    case 'overskrift':
      return h('div', { class: 'overskrift' }, b.tekst);
    case 'utvikling':
      return h('div', { class: 'utvikling' }, b.tekst ?? 'Under utvikling');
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
