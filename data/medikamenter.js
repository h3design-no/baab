// MEDIKAMENTER
//
// Slik leses en oppføring:
//
//   fentanyl: {                       ← nøkkel brukt i data/faner.js
//     navn: 'Fentanyl',
//     styrke: '0,05 mg/ml',           ← vises i tittelen og brukes til volum
//     klasse: 'opioid',               ← farge (se css/app.css)
//     gruppe: 'Opioider',             ← gruppe i Medisiner-fanen (se grupper under)
//   Preparatnavn (synonymer) står i data/preparater.js.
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
//   tittel          vises i stedet for «navn styrke» (f.eks. kombinasjonspreparater).
//   bareMaks        true: dosen er maksdosen, ikke en anbefalt dose (lokalanestetika).
//                   Raden viser «maks» foran dosen og «maks 2,5 mg/kg».
//   merknad         kort advarsel under navnet på raden og øverst i dialogen,
//                   f.eks. 'Ikke > 24 t etter brannskaden (hyperkalemi)'.
//   form            legemiddelformen som trekkes opp (standard 'injeksjon'; nasal bruker også
//                   injeksjonsvæske). Preparater uten form i samme gruppe får merknad.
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

// Gruppene i Medisiner-fanen («Ordne etter gruppe»), i den rekkefølgen de vises.
// Hvert medikament har feltet gruppe med ett av disse navnene (testet).
export const grupper = [
  'Hypnotika og sedativa',
  'Opioider',
  'Muskelrelaksantia',
  'Reversering',
  'Antikolinergika',
  'Vasoaktive og antiarytmika',
  'Paracetamol og NSAID',
  'Lokalanestetika',
  'Antiemetika',
  'Kortikosteroider og antihistamin',
  'Antibiotika',
  'Blod og koagulasjon',
  'Elektrolytter',
  'Bronkodilatorer',
];

export const medikamenter = {
  adrenalin: {
    gruppe: 'Vasoaktive og antiarytmika',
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
    gruppe: 'Opioider',
    navn: 'Alfentanil', styrke: '0,5 mg/ml', klasse: 'opioid', info: '',
    regimer: { standard: { dose: '5–30 μg/kg' } },
  },

  amiodaron: {
    gruppe: 'Vasoaktive og antiarytmika',
    navn: 'Amiodaron', styrke: '50 mg/ml', info: '',
    regimer: {
      dose1: { dose: '5 mg/kg', maks: '300 mg' },
      dose2: { dose: '5 mg/kg', maks: '150 mg' },
    },
  },

  atropin: {
    gruppe: 'Antikolinergika',
    navn: 'Atropin', styrke: '1 mg/ml', klasse: 'antimuscarinic', info: '',
    regimer: { standard: { dose: '10–20 μg/kg', maks: '1 mg' } },
  },

  bupivakain: {
    gruppe: 'Lokalanestetika',
    navn: 'Bupivakain', styrke: '2,5 mg/ml', klasse: 'local', info: '',
    // Maksdose, ikke anbefalt dose; voksentak 150 mg (hka).
    regimer: { standard: { dose: '2,5 mg/kg', maks: '150 mg', bareMaks: true } },
  },

  calciumglukonat: {
    gruppe: 'Elektrolytter',
    // v1 viste denne dosen i μg/mg (enhetsfeil); volumet var riktig. Se tests/avvik.js.
    navn: 'Calciumglukonat', styrke: '0,225 mmol/ml', info: '', visEnhet: 'mmol',
    regimer: { standard: { dose: '0,1 mmol/kg', maks: '4,5 mmol' } },
  },

  cefazolin: {
    gruppe: 'Antibiotika',
    navn: 'Cefazolin', styrke: '100 mg/ml', info: '',
    regimer: { standard: { dose: '30 mg/kg', maks: '2000 mg' } },
  },

  cefuroxim: {
    gruppe: 'Antibiotika',
    navn: 'Cefuroxim', styrke: '100 mg/ml', info: '',
    regimer: { standard: { dose: '50 mg/kg', maks: '1500 mg' } },
  },

  cisatrakurium: {
    gruppe: 'Muskelrelaksantia',
    navn: 'Cisatrakurium', styrke: '2 mg/ml', klasse: 'nmbd', info: '',
    // Ikke under 1 måned (Nimbex, Cisatracurium Kalceks pkt. 4.2; hka).
    regimer: { standard: { dose: '0,15 mg/kg', maks: '100 mg', minAlderMnd: 1 } },
  },

  deksametason: {
    gruppe: 'Kortikosteroider og antihistamin',
    navn: 'Deksametason', styrke: '4 mg/ml', info: 'Dexavit brukes til barn under skolealder',
    regimer: { standard: { dose: '0,1–0,4 mg/kg', maks: '12 mg', volumDesimaler: 1 } },
  },

  deksklorfeniramin: {
    gruppe: 'Kortikosteroider og antihistamin',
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
    gruppe: 'Hypnotika og sedativa',
    navn: 'Deksmedetomidin', styrke: '0,1 mg/ml',
    regimer: {
      nasal: {
        navn: 'Deksmedetomidin (nasal)*', dose: '2–4 μg/kg', maks: '200 μg', dodvolum: '0,1 ml',
        info: '* Doseringsvolum for nasal administrasjon er oppgitt inkludert dødvolum på 0,1 ml',
      },
    },
  },

  diazepam: {
    gruppe: 'Hypnotika og sedativa',
    navn: 'Diazepam', styrke: '5 mg/ml', klasse: 'benzo', info: '',
    regimer: { standard: { dose: '0,1 mg/kg' } },
  },

  fentanyl: {
    gruppe: 'Opioider',
    navn: 'Fentanyl', styrke: '0,05 mg/ml', klasse: 'opioid',
    info: 'Her kommer det endel nyttig tekst om legemiddelet<br>Bivirkninger: respirasjondepresjon',
    regimer: { standard: { dose: '1–3 μg/kg', maks: '200 μg' } },
  },

  fibrinogen: {
    gruppe: 'Blod og koagulasjon',
    navn: 'Fibrinogen', styrke: '20 mg/ml', info: '',
    regimer: { standard: { dose: '35–70 mg/kg', maks: '5 g' } },
  },

  glykopyrron: {
    gruppe: 'Antikolinergika',
    navn: 'Glykopyrron', styrke: '0,2 mg/ml', klasse: 'antimuscarinic', info: '',
    regimer: { standard: { dose: '5–10 μg/kg', maks: '400 μg' } },
  },

  hydrokortison: {
    gruppe: 'Kortikosteroider og antihistamin',
    navn: 'Hydrokortison', styrke: '50 mg/ml',
    info: 'Solu-Cortef 100 mg oppløst i 2 ml = 50 mg/ml.<br>Anafylaksi: 10 mg/kg i.v./i.m., maks 200 mg (OUS). Gis langsomt i.v.<br>NBF-tabell: < 6 mnd 25 mg, 6 mnd–6 år 50 mg, 6–12 år 100 mg, > 12 år 200 mg.<br>Alternativt prednisolon 1–2 mg/kg p.o.',
    regimer: { standard: { dose: '10 mg/kg', maks: '200 mg' } },
  },

  ibuprofen: {
    gruppe: 'Paracetamol og NSAID',
    navn: 'Ibuprofen', styrke: '6 mg/ml', info: '',
    regimer: { standard: { dose: '6–10 mg/kg', maks: '400 mg', minAlderMnd: 6 } },
  },

  ketamin: {
    gruppe: 'Hypnotika og sedativa',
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
    gruppe: 'Paracetamol og NSAID',
    navn: 'Ketorolak', styrke: '30 mg/ml', info: '',
    regimer: { standard: { dose: '0,5–0,6 mg/kg', maks: '30 mg', minAlderMnd: 12 } },
  },

  klonidin: {
    gruppe: 'Hypnotika og sedativa',
    navn: 'Klonidin',
    regimer: {
      // Fortynning: preparatene er 150 μg/ml (hka: merk at raden regner med fortynnet).
      standard: {
        styrke: '0,015 mg/ml', dose: '1 μg/kg', maks: '75 μg',
        merknad: 'Fortynnet: 1 ml 150 μg/ml + 9 ml NaCl 9 mg/ml',
        info: 'Volumet gjelder klonidin fortynnet til 15 μg/ml: 1 ml klonidin 150 μg/ml (Catapresan, Clotaxip …) blandes med 9 ml NaCl 9 mg/ml. Ufortynnet 150 μg/ml er samme dose bare en tidel av volumet.',
      },
      perOs: {
        navn: 'Klonidin (per os)', form: 'mikstur', styrke: '0,02 mg/ml', dose: '3–5 μg/kg', maks: '200 μg',
        info: 'Klonidin mikstur: gis 45 minutter preoperativt opptil 5 mikrog/kg ved uttalt angst, ADHD eller autisme',
      },
    },
  },

  lidokain: {
    gruppe: 'Lokalanestetika',
    navn: 'Lidokain', styrke: '10 mg/ml', klasse: 'local',
    info: 'Maksdose uten adrenalin. Med adrenalin: se «Lidokain m/adrenalin».',
    // Maksdose uten adrenalin, ikke anbefalt dose; voksentak 200 mg (hka). v1: 3–7 mg/kg uten tak.
    regimer: { standard: { dose: '5 mg/kg', maks: '200 mg', bareMaks: true } },
  },

  lidokainAdrenalin: {
    gruppe: 'Lokalanestetika',
    navn: 'Lidokain m/adrenalin', styrke: '10 mg/ml', klasse: 'local',
    info: 'Maksdose med adrenalin (f.eks. Xylocain adrenalin 10 mg/ml + 5 μg/ml). Volumet gjelder 10 mg/ml lidokain.',
    // Maksdose med adrenalin; voksentak 500 mg (hka).
    regimer: { standard: { dose: '7 mg/kg', maks: '500 mg', bareMaks: true } },
  },

  metronidazol: {
    gruppe: 'Antibiotika',
    navn: 'Metronidazol', styrke: '5 mg/ml', info: '',
    regimer: { standard: { dose: '20 mg/kg', maks: '1500 mg' } },
  },

  midazolam: {
    gruppe: 'Hypnotika og sedativa',
    navn: 'Midazolam', styrke: '1 mg/ml', klasse: 'benzo', info: '',
    regimer: { standard: { dose: '0,05–0,1 mg/kg' } },
  },

  morfin: {
    gruppe: 'Opioider',
    navn: 'Morfin', styrke: '10 mg/ml', klasse: 'opioid', info: '',
    regimer: { standard: { dose: '0,05–0,1 mg/kg', maks: '5 mg' } },
  },

  nacl: {
    gruppe: 'Elektrolytter',
    // v1 viste dosen som volum («2 ml/kg»); med 1 mmol/ml er det 2 mmol/kg. Se tests/avvik.js.
    navn: 'NaCl', styrke: '1 mmol/ml', info: '', visEnhet: 'mmol',
    regimer: { standard: { dose: '2 mmol/kg' } },
  },

  ondansetron: {
    gruppe: 'Antiemetika',
    navn: 'Ondansetron', styrke: '2 mg/ml', info: '',
    // Fra 1 måned (postoperativ kvalme, preparatomtalen; hka).
    regimer: { standard: { dose: '0,1 mg/kg', maks: '4 mg', minAlderMnd: 1 } },
  },

  paracetamol: {
    gruppe: 'Paracetamol og NSAID',
    navn: 'Paracetamol', styrke: '10 mg/ml', info: '',
    regimer: { standard: { dose: '15–20 mg/kg', maks: '1 g' } },   // tak 1 g (hka, kvalitetskontroll)
  },

  parekoksib: {
    gruppe: 'Paracetamol og NSAID',
    navn: 'Parekoksib', styrke: '10 mg/ml', info: '',
    regimer: { standard: { dose: '1 mg/kg', maks: '40 mg', minAlderMnd: 12 } },
  },

  propofol: {
    gruppe: 'Hypnotika og sedativa',
    navn: 'Propofol', styrke: '10 mg/ml', klasse: 'sedative', info: '',
    regimer: { standard: { dose: '3–5 mg/kg', volumDesimaler: 0 } },
  },

  robinulNeostigmin: {
    gruppe: 'Reversering',
    // Kombinasjonspreparat: glykopyrron 0,5 mg/ml + neostigmin 2,5 mg/ml. Dosen og
    // volumet regnes ut fra neostigmin (styrke); tittelen viser begge styrkene.
    navn: 'Robinul-Neostigmin', tittel: 'Robinul-Neostigmin 0,5/2,5 mg/ml',
    styrke: '2,5 mg/ml', klasse: 'antinmbd', info: '',
    regimer: { standard: { dose: '0,05 mg/kg', maks: '5 mg' } },
  },

  rokuronium: {
    gruppe: 'Muskelrelaksantia',
    navn: 'Rokuronium', styrke: '10 mg/ml', klasse: 'nmbd', info: '',
    regimer: { standard: { dose: '0,6–1,2 mg/kg', maks: '100 mg' } },
  },

  ropivakain: {
    gruppe: 'Lokalanestetika',
    navn: 'Ropivakain', styrke: '2 mg/ml', klasse: 'local', info: '',
    // Maksdose, ikke anbefalt dose; voksentak 225 mg (hka). Ny i v2.
    regimer: { standard: { dose: '3,5 mg/kg', maks: '225 mg', bareMaks: true } },
  },

  salbutamol: {
    gruppe: 'Bronkodilatorer',
    navn: 'Salbutamol forstøver', styrke: '5 mg/ml', visEnhet: 'mg',
    info: 'Ventoline® inhalasjonsvæske 5 mg/ml på forstøver drevet med oksygen. Blandes med 2 ml NaCl 9 mg/ml.<br>Ved ekspiratoriske pipelyder (nedre luftveier). Gjentas etter behov.',
    regimer: {
      forstover: {
        form: 'inhalasjon',
        etterVekt: [
          { opptilKg: 25, dose: '2,5 mg', etikett: '≤ 25 kg' },
          { dose: '5 mg', etikett: '> 25 kg' },
        ],
      },
    },
  },

  sufentanil: {
    gruppe: 'Opioider',
    navn: 'Sufentanil', styrke: '0,05 mg/ml', klasse: 'opioid',
    regimer: {
      nasal: {
        navn: 'Sufentanil (nasal)*', dose: '2 μg/kg', dodvolum: '0,1 ml',
        info: '* Doseringsvolum for nasal administrasjon er oppgitt inkludert dødvolum på 0,1 ml',
      },
    },
  },

  sugammadex: {
    gruppe: 'Reversering',
    navn: 'Sugammadex', styrke: '100 mg/ml', klasse: 'antinmbd', info: '',
    regimer: { standard: { dose: '4–16 mg/kg', maks: '1200 mg' } },
  },

  suksametonium: {
    gruppe: 'Muskelrelaksantia',
    navn: 'Suksametonium', styrke: '10 mg/ml', klasse: 'nmbd', info: '',
    regimer: {
      standard: { dose: '1–2 mg/kg', maks: '100 mg' },
      // Brann-fanen: samme dose, med advarsel (hka).
      brann: { dose: '1–2 mg/kg', maks: '100 mg', merknad: 'Ikke senere enn 24 t etter brannskaden (hyperkalemi)' },
    },
  },

  tiopental: {
    gruppe: 'Hypnotika og sedativa',
    navn: 'Tiopental', styrke: '25 mg/ml', klasse: 'sedative', info: '',
    regimer: { standard: { dose: '5–8 mg/kg' } },
  },

  traneksamsyre: {
    gruppe: 'Blod og koagulasjon',
    navn: 'Traneksamsyre', styrke: '100 mg/ml', info: '',
    regimer: { standard: { dose: '15 mg/kg', maks: '1 g' } },   // v1: 1500 mg; 1 g som i traumekildene (hka)
  },

  vekuronium: {
    gruppe: 'Muskelrelaksantia',
    navn: 'Vekuronium', styrke: '2 mg/ml', klasse: 'nmbd', info: '',
    regimer: { standard: { dose: '0,1 mg/kg', maks: '100 mg' } },
  },
};

// FASTE RADER
//
// Rader der teksten står ferdig, uten utregning fra vekt. Kan velges etter
// alder eller vekt med etterAlder / etterVekt (se motor/grenser.js).
// kolonner: [dose, volum, per-kg-kolonnen]
// instruks: true   per-kg-kolonnen er en instruksjon («via kammer»), ikke dose per kg,
//                  og vises også når kolonnen for dose per kg er skjult
// gruppe           gruppe i Medisiner-fanen, som for medikamentene
// preparaterFra    medikamentet (nøkkel) hvis ferdige enhetsdoser (μg/penn i
//                  data/preparater.js) hører til raden, f.eks. EpiPen og Jext

export const fasteRader = {
  adrenalinAutoinjektor: {
    tittel: 'Adrenalin autoinjektor', klasse: 'vaso',
    gruppe: 'Vasoaktive og antiarytmika', preparaterFra: 'adrenalin',
    info: 'EpiPen®, Jext®, Emerade® brukes dersom tilgjengelig.<br>eHåndbok OUS: < 30 kg: 150 mikrog (0,15 mg), > 30 kg: 300 mikrog (0,3 mg). Voksne 300 eller 500 mikrog.<br>Plakat OUS: 150 mikrog fra 15 kg.<br>NBF: 0,15 mg til 7,5–25 kg, 0,3 mg > 25 kg, Emerade 0,5 mg kan brukes til ungdom > 60 kg. Under 7,5 kg: trekk opp 1 mg/ml i sprøyte.',
    etterVekt: [
      { underKg: 7.5, kolonner: ['Bruk sprøyte', '', '< 7,5 kg'] },
      { underKg: 30, kolonner: ['150 μg', '(0,15 mg)', '7,5-30 kg'] },
      { kolonner: ['300 μg', '(0,3 mg)', '≥ 30 kg'] },   // fra og med 30 kg (hka)
    ],
  },

  salbutamolSpray: {
    tittel: 'Salbutamol spray 0,1 mg/dose',
    info: 'Ventoline® spray via inhalasjonskammer: 0,1 mg/dose, 4–6 doser (NBF: 4–10 doser). Gjentas etter behov.',
    kolonner: ['4-6 doser', '', 'via kammer'], instruks: true,
  },

  adrenalinForstover: {
    // Brukes inntil videre for alle aldre – NBF har høyere doser (< 2 år 1–3 mg, > 2 år 5 mg).
    tittel: 'Adrenalin 1 mg/ml forstøver', klasse: 'vaso',
    info: 'Ved pusteproblem med luftveisødem / inspiratorisk stridor har β2-agonist ingen effekt.<br>Adrenalin 1 mg (1 ml av 1 mg/ml) i 4 ml saltvann som inhalasjon på forstøver (eHåndbok OUS).<br>Vurder intubasjon (erfaren anestesilege) ved uttalt stridor eller respirasjonsstans.',
    kolonner: ['1 mg', '1 ml', '+ 4 ml NaCl'], instruks: true,
  },
};
