// GODKJENTE FORSKJELLER FRA v1
//
// Fasittesten sammenligner hver rad v2 viser med det v1 viste. En forskjell er
// bare lov hvis den står her. Hvert avvik sier nøyaktig hva v2 skal vise i
// stedet, som en funksjon av v1-teksten (`forvent`), slik at avviket ikke kan
// skjule andre endringer i samme felt.
//
//   felt: title | dose | dose_volume | formula | class | dialogText
//   status: 'til godkjenning' til hka har godkjent endringen, deretter 'godkjent'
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

export const avvik = [
  {
    id: 'calcium-enhet',
    tittel: /^Calciumglukonat /,
    felt: ['dose', 'formula'],
    forvent: (v1, felt) => (felt === 'formula' ? masseTilMmol(v1.replace('/kg', ''), '/kg') : masseTilMmol(v1)),
    grunn: 'v1 viste dosen av calciumglukonat (0,1 mmol/kg) med masseenhet: «500 μg» og «100 μg/kg» '
      + 'for en dose på 0,5 mmol. Volumet var riktig. v2 viser mmol.',
    status: 'til godkjenning',
  },
  {
    id: 'nacl-enhet',
    tittel: /^NaCl 1 mmol\/ml$/,
    felt: ['dose', 'formula'],
    forvent: v1 => v1.replace(/ ml(\/kg)?$/, ' mmol$1'),
    grunn: 'v1 viste dosen av NaCl 1 mmol/ml som volum («20 ml», «2 ml/kg»). Med styrke 1 mmol/ml '
      + 'er tallet det samme, men dosen er stoffmengde: v2 viser «20 mmol» og «2 mmol/kg». Volumkolonnen er uendret.',
    status: 'til godkjenning',
  },
  {
    id: 'plassholder-info',
    felt: ['dialogText'],
    forvent: v1 => (/^(test|test<h3>test<\/h3>|Adrenalin dialog text)$/.test(v1) ? '' : v1),
    grunn: 'Plassholdertekster («test», «Adrenalin dialog text») er fjernet. Dialogen viser at '
      + 'informasjon mangler, og kontroll.html lister medikamentene som mangler tekst.',
    status: 'til godkjenning',
  },
  {
    id: 'alder-1-maaned',
    felt: [],
    forvent: v1 => v1,
    grunn: 'Alderen vises som «1 måned» i stedet for «1 måneder». Bare visning; ikke del av radene.',
    status: 'til godkjenning',
    brukesIkkeAvRader: true,
  },
];
