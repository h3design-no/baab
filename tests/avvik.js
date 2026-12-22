// GODKJENTE FORSKJELLER FRA v1
//
// Fasittesten sammenligner hver rad v2 viser med det v1 viste. En forskjell er
// bare lov hvis den står her. Hvert avvik sier nøyaktig hva v2 skal vise i
// stedet, som en funksjon av v1-teksten (`forvent`), slik at avviket ikke kan
// skjule andre endringer i samme felt.
//
//   felt: title | dose | dose_volume | formula | class | dialogText
//   forvent(v1tekst, felt, pasient): pasienten (vektKg, alderMnd) for avvik som avhenger av den
//   godta(v1, v2, felt, pasient): i stedet for forvent, for avvik som ikke kan regnes ut
//                    fra v1-teksten alene (f.eks. flere desimaler); v1 og v2 er normalisert
//   status: 'til godkjenning' til hka har godkjent endringen, deretter 'godkjent'
//   fjernRad: true   v1-raden med tittel som matcher, vises ikke lenger i v2
//   delRad: (v1rad, pasient) → [rader] | null   v1-raden vises som disse radene i v2 (i v1-form);
//                    null: avviket gjelder ikke denne pasienten
//   faner: [...]     sammen med fjernRad: raden fjernes bare i disse fanene
//   nyRad: true      raden med tittel som matcher, i fanene i `faner`, fantes ikke i v1
//
// Generelt, ikke oppført per rad (se fasit.test.js):
//   - Desimaltegn: v2 viser komma. Sammenligningen ser bort fra , og .
//   - Flyttallsstøy: der v1 skrev ut uavrundede tall (f.eks. «738.0000000000001 ml»)
//     for vekt med desimaler, viser v2 avrundet. v1 tok bare hele kilo.

// Gjør om en v1-dose i μg/mg/g (feilaktig masse) til samme tall i mmol.
function masseTilMmol(tekst, perKg = '') {
  const m = tekst.match(/^([\d.]+) (μg|mg|g)$/);
  if (!m) return tekst;
  const mmol = Number(m[1]) * { 'μg': 1e-3, mg: 1, g: 1e3 }[m[2]];
  return `${parseFloat(mmol.toFixed(2))} mmol${perKg}`;
}

// Nytt tak: v2 viser v1-tallene (dose i mg, volum i ml), men ingen over taket.
// '1.05 - 1.4 g' med tak 1000 mg → '1 g'; '0.9 - 1.2 g' → '0.9 - 1 g'.
const MG = { 'μg': 1e-3, mg: 1, g: 1e3, ml: 1 };
// '0.9 - 1.2 g' → [900, 1200] (mg); '12 ml' → [12]
function mengder(s) {
  const m = s.match(/^([\d.]+)(?: - ([\d.]+))? (μg|mg|g|ml)$/);
  return m ? [m[1], m[2]].filter(Boolean).map(x => Number(x) * MG[m[3]]) : null;
}

function medTak(v1, v2, felt, takMg, takMl) {
  const tak = felt === 'dose' ? takMg : takMl;
  const a = mengder(v1)?.map(x => Math.min(x, tak));
  const b = mengder(v2);
  if (!a || !b) return false;
  const forventet = a.length === 2 && Math.abs(a[0] - a[1]) < 1e-9 ? [a[0]] : a;
  return forventet.length === b.length && forventet.every((x, i) => Math.abs(x - b[i]) <= 1e-3 * Math.max(1, x));
}

// Titler der formelen er flyttet ut i grunnlaget (vises ved trykk på verdien).
const NYE_TITLER = [
  [/^Robinul\/Neostigmin 0\.5 \/ 2\.5 mg\/ml$/, 'Robinul-Neostigmin 0,5/2,5 mg/ml'],
  [/^TV 6-8 ml\/kg$/, 'TV'],
  [/^Blodvolum \d+ ml\/kg$/, 'Blodvolum'],
  [/^Urinproduksjon [\d.,]+ ml\/kg\/t$/, 'Urinproduksjon'],
  [/^Defibrillering: \d+ J\/kg$/, 'Defibrillering'],
  [/^Plasmalyte Glucos$/, 'Basalbehov Plasmalyte Glucos'],
  [/^Parkland: Ringer-Ac\.$/, 'Ringer-Ac.'],
  [/^Parkland: Ringer-Ac\.\/Plasmalyte$/, 'Ringer-Ac./Plasmalyte'],
  [/^Basalbehov\(H&S50%\): Plasmalyte Glucos$/, 'Basalbehov Plasmalyte Glucos'],
  [/^Hastighet H&S50%$/, 'Hastighet basalbehov'],
  [/^Tube størrelse$/, 'Tube'],
];

export const avvik = [
  {
    id: 'formel-i-grunnlag',
    felt: ['title'],
    forvent: v1 => NYE_TITLER.find(([re]) => re.test(v1))?.[1] ?? v1,
    grunn: 'Formelen er tatt ut av overskriften («TV 6-8 ml/kg» → «TV», «Parkland: Ringer-Ac.» → «Ringer-Ac.»; '
      + 'dessuten «Tube størrelse» → «Tube» og «Robinul/Neostigmin 0,5 / 2,5 mg/ml» → '
      + '«Robinul-Neostigmin 0,5/2,5 mg/ml») '
      + 'og vises i stedet som grunnlag ved trykk eller hover på verdien, sammen med pasientens tall og '
      + 'hvilket alders-/vektbånd et oppslag traff. Verdiene er uendret.',
    status: 'godkjent',
  },
  {
    id: 'holliday-segar-rad',
    tittel: /^Basalt væskebehov$/,
    felt: [],
    fjernRad: true,
    forvent: v1 => v1,
    grunn: 'Raden «Basalt væskebehov: Holliday & Segar :» var bare en ledetekst, ikke en verdi. '
      + 'Holliday & Segar står nå i grunnlaget for basalbehovet.',
    status: 'godkjent',
  },
  {
    id: 'calcium-enhet',
    tittel: /^Calciumglukonat /,
    felt: ['dose', 'formula'],
    forvent: (v1, felt) => (felt === 'formula' ? masseTilMmol(v1.replace('/kg', ''), '/kg') : masseTilMmol(v1)),
    grunn: 'v1 viste dosen av calciumglukonat (0,1 mmol/kg) med masseenhet: «500 μg» og «100 μg/kg» '
      + 'for en dose på 0,5 mmol. Volumet var riktig. v2 viser mmol.',
    status: 'godkjent',
  },
  {
    id: 'nacl-enhet',
    tittel: /^NaCl 1 mmol\/ml$/,
    felt: ['dose', 'formula'],
    forvent: v1 => v1.replace(/ ml(\/kg)?$/, ' mmol$1'),
    grunn: 'v1 viste dosen av NaCl 1 mmol/ml som volum («20 ml», «2 ml/kg»). Med styrke 1 mmol/ml '
      + 'er tallet det samme, men dosen er stoffmengde: v2 viser «20 mmol» og «2 mmol/kg». Volumkolonnen er uendret.',
    status: 'godkjent',
  },
  {
    id: 'plassholder-info',
    felt: ['dialogText'],
    forvent: v1 => (/^(test|test<h3>test<\/h3>|Adrenalin dialog text)$/.test(v1) ? '' : v1),
    grunn: 'Plassholdertekster («test», «Adrenalin dialog text») er fjernet. Dialogen viser at '
      + 'informasjon mangler, og kontroll.html lister medikamentene som mangler tekst.',
    status: 'godkjent',
  },
  {
    id: 'blod-som-figurer',
    tittel: /^(Blodprodukter|Blod: MTP)$/,
    felt: [],
    forvent: v1 => v1,
    // «SAG: 150 ml» → figuren SAG med verdien «150 ml»; «5 SAG» → «5 enheter».
    delRad: v1 => ['dose', 'dose_volume', 'formula'].map(felt => {
      const del = String(v1[felt]).match(/^(SAG|Plasma|TBC): (.+)$/);
      if (del) return { title: del[1], dose: del[2], class: 'default' };
      const [, n, produkt] = String(v1[felt]).match(/^(\d+) (SAG|Plasma|TBC)$/);
      return { title: produkt, dose: `${n} ${n === '1' ? 'enhet' : 'enheter'}`, class: 'default' };
    }),
    grunn: 'Blodprodukter og MTP var medikamentrader med SAG, Plasma og TBC i kolonnene for dose, volum '
      + 'og per kg. Nå er de en egen boks med tre verdier (SAG, Plasma, TBC), og MTP står over '
      + 'medikamenttabellen i Akutt i stedet for først i den. Over grensen står «5 enheter» for «5 SAG». '
      + 'Tallene er uendret.',
    status: 'godkjent',
  },
  {
    id: 'defibrillering-tak',
    tittel: /^Defibrillering/,
    felt: ['dose'],
    forvent: v1 => `${Math.min(Math.round(parseFloat(v1)), 200)} J`,
    grunn: 'Stans-fanen ga 4 J/kg uten øvre grense (53 kg → 212 J) og med desimaler (12,3 kg → 49,2 J), '
      + 'mens sløyfeguiden stoppet på 200 J og viste hele joule. Nå gir begge hele joule og høyst 200 J.',
    status: 'godkjent',
  },
  {
    id: 'like-ender',
    felt: ['dose', 'dose_volume'],
    forvent: v1 => v1.replace(/^(\S+) - \1 /, '$1 '),
    grunn: 'Når begge ender av et intervall viser samme tall (maksdosen nådd, eller små volum som rundes likt), '
      + 'viste v1 «400 - 400 mg» og «0,1 - 0,1 ml». v2 viser «400 mg» og «0,1 ml».',
    status: 'godkjent',
  },
  {
    id: 'aldersgrense-skrivefeil',
    felt: ['dose'],
    forvent: v1 => v1.replace('Nedre aldrsgrense:', 'Nedre aldersgrense:'),
    grunn: 'Skrivefeil: «Nedre aldrsgrense» → «Nedre aldersgrense».',
    status: 'godkjent',
  },
  {
    id: 'blodvolum-ml',
    tittel: /^Blodvolum/,
    felt: ['dose'],
    forvent: v1 => `${v1} ml`,
    grunn: 'Blodvolumet ble vist uten enhet («1200»). v2 viser «1200 ml».',
    status: 'godkjent',
  },
  {
    id: 'autoinjektor-30-kg',
    tittel: /^Adrenalin autoinjektor/,
    felt: ['dose', 'dose_volume', 'formula'],
    forvent: (v1, felt, p) => (p.vektKg === 30
      ? { dose: '300 μg', dose_volume: '(0,3 mg)', formula: '≥ 30 kg' }[felt]
      : v1.replace('> 30 kg', '≥ 30 kg')),
    grunn: 'Ved nøyaktig 30 kg ga v1 150 μg (≤ 30 kg). Kildene sier «< 30 kg: 150, > 30 kg: 300» og '
      + 'sier ingenting om 30 kg; hka har valgt 300 μg fra og med 30 kg. Etiketten «> 30 kg» er «≥ 30 kg».',
    status: 'godkjent',
  },
  {
    id: 'preparatnavn-fra-info',
    felt: ['dialogText'],
    forvent: v1 => (/^(Cordarone|Marcain|Nimbex|Toradol|Flagyl|Dynastat|Fibryga, Riastap|Cyklokapron, Pilexam|Curacit|Copneg)$/.test(v1)
      ? '' : v1.replace(/^(Dexdor|Sufentanil), \* /, '* ')),
    grunn: 'Infotekster som bare var preparatnavn («Marcain», «Fibryga, Riastap» …) er flyttet til preparatlista '
      + '(data/preparater.js, fra FEST), som vises i dialogen og finnes ved søk. «Dexdor, » og «Sufentanil, » '
      + 'er fjernet foran merknaden om dødvolum.',
    status: 'godkjent',
  },
  {
    id: 'brann-ikke-oppgitt',
    tittel: /^$/,
    felt: ['dose'],
    forvent: (v1, felt, p) => (p.brannOppgitt ? v1 : 'Oppgi brannskade i % (2.–3. grad) for å beregne'),
    grunn: 'Med tomt brannfelt viste Brann-fanen «Ikke behov for spesiell væskebehandling», som om arealet var 0 %. '
      + 'Nå står det «Oppgi brannskade i % (2.–3. grad) for å beregne». Oppgitt 0 % gir fortsatt «Ikke behov».',
    status: 'godkjent',
  },
  {
    id: 'volum-presisjon',
    felt: ['dose_volume'],
    // v2 har flere desimaler enn v1 og samme verdi innenfor avrundingen av begge,
    // eller «< 0.01» der v1 viste 0.
    godta: (v1, v2) => {
      const deler = s => (s.match(/^(.*) ml$/)?.[1] ?? '').split(' - ');
      let a = deler(v1);
      const b = deler(v2);
      if (a.length === 2 && b.length === 1 && a[0] === a[1]) a = [a[0]];
      if (a.length !== b.length) return false;
      const des = t => (t.split('.')[1] ?? '').length;
      return b.every((t, i) => t === a[i] || (t === '< 0.01'
        ? Number(a[i]) === 0
        : des(t) > des(a[i]) && Math.abs(Number(t) - Number(a[i])) <= 0.5 * 10 ** -des(a[i]) + 0.5 * 10 ** -des(t) + 1e-9));
    },
    grunn: 'Volumet ble avrundet til et fast antall desimaler, også når det viste tallet ble langt fra det utregnede: '
      + 'morfin ved 5,1 kg «0 - 0,1 ml» (utregnet 0,0255–0,051 ml), adrenalin i.m. ved 0,3 kg «0 ml», propofol ved '
      + '5,1 kg «2 - 3 ml» (1,53–2,55 ml), Robinul-Neostigmin ved 12 kg «0,2 ml» (0,24 ml). Nå får volumet flere '
      + 'desimaler (høyst 2) når avviket ellers ville vært over 5 %, «< 0,01 ml» i stedet for 0, og raden merkes '
      + '«fortynn» når et volum er under 0,1 ml. Funn K1, K2.',
    status: 'godkjent',
  },
  {
    id: 'volum-under-tak',
    tittel: /^Ibuprofen /,
    felt: ['dose_volume'],
    // (begge ender ved maks: «66.7 - 66.7 ml» → «66.6 ml», som i like-ender)
    forvent: v1 => v1.replace(/\b66\.7\b/g, '66.6').replace(/^(\S+) - \1 /, '$1 '),
    grunn: 'Ved maksdosen rundes volumet ned, så det viste volumet ikke gir mer enn maks: ibuprofen 400 mg av 6 mg/ml '
      + 'er 66,67 ml, og 66,7 ml ville gitt 400,2 mg. v2 viser 66,6 ml. Ingen andre maksdoser gir et volum som '
      + 'rundes opp. Funn K4.',
    status: 'godkjent',
  },
  {
    id: 'autoinjektor-i-medisiner',
    tittel: /^Adrenalin autoinjektor$/,
    faner: ['medisiner'],
    felt: [],
    nyRad: true,
    forvent: v1 => v1,
    grunn: 'Adrenalin autoinjektor står også i Medisiner-fanen, så et søk på «EpiPen» eller «Jext» finner raden for '
      + 'autoinjektor (150/300 μg) og ikke adrenalin 0,01 mg/ml. Raden er den samme som i Anafylaksi. Funn K7.',
    status: 'godkjent',
  },
  {
    id: 'klonidin-fortynnet',
    tittel: /^Klonidin 0\.015 mg\/ml$/,
    felt: ['dialogText'],
    forvent: () => 'Volumet gjelder klonidin fortynnet til 15 μg/ml: 1 ml klonidin 150 μg/ml (Catapresan, Clotaxip …) '
      + 'blandes med 9 ml NaCl 9 mg/ml. Ufortynnet 150 μg/ml er samme dose bare en tidel av volumet.',
    grunn: 'Raden regner med klonidin 15 μg/ml, mens preparatene er 150 μg/ml. Raden har nå merknaden «Fortynnet: '
      + '1 ml 150 μg/ml + 9 ml NaCl 9 mg/ml», og dialogen forklarer fortynningen (plassholderen «test» er erstattet). '
      + 'Dosen og volumet er uendret.',
    status: 'godkjent',
  },
  {
    id: 'paracetamol-tak',
    tittel: /^Paracetamol /,
    felt: ['dose', 'dose_volume'],
    godta: (v1, v2, felt) => medTak(v1, v2, felt, 1000, 100),
    grunn: 'Paracetamol i.v. hadde ikke tak: 15 år og 70 kg ga 1,05–1,4 g (105–140 ml). Nå høyst 1 g (100 ml) per dose, '
      + 'som i preparatomtalen og smerteretningslinjen (hka). Under 50 kg er dosene uendret.',
    status: 'godkjent',
  },
  {
    id: 'bupivakain-maksdose',
    tittel: /^Bupivakain /,
    felt: ['dose', 'dose_volume', 'formula'],
    godta: (v1, v2, felt) => (felt === 'formula' ? v2 === `maks ${v1}` : medTak(v1, v2, felt, 150, 60)),
    grunn: '2,5 mg/kg ble vist som en dose uten tak. Det er maksdosen (hka): raden viser «maks» foran dosen og '
      + '«maks 2,5 mg/kg», og har voksentaket 150 mg (60 ml), som nås ved 60 kg. Under 60 kg er tallene uendret.',
    status: 'godkjent',
  },
  {
    id: 'lidokain-maksdose',
    tittel: /^Lidokain /,
    felt: ['dose', 'dose_volume', 'formula', 'dialogText'],
    // Ny dosering: v2 = min(5 mg/kg × vekt, 200 mg) av 10 mg/ml, uavhengig av v1-tallene.
    godta: (v1, v2, felt, p) => {
      if (felt === 'dialogText') return v1 === 'test' && v2 === 'Maksdose uten adrenalin. Med adrenalin: se «Lidokain m/adrenalin».';
      if (felt === 'formula') return v2 === 'maks 5 mg/kg';
      const mg = Math.min(5 * p.vektKg, 200);
      const [x, ...rest] = mengder(v2) ?? [];
      const forventet = felt === 'dose' ? mg : mg / 10;
      return rest.length === 0 && Math.abs(x - forventet) <= 0.05 * forventet + 0.005;
    },
    grunn: 'Lidokain viste 3–7 mg/kg som doseintervall uten tak og uten skille mellom med og uten adrenalin. Nå er '
      + 'raden maksdosen uten adrenalin, 5 mg/kg, vist med «maks», med voksentaket 200 mg (20 ml), som nås ved 40 kg. '
      + 'Med adrenalin står på egen rad (lidokain-adrenalin-ny) (hka).',
    status: 'godkjent',
  },
  {
    id: 'lidokain-adrenalin-ny',
    tittel: /^Lidokain m\/adrenalin /,
    faner: ['oversikt', 'brann', 'medisiner'],
    felt: [],
    nyRad: true,
    forvent: v1 => v1,
    grunn: 'Lidokain med adrenalin er lagt til som egen rad (hka): maksdose 7 mg/kg av 10 mg/ml, voksentak 500 mg (50 ml), '
      + 'som nås ved 72 kg. Preparatene (Xylocain-Adrenalin m.fl., ATC N01BB52) er hentet fra FEST. Står etter lidokain.',
    status: 'godkjent',
  },
  {
    id: 'ropivakain-ny',
    tittel: /^Ropivakain /,
    faner: ['oversikt', 'brann', 'medisiner'],
    felt: [],
    nyRad: true,
    forvent: v1 => v1,
    grunn: 'Ropivakain 2 mg/ml er lagt til (hka): maksdose 3,5 mg/kg, voksentak 225 mg (112,5 ml), som nås ved 64 kg. '
      + 'Står etter bupivakain i Oversikt og Brann, og i Medisiner.',
    status: 'godkjent',
  },
  {
    id: 'benpen-fjernet',
    tittel: /^Benpen /,
    felt: [],
    fjernRad: true,
    forvent: v1 => v1,
    grunn: 'Benzylpenicillin (25 mg/kg av 10 mg/ml, maks 1,2 g) er fjernet (hka). Kombinasjonen var ikke bekreftet i '
      + 'en norsk prosedyre, og 10 mg/ml er en sluttfortynning som ikke var merket.',
    status: 'godkjent',
  },
  {
    id: 'aldersgrense-1-maaned',
    tittel: /^(Cisatrakurium|Ondansetron) /,
    felt: ['dose', 'dose_volume', 'formula', 'class'],
    forvent: (v1, felt, p) => (p.alderMnd >= 1 ? v1
      : { dose: 'Nedre aldersgrense:', dose_volume: '1 måned', formula: '', class: 'default' }[felt]),
    grunn: 'Cisatrakurium og ondansetron hadde ingen nedre aldersgrense, men preparatomtalene gjelder fra 1 måned. '
      + 'Ved 0 måneder viser radene nå «Nedre aldersgrense: 1 måned» i stedet for en dose (hka). Fra 1 måned er tallene uendret.',
    status: 'godkjent',
  },
  {
    id: 'traneksamsyre-tak',
    tittel: /^Traneksamsyre /,
    felt: ['dose', 'dose_volume'],
    godta: (v1, v2, felt) => medTak(v1, v2, felt, 1000, 10),
    grunn: 'Taket for traneksamsyre var 1,5 g; nå 1 g (10 ml), som i traumekildene (OUS Traumemanualen, RCUK) (hka). '
      + 'Taket nås ved 67 kg; under det er dosene uendret.',
    status: 'godkjent',
  },
  {
    id: 'blodvolum-ous',
    tittel: /^Blodvolum/,
    felt: ['dose'],
    // v1: 85 ml/kg til og med 12 mnd, 80 til og med 36 mnd. v2: 80 fra 12 mnd, 75 fra 36 mnd.
    forvent: (v1, felt, p) => {
      const mlPerKg = p.alderMnd === 12 ? 80 : p.alderMnd === 36 ? 75 : null;
      return mlPerKg ? `${Math.round(p.vektKg * mlPerKg * 100) / 100} ml` : `${v1} ml`;
    },
    grunn: 'Blodvolumet skiftet fra 85 til 80 ml/kg først ved 13 måneder og fra 80 til 75 ml/kg først etter 3 år. '
      + 'OUS Traumemanualen (tabell 19.4) har < 1 år 85, 1–2 år 80 og fra 3 år 75 ml/kg (hka: følg OUS). '
      + 'Endringen gjelder 12 måneder (80) og 3 år (75). Funn P14.',
    status: 'godkjent',
  },
  {
    id: 'blaerevolum-tak',
    tittel: /^Blærevolum$/,
    felt: ['dose'],
    forvent: v1 => `${Math.min(parseFloat(v1), 400)} ml`,
    grunn: 'Blærevolumet (alder + 1) × 30 ml fortsatte til 18 år (570 ml), men formelen gjelder til 12 år (NBF). '
      + 'Nå høyst 400 ml (hka), som nås ved 12 år og 4 måneder: fra 13 år vises 400 ml. Funn P12.',
    status: 'godkjent',
  },
  {
    id: 'brann-over-30-kg',
    tittel: /^$/,
    felt: [],
    // Over 30 kg og 10–14 %: v1 viste «Ikke behov», v2 Parkland som ved 15 % (i v1-form).
    delRad: (v1, p) => {
      if (!(p.brannOppgitt && p.vektKg > 30 && p.brannPst >= 10 && p.brannPst < 15)) return null;
      const ml = p.vektKg * 3 * p.brannPst;
      return [
        { title: 'Parkland: Ringer-Ac.', dose: `${Math.round(ml * 100) / 100} ml`, class: '' },
        { title: 'Hastighet: første 8t / neste 16t', dose: `${(ml / 2 / 8).toFixed(0)} ml/t / ${(ml / 2 / 16).toFixed(0)} ml/t` },
        { title: 'Basalbehov', dose: 'Vanligvis ikke nødvendig' },
      ];
    },
    forvent: v1 => v1,
    grunn: 'Over 30 kg ga Brann-fanen Parkland først fra 15 % brannskade; ved 10–14 % stod det «Ikke behov for spesiell '
      + 'væskebehandling». OUS Traumemanualen (Brannskader, Metodebok 2026) gir barn Parkland fra 10 %, også over 30 kg; '
      + '15 % gjelder voksne (hka: følg OUS). Funn P10.',
    status: 'godkjent',
  },
  {
    id: 'brann-diuresemaal',
    tittel: /^Urinproduksjon/,
    faner: ['brann'],
    felt: [],
    fjernRad: true,
    forvent: v1 => v1,
    grunn: 'Brann-fanen viste normal urinproduksjon etter alder (2 / 1,5 / 1 / 0,5 ml/kg/t). Nå viser den målet for '
      + 'timediurese ved brannskade etter OUS Traumemanualen: under 30 kg 1–2 ml/kg/t, over 30 kg 0,5–1 ml/kg/t som '
      + 'for voksne (hka). Akutt-fanen viser fortsatt normal urinproduksjon. Funn P11.',
    status: 'godkjent',
  },
  {
    id: 'brann-diuresemaal-ny',
    tittel: /^Diuresemål$/,
    faner: ['brann'],
    felt: [],
    nyRad: true,
    forvent: v1 => v1,
    grunn: 'Se brann-diuresemaal.',
    status: 'godkjent',
  },
  {
    id: 'blod-en-enhet',
    tittel: /^(SAG|Plasma|TBC)$/,
    felt: ['dose'],
    // Gjelder Blodprodukter (ml-verdier); MTP over 30 kg viser allerede enheter og er uendret.
    forvent: (v1, felt, p) => (p.vektKg >= 40 && / ml$/.test(v1) ? '1 enhet' : v1),
    grunn: 'Blodprodukter stoppet SAG på 250 ml og plasma på 200 ml, mens TBC fortsatte uten tak (500 ml ved 100 kg). '
      + 'Nå viser alle tre «1 enhet» fra 40 kg, der 5 ml/kg er én pose plasma (hka). Under 40 kg er tallene uendret. Funn P15.',
    status: 'godkjent',
  },
  {
    id: 'enheter-normalverdier',
    tittel: /^(RF|HR)$/,
    felt: ['dose'],
    forvent: v1 => `${v1} /min`,
    grunn: 'Normalverdiene stod uten enhet. RF og HR viser nå «/min», TV «ml» og SBT «≈ … mmHg». SBT er et '
      + 'omtrentlig normalnivå, ikke en nedre grense: «≈» og forklaringen sier det, og forklaringen viser '
      + 'hypotensjonsgrensen (NBF, som i Anafylaksi). Forklaringen av TV sier at idealvekt skal brukes. '
      + 'Tallene er uendret. Funn P1, P2.',
    status: 'godkjent',
  },
  {
    id: 'enheter-normalverdier-sbt',
    tittel: /^SBT$/,
    felt: ['dose'],
    forvent: v1 => `≈ ${v1} mmHg`,
    grunn: 'Se enheter-normalverdier.',
    status: 'godkjent',
  },
  {
    id: 'enheter-normalverdier-tv',
    tittel: /^TV /,
    felt: ['dose'],
    forvent: v1 => `${v1} ml`,
    grunn: 'Se enheter-normalverdier.',
    status: 'godkjent',
  },
  {
    id: 'under-2-5-kg',
    felt: [],
    forvent: v1 => v1,
    grunn: 'v1 regnet ut alt ned til 0,3 kg. BAAB dekker ikke premature og barn med svært lav vekt: under 2,5 kg vises '
      + 'ingen verdier, bare «BAAB dekker ikke premature eller barn under 2,5 kg. Bruk nyfødtveilederen». Ved 0 måneder '
      + 'står en merknad om at verdiene gjelder fullbårne barn, og over 100 kg en advarsel om at det er utenfor det appen '
      + 'er laget for (hka). Funn P3, P6, P7, P13.',
    status: 'godkjent',
    brukesIkkeAvRader: true,
  },
  {
    id: 'maske-nyfodt',
    tittel: /^Maske$/,
    felt: ['dose'],
    forvent: v1 => v1.replace(/^# 00$/, '# 0'),
    grunn: 'Ansiktsmaske 00 ved 0 måneder er størrelsen for premature. BAAB gjelder fullbårne barn fra 2,5 kg, '
      + 'så nyfødte får maske 0 (hka). Funn P5.',
    status: 'godkjent',
  },
  {
    id: 'vektestimat-vekststudien',
    felt: [],
    forvent: v1 => v1,
    grunn: 'Vektanslaget ved tomt vektfelt er oppdatert etter Vekststudien i Bergen: gjennomsnittet av medianen for jenter '
      + 'og gutter, rundet til 0,5 kg under 3 år og hele kg fra 3 år (hka). v1 lå inntil 11 % under fra 9 år '
      + '(f.eks. 13 år 42 → 47 kg, 10 år 31 → 34 kg) og 18 % under ved fødsel (3 → 3,5 kg). Verdiene ved anslått vekt '
      + 'er kontrollert mot v1 regnet ut med det nye anslaget. Funn P17.',
    status: 'godkjent',
    brukesIkkeAvRader: true,
  },
  {
    id: 'alder-1-maaned',
    felt: [],
    forvent: v1 => v1,
    grunn: 'Alderen vises som «1 måned» i stedet for «1 måneder». Bare visning; ikke del av radene.',
    status: 'godkjent',
    brukesIkkeAvRader: true,
  },
];
