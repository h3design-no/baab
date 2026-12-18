// Streng tolkning av mengder med enhet, slik de skrives i data/:
//   '1–3 mg/kg'   '0,5 mg'   '50 μg/ml'   '0,1 ml'   '2 mmol/kg'
//
// Alt regnes om til en grunnenhet per type: μg for masse, μmol for stoffmengde
// og μl for volum. Omregningen skjer ved å flytte desimaltegnet i teksten, ikke
// ved å gange med 1000, slik at '0,07 mg' blir nøyaktig 70 μg (0.07 * 1000 gir
// 70.00000000000001 i flyttall).
//
// Alt som ikke passer mønsteret, gir en feil. En skrivefeil i data/ skal stoppe
// testene, aldri gi en stille feildose.

// skift = antall desimaler fra enheten til grunnenheten (10^skift)
export const ENHETER = {
  'μg': { type: 'masse', skift: 0 },
  'mg': { type: 'masse', skift: 3 },
  'g': { type: 'masse', skift: 6 },
  'mmol': { type: 'stoff', skift: 3 },
  'ml': { type: 'volum', skift: 3 },
};

// Visningsnavn per type, i stigende trinn à 1000 fra grunnenheten.
export const TRINN = {
  masse: ['μg', 'mg', 'g'],
  stoff: ['μmol', 'mmol', 'mol'],
  volum: ['μl', 'ml', 'l'],
};

const TALL = '(\\d+(?:[.,]\\d+)?)';
const ENHET = '(μg|µg|mg|g|mmol|ml)';
const MENGDE = new RegExp(`^${TALL}(?:\\s*[–-]\\s*${TALL})?\\s*${ENHET}(\\/kg)?$`);
const STYRKE = new RegExp(`^${TALL}\\s*${ENHET}\\/ml$`);

function enhet(navn) {
  // µ (U+00B5, mikro-tegnet) og μ (U+03BC, gresk my) ser like ut; begge godtas.
  return navn === 'µg' ? 'μg' : navn;
}

// '0,07' flyttet 3 plasser → 70. Nøyaktig for alle tall med få nok sifre.
export function flyttDesimal(tekst, plasser) {
  const [heltall, desimaler = ''] = tekst.replace(',', '.').split('.');
  const d = desimaler.padEnd(plasser, '0');
  return Number(heltall + d.slice(0, plasser) + '.' + (d.slice(plasser) || '0'));
}

// '1–3 mg/kg' → { verdier: [1000, 3000], enhet: 'mg', type: 'masse', perKg: true }
// verdier står i grunnenheten (her μg).
export function tolkMengde(tekst) {
  if (typeof tekst !== 'string') throw new Error(`Mengde må være tekst: ${JSON.stringify(tekst)}`);
  const m = tekst.trim().match(MENGDE);
  if (!m) throw new Error(`Forstår ikke mengden «${tekst}». Skriv f.eks. '1–3 mg/kg' eller '200 μg'.`);
  const navn = enhet(m[3]);
  const { type, skift } = ENHETER[navn];
  const verdier = [m[1], m[2]].filter(Boolean).map(t => flyttDesimal(t, skift));
  if (verdier.length === 2 && !(verdier[0] < verdier[1])) {
    throw new Error(`Intervallet i «${tekst}» må gå fra lavt til høyt.`);
  }
  if (verdier.some(v => !(v > 0))) throw new Error(`Mengden i «${tekst}» må være større enn 0.`);
  return { verdier, enhet: navn, type, perKg: Boolean(m[4]) };
}

// '0,01 mg/ml' → { verdi: 0.01, enhet: 'mg', type: 'masse', skift: 3 }
// verdi står i enheten slik den er skrevet (ikke i grunnenheten), slik v1 regnet.
export function tolkStyrke(tekst) {
  if (typeof tekst !== 'string') throw new Error(`Styrke må være tekst: ${JSON.stringify(tekst)}`);
  const m = tekst.trim().match(STYRKE);
  if (!m) throw new Error(`Forstår ikke styrken «${tekst}». Skriv f.eks. '10 mg/ml'.`);
  const navn = enhet(m[2]);
  const { type, skift } = ENHETER[navn];
  const verdi = Number(m[1].replace(',', '.'));
  if (!(verdi > 0)) throw new Error(`Styrken i «${tekst}» må være større enn 0.`);
  if (type === 'volum') throw new Error(`Styrken «${tekst}» kan ikke være ml/ml.`);
  return { verdi, enhet: navn, type, skift };
}
