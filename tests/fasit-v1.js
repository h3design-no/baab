// Fasit: hva v1 (commit 6b23e49) viser for en gitt pasient.
//
// Kjører den frosne v1-koden i tests/v1/ direkte, i stedet for å lagre en stor
// JSON-fil. Fanesammensetningen er kopiert fra _btnSubmit() og render() i v1s
// main.js, vektestimatet fra _updateEstimatedWeight(), og sløyfedosene fra
// sloyfe.html linje 761–777. Ingenting her skal endres for å få en test grønn:
// endres v2, er det v2 som skal stemme med dette, eller avviket føres i avvik.js.

import * as calc from './v1/calculations.js';
import { drugs as D } from './v1/drugList.js';

// --- v1 main.js: slider → måneder, alderstekst og vektestimat ---
export function v1Slider(sliderValue) {
  let months;
  if (sliderValue <= 450) months = Math.round((sliderValue / 450) * 18);
  else months = Math.round(18 + ((sliderValue - 450) / (1000 - 450)) * (216 - 18));
  if (months >= 19) months = Math.ceil(months / 12) * 12;
  const ageText = months < 19 ? months + ' måneder' : Math.ceil(months / 12) + ' år';
  return { months, ageText, estWeight: v1Estimat(months) };
}

const ESTIMAT = {
  '0m': 3, '1m': 4, '2m': 5, '3m': 6, '4m': 7, '5m': 7, '6m': 8, '7m': 8, '8m': 9,
  '9m': 9, '10m': 9, '11m': 10, '12m': 10, '13m': 10, '14m': 10, '15m': 11, '16m': 11,
  '17m': 11, '18m': 11, 2: 12, 3: 15, 4: 17, 5: 19, 6: 21, 7: 25, 8: 27, 9: 28,
  10: 31, 11: 34, 12: 38, 13: 42, 14: 48, 15: 54, 16: 60, 17: 63, 18: 65,
};
export function v1Estimat(months) {
  const age = months < 19 ? months + 'm' : Math.ceil(months / 12);
  return ESTIMAT[age];
}

// Alle alderstrinn slideren i v1 kan gi.
export const V1_ALDERE = [...new Set(Array.from({ length: 1001 }, (_, v) => v1Slider(v).months))];

// --- v1 main.js: _btnSubmit() + render(), flatet ut per fane i visningsrekkefølge ---
// `months` og `weight` sendes som i v1: måneder og oppgitt vekt kom fra FormData
// som strenger, estimert vekt var et tall.
export function v1Faner(months, weight, burn) {
  calc.setAge(Number(months) / 12);
  calc.ageMonths(months);
  calc.setWeight(weight);
  calc.setBurnPercent(burn);
  const d = x => calc.drug(x);

  const vitals = [...calc.respiratoryVitals(), ...calc.tidalVolume(), ...calc.cardiovascularVitals(), ...calc.bloodVolume()];
  const airway = [...calc.airwayField()];
  const cpr = [
    { title: '5 innblåsninger', dose: '15:2', class: 'cpr' },
    { title: 'Frekvens', dose: '100-120', class: 'cpr' },
    ...calc.shockEnergy(),
  ];
  const fluids = [{ title: 'Basalt væskebehov', dose: 'Holliday & Segar :', class: '' }, ...calc.hollidaySegar()];
  const eliminations = [...calc.urineProduction(), ...calc.urineVolume(), ...calc.urineCatheter()];
  const burnRows = [...calc.burnPercent()];

  const oversikt = [
    D.PROPOFOL, D.KETAMIN, D.KETAMIN_N, D.THIOPENTAL, D.DEKSMEDETOMIDIN_N, D.SUXAMETHONIUM,
    D.ROCURONIUM, D.VECURONIUM, D.CISATRACURIUM, D.ROBINUL_NEOSTIGMIN, D.SUGAMMADEX, D.FENTANYL,
    D.ALFENTANIL, D.SUFENTANIL_N, D.PARACETAMOL, D.IBUPROFEN, D.PARECOXIB, D.KETOROLAK, D.DIAZEPAM,
    D.MIDAZOLAM, D.GLYCOPYRRON, D.ATROPIN, D.ADRENALIN, D.KLONIDIN, D.KLONIDIN_OS, D.DEKSAMETASON,
    D.ONDANSETRON, D.CEFUROXIM, D.METRONIDAZOLE, D.CEFAZOLIN, D.BENPEN, D.LIDOCAIN, D.BUPIVACAIN,
  ].map(d).concat([calc.bloodProd()]);

  const akutt = [calc.bloodMTP()].concat([
    D.FIBRINOGEN, D.TRANEKSAMSYRE, D.PROPOFOL, D.KETAMIN, D.SUXAMETHONIUM, D.ROCURONIUM, D.FENTANYL,
    D.ALFENTANIL, D.DIAZEPAM, D.MIDAZOLAM, D.GLYCOPYRRON, D.ATROPIN, D.ADRENALIN, D.ONDANSETRON, D.NACL,
  ].map(d));

  const brannMed = [
    D.PROPOFOL, D.KETAMIN, D.KETAMIN_N, D.THIOPENTAL, D.SUXAMETHONIUM, D.ROCURONIUM, D.FENTANYL,
    D.ALFENTANIL, D.DIAZEPAM, D.MIDAZOLAM, D.GLYCOPYRRON, D.ATROPIN, D.ADRENALIN, D.ONDANSETRON,
    D.LIDOCAIN, D.BUPIVACAIN,
  ].map(d);

  const medisiner = [
    D.ADRENALIN, D.ALFENTANIL, D.ATROPIN, D.BENPEN, D.BUPIVACAIN, D.CALCIUMGLUKONAT, D.CEFAZOLIN,
    D.CEFUROXIM, D.CISATRACURIUM, D.DEKSAMETASON, D.DEKSMEDETOMIDIN_N, D.DIAZEPAM, D.FENTANYL,
    D.FIBRINOGEN, D.GLYCOPYRRON, D.HYDROKORTISON, D.IBUPROFEN, D.KETAMIN, D.KETAMIN_N, D.KLONIDIN,
    D.KLONIDIN_OS, D.LIDOCAIN, D.METRONIDAZOLE, D.MIDAZOLAM, D.MORFIN, D.NACL, D.ONDANSETRON,
    D.PARECOXIB, D.PARACETAMOL, D.PROPOFOL, D.ROBINUL_NEOSTIGMIN, D.ROCURONIUM, D.SUFENTANIL_N,
    D.SUGAMMADEX, D.SUXAMETHONIUM, D.THIOPENTAL, D.TRANEKSAMSYRE, D.VECURONIUM,
  ].map(d);

  const anafylaksi = [
    ...calc.respiratoryVitals(), ...calc.cardiovascularVitals(), ...calc.anaphylaxisHypotension(),
    d(D.ADRENALIN_IM), calc.anaphylaxisAutoinjector(),
    ...calc.anaphylaxisSalbutamol(),
    ...calc.anaphylaxisStridor(),
    calc.anaphylaxisFluid(),
    calc.anaphylaxisDexchlorpheniramine(), d(D.HYDROKORTISON),
  ];

  return {
    oversikt: [...vitals, ...airway, ...oversikt, ...fluids, ...eliminations],
    akutt: [...vitals, ...akutt],
    stans: [...cpr, d(D.ADRENALIN_STANS), d(D.AMIODARON1), d(D.AMIODARON2), ...vitals, ...airway],
    anafylaksi,
    brann: [...vitals, ...brannMed, ...burnRows, ...eliminations],
    medisiner,
  };
}

// --- v1 sloyfe.html linje 761–777: dosene sløyfeguiden viser ---
export function v1Sloyfe(weight) {
  const joule = Math.min(Math.round(weight * 4), 200);
  const adrMg = Math.min(weight * 0.01, 1);
  const adrMl = adrMg / 0.1;
  const ami1Mg = Math.min(weight * 5, 300);
  const ami2Mg = Math.min(weight * 5, 150);
  const amiConc = 50;
  function fmtMg(v) {
    if (v < 1) return v.toFixed(2).replace('.', ',');
    if (v < 10) return v.toFixed(1).replace('.', ',');
    return Math.round(v).toString();
  }
  function fmtMl(v) {
    if (v < 1) return v.toFixed(2).replace('.', ',');
    return v.toFixed(1).replace('.', ',');
  }
  return {
    joule: joule + ' J',
    adrMg: fmtMg(adrMg), adrMl: fmtMl(adrMl),
    ami1Mg: fmtMg(ami1Mg), ami1Ml: fmtMl(ami1Mg / amiConc),
    ami2Mg: fmtMg(ami2Mg), ami2Ml: fmtMl(ami2Mg / amiConc),
  };
}
