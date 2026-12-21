// FANER: hva hver fane viser, og i hvilken rekkefølge.
//
// En fane er en liste med blokker. Blokktyper:
//   { type: 'tall', tittel?, rader: [...] }          figurer (normalverdier o.l.); stor: true gir større tall
//                                                   tittel står over figurene, inne i boksen
//                                                   sisteForSeg: true gir den siste figuren en egen
//                                                   kolonne til høyre når figurene står i to linjer
//   { type: 'tabell', overskrift?, rader: [...] }    medikamenttabell
//                                                   ordnes: true gir søkefelt og valg mellom
//                                                   A–Å og gruppe (data/medikamenter.js: grupper)
//   { type: 'overskrift', tekst }
//   { type: 'utvikling', tekst? }                    gult «under utvikling»-banner
//   { type: 'varsel', tittel, tekst }                rød boks
//   { type: 'merknad', tekst }
//   { type: 'steg', nr, tekst }                      nummerert steg
//   { type: 'liste', punkter: [...] }                punktliste (enkel HTML: <b>)
//   { type: 'kilde', tekst }
//
// En rad er et navn:
//   'propofol'          medikament i data/medikamenter.js, regimet «standard»
//   'adrenalin.stans'   medikament med et bestemt regime
//   'salbutamolSpray'   fast rad (fasteRader i data/medikamenter.js)
//   'blodprodukter'     beregning i motor/beregninger.js (BEREGNINGER)
// Testene sjekker at hvert navn finnes og hører til riktig blokktype.

const vitalia = ['respirasjon', 'tidalvolum', 'sirkulasjon', 'blodvolum'];
// Oversikt og Stans: RF, TV, HR og SBT i én blokk; luftveisutstyr og blodvolum i en annen.
const normalverdier = ['respirasjon', 'tidalvolum', 'sirkulasjon'];
const luftveiOgBlod = ['luftvei', 'blodvolum'];

export const faner = [
  {
    id: 'oversikt',
    navn: 'Oversikt',
    blokker: [
      { type: 'tall', rader: normalverdier },
      { type: 'tall', rader: luftveiOgBlod, sisteForSeg: true },
      {
        type: 'tabell',
        rader: [
          'propofol', 'ketamin', 'ketamin.nasal', 'tiopental', 'deksmedetomidin.nasal',
          'suksametonium', 'rokuronium', 'vekuronium', 'cisatrakurium', 'robinulNeostigmin',
          'sugammadex', 'fentanyl', 'alfentanil', 'sufentanil.nasal', 'paracetamol', 'ibuprofen',
          'parekoksib', 'ketorolak', 'diazepam', 'midazolam', 'glykopyrron', 'atropin', 'adrenalin',
          'klonidin', 'klonidin.perOs', 'deksametason', 'ondansetron', 'cefuroxim', 'metronidazol',
          'cefazolin', 'lidokain', 'lidokainAdrenalin', 'bupivakain', 'ropivakain',
        ],
      },
      { type: 'tall', tittel: 'Blodprodukter', rader: ['blodprodukter'] },
      { type: 'tall', rader: ['vaeske'] },
      { type: 'tall', rader: ['diurese'] },
    ],
  },

  {
    id: 'akutt',
    navn: 'Akutt',
    blokker: [
      { type: 'tall', rader: vitalia },
      { type: 'tall', tittel: 'Massiv transfusjon (MTP)', rader: ['mtp'] },
      {
        type: 'tabell',
        rader: [
          'fibrinogen', 'traneksamsyre', 'propofol', 'ketamin', 'suksametonium', 'rokuronium',
          'fentanyl', 'alfentanil', 'diazepam', 'midazolam', 'glykopyrron', 'atropin', 'adrenalin',
          'ondansetron', 'nacl',
        ],
      },
    ],
  },

  {
    id: 'stans',
    navn: 'Stans',
    blokker: [
      { type: 'utvikling', tekst: 'Under utvikling' },
      { type: 'tall', stor: true, rader: ['hlr', 'defibrillering'] },
      { type: 'tabell', overskrift: 'Adrenalin: fra 1. sløyfe ved PEA/asystole eller fra 2. sjokk ved VF/VT', rader: ['adrenalin.stans'] },
      { type: 'tabell', overskrift: 'Amiodaron (Cordarone) etter 2. mislykkede sjokk', rader: ['amiodaron.dose1'] },
      { type: 'tabell', overskrift: 'Amiodaron (Cordarone) etter 3. mislykkede sjokk', rader: ['amiodaron.dose2'] },
      { type: 'overskrift', tekst: 'Normalverdier' },
      { type: 'tall', rader: normalverdier },
      { type: 'overskrift', tekst: 'Luftveier og blodvolum' },
      { type: 'tall', rader: luftveiOgBlod, sisteForSeg: true },
    ],
  },

  {
    id: 'anafylaksi',
    navn: 'Anafylaksi',
    blokker: [
      { type: 'utvikling', tekst: 'Under utvikling' },
      { type: 'varsel', tittel: 'Fjern mulig allergen', tekst: 'Stans infusjon av mistenkt medikament' },
      { type: 'merknad', tekst: 'Sjekk: luftveier/respirasjon · sirkulasjon · bevissthetsnivå · hud' },
      { type: 'tall', rader: ['respirasjon', 'sirkulasjon', 'hypotensjon'] },

      { type: 'steg', nr: 1, tekst: 'Adrenalin 1 mg/ml i.m. i midtre ytre lår' },
      { type: 'tabell', rader: ['adrenalin.anafylaksiIm', 'adrenalinAutoinjektor'] },
      {
        type: 'liste',
        punkter: [
          '<b>Gjenta adrenalin</b> (samme dose) etter 5–10 min ved manglende effekt eller forverring',
          '<b>Adrenalin i.v.</b> kun av helsepersonell med erfaring i bruk og titrering av vasopressor i klinisk praksis – bruk da katastrofeadrenalin (0,1 mg/ml) eller fortynnet adrenalin, aldri 1 mg/ml ufortynnet',
          '<b>Tilkall hjelp</b> (stansteam) · ved hjertestans: start HLR',
          '<b>Gi oksygen</b> 100 % på maske med reservoar',
          '<b>Etabler i.v./i.o.-tilgang</b>',
          '<b>Optimalt leie:</b> flatt ryggleie med hevede ben ved lavt BT · hevet overkropp ved uttalte pustevansker · stabilt sideleie ved bevisstløshet',
        ],
      },

      { type: 'steg', nr: 2, tekst: 'Noter' },
      { type: 'liste', punkter: ['Klokkeslett · symptomer · BT / puls / SpO₂ / andre målte parametre'] },

      { type: 'steg', nr: 3, tekst: 'Mulig tilleggsbehandling' },
      { type: 'tabell', overskrift: 'Pusteproblemer – bronkospasme / pipelyder', rader: ['salbutamol.forstover', 'salbutamolSpray'] },
      { type: 'tabell', overskrift: 'Inspiratorisk stridor / luftveisødem (β2-agonist virker ikke)', rader: ['adrenalinForstover'] },
      { type: 'tabell', overskrift: 'Lavt blodtrykk – væskebolus', rader: ['anafylaksiVaeske'] },
      {
        type: 'liste',
        punkter: [
          'Vurder intubasjon ved uttalt stridor eller respirasjonsstans',
          'Vasoaktiva (intensiv) kan være aktuelt etter totalt 3 doser adrenalin i.m. og manglende effekt av gjentatte væskestøt',
        ],
      },

      { type: 'steg', nr: 4, tekst: 'Når pasienten er stabilisert' },
      { type: 'tabell', rader: ['deksklorfeniramin', 'hydrokortison'] },
      {
        type: 'liste',
        punkter: [
          '<b>Noter mistenkt utløser</b>',
          '<b>Blodprøver:</b> akutt anafylaksipakke (tryptase) 1–4 t etter start, oppfølgingsprøver etter 12–24 t',
          '<b>Observasjon:</b> anbefalt 24 t (bifasisk forløp). Minimum 6 t ved rask og god respons',
          '<b>Dokumenter</b> (kjernejournal, avvik i Achilles, RELIS ved legemiddelreaksjon) og <b>henvis til utredning</b>',
        ],
      },
      { type: 'kilde', tekst: 'Kilder: eHåndbok OUS dok-ID 145781 v2 · Anafylaksiplakat OUS · Pediatriveileder NBF (deksklorfeniramin, hypotensjon)' },
    ],
  },

  {
    id: 'brann',
    navn: 'Brann',
    blokker: [
      { type: 'tall', rader: vitalia },
      {
        type: 'tabell',
        rader: [
          'propofol', 'ketamin', 'ketamin.nasal', 'tiopental', 'suksametonium.brann', 'rokuronium',
          'fentanyl', 'alfentanil', 'diazepam', 'midazolam', 'glykopyrron', 'atropin', 'adrenalin',
          'ondansetron', 'lidokain', 'lidokainAdrenalin', 'bupivakain', 'ropivakain',
        ],
      },
      { type: 'overskrift', tekst: 'Væskebehov første døgn' },
      { type: 'tall', rader: ['brann'] },
      {
        type: 'merknad',
        tekst: 'Tiden regnes fra skadetidspunktet, ikke fra innleggelsen. Trekk fra væske som alt er gitt, og ta igjen '
          + 'et etterslep i løpet av 1–2 timer. Formelen er et grovt anslag: styr infusjonen etter timediuresen (OUS).',
      },
      { type: 'overskrift', tekst: 'Diurese' },
      { type: 'tall', rader: ['brannDiurese'] },
    ],
  },

  {
    id: 'medisiner',
    navn: 'Medisiner',
    blokker: [
      {
        type: 'tabell',
        ordnes: true,
        rader: [
          'adrenalin', 'adrenalinAutoinjektor', 'alfentanil', 'atropin', 'bupivakain', 'calciumglukonat', 'cefazolin',
          'cefuroxim', 'cisatrakurium', 'deksametason', 'deksmedetomidin.nasal', 'diazepam', 'fentanyl',
          'fibrinogen', 'glykopyrron', 'hydrokortison', 'ibuprofen', 'ketamin', 'ketamin.nasal', 'klonidin',
          'klonidin.perOs', 'lidokain', 'lidokainAdrenalin', 'metronidazol', 'midazolam', 'morfin', 'nacl', 'ondansetron',
          'parekoksib', 'paracetamol', 'propofol', 'robinulNeostigmin', 'rokuronium', 'ropivakain', 'sufentanil.nasal',
          'sugammadex', 'suksametonium', 'tiopental', 'traneksamsyre', 'vekuronium',
        ],
      },
    ],
  },
];
