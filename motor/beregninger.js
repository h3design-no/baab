// Beregninger som ikke er medikamentdoser: vitalia, luftvei, væske, brann,
// diurese, blod og anafylaksiprotokollen. Tallene står i data/tabeller.js.
//
// Hver funksjon tar pasienten og returnerer en liste med rader:
//   figurer (type 'tall'):   { tittel, verdi, klasse, navn?, grunnlag? }
//
// tittel er den korte overskriften på figuren (RF); navn er det fulle navnet
// (Respirasjonsfrekvens) som brukes i forklaringsdialogen.
//
// grunnlag er en liste med korte linjer som forklarer hvor verdien kommer fra
// (formel med pasientens tall, eller hvilket alders-/vektbånd et tabelloppslag
// traff). Den vises ved trykk på verdien.
//   tabellrader ('tabell'):  { tittel, dose, volum, perKg, klasse, info }

import * as T from '../data/tabeller.js';
import { velg, båndTekst } from './grenser.js';
import { tall, rund } from './format.js';

const år = p => p.alderMnd / 12;
const kg = p => `${tall(p.vektKg)} kg`;
const oppslag = (liste, p) => `Tabell: ${båndTekst(liste, p)}`;

// ---------- Vitalia ----------

export function respirasjon(p) {
  return [{
    tittel: 'RF', navn: 'Respirasjonsfrekvens', verdi: `${velg(T.respirasjonsfrekvens, p).verdi} /min`, klasse: 'blue',
    grunnlag: ['Normalverdi, per minutt', oppslag(T.respirasjonsfrekvens, p)],
  }];
}

export function tidalvolum(p) {
  const { fraMlPerKg, tilMlPerKg } = T.tidalvolum;
  const fra = rund(p.vektKg * fraMlPerKg);
  const til = rund(p.vektKg * tilMlPerKg);
  return [{
    tittel: 'TV', navn: 'Tidalvolum', verdi: `${tall(fra)} - ${tall(til)} ml`, klasse: 'blue',
    grunnlag: [
      `${fraMlPerKg}–${tilMlPerKg} ml/kg × ${kg(p)}`,
      'Regn med idealvekt: ved overvekt blir faktisk vekt for høy',
    ],
  }];
}

export function sirkulasjon(p) {
  const { hr, sbt } = velg(T.sirkulasjon, p);
  const [lavt] = hypotensjon(p);
  return [
    { tittel: 'HR', navn: 'Hjertefrekvens', verdi: `${hr} /min`, klasse: 'green', grunnlag: ['Normalverdi, per minutt', oppslag(T.sirkulasjon, p)] },
    {
      tittel: 'SBT', navn: 'Systolisk blodtrykk, omtrentlig normalnivå', verdi: `≈ ${sbt} mmHg`, klasse: 'green',
      grunnlag: [
        'Omtrentlig normalnivå, ikke en nedre grense',
        oppslag(T.sirkulasjon, p),
        `Hypotensjon (NBF): ${lavt.verdi}${/\d$/.test(lavt.verdi) ? ' mmHg' : ''}`,
      ],
    },
  ];
}

export function blodvolum(p) {
  const { mlPerKg } = velg(T.blodvolum, p);
  return [{
    tittel: 'Blodvolum', verdi: `${tall(rund(p.vektKg * mlPerKg))} ml`, klasse: 'red',
    grunnlag: [`${mlPerKg} ml/kg × ${kg(p)}`, `${mlPerKg} ml/kg: ${båndTekst(T.blodvolum, p)}`],
  }];
}

// ---------- Luftveier ----------

export function luftvei(p) {
  const l = velg(T.luftvei, p);
  const lma = velg(T.larynxmaske, p).str;
  const grunnlag = [oppslag(T.luftvei, p)];
  const anslag = 'Veiledende etter alder; velg etter barnets størrelse og ha én størrelse over og under klar';
  return [
    {
      tittel: 'Tube', navn: 'Endotrakealtube, indre diameter (mm)', verdi: l.tube, klasse: '',
      grunnlag: [
        'Cuffet tube (OUS bruker Microcuff til alle barn), indre diameter i mm',
        'Over 2 år nær formelen alder/4 + 3,5',
        anslag, ...grunnlag,
      ],
    },
    {
      tittel: 'Lengde', navn: 'Tubelengde, oral', verdi: `${l.lengde} cm`, klasse: '',
      grunnlag: [
        'Oral tube, målt fra leppen (nasal tube: ca. 3 cm lenger)',
        'Over 2 år nær formelen alder/2 + 12',
        'Kontroller posisjonen klinisk og med røntgen',
        ...grunnlag,
      ],
    },
    { tittel: 'MAC', navn: 'Laryngoskopblad (Macintosh)', verdi: l.blad, klasse: '', grunnlag: ['Hos de minste brukes ofte rett blad (Miller)', ...grunnlag] },
    {
      tittel: 'Maske', navn: 'Ansiktsmaske', verdi: `# ${l.maske}`, klasse: '',
      grunnlag: ['Størrelsene varierer mellom produsenter: kontroller at masken dekker nese og munn og tetter', ...grunnlag],
    },
    {
      tittel: 'Svelgtube', verdi: l.svelgtube, klasse: '',
      grunnlag: ['Farge og størrelse etter ISO-standard', 'Mål fra fortennene til kjevevinkelen', ...grunnlag],
    },
    { tittel: 'LMA', navn: 'Larynxmaske', verdi: `# ${lma}`, klasse: '', grunnlag: [oppslag(T.larynxmaske, p)] },
  ];
}

// ---------- Hjertestans ----------

export function hlr() {
  return T.hlr.map(r => ({ tittel: r.tittel, verdi: r.verdi, klasse: 'cpr' }));
}

// Hele joule, høyst maksJ.
export function defibrilleringJ(p) {
  const { jPerKg, maksJ } = T.defibrillering;
  return Math.min(Math.round(p.vektKg * jPerKg), maksJ);
}

export function defibrillering(p) {
  const { jPerKg, maksJ } = T.defibrillering;
  return [{
    tittel: 'Defibrillering', verdi: `${tall(defibrilleringJ(p))} J`, klasse: 'cpr green',
    grunnlag: [`${jPerKg} J/kg × ${kg(p)}, avrundet til hele joule`, `Høyst ${maksJ} J`],
  }];
}

// ---------- Væske ----------

export function hollidaySegarMlDøgn(vektKg) {
  let sum = 0;
  let fra = 0;
  for (const seg of T.hollidaySegar) {
    const til = seg.opptilKg ?? Infinity;
    if (vektKg <= til) return sum + (vektKg - fra) * seg.mlPerKg;
    sum += (til - fra) * seg.mlPerKg;
    fra = til;
  }
  throw new Error('Holliday & Segar-tabellen mangler et siste segment.');
}

// «Holliday & Segar: 100 ml/kg for de første 10 kg, 50 ml/kg for de neste 10 kg, 20 ml/kg for resten»
function hollidaySegarTekst() {
  let fra = 0;
  const deler = T.hollidaySegar.map((seg, i) => {
    const til = seg.opptilKg;
    const del = til === undefined ? 'resten' : `${i === 0 ? 'de første' : 'de neste'} ${tall(til - fra)} kg`;
    fra = til;
    return `${seg.mlPerKg} ml/kg for ${del}`;
  });
  return `Holliday & Segar per døgn: ${deler.join(', ')}`;
}

export function vaeske(p) {
  const hs = hollidaySegarMlDøgn(p.vektKg);
  return [
    {
      tittel: 'Basalbehov Plasmalyte Glucos', verdi: `${tall(rund(hs))} ml/døgn`, klasse: '',
      grunnlag: [
        hollidaySegarTekst(), `Vekt ${kg(p)}`,
        `100 % gjelder friske barn. Etter operasjon og ved akutt sykdom gis ofte ca. 80 % (${tall(rund(hs * 0.8))} ml/døgn) de første 1–2 døgnene (NBF)`,
        'Trekk fra annen væske og ernæring som gis',
      ],
    },
    { tittel: 'Hastighet', verdi: `${tall((hs / 24).toFixed(1))} ml/t`, klasse: '', grunnlag: ['Basalbehov per døgn ÷ 24'] },
  ];
}

// ---------- Brannskade (Parkland første døgn) ----------

// Uten oppgitt brannareal regnes ingenting ut: et tomt felt er ikke det samme
// som 0 % (v1 viste «Ikke behov for spesiell væskebehandling»).
export const OPPGI_BRANN = 'Oppgi brannskade i % (2.–3. grad) for å beregne';

export function brann(p) {
  const k = T.parkland;
  const b = p.brannPst;
  if (!p.brannOppgitt) {
    return [{ tittel: '', verdi: OPPGI_BRANN, klasse: '', grunnlag: ['Brannskade er ikke oppgitt (feltet er tomt). Skriv 0 hvis det ikke er brannskade.'] }];
  }
  const ingen = [{
    tittel: '', verdi: 'Ikke behov for spesiell væskebehandling', klasse: '',
    grunnlag: [`Parkland brukes fra ${k.minsteProsent} % brannskade (2.–3. grad)`, 'Under det er i.v. væske vanligvis ikke nødvendig hvis barnet drikker selv'],
  }];
  if (b < k.minsteProsent) return ingen;

  const parkland = p.vektKg * k.mlPerKgPerProsent * b;
  const første8 = (parkland / 2) / 8;
  const neste16 = (parkland / 2) / 16;
  const hs50 = hollidaySegarMlDøgn(p.vektKg) / 2;
  const formel = [`Parkland: ${k.mlPerKgPerProsent} ml/kg/% × ${kg(p)} × ${tall(b)} %`];
  const fordeling = [
    'Halvparten de første 8 t, resten de neste 16 t',
    'Regnet fra skadetidspunktet, ikke fra innleggelsen',
    'Forutsetter at ingen væske er gitt: trekk fra det som er gitt, og ta igjen et etterslep i løpet av 1–2 t (OUS)',
  ];

  if (p.vektKg > k.grenseKg) {
    return [
      { tittel: 'Ringer-Ac.', navn: 'Ringer-acetat, første døgn', verdi: `${tall(rund(parkland))} ml`, klasse: '', grunnlag: formel },
      { tittel: 'Hastighet: første 8t / neste 16t', verdi: `${tall(første8.toFixed(0))} ml/t / ${tall(neste16.toFixed(0))} ml/t`, klasse: '', grunnlag: fordeling },
      { tittel: 'Basalbehov', verdi: 'Vanligvis ikke nødvendig', klasse: '', grunnlag: [`Vekt over ${k.grenseKg} kg`] },
    ];
  }
  const d = p.vektKg > k.smaabarnKg ? 0 : 1;
  return [
    { tittel: 'Ringer-Ac./Plasmalyte', navn: 'Ringer-acetat / Plasmalyte, første døgn', verdi: `${tall(rund(parkland))} ml`, klasse: '', grunnlag: formel },
    { tittel: 'Hastighet: første 8t | neste 16t', verdi: `${tall(første8.toFixed(d))} ml/t | ${tall(neste16.toFixed(d))} ml/t`, klasse: '', grunnlag: fordeling },
    {
      tittel: 'Basalbehov Plasmalyte Glucos', verdi: `${tall(rund(hs50))} ml/døgn`, klasse: '',
      grunnlag: ['50 % av Holliday & Segar', hollidaySegarTekst(), `Vekt ${kg(p)}`],
    },
    { tittel: 'Hastighet basalbehov', verdi: `${tall((hs50 / 24).toFixed(1))} ml/t`, klasse: '', grunnlag: ['Basalbehov per døgn ÷ 24'] },
  ];
}

// ---------- Diurese ----------

export function diurese(p) {
  const { mlPerKgT } = velg(T.urinproduksjon, p);
  const { mlPerÅr, tilleggMl, maksMl } = T.blaerevolum;
  const blære = Math.min(Math.round(år(p) * mlPerÅr + tilleggMl), maksMl);
  return [
    {
      tittel: 'Urinproduksjon', verdi: `${tall(rund(p.vektKg * mlPerKgT))} ml/t`, klasse: 'yellow',
      grunnlag: [`${tall(mlPerKgT)} ml/kg/t × ${kg(p)}`, `${tall(mlPerKgT)} ml/kg/t: ${båndTekst(T.urinproduksjon, p)}`],
    },
    {
      tittel: 'Blærevolum', verdi: `${blære} ml`, klasse: 'yellow',
      grunnlag: [`Alder i år × ${mlPerÅr} + ${tilleggMl} ml = ${tall(rund(år(p)))} × ${mlPerÅr} + ${tilleggMl}`, `Rundet til hele ml, høyst ${maksMl} ml`],
    },
    { tittel: 'Kateterstørrelse', navn: 'Urinkateter, størrelse', verdi: `${velg(T.kateter, p).fr} fr`, klasse: 'yellow', grunnlag: [oppslag(T.kateter, p)] },
  ];
}

// Brann-fanen: diuresemålet ved brannskade i stedet for normal urinproduksjon.
export function brannDiurese(p) {
  const { fraMlPerKgT: fra, tilMlPerKgT: til } = velg(T.brannDiurese, p);
  const [, ...resten] = diurese(p);
  return [
    {
      tittel: 'Diuresemål', navn: 'Mål for timediurese ved brannskade',
      verdi: `${tall(rund(p.vektKg * fra))} - ${tall(rund(p.vektKg * til))} ml/t`, klasse: 'yellow',
      grunnlag: [
        `${tall(fra)}–${tall(til)} ml/kg/t × ${kg(p)}`,
        `${tall(fra)}–${tall(til)} ml/kg/t: ${båndTekst(T.brannDiurese, p)}`,
        'OUS Traumemanualen: infusjonen styres etter timediuresen',
      ],
    },
    ...resten,
  ];
}

// ---------- Blod ----------

// Tre figurer, én per produkt. Visningen er den samme for Blodprodukter og MTP.
const BLODNAVN = { SAG: 'Erytrocyttkonsentrat (SAG)', Plasma: 'Plasma', TBC: 'Trombocyttkonsentrat (TBC)' };
const blodfigur = (tittel, verdi, grunnlag) => ({ tittel, navn: BLODNAVN[tittel], verdi, klasse: 'default', grunnlag });
const enheter = n => `${n} ${n === 1 ? 'enhet' : 'enheter'}`;

export function blodprodukter(p) {
  const b = T.blodprodukter;
  const ml = rund(p.vektKg * b.mlPerKg);
  const utregning = `${b.mlPerKg} ml/kg × ${kg(p)} = ${tall(ml)} ml`;
  if (p.vektKg >= b.enEnhetFraKg) {
    const g = [utregning, `Fra ${b.enEnhetFraKg} kg: én enhet (pose) av hvert produkt`];
    return ['SAG', 'Plasma', 'TBC'].map(produkt => blodfigur(produkt, enheter(1), g));
  }
  const g = [utregning, `Fra ${b.enEnhetFraKg} kg: én enhet av hvert produkt`];
  return ['SAG', 'Plasma', 'TBC'].map(produkt => blodfigur(produkt, `${tall(ml)} ml`, g));
}

// Massiv transfusjonsprotokoll: ml per enhet til og med grensen, hele enheter over.
export function mtp(p) {
  const m = T.mtp;
  const ml = tall(rund(p.vektKg * m.mlPerKg));
  if (p.vektKg > m.grenseKg) {
    const g = [
      `Over ${m.grenseKg} kg: hele enheter, som til voksne (traumepakke 5 : 5 : 1)`,
      'Gis etter effekt; ny pakke bestilles ved behov',
    ];
    return [
      blodfigur('SAG', enheter(m.sagEnheter), g),
      blodfigur('Plasma', enheter(m.plasmaEnheter), g),
      blodfigur('TBC', enheter(m.tbcEnheter), g),
    ];
  }
  const g = antall => [
    `${m.mlPerKg} ml/kg × ${kg(p)} = ${ml} ml per delmengde`, `${antall} × ${ml} ml`,
    `Til og med ${m.grenseKg} kg; over det hele enheter`, 'Gis etter effekt',
  ];
  return [
    blodfigur('SAG', `${ml} ml x 4`, g(4)),
    blodfigur('Plasma', `${ml} ml x 4`, g(4)),
    blodfigur('TBC', `${ml} ml x 1`, g(1)),
  ];
}

// ---------- Anafylaksi ----------

export function hypotensjon(p) {
  const b = velg(T.hypotensjon, p);
  const verdi = b.tekst ?? `< ${b.grunnverdi + b.perÅr * Math.floor(år(p))}`;
  const grunnlag = [oppslag(T.hypotensjon, p)];
  if (b.tekst === undefined) grunnlag.unshift(`${b.grunnverdi} + ${b.perÅr} × alder i hele år (${Math.floor(år(p))})`);
  return [{ tittel: 'Hypotensjon SBT', navn: 'Hypotensjon, systolisk blodtrykk', verdi, klasse: 'red', grunnlag }];
}

export function anafylaksiVaeske(p) {
  const v = T.anafylaksiVaeske;
  const rad = { tittel: 'Ringer-acetat / NaCl 9 mg/ml', klasse: 'default', info: v.info };
  if (år(p) > v.voksenOverÅr) {
    return [{ ...rad, dose: `${v.voksenbolusMl} ml`, volum: 'deretter 1-2 l', perKg: `> ${v.voksenOverÅr} år`, grunnlag: [`Over ${v.voksenOverÅr} år: voksendosering`] }];
  }
  const ml = p.vektKg * v.mlPerKg;
  const tak = ml >= v.voksenbolusMl;
  return [{
    ...rad,
    dose: `${tall(tak ? v.voksenbolusMl : Math.round(ml * 100) / 100)} ml`,
    volum: `inntil ${p.vektKg >= v.boluserFraKg ? v.boluserTung : v.boluser} boluser/t`,
    perKg: tak ? '= voksenbolus' : `${v.mlPerKg} ml/kg`,
    grunnlag: [
      `Bolus ${v.mlPerKg} ml/kg × ${kg(p)}, høyst ${v.voksenbolusMl} ml`,
      `Fra ${v.boluserFraKg} kg inntil ${v.boluserTung} boluser, ellers ${v.boluser}`,
    ],
  }];
}

// Navnene data/faner.js kan bruke, og hvilken blokktype de hører til.
export const BEREGNINGER = {
  respirasjon: { type: 'tall', fn: respirasjon },
  tidalvolum: { type: 'tall', fn: tidalvolum },
  sirkulasjon: { type: 'tall', fn: sirkulasjon },
  blodvolum: { type: 'tall', fn: blodvolum },
  luftvei: { type: 'tall', fn: luftvei },
  hlr: { type: 'tall', fn: hlr },
  defibrillering: { type: 'tall', fn: defibrillering },
  vaeske: { type: 'tall', fn: vaeske },
  brann: { type: 'tall', fn: brann },
  diurese: { type: 'tall', fn: diurese },
  brannDiurese: { type: 'tall', fn: brannDiurese },
  hypotensjon: { type: 'tall', fn: hypotensjon },
  blodprodukter: { type: 'tall', fn: blodprodukter },
  mtp: { type: 'tall', fn: mtp },
  anafylaksiVaeske: { type: 'tabell', fn: anafylaksiVaeske },
};
