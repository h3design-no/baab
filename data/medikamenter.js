// MEDIKAMENTER
//
// Slik leses en oppføring:
//
//   fentanyl: {                       ← nøkkel brukt i data/faner.js
//     navn: 'Fentanyl',
//     styrke: '0,05 mg/ml',           ← vises i tittelen og brukes til volum
//     klasse: 'opioid',               ← farge (se css/app.css)
//     info: '…',                      ← tekst i dialogen når navnet trykkes (enkel HTML: <br> <b> <i>)
//     regimer: {
//       standard: { dose: '1–3 μg/kg', maks: '200 μg' },
//     },
//   },
//
// Felt i et regime (alle kan også stå på medikamentet og gjelde alle regimer):
//   dose            '1–3 mg/kg' (per kg) eller '2,5 mg' (fast dose). Intervall med – eller -.
//   maks            høyeste dose, f.eks. '200 μg'. Gjelder hver ende av intervallet.
//   styrke          '10 mg/ml'. Et regime kan ha egen styrke (f.eks. adrenalin til stans).
//   navn, klasse, info   overstyrer medikamentets.
//   minAlderMnd     under denne alderen vises «Nedre aldersgrense» i stedet for dose.
//   volumDesimaler  0, 1 (standard) eller 2 desimaler i volumet. Barn ≤ 5 kg får én mer.
//   dodvolum        '0,1 ml' legges til volumet (nasal administrasjon).
//   visEnhet        'mg' viser alltid dosen i mg i stedet for å velge μg/mg/g selv.
//   etikett         tekst i per-kg-kolonnen i stedet for den utregnede.
//   etterAlder / etterVekt   liste med bånd som overstyrer feltene over,
//                   se motor/grenser.js. Eksempel: deksklorfeniramin.
//
// Enheter: μg, mg, g, mmol, ml. Desimaltegn: komma eller punktum.
// Ingen tekst skal være plassholder; mangler info, la feltet stå tomt ('').
//
// Alle verdier er overført uendret fra v1 (drugList.js i 6b23e49), der dosene
// sto i μg/kg. Testene i tests/ kontrollerer at hver rad gir samme tall som v1.

export const medikamenter = {
  adrenalin: {
    navn: 'Adrenalin',
    klasse: 'vaso',
    regimer: {
      standard: { styrke: '0,01 mg/ml', dose: '1 μg/kg', info: '' },
      stans: { styrke: '0,1 mg/ml', dose: '10 μg/kg', maks: '1 mg', info: '' },
      anafylaksiIm: {
        navn: 'Adrenalin i.m.',
        styrke: '1 mg/ml',
        dose: '10 μg/kg',
        maks: '0,5 mg',
        volumDesimaler: 2,
        info: 'Anafylaksi: 0,01 mg/kg (= 0,1 mg/10 kg) intramuskulært i midtre, ytre lår, maks 0,5 mg. Voksne 0,3–0,5 mg.<br>Gjentas (samme dose) etter 5–10 min ved manglende effekt eller forverring.<br>Adrenalin er det eneste medikamentet som reduserer histaminfrigjøring fra mastceller. Ingen kontraindikasjon ved anafylaksi – gi så raskt som mulig.<br><b>NB: Adrenalin i.v. kun av helsepersonell med erfaring i bruk og titrering av vasopressor i klinisk praksis. Bruk da katastrofeadrenalin (0,1 mg/ml) eller fortynnet adrenalin – aldri 1 mg/ml ufortynnet i.v.</b><br>Vasoaktive medikamenter (intensiv) kan være aktuelt etter totalt 3 doser adrenalin i.m. og manglende effekt av gjentatte væskestøt.<br><br>Kilde: eHåndbok OUS (dok-ID 145781) / Norsk barnelegeforening',
      },
    },
  },

  alfentanil: {
    navn: 'Alfentanil', styrke: '0,5 mg/ml', klasse: 'opioid', info: '',
    regimer: { standard: { dose: '5–30 μg/kg' } },
  },

  amiodaron: {
    navn: 'Amiodaron', styrke: '50 mg/ml', info: 'Cordarone',
    regimer: {
      dose1: { dose: '5 mg/kg', maks: '300 mg' },
      dose2: { dose: '5 mg/kg', maks: '150 mg' },
    },
  },

  atropin: {
    navn: 'Atropin', styrke: '1 mg/ml', klasse: 'antimuscarinic', info: '',
    regimer: { standard: { dose: '10–20 μg/kg', maks: '1 mg' } },
  },

  benpen: {
    navn: 'Benpen', styrke: '10 mg/ml', info: '',
    regimer: { standard: { dose: '25 mg/kg', maks: '1200 mg' } },
  },

  bupivakain: {
    navn: 'Bupivakain', styrke: '2,5 mg/ml', klasse: 'local', info: 'Marcain',
    regimer: { standard: { dose: '2,5 mg/kg' } },
  },

  calciumglukonat: {
    // v1 viste denne dosen i μg/mg (enhetsfeil); volumet var riktig. Se tests/avvik.js.
    navn: 'Calciumglukonat', styrke: '0,225 mmol/ml', info: '', visEnhet: 'mmol',
    regimer: { standard: { dose: '0,1 mmol/kg', maks: '4,5 mmol' } },
  },

  cefazolin: {
    navn: 'Cefazolin', styrke: '100 mg/ml', info: '',
    regimer: { standard: { dose: '30 mg/kg', maks: '2000 mg' } },
  },

  cefuroxim: {
    navn: 'Cefuroxim', styrke: '100 mg/ml', info: '',
    regimer: { standard: { dose: '50 mg/kg', maks: '1500 mg' } },
  },

  cisatrakurium: {
    navn: 'Cisatrakurium', styrke: '2 mg/ml', klasse: 'nmbd', info: 'Nimbex',
    regimer: { standard: { dose: '0,15 mg/kg', maks: '100 mg' } },
  },

  deksametason: {
    navn: 'Deksametason', styrke: '4 mg/ml', info: 'Dexavit brukes til barn under skolealder',
    regimer: { standard: { dose: '0,1–0,4 mg/kg', maks: '12 mg', volumDesimaler: 1 } },
  },

  deksklorfeniramin: {
    navn: 'Deksklorfeniramin', styrke: '5 mg/ml', visEnhet: 'mg', volumDesimaler: 2,
    info: 'Polaramin® 5 mg/ml, i.m. eller langsomt i.v. Gis når pasienten er stabilisert. Har kun effekt på hudreaksjon.<br>OUS: barn 1–5 mg, > 12 år 10 mg. Presis aldersdosering (NBF):<br>< 6 mnd: 0,25 mg/kg<br>6 mnd–6 år: 2,5 mg<br>6–12 år: 5 mg<br>> 12 år: 10 mg<br>Alternativt antihistamin p.o. etter vekt/alder.<br><br>Kilde: Norsk barnelegeforening',
    regimer: {
      standard: {
        etterAlder: [
          { underMnd: 6, dose: '0,25 mg/kg' },
          { underÅr: 6, dose: '2,5 mg', etikett: '6 mnd-6 år' },
          { opptilÅr: 12, dose: '5 mg', etikett: '6-12 år' },
          { dose: '10 mg', etikett: '> 12 år' },
        ],
      },
    },
  },

  deksmedetomidin: {
    navn: 'Deksmedetomidin', styrke: '0,1 mg/ml',
    regimer: {
      nasal: {
        navn: 'Deksmedetomidin (nasal)*', dose: '2–4 μg/kg', maks: '200 μg', dodvolum: '0,1 ml',
        info: 'Dexdor, * Doseringsvolum for nasal administrasjon er oppgitt inkludert dødvolum på 0,1 ml',
      },
    },
  },

  diazepam: {
    navn: 'Diazepam', styrke: '5 mg/ml', klasse: 'benzo', info: '',
    regimer: { standard: { dose: '0,1 mg/kg' } },
  },

  fentanyl: {
    navn: 'Fentanyl', styrke: '0,05 mg/ml', klasse: 'opioid',
    info: 'Her kommer det endel nyttig tekst om legemiddelet<br>Bivirkninger: respirasjondepresjon',
    regimer: { standard: { dose: '1–3 μg/kg', maks: '200 μg' } },
  },

  fibrinogen: {
    navn: 'Fibrinogen', styrke: '20 mg/ml', info: 'Fibryga, Riastap',
    regimer: { standard: { dose: '35–70 mg/kg', maks: '5 g' } },
  },

  glykopyrron: {
    navn: 'Glykopyrron', styrke: '0,2 mg/ml', klasse: 'antimuscarinic', info: '',
    regimer: { standard: { dose: '5–10 μg/kg', maks: '400 μg' } },
  },

  hydrokortison: {
    navn: 'Hydrokortison', styrke: '50 mg/ml',
    info: 'Solu-Cortef 100 mg oppløst i 2 ml = 50 mg/ml.<br>Anafylaksi: 10 mg/kg i.v./i.m., maks 200 mg (OUS). Gis langsomt i.v.<br>NBF-tabell: < 6 mnd 25 mg, 6 mnd–6 år 50 mg, 6–12 år 100 mg, > 12 år 200 mg.<br>Alternativt prednisolon 1–2 mg/kg p.o.',
    regimer: { standard: { dose: '10 mg/kg', maks: '200 mg' } },
  },

  ibuprofen: {
    navn: 'Ibuprofen', styrke: '6 mg/ml', info: '',
    regimer: { standard: { dose: '6–10 mg/kg', maks: '400 mg', minAlderMnd: 6 } },
  },

  ketamin: {
    navn: 'Ketamin', klasse: 'sedative',
    regimer: {
      standard: { styrke: '10 mg/ml', dose: '1–3 mg/kg', info: '' },
      nasal: {
        navn: 'Ketamin (nasal)*', styrke: '50 mg/ml', dose: '1–1,5 mg/kg', dodvolum: '0,1 ml',
        info: '* Doseringsvolum for nasal administrasjon er oppgitt inkludert dødvolum på 0,1 ml',
      },
    },
  },

  ketorolak: {
    navn: 'Ketorolak', styrke: '30 mg/ml', info: 'Toradol',
    regimer: { standard: { dose: '0,5–0,6 mg/kg', maks: '30 mg', minAlderMnd: 12 } },
  },

  klonidin: {
    navn: 'Klonidin',
    regimer: {
      standard: { styrke: '0,015 mg/ml', dose: '1 μg/kg', maks: '75 μg', info: '' },
      perOs: {
        navn: 'Klonidin (per os)', styrke: '0,02 mg/ml', dose: '3–5 μg/kg', maks: '200 μg',
        info: 'Klonidin mikstur: gis 45 minutter preoperativt opptil 5 mikrog/kg ved uttalt angst, ADHD eller autisme',
      },
    },
  },

  lidokain: {
    navn: 'Lidokain', styrke: '10 mg/ml', klasse: 'local', info: '',
    regimer: { standard: { dose: '3–7 mg/kg' } },
  },

  metronidazol: {
    navn: 'Metronidazol', styrke: '5 mg/ml', info: 'Flagyl',
    regimer: { standard: { dose: '20 mg/kg', maks: '1500 mg' } },
  },

  midazolam: {
    navn: 'Midazolam', styrke: '1 mg/ml', klasse: 'benzo', info: '',
    regimer: { standard: { dose: '0,05–0,1 mg/kg' } },
  },

  morfin: {
    navn: 'Morfin', styrke: '10 mg/ml', klasse: 'opioid', info: '',
    regimer: { standard: { dose: '0,05–0,1 mg/kg', maks: '5 mg' } },
  },

  nacl: {
    // v1 viste dosen som volum («2 ml/kg»); med 1 mmol/ml er det 2 mmol/kg. Se tests/avvik.js.
    navn: 'NaCl', styrke: '1 mmol/ml', info: '', visEnhet: 'mmol',
    regimer: { standard: { dose: '2 mmol/kg' } },
  },

  ondansetron: {
    navn: 'Ondansetron', styrke: '2 mg/ml', info: '',
    regimer: { standard: { dose: '0,1 mg/kg', maks: '4 mg' } },
  },

  paracetamol: {
    navn: 'Paracetamol', styrke: '10 mg/ml', info: '',
    regimer: { standard: { dose: '15–20 mg/kg' } },
  },

  parekoksib: {
    navn: 'Parekoksib', styrke: '10 mg/ml', info: 'Dynastat',
    regimer: { standard: { dose: '1 mg/kg', maks: '40 mg', minAlderMnd: 12 } },
  },

  propofol: {
    navn: 'Propofol', styrke: '10 mg/ml', klasse: 'sedative', info: '',
    regimer: { standard: { dose: '3–5 mg/kg', volumDesimaler: 0 } },
  },

  robinulNeostigmin: {
    // Navnet er overført uendret fra v1 og blir «Robinul/Neostigmin 0,5 / 2,5 mg/ml».
    navn: 'Robinul/Neostigmin 0,5 /', styrke: '2,5 mg/ml', klasse: 'antinmbd', info: 'Copneg',
    regimer: { standard: { dose: '0,05 mg/kg', maks: '5 mg' } },
  },

  rokuronium: {
    navn: 'Rokuronium', styrke: '10 mg/ml', klasse: 'nmbd', info: '',
    regimer: { standard: { dose: '0,6–1,2 mg/kg', maks: '100 mg' } },
  },

  salbutamol: {
    navn: 'Salbutamol forstøver', styrke: '5 mg/ml', visEnhet: 'mg',
    info: 'Ventoline® inhalasjonsvæske 5 mg/ml på forstøver drevet med oksygen. Blandes med 2 ml NaCl 9 mg/ml.<br>Ved ekspiratoriske pipelyder (nedre luftveier). Gjentas etter behov.',
    regimer: {
      forstover: {
        etterVekt: [
          { opptilKg: 25, dose: '2,5 mg', etikett: '≤ 25 kg' },
          { dose: '5 mg', etikett: '> 25 kg' },
        ],
      },
    },
  },

  sufentanil: {
    navn: 'Sufentanil', styrke: '0,05 mg/ml', klasse: 'opioid',
    regimer: {
      nasal: {
        navn: 'Sufentanil (nasal)*', dose: '2 μg/kg', dodvolum: '0,1 ml',
        info: 'Sufentanil, * Doseringsvolum for nasal administrasjon er oppgitt inkludert dødvolum på 0,1 ml',
      },
    },
  },

  sugammadex: {
    navn: 'Sugammadex', styrke: '100 mg/ml', klasse: 'antinmbd', info: '',
    regimer: { standard: { dose: '4–16 mg/kg', maks: '1200 mg' } },
  },

  suksametonium: {
    navn: 'Suksametonium', styrke: '10 mg/ml', klasse: 'nmbd', info: 'Curacit',
    regimer: { standard: { dose: '1–2 mg/kg', maks: '100 mg' } },
  },

  tiopental: {
    navn: 'Tiopental', styrke: '25 mg/ml', klasse: 'sedative', info: '',
    regimer: { standard: { dose: '5–8 mg/kg' } },
  },

  traneksamsyre: {
    navn: 'Traneksamsyre', styrke: '100 mg/ml', info: 'Cyklokapron, Pilexam',
    regimer: { standard: { dose: '15 mg/kg', maks: '1500 mg' } },
  },

  vekuronium: {
    navn: 'Vekuronium', styrke: '2 mg/ml', klasse: 'nmbd', info: '',
    regimer: { standard: { dose: '0,1 mg/kg', maks: '100 mg' } },
  },
};

// FASTE RADER
//
// Rader der teksten står ferdig, uten utregning fra vekt. Kan velges etter
// alder eller vekt med etterAlder / etterVekt (se motor/grenser.js).
// kolonner: [dose, volum, per-kg-kolonnen]

export const fasteRader = {
  adrenalinAutoinjektor: {
    tittel: 'Adrenalin autoinjektor', klasse: 'vaso',
    info: 'EpiPen®, Jext®, Emerade® brukes dersom tilgjengelig.<br>eHåndbok OUS: < 30 kg: 150 mikrog (0,15 mg), > 30 kg: 300 mikrog (0,3 mg). Voksne 300 eller 500 mikrog.<br>Plakat OUS: 150 mikrog fra 15 kg.<br>NBF: 0,15 mg til 7,5–25 kg, 0,3 mg > 25 kg, Emerade 0,5 mg kan brukes til ungdom > 60 kg. Under 7,5 kg: trekk opp 1 mg/ml i sprøyte.',
    etterVekt: [
      { underKg: 7.5, kolonner: ['Bruk sprøyte', '', '< 7,5 kg'] },
      { opptilKg: 30, kolonner: ['150 μg', '(0,15 mg)', '7,5-30 kg'] },
      { kolonner: ['300 μg', '(0,3 mg)', '> 30 kg'] },
    ],
  },

  salbutamolSpray: {
    tittel: 'Salbutamol spray 0,1 mg/dose',
    info: 'Ventoline® spray via inhalasjonskammer: 0,1 mg/dose, 4–6 doser (NBF: 4–10 doser). Gjentas etter behov.',
    kolonner: ['4-6 doser', '', 'via kammer'],
  },

  adrenalinForstover: {
    // Brukes inntil videre for alle aldre – NBF har høyere doser (< 2 år 1–3 mg, > 2 år 5 mg).
    tittel: 'Adrenalin 1 mg/ml forstøver', klasse: 'vaso',
    info: 'Ved pusteproblem med luftveisødem / inspiratorisk stridor har β2-agonist ingen effekt.<br>Adrenalin 1 mg (1 ml av 1 mg/ml) i 4 ml saltvann som inhalasjon på forstøver (eHåndbok OUS).<br>Vurder intubasjon (erfaren anestesilege) ved uttalt stridor eller respirasjonsstans.',
    kolonner: ['1 mg', '1 ml', '+ 4 ml NaCl'],
  },
};
