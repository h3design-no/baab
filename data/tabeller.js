// TABELLER: normalverdier, luftveisutstyr, væske, diurese og protokoller.
//
// Alders- og vektbånd leses ovenfra; første bånd som passer, gjelder, og det
// siste båndet (uten grense) tar resten. Se motor/grenser.js:
//   underÅr: 1  = yngre enn 1 år      opptilÅr: 1 = til og med 1 år (≤ 12 mnd)
//   underMnd / opptilMnd tilsvarende i måneder, underKg / opptilKg for vekt.
//
// Alle verdier er overført uendret fra v1 (logic/calculations.js og main.js i
// 6b23e49). Grensene er oversatt fra v1s «_age <= 1» (alder i år) til bånd og
// kontrolleres mot v1 for hvert alderstrinn i tests/.

// Aldrene som kan velges: 0–18 måneder, deretter hele år til 18.
export const aldere = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
  24, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168, 180, 192, 204, 216,
];
export const standardAlderMnd = 36;

// Anslått vekt (kg) per alder i måneder. Brukes når vekt ikke er oppgitt.
// Gjennomsnittet av medianen for jenter og gutter i Vekststudien i Bergen (vekstkurvene
// 0–1, 1–5 og 4–19 år, 2021), avlest digitalt fra kurvene i GPT-kontrollen (tabell V3),
// rundet til nærmeste 0,5 kg under 3 år og hele kg fra 3 år (hka). Ingen validert
// doseringsvekt: vei barnet når det er mulig. (v1-anslagene lå inntil 11 % under fra 9 år;
// avvik vektestimat-vekststudien.)
export const vektEstimat = {
  0: 3.5, 1: 4.5, 2: 5.5, 3: 6, 4: 7, 5: 7.5, 6: 8, 7: 8, 8: 8.5, 9: 9, 10: 9, 11: 9.5,
  12: 10, 13: 10, 14: 10.5, 15: 10.5, 16: 11, 17: 11, 18: 11,
  24: 12.5, 36: 15, 48: 17, 60: 19, 72: 21, 84: 24, 96: 28, 108: 31, 120: 34,
  132: 38, 144: 42, 156: 47, 168: 53, 180: 58, 192: 62, 204: 64, 216: 66,
};

// Grenser for oppgitt vekt. Utenfor vises ingen verdier.
// BAAB dekker ikke premature eller barn under 2,5 kg (hka; v1 tok imot ned til 0,3 kg).
// Over varselOverKg vises en advarsel: utenfor det appen er laget for.
export const vektGrenser = { minKg: 2.5, maksKg: 200, varselOverKg: 100 };
// Avviker oppgitt vekt mer enn dette fra anslått vekt, vises en advarsel.
export const vektAvvikVarselAndel = 0.5;

// ---------- Vitalia ----------

export const respirasjonsfrekvens = [
  { opptilÅr: 1, verdi: '30 - 60' },
  { opptilÅr: 2, verdi: '24 - 40' },
  { opptilÅr: 5, verdi: '20 - 34' },
  { opptilÅr: 12, verdi: '15 - 30' },
  { verdi: '12 - 20' },
];

export const tidalvolum = { fraMlPerKg: 6, tilMlPerKg: 8 };

export const sirkulasjon = [
  { opptilÅr: 1, hr: '80 - 160', sbt: '85' },
  { opptilÅr: 2, hr: '80 - 130', sbt: '85' },
  { opptilÅr: 4, hr: '80 - 120', sbt: '85' },
  { opptilÅr: 6, hr: '75 - 115', sbt: '90' },
  { opptilÅr: 8, hr: '70 - 110', sbt: '95' },
  { opptilÅr: 10, hr: '70 - 110', sbt: '110' },
  { hr: '70 - 110', sbt: '115' },
];

// OUS Traumemanualen 2020, tabell 19.4: < 1 år 85, 1–2 år 80, fra 3 år 75 ml/kg.
// (v1 skiftet først ved 13 og 37 måneder; rettet, avvik blodvolum-ous.)
export const blodvolum = [
  { underÅr: 1, mlPerKg: 85 },
  { underÅr: 3, mlPerKg: 80 },
  { mlPerKg: 75 },
];

// ---------- Luftveier ----------

export const luftvei = [
  // Første rad gjelder bare nyfødte (0 måneder); fra 1 måned gjelder raden under.
  // Bekreftet av hka (v1-kommentaren «0–9 mo» stemte ikke med koden, som er riktig).
  { opptilÅr: 0, tube: '3', lengde: '9-11', blad: '1', maske: '00', svelgtube: 'Blå (00)' },
  { opptilÅr: 1, tube: '3,5', lengde: '11', blad: '1', maske: '0', svelgtube: 'Grå (0)' },
  { opptilÅr: 3, tube: '4', lengde: '13', blad: '1-2', maske: '1', svelgtube: 'Brun (1)' },
  { opptilÅr: 5, tube: '4,5', lengde: '14', blad: '2', maske: '1', svelgtube: 'Hvit (1,5)' },
  { opptilÅr: 7, tube: '5', lengde: '15', blad: '2', maske: '2', svelgtube: 'Hvit (1,5)' },
  { opptilÅr: 9, tube: '5,5', lengde: '16', blad: '2-3', maske: '2', svelgtube: 'Hvit (1,5)' },
  { opptilÅr: 11, tube: '6', lengde: '17', blad: '2-3', maske: '2', svelgtube: 'Grønn (2)' },
  { opptilÅr: 13, tube: '6,5', lengde: '18', blad: '2-3', maske: '2-3', svelgtube: 'Grønn (2)' },
  { opptilÅr: 16, tube: '7', lengde: '19', blad: '3', maske: '3', svelgtube: 'Grønn (2)' },
  { tube: '7,5', lengde: '20', blad: 'mac 3', maske: '3-4', svelgtube: 'Gul (3)' },
];

export const larynxmaske = [
  { underKg: 5, str: '1' },
  { underKg: 10, str: '1 1/2' },
  { underKg: 20, str: '2' },
  { underKg: 30, str: '2 1/2' },
  { underKg: 50, str: '3' },
  { underKg: 70, str: '4' },
  { str: '5' },
];

// ---------- Hjertestans ----------

export const hlr = [
  { tittel: '5 innblåsninger', verdi: '15:2' },
  { tittel: 'Frekvens', verdi: '100-120' },
];

export const defibrillering = {
  jPerKg: 4,
  // Hele joule og høyst 200 J (v1 hadde tak bare i sløyfeguiden, og desimaler i
  // Stans-fanen; rettet, avvik defibrillering-tak).
  maksJ: 200,
};

// ---------- Væske ----------

// Holliday & Segar: ml/kg/døgn for hvert vektsegment, lagt sammen.
export const hollidaySegar = [
  { opptilKg: 10, mlPerKg: 100 },
  { opptilKg: 20, mlPerKg: 50 },
  { mlPerKg: 20 },
];

// Parkland første døgn: 3 ml/kg/% brannskade, halvparten de første 8 timene.
// OUS Traumemanualen, Brannskader (Metodebok v2.6, 2026): barn fra 10 %, også over
// 30 kg; 15 % gjelder voksne. (v1 krevde 15 % over 30 kg; rettet, avvik brann-over-30-kg.)
export const parkland = {
  mlPerKgPerProsent: 3,
  minsteProsent: 10,          // under dette: ingen spesiell væskebehandling
  grenseKg: 30,               // over denne vekten: Ringer-acetat, basalbehov vanligvis ikke nødvendig
  smaabarnKg: 5,              // ≤ 5 kg: hastighet med én desimal
};

// ---------- Diurese ----------

export const urinproduksjon = [
  { underÅr: 1, mlPerKgT: 2 },
  { underÅr: 3, mlPerKgT: 1.5 },
  { underÅr: 13, mlPerKgT: 1 },
  { mlPerKgT: 0.5 },
];

// Mål for timediurese ved brannskade (OUS Traumemanualen, Brannskader, Metodebok
// v2.6, 2026): barn under 30 kg 1–2 ml/kg/t; voksne 0,5–1 ml/kg/t, brukt over 30 kg
// som for Parkland-formelen.
export const brannDiurese = [
  { opptilKg: 30, fraMlPerKgT: 1, tilMlPerKgT: 2 },
  { fraMlPerKgT: 0.5, tilMlPerKgT: 1 },
];

// Blærevolum (ml) = alder i år × 30 + 30, rundet til hele ml, høyst 400 ml.
// Formelen gjelder til 12 år (NBF); taket nås ved 12 år og 4 måneder (hka).
export const blaerevolum = { mlPerÅr: 30, tilleggMl: 30, maksMl: 400 };

export const kateter = [
  { underÅr: 0.5, fr: '6' },
  { underÅr: 8, fr: '8' },
  { underÅr: 11, fr: '10' },
  { fr: '12' },
];

// ---------- Blod ----------

// 5 ml/kg av hvert produkt. Fra enEnhetFraKg vises én enhet av hvert i stedet:
// 5 ml/kg er da minst én pose plasma (200 ml) og nær én pose SAG (250 ml) (hka).
// (v1 stoppet SAG på 250 ml og plasma på 200 ml og ga TBC uten tak; avvik blod-en-enhet.)
export const blodprodukter = { mlPerKg: 5, enEnhetFraKg: 40 };

// Massiv transfusjonsprotokoll: over grenseKg gis hele enheter.
export const mtp = { grenseKg: 30, mlPerKg: 5, sagEnheter: 5, plasmaEnheter: 5, tbcEnheter: 1 };

// ---------- Anafylaksi ----------
// Kilder: eHåndbok OUS dok-ID 145781 v2 (2023), OUS anafylaksiplakat og
// Norsk barnelegeforening, Pediatriveileder Anafylaksi.

// Lavt systolisk BT (NBF): 1 mnd–1 år < 70, 1–10 år < 70 + 2 × alder, 11–17 år < 90
export const hypotensjon = [
  { underMnd: 1, tekst: 'ikke def. < 1 mnd' },
  { underMnd: 12, tekst: '< 70' },
  { underÅr: 11, grunnverdi: 70, perÅr: 2 },
  { tekst: '< 90' },
];

// Væskebolus ved hypotensjon (eHåndbok OUS), med lokal tilpasning:
// bolus høyst voksenbolus 500 ml; fra 33 kg inntil 4 boluser; > 12 år voksendosering.
export const anafylaksiVaeske = {
  mlPerKg: 20,
  voksenbolusMl: 500,
  voksenOverÅr: 12,
  boluser: 3,
  boluserFraKg: 33,
  boluserTung: 4,
  info: 'Ved hypotensjon: Ringer-acetat eller isoton NaCl i.v./i.o.<br>Barn ≤ 12 år: bolus 20 ml/kg, inntil 3 boluser første time (≈ 60 ml/kg). Når 20 ml/kg når voksenbolus (500 ml, fra 25 kg) gis 500 ml; fra 33 kg inntil 4 boluser à 500 ml.<br>Voksne/> 12 år: bolus 500 ml, deretter 1–2 liter (eHåndbok OUS).<br>Plakat OUS: 10–20 ml/kg. NBF: 20 ml/kg over 15–60 min.',
};
