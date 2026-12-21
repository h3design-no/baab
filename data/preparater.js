// PREPARATNAVN (synonympreparater)
//
// Navnene vises i dialogen når medikamentet trykkes, og Medisiner-fanen finner
// dem ved søk («marcain» → Bupivakain). De påvirker ingen dose.
//
//   ketamin: {
//     atc: 'N01AX03',                ← ATC-kode(r) i FEST; flere: ['N01AH01', 'N02AB03']
//     utelatt: ['Navn'],             ← navn i FEST som bevisst ikke skal stå her
//     preparater: [
//       { navn: 'Ketalar', former: ['injeksjon'], styrker: ['10 mg/ml', '50 mg/ml'] },
//       { navn: 'X', former: ['injeksjon'], kilde: 'OUS' },   ← ikke i FEST: kilde oppgis
//       { navn: 'Y', former: ['injeksjon'], kilde: '…', utgått: true },   ← ikke markedsført lenger,
//                                       men navnet brukes fortsatt; vises som «Y (utgått)»
//     ],
//   },
//
// Former: se FORMER i motor/preparater.js. Finnes et preparat ikke i noen form
// i samme gruppe som regimets form (standard injeksjon), viser dialogen det
// med en merknad, f.eks. «Catapresan (finnes bare som tabletter)».
//
// Styrker (injeksjoner, fra FEST): finnes preparatet bare i andre styrker enn
// regimet regner med, merkes det «annen styrke» i dialogen og ved søk.
// Ferdige enhetsdoser ('300 μg/penn') vises på raden for autoinjektor.
//
// Lista uten kilde vedlikeholdes med verktoy/preparater.mjs fra FEST
// (Direktoratet for medisinske produkter). Ikke rediger den for hånd; legg
// heller navnet i utelatt, eller legg til et navn med kilde.

export const preparater = {
  adrenalin: {
    atc: 'C01CA24',
    preparater: [
      { navn: 'Adrenalin', former: ['injeksjon'], styrker: ['0,1 mg/ml', '1 mg/ml'] },
      { navn: 'Adrenalin Aguettant', former: ['injeksjon'], styrker: ['0,1 mg/ml', '1 mg/ml'] },
      { navn: 'Adrenalin base NAF', former: ['injeksjon'], styrker: ['1 mg/ml'] },
      { navn: 'Adrenalin bradex', former: ['injeksjon'], styrker: ['1 mg/ml'] },
      { navn: 'Adrenalin Ethypharm', former: ['injeksjon'], styrker: ['1 mg/ml'] },
      { navn: 'Adrenalin Martindale Pharma', former: ['injeksjon'], styrker: ['0,1 mg/ml'] },
      { navn: 'Adrenalin SA', former: ['krem/salve'] },
      { navn: 'Adrenaline mercury', former: ['injeksjon'], styrker: ['1 mg/ml'] },
      { navn: 'EpiPen', former: ['injeksjon'], styrker: ['300 μg/penn'] },
      { navn: 'EpiPen Jr', former: ['injeksjon'], styrker: ['150 μg/penn'] },
      { navn: 'Eurneffy', former: ['nesespray'] },
      { navn: 'Jext', former: ['injeksjon'], styrker: ['150 μg/penn', '300 μg/penn'] },
    ],
  },
  alfentanil: {
    atc: 'N01AH02',
    preparater: [
      { navn: 'Alfentanil Hameln', former: ['injeksjon'], styrker: ['0,5 mg/ml'] },
      { navn: 'Alfentanil Kalceks', former: ['injeksjon'], styrker: ['0,5 mg/ml'] },
      { navn: 'Rapifen', former: ['injeksjon'], styrker: ['0,5 mg/ml'] },
    ],
  },
  amiodaron: {
    atc: 'C01BD01',
    preparater: [
      { navn: 'Amiodaron Hameln', former: ['injeksjon'], styrker: ['50 mg/ml'] },
      { navn: 'Amiodarone aurum', former: ['injeksjon'], styrker: ['30 mg/ml'] },
      { navn: 'Cordarone', former: ['tabletter'] },
    ],
  },
  atropin: {
    atc: 'A03BA01',
    preparater: [
      { navn: 'Atropin', former: ['injeksjon'], styrker: ['1 mg/ml'] },
      { navn: 'Atropin Abboxia', former: ['injeksjon'], styrker: ['0,5 mg/ml', '1 mg/ml'] },
      { navn: 'Atropin Aguettant', former: ['injeksjon'], styrker: ['0,1 mg/ml', '0,2 mg/ml'] },
      { navn: 'Atropin NAF', former: ['injeksjon'], styrker: ['1 mg/ml'] },
      { navn: 'Atropine Accord', former: ['injeksjon'], styrker: ['0,1 mg/ml'] },
      { navn: 'Atropinsulfat köhler chemie', former: ['injeksjon'], styrker: ['10 mg/ml'] },
    ],
  },
  bupivakain: {
    atc: 'N01BB01',
    preparater: [
      { navn: 'Bupivacaine Baxter', former: ['injeksjon'], styrker: ['2,5 mg/ml', '5 mg/ml'] },
      { navn: 'Marcain', former: ['injeksjon'], styrker: ['2,5 mg/ml', '5 mg/ml'] },
      { navn: 'Marcain Spinal', former: ['injeksjon'], styrker: ['5 mg/ml'] },
      { navn: 'Marcain Spinal Tung', former: ['injeksjon'], styrker: ['5 mg/ml'] },
    ],
  },
  calciumglukonat: {
    atc: 'B05XA19',
    preparater: [
      { navn: 'Calciumgluconat braun', former: ['injeksjon'], styrker: ['100 mg/ml'] },
      { navn: 'Calciumgluconat specific', former: ['injeksjon'], styrker: ['100 mg/ml'] },
      { navn: 'Calciumgluconaat braun', former: ['injeksjon'], styrker: ['100 mg/ml'] },
      { navn: 'Zeltacin', former: ['injeksjon'], styrker: ['100 mg/ml'] },
    ],
  },
  cefazolin: {
    atc: 'J01DB04',
    preparater: [
      { navn: 'Cefazolin MIP', former: ['injeksjon'] },
      { navn: 'Cefazolin Panpharma', former: ['injeksjon'] },
      { navn: 'Cefazolin VM panpharma SA', former: ['injeksjon'] },
      { navn: 'Kefzol', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
    ],
  },
  cefuroxim: {
    atc: 'J01DC02',
    preparater: [
      { navn: 'Cefuroxim 1a pharma', former: ['tabletter'] },
      { navn: 'Cefuroxim B. Braun', former: ['injeksjon'] },
      { navn: 'Cefuroxim Fresenius Kabi', former: ['injeksjon'] },
      { navn: 'Cefuroxim MIP', former: ['injeksjon'] },
      { navn: 'Cefuroxim Navamedic', former: ['injeksjon'] },
      { navn: 'Cefuroxim-ratiopharm', former: ['tabletter'] },
      { navn: 'Zinacef', former: ['injeksjon'] },
    ],
  },
  cisatrakurium: {
    atc: 'M03AC11',
    preparater: [
      { navn: 'Cisatracurium Kalceks', former: ['injeksjon'], styrker: ['2 mg/ml'] },
      { navn: 'Nimbex', former: ['injeksjon'], styrker: ['2 mg/ml'] },
    ],
  },
  deksametason: {
    atc: 'H02AB02',
    preparater: [
      { navn: 'Deksametason Aurora Medical', former: ['tabletter'] },
      { navn: 'Deksametason SA', former: ['mikstur'] },
      { navn: 'Dexacur', former: ['injeksjon'], styrker: ['4 mg/ml'] },
      { navn: 'Dexametason Abcur', former: ['tabletter'] },
      { navn: 'Dexamethason galen', former: ['tabletter'] },
      { navn: 'Dexamethason jenapharm', former: ['tabletter'] },
      { navn: 'Dexamethasone Krka', former: ['tabletter'] },
      { navn: 'Dexamethasone Orifarm', former: ['tabletter'] },
      { navn: 'Dexamethasone phosphate Hameln', former: ['injeksjon'], styrker: ['4 mg/ml'] },
      { navn: 'Dexamethasone phosphate Kalceks', former: ['injeksjon'], styrker: ['4 mg/ml'] },
      { navn: 'Dexamethasone Zentiva', former: ['tabletter'] },
      { navn: 'Dexavit', former: ['injeksjon'], styrker: ['4 mg/ml'] },
      { navn: 'Neofordex', former: ['tabletter'] },
      { navn: 'Zeqmelit', former: ['smeltefilm'] },
    ],
  },
  deksklorfeniramin: {
    atc: 'R06AB02',
    preparater: [
      { navn: 'Aniramin', former: ['tabletter'] },
      { navn: 'Deksklorfeniramin NAF', former: ['injeksjon'], styrker: ['5 mg/ml'] },
      { navn: 'Dexclorfeniramina Maleato accord', former: ['injeksjon'], styrker: ['5 mg/ml'] },
      { navn: 'Polaramine', former: ['injeksjon'], styrker: ['5 mg/ml'] },
      { navn: 'Polaramine msd', former: ['mikstur'] },
      { navn: 'Polaramine rovi', former: ['tabletter'] },
    ],
  },
  deksmedetomidin: {
    atc: 'N05CM18',
    preparater: [
      { navn: 'Dexdor', former: ['injeksjon'], styrker: ['100 μg/ml'] },
      { navn: 'Dexmedetomidine B. Braun', former: ['injeksjon'], styrker: ['100 μg/ml'] },
      { navn: 'Dexmedetomidine Ever Pharma', former: ['injeksjon'], styrker: ['100 μg/ml'] },
      { navn: 'Dexmedetomidine Kalceks', former: ['injeksjon'], styrker: ['100 μg/ml'] },
    ],
  },
  diazepam: {
    atc: 'N05BA01',
    preparater: [
      { navn: 'Diazepam Macure', former: ['injeksjon'], styrker: ['5 mg/ml'] },
      { navn: 'Diazepam ratiopharm', former: ['stikkpiller'] },
      { navn: 'Diazepam Xilmac', former: ['injeksjon'], styrker: ['5 mg/ml'] },
      { navn: 'Diazepam-Lipuro', former: ['injeksjon'], styrker: ['5 mg/ml'] },
      { navn: 'Diazepam-ratiopharm', former: ['injeksjon'], styrker: ['5 mg/ml'] },
      { navn: 'Stesolid', former: ['injeksjon', 'stikkpiller', 'tabletter'], styrker: ['5 mg/ml'] },
      { navn: 'Valium', former: ['tabletter'] },
      { navn: 'Vival', former: ['tabletter'] },
    ],
  },
  fentanyl: {
    atc: ['N01AH01', 'N02AB03'],
    preparater: [
      { navn: 'Abstral', former: ['sublingvaltabletter'] },
      { navn: 'Actiq', former: ['tabletter'] },
      { navn: 'Cynril', former: ['tabletter'] },
      { navn: 'Durogesic', former: ['plaster'] },
      { navn: 'Fentanyl Hameln', former: ['injeksjon'], styrker: ['50 μg/ml'] },
      { navn: 'Fentanyl Kalceks', former: ['injeksjon'], styrker: ['50 μg/ml'] },
      { navn: 'Fentanyl Piramal', former: ['injeksjon'], styrker: ['50 μg/ml'] },
      { navn: 'Fentanyl ratiopharm', former: ['plaster'] },
      { navn: 'Fentanyl SA', former: ['injeksjon'], styrker: ['50 μg/ml'] },
      { navn: 'Fentanyl Sandoz', former: ['plaster'] },
      { navn: 'Instanyl', former: ['nesespray'] },
      { navn: 'Leptanal', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
    ],
  },
  fibrinogen: {
    atc: 'B02BB01',
    preparater: [
      { navn: 'Fibryga', former: ['injeksjon'] },
      { navn: 'Haemocomplettan', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
      { navn: 'Riastap', former: ['injeksjon'] },
    ],
  },
  glykopyrron: {
    atc: 'A03AB02',
    preparater: [
      { navn: 'Glycopyrrolate quagen', former: ['tabletter'] },
      { navn: 'Glycopyrrolate quinn', former: ['tabletter'] },
      { navn: 'Glycopyrronium bromide Martindale', former: ['injeksjon'], styrker: ['200 μg/ml'] },
      { navn: 'Glyronul', former: ['injeksjon'], styrker: ['0,2 mg/ml'] },
      { navn: 'Robinul', former: ['injeksjon'], styrker: ['0,2 mg/ml'] },
      { navn: 'Sialanar', former: ['mikstur'] },
    ],
  },
  hydrokortison: {
    atc: 'H02AB09',
    preparater: [
      { navn: 'Acecort', former: ['tabletter'] },
      { navn: 'Alkindi', former: ['kapsler'] },
      { navn: 'Cortef', former: ['tabletter'] },
      { navn: 'Efmody', former: ['kapsler'] },
      { navn: 'Hidroaltesona', former: ['tabletter'] },
      { navn: 'Hydrocortison jenapharm', former: ['tabletter'] },
      { navn: 'Hydrocortisone accord', former: ['tabletter'] },
      { navn: 'Hydrocortisone sanofi', former: ['tabletter'] },
      { navn: 'Hydrokortison dak', former: ['tabletter'] },
      { navn: 'Hydrokortison orion', former: ['tabletter'] },
      { navn: 'Hydventia', former: ['tabletter'] },
      { navn: 'Lilinorm', former: ['tabletter'] },
      { navn: 'Plenadren', former: ['tabletter'] },
      { navn: 'Solu-Cortef', former: ['injeksjon'] },
    ],
  },
  ibuprofen: {
    atc: 'M01AE01',
    preparater: [
      { navn: 'Brufen Retard', former: ['tabletter'] },
      { navn: 'Ibugard', former: ['mikstur'] },
      { navn: 'Ibumetin', former: ['kapsler', 'tabletter'] },
      { navn: 'Ibuprofen B. Braun', former: ['injeksjon'] },
      { navn: 'Ibuprofen Zentiva', former: ['tabletter'] },
      { navn: 'Ibux', former: ['kapsler', 'mikstur', 'tabletter'] },
      { navn: 'Nureflex', former: ['stikkpiller'] },
      { navn: 'Nurofen', former: ['mikstur'] },
      { navn: 'Nurofen Forte', former: ['mikstur'] },
      { navn: 'Nurofen Junior', former: ['mikstur', 'stikkpiller'] },
      { navn: 'Nurofen pediatrico', former: ['mikstur'] },
    ],
  },
  ketamin: {
    atc: 'N01AX03',
    preparater: [
      { navn: 'Ketalar', former: ['injeksjon'], styrker: ['10 mg/ml', '50 mg/ml'] },
      { navn: 'Ketamin Abcur', former: ['injeksjon'], styrker: ['10 mg/ml', '50 mg/ml'] },
    ],
  },
  ketorolak: {
    atc: 'M01AB15',
    preparater: [
      { navn: 'Caloket', former: ['injeksjon'], styrker: ['30 mg/ml'] },
      { navn: 'Ketorolac trometamol S.A.L.F.', former: ['injeksjon'], styrker: ['30 mg/ml'] },
      { navn: 'Toradol', former: ['injeksjon'], styrker: ['30 mg/ml'] },
    ],
  },
  klonidin: {
    atc: ['N02CX02', 'C02AC01'],
    preparater: [
      { navn: 'Caruxin', former: ['injeksjon'], styrker: ['150 μg/ml'] },
      { navn: 'Catapres-TTS-2', former: ['plaster'] },
      { navn: 'Catapresan', former: ['tabletter'] },
      { navn: 'Catapresan TTS-2', former: ['plaster'] },
      { navn: 'Catapresan øresund', former: ['injeksjon'], styrker: ['150 μg/ml'] },
      { navn: 'Catapressan', former: ['tabletter'] },
      { navn: 'Clonidin-ratiopharm', former: ['tabletter'] },
      { navn: 'Clonidine HCl actavis', former: ['tabletter'] },
      { navn: 'Clonidine HCl aurobindo', former: ['tabletter'] },
      { navn: 'Clonidine HCl cf', former: ['tabletter'] },
      { navn: 'Clonidine teva', former: ['tabletter'] },
      { navn: 'Clotaxip', former: ['injeksjon'], styrker: ['150 μg/ml'] },
      { navn: 'Iporel', former: ['tabletter'] },
      { navn: 'Kapvay', former: ['tabletter'] },
      { navn: 'Klonidin SA i Ora-Blend', former: ['mikstur'] },
      { navn: 'Mar-Clonidine', former: ['tabletter'] },
      { navn: 'Mint-Clonidine', former: ['tabletter'] },
      { navn: 'Paracefan', former: ['injeksjon'], styrker: ['0,15 mg/ml'] },
      { navn: 'Teva-Clonidine', former: ['tabletter'] },
      { navn: 'Vempadix', former: ['tabletter'] },
    ],
  },
  lidokain: {
    atc: 'N01BB02',
    preparater: [
      { navn: 'Instillido', former: ['krem/salve'] },
      { navn: 'LIDOcain deltamedica', former: ['injeksjon'], styrker: ['10 mg/ml'] },
      { navn: 'Lidocaine Accord', former: ['injeksjon'], styrker: ['10 mg/ml', '20 mg/ml'] },
      { navn: 'Lidocaine HCl lannett', former: ['munnhulepreparat'] },
      { navn: 'Lidocaine HCl novitium', former: ['munnhulepreparat'] },
      { navn: 'Lidocaine HCl viscous hikma', former: ['munnhulepreparat'] },
      { navn: 'Lidocaine HCl wockhardt', former: ['munnhulepreparat'] },
      { navn: 'Lidocaine hydrochloride hikma', former: ['munnhulepreparat'] },
      { navn: 'Lidodan viscous', former: ['munnhulepreparat'] },
      { navn: 'Lidokain Aguettant', former: ['injeksjon'], styrker: ['10 mg/ml', '20 mg/ml'] },
      { navn: 'Lidokain apl', former: ['munnhulepreparat'] },
      { navn: 'Lidokain glostrup', former: ['krem/salve'] },
      { navn: 'Lidokain SA', former: ['injeksjon'], styrker: ['40 mg/ml', '200 mg/ml'] },
      { navn: 'Lidokain Viatris', former: ['injeksjon'], styrker: ['10 mg/ml', '20 mg/ml'] },
      { navn: 'Versatis', former: ['plaster'] },
      { navn: 'Xylocain', former: ['injeksjon', 'krem/salve', 'spray'], styrker: ['10 mg/ml', '20 mg/ml'] },
      { navn: 'Xyloneural forte', former: ['injeksjon'], styrker: ['20 mg/ml'] },
    ],
  },
  lidokainAdrenalin: {
    atc: 'N01BB52',
    utelatt: ['Lidokain-nafazolin apl', 'Rapydan'],   // nafazolin / tetrakain, ikke adrenalin
    preparater: [
      { navn: 'Lidokain/Adrenalin Aguettant', former: ['injeksjon'], styrker: ['10 mg/ml + 5 μg/ml', '20 mg/ml + 5 μg/ml'] },
      { navn: 'Xylanaest mit Epinephrin', former: ['injeksjon'], styrker: ['10 mg/ml + 5 μg/ml', '20 mg/ml + 5 μg/ml'] },
      { navn: 'Xylocain Adrenalin', former: ['injeksjon'], styrker: ['10 mg/ml + 5 μg/ml'] },
      { navn: 'Xylocain Dental Adrenalin', former: ['injeksjon'], styrker: ['20 mg/ml + 12,5 μg/ml'] },
      { navn: 'Xylocain-Adrenalin', former: ['injeksjon'], styrker: ['10 mg/ml + 5 μg/ml', '20 mg/ml + 5 μg/ml'] },
      { navn: 'Xylocaine with adrenaline', former: ['injeksjon'], styrker: ['20 mg/ml + 5 μg/ml'] },
      { navn: 'Xylocaine with epinephrine', former: ['injeksjon'], styrker: ['10 mg/ml + 5 μg/ml'] },
      { navn: 'Xylocaine-Adrenaline', former: ['injeksjon'], styrker: ['10 mg/ml + 5 μg/ml'] },
    ],
  },
  metronidazol: {
    atc: ['J01XD01', 'P01AB01'],
    preparater: [
      { navn: 'Flagyl', former: ['mikstur', 'stikkpiller', 'tabletter'] },
      { navn: 'Flagyl-S', former: ['mikstur'] },
      { navn: 'Flagyl-S orifarm', former: ['mikstur'] },
      { navn: 'Metronidazol Actavis', former: ['tabletter'] },
      { navn: 'Metronidazol Baxter Viaflo', former: ['injeksjon'], styrker: ['5 mg/ml'] },
      { navn: 'Metronidazole Braun', former: ['injeksjon'], styrker: ['5 mg/ml'] },
    ],
  },
  midazolam: {
    atc: 'N05CD08',
    preparater: [
      { navn: 'Buccolam', former: ['munnhulepreparat'] },
      { navn: 'Dormicum', former: ['tabletter'] },
      { navn: 'Epistatus', former: ['munnhulepreparat'] },
      { navn: 'Midazolam Accord', former: ['injeksjon'], styrker: ['1 mg/ml', '5 mg/ml'] },
      { navn: 'Midazolam Accordpharma', former: ['injeksjon'], styrker: ['1 mg/ml'] },
      { navn: 'Midazolam B.Braun', former: ['injeksjon'], styrker: ['1 mg/ml', '5 mg/ml'] },
      { navn: 'Midazolam fagron', former: ['nesespray'] },
      { navn: 'Midazolam FrostPharma', former: ['nesespray'] },
      { navn: 'Midazolam hameln', former: ['injeksjon'], styrker: ['5 mg/ml'] },
      { navn: 'Midazolam HCl tiofarma', former: ['nesespray'] },
      { navn: 'Midazolam Medical Valley', former: ['munnhulepreparat'] },
      { navn: 'Midazolam Panpharma', former: ['injeksjon'], styrker: ['1 mg/ml', '5 mg/ml'] },
      { navn: 'Midazolam SA', former: ['mikstur'] },
      { navn: 'Midazolam-ratiopharm', former: ['mikstur'] },
      { navn: 'Ozalin', former: ['mikstur'] },
    ],
  },
  morfin: {
    atc: 'N02AA01',
    preparater: [
      { navn: 'Compensan retard', former: ['tabletter'] },
      { navn: 'Contalgin Uno specific', former: ['kapsler'] },
      { navn: 'Dolcontin', former: ['tabletter'] },
      { navn: 'Malfin', former: ['tabletter'] },
      { navn: 'Morfin', former: ['injeksjon', 'tabletter'], styrker: ['10 mg/ml'] },
      { navn: 'Morfin Abcur', former: ['injeksjon'], styrker: ['10 mg/ml'] },
      { navn: 'Morfin Epidural', former: ['injeksjon'], styrker: ['2 mg/ml'] },
      { navn: 'Morfin NAF', former: ['injeksjon', 'mikstur'], styrker: ['1 mg/ml', '40 mg/ml'] },
      { navn: 'Morfin Orifarm', former: ['injeksjon'], styrker: ['10 mg/ml', '20 mg/ml'] },
      { navn: 'Morfin SA', former: ['injeksjon', 'mikstur', 'stikkpiller'], styrker: ['0,2 mg/ml', '1 mg/ml', '2 mg/ml', '5 mg/ml', '20 mg/ml'] },
      { navn: 'Morfine HCI centrafarm u/kons', former: ['injeksjon'], styrker: ['10 mg/ml'] },
      { navn: 'Oramorph', former: ['mikstur'] },
      { navn: 'Sevre-Long', former: ['kapsler'] },
    ],
  },
  nacl: {
    atc: 'B05XA03',
    preparater: [
      { navn: 'Addex-Natriumklorid', former: ['injeksjon'], styrker: ['1 mmol/ml', '4 mmol/ml'] },
      { navn: 'Natriumklorid B. Braun', former: ['injeksjon'], styrker: ['1 mmol/ml'] },
    ],
  },
  ondansetron: {
    atc: 'A04AA01',
    preparater: [
      { navn: 'Ondansetron Accord', former: ['injeksjon'], styrker: ['2 mg/ml'] },
      { navn: 'Ondansetron Accordpharma', former: ['injeksjon'] },
      { navn: 'Ondansetron Aurora Medical', former: ['tabletter'] },
      { navn: 'Ondansetron Bluefish', former: ['tabletter'] },
      { navn: 'Ondansetron crescent', former: ['mikstur'] },
      { navn: 'Ondansetron focus care', former: ['mikstur'] },
      { navn: 'Ondansetron Fresenius Kabi', former: ['injeksjon'], styrker: ['2 mg/ml'] },
      { navn: 'Ondansetron Hameln', former: ['injeksjon'], styrker: ['2 mg/ml'] },
      { navn: 'Ondansetron Kalceks', former: ['injeksjon'], styrker: ['2 mg/ml'] },
      { navn: 'Zofran', former: ['injeksjon', 'mikstur', 'tabletter'], styrker: ['2 mg/ml'] },
    ],
  },
  paracetamol: {
    atc: 'N02BE01',
    preparater: [
      { navn: 'Acetamol Prima Infanzia', former: ['mikstur'] },
      { navn: 'Calpol Six Plus', former: ['mikstur'] },
      { navn: 'Panodil', former: ['tabletter'] },
      { navn: 'Panodil Zapp', former: ['tabletter'] },
      { navn: 'Paracet', former: ['mikstur', 'stikkpiller', 'tabletter'] },
      { navn: 'Paracetamol B. Braun', former: ['injeksjon'], styrker: ['10 mg/ml'] },
      { navn: 'Paracetamol Baxter', former: ['injeksjon'], styrker: ['10 mg/ml'] },
      { navn: 'Paracetamol Norfri', former: ['mikstur', 'tabletter'] },
      { navn: 'Paracetamol Orifarm', former: ['tabletter'] },
      { navn: 'Paracetamol SA', former: ['stikkpiller'] },
      { navn: 'Perfalgan', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
      { navn: 'Pinex', former: ['mikstur', 'tabletter'] },
    ],
  },
  parekoksib: {
    atc: 'M01AH04',
    preparater: [
      { navn: 'Dynastat', former: ['injeksjon'] },
      { navn: 'Parecoxib Macure', former: ['injeksjon'] },
    ],
  },
  propofol: {
    atc: 'N01AX10',
    preparater: [
      { navn: 'Diprivan', former: ['injeksjon'], styrker: ['10 mg/ml', '20 mg/ml'] },
      { navn: 'Disoprivan inf/inj', former: ['injeksjon'], styrker: ['10 mg/ml'] },
      { navn: 'Profast', former: ['injeksjon'], styrker: ['10 mg/ml', '20 mg/ml'] },
      { navn: 'Propofol-Lipuro', former: ['injeksjon'], styrker: ['5 mg/ml', '10 mg/ml'] },
      { navn: 'Propolipid', former: ['injeksjon'], styrker: ['10 mg/ml', '20 mg/ml'] },
    ],
  },
  robinulNeostigmin: {
    atc: 'N07AA51',
    preparater: [
      { navn: 'Copneg', former: ['injeksjon'], styrker: ['0,5/2,5 mg/ml'] },
      { navn: 'Robinul-Neostigmin', former: ['injeksjon'], styrker: ['0,5/2,5 mg/ml'] },
    ],
  },
  rokuronium: {
    atc: 'M03AC09',
    preparater: [
      { navn: 'Esmeron', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
      { navn: 'Rocuronium bromide Aguettant', former: ['injeksjon'], styrker: ['10 mg/ml'] },
      { navn: 'Rocuronium bromide Kalceks', former: ['injeksjon'], styrker: ['10 mg/ml'] },
      { navn: 'Rokuroniumbromid Fresenius Kabi', former: ['injeksjon'], styrker: ['10 mg/ml'] },
    ],
  },
  ropivakain: {
    atc: 'N01BB09',
    preparater: [
      { navn: 'Naropin', former: ['injeksjon'], kilde: 'tidligere preparatnavn (Aspen), ikke i FEST 2026; bekreftet av hka 2026-12-21', utgått: true },
      { navn: 'Ropivacain Fresenius Kabi', former: ['injeksjon'], styrker: ['2 mg/ml', '5 mg/ml', '7,5 mg/ml', '10 mg/ml'] },
    ],
  },
  salbutamol: {
    atc: ['R03AC02', 'R03CC02'],
    preparater: [
      { navn: 'Airomir', former: ['inhalasjon'] },
      { navn: 'Airomir Autohaler', former: ['inhalasjon'] },
      { navn: 'Buventol Easyhaler', former: ['inhalasjon'] },
      { navn: 'Salbuair', former: ['inhalasjon'] },
      { navn: 'Salbutamol al', former: ['inhalasjon'] },
      { navn: 'Salbutamol stada', former: ['inhalasjon'] },
      { navn: 'Salbutamol wzf', former: ['tabletter'] },
      { navn: 'Salbutamol-ratiopharm', former: ['inhalasjon'] },
      { navn: 'Sultanol forte Fertiginhalat', former: ['inhalasjon'] },
      { navn: 'Ventilan', former: ['mikstur'] },
      { navn: 'Ventolin', former: ['mikstur'] },
      { navn: 'Ventoline', former: ['inhalasjon', 'mikstur'] },
    ],
  },
  sufentanil: {
    atc: 'N01AH03',
    preparater: [
      { navn: 'Dzuveo', former: ['sublingvaltabletter'] },
      { navn: 'Sufenta', former: ['injeksjon'], styrker: ['5 μg/ml'] },
      { navn: 'Sufenta Forte', former: ['injeksjon'], styrker: ['50 μg/ml'] },
      { navn: 'Sufentanil hameln', former: ['injeksjon'], styrker: ['5 μg/ml', '50 μg/ml'] },
    ],
  },
  sugammadex: {
    atc: 'V03AB35',
    preparater: [
      { navn: 'Bridion', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
      { navn: 'Sugammadex Mylan', former: ['injeksjon'], styrker: ['100 mg/ml'] },
    ],
  },
  suksametonium: {
    atc: 'M03AB01',
    preparater: [
      { navn: 'Curacit', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
      { navn: 'Lysthenon', former: ['injeksjon'], styrker: ['20 mg/ml'] },
      { navn: 'Suxamethonium chloride Aguettant', former: ['injeksjon'], styrker: ['10 mg/ml'] },
      { navn: 'Suxamethonium chloride Panpharma', former: ['injeksjon'], styrker: ['50 mg/ml'] },
    ],
  },
  tiopental: {
    atc: 'N01AF03',
    preparater: [
      { navn: 'Pentocur', former: ['injeksjon'] },
      { navn: 'Pentothal', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
      { navn: 'Tiopental Life Medical', former: ['injeksjon'] },
    ],
  },
  traneksamsyre: {
    atc: 'B02AA02',
    preparater: [
      { navn: 'Cyklokapron', former: ['injeksjon', 'tabletter'], styrker: ['100 mg/ml'] },
      { navn: 'Pilexam', former: ['injeksjon'], styrker: ['100 mg/ml'] },
      { navn: 'Tracafour', former: ['tabletter'] },
      { navn: 'Tranexamic acid Stragen', former: ['injeksjon'], styrker: ['100 mg/ml'] },
    ],
  },
  vekuronium: {
    atc: 'M03AC03',
    preparater: [
      { navn: 'Norcuron', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
      { navn: 'Vecuronium inresa', former: ['injeksjon'] },
    ],
  },
};
