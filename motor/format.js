// Tall- og enhetsformatering. Alle avrundingsregler er samlet her.
//
// Avrundingen er den samme som i v1 (logic/calculations.js i 6b23e49), regnet
// med de samme operasjonene i samme rekkefølge, slik at tallene blir identiske.
// Eneste forskjell i visning: desimalkomma.

import { TRINN } from './enheter.js';

// 1.5 → '1,5'
export function tall(n) {
  return String(n).replace('.', ',');
}

// Avrunding til et gitt antall desimaler, for tall v1 viste uavrundet
// (v1 kunne bare få hele kilo, v2 tar desimaler).
export function rund(n, desimaler = 2) {
  const f = 10 ** desimaler;
  return Math.round(n * f) / f;
}

// Grunnenhet → passende trinn (μg → mg → g), med 2 desimaler.
// fastTrinn: indeks i TRINN[type] når regimet har visEnhet.
export function skaler(verdi, type, fastTrinn) {
  let i = fastTrinn;
  if (i === undefined) i = verdi >= 1e6 ? 2 : verdi >= 1e3 ? 1 : 0;
  return { num: parseFloat((verdi / 1000 ** i).toFixed(2)), enhet: TRINN[type][i] };
}

// [{num, enhet}] → '75 - 450 μg', '0,7 - 1 mg' eller '15 μg'.
// Like ender (begge nådde maksdosen) vises som ett tall: '400 mg', ikke '400 - 400 mg'.
export function intervall(deler) {
  const [a, b] = deler;
  if (!b || (a.enhet === b.enhet && a.num === b.num)) return `${tall(a.num)} ${a.enhet}`;
  if (a.enhet === b.enhet) return `${tall(a.num)} - ${tall(b.num)} ${b.enhet}`;
  // Ulike trinn (f.eks. 700 μg og 1 mg): det laveste vises i det høyestes trinn,
  // så mange trinn ned som skal til (μg → g er to), uten flyttallsstøy
  // (256,4 mg → 0,2564 g, ikke 0,25639999999999996 g).
  const k = trinnAv(b.enhet) - trinnAv(a.enhet);
  return `${tall(parseFloat((a.num / 1000 ** k).toFixed(6)))} - ${tall(b.num)} ${b.enhet}`;
}

function trinnAv(enhet) {
  const liste = Object.values(TRINN).find(l => l.includes(enhet));
  if (!liste) throw new Error(`Ukjent enhet «${enhet}»`);
  return liste.indexOf(enhet);
}

// Volumet som vises, avviker høyst så mye fra det utregnede (relativt) …
export const VOLUM_AVVIK = 0.05;
// … og under dette er det vanskelig å måle opp nøyaktig: raden merkes «fortynn».
export const MINSTE_MÅLBARE_ML = 0.1;

// Volum i ml → '1,5 ml' / '0,2 - 0,9 ml'.
//   volumDesimaler 0, 1 (standard) eller 2. Barn ≤ 5 kg får én desimal mer, høyst 2.
//   Gir det et vist tall mer enn VOLUM_AVVIK fra det utregnede, brukes flere
//   desimaler, høyst 2 (morfin 0,0255 ml: ikke «0», men «0,03»; propofol 1,53 ml:
//   ikke «2», men «1,5»). Under 0,005 ml står det «< 0,01 ml», aldri «0 ml».
//   tak[i]: enden er maksdosen. Da rundes volumet ned, så det viste volumet aldri
//   gir mer enn maksdosen (ibuprofen 400 mg av 6 mg/ml: 66,6 ml, ikke 66,7).
//   dodvolumMl legges til hvert volum og vises da alltid med 2 desimaler.
//   Like ender etter avrunding vises som ett tall: '1 ml', ikke '1 - 1 ml'.
export function volum(ml, { volumDesimaler, dodvolumMl, vektKg, tak = [] }) {
  let start = volumDesimaler ?? 1;
  if (vektKg <= 5 && start <= 1) start += 1;
  const en = dodvolumMl
    ? v => tall(Math.round((v + dodvolumMl) * 100) / 100)
    : (v, i) => vistVolum(v, start, tak[i]);
  const vist = [...new Set(ml.map(en))];
  return vist.join(' - ') + ' ml';
}

function vistVolum(v, desimaler, nedover) {
  for (let d = desimaler; ; d++) {
    const f = 10 ** d;
    const r = (nedover ? Math.floor(v * f + 1e-9) : Math.round(v * f)) / f;
    if (d >= 2 || Math.abs(r - v) <= VOLUM_AVVIK * v) return r === 0 ? '< 0,01' : tall(r);
  }
}
