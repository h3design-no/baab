// PREPARATNAVN (synonympreparater)
//
// Navnene vises i dialogen når medikamentet trykkes, og Medisiner-fanen finner
// dem ved søk («marcain» → Bupivakain). De påvirker ingen dose.
//
//   ketamin: {
//     atc: 'N01AX03',                ← ATC-kode(r) i FEST; flere: ['N01AH01', 'N02AB03']
//     utelatt: ['Navn'],             ← navn i FEST som bevisst ikke skal stå her
//     preparater: [
//       { navn: 'Ketalar', former: ['injeksjon'] },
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
// Lista uten kilde vedlikeholdes med verktoy/preparater.mjs fra FEST
// (Direktoratet for medisinske produkter). Ikke rediger den for hånd; legg
// heller navnet i utelatt, eller legg til et navn med kilde.

export const preparater = {
  adrenalin: {
    atc: 'C01CA24',
    preparater: [
      { navn: 'Adrenalin', former: ['injeksjon'] },
      { navn: 'Adrenalin Aguettant', former: ['injeksjon'] },
      { navn: 'Adrenalin base NAF', former: ['injeksjon'] },
      { navn: 'Adrenalin bradex', former: ['injeksjon'] },
      { navn: 'Adrenalin Ethypharm', former: ['injeksjon'] },
      { navn: 'Adrenalin Martindale Pharma', former: ['injeksjon'] },
      { navn: 'Adrenalin SA', former: ['krem/salve'] },
      { navn: 'Adrenaline mercury', former: ['injeksjon'] },
      { navn: 'EpiPen', former: ['injeksjon'] },
      { navn: 'EpiPen Jr', former: ['injeksjon'] },
      { navn: 'Eurneffy', former: ['nesespray'] },
      { navn: 'Jext', former: ['injeksjon'] },
    ],
  },
  alfentanil: {
    atc: 'N01AH02',
    preparater: [
      { navn: 'Alfentanil Hameln', former: ['injeksjon'] },
      { navn: 'Alfentanil Kalceks', former: ['injeksjon'] },
      { navn: 'Rapifen', former: ['injeksjon'] },
    ],
  },
  amiodaron: {
    atc: 'C01BD01',
    preparater: [
      { navn: 'Amiodaron Hameln', former: ['injeksjon'] },
      { navn: 'Amiodarone aurum', former: ['injeksjon'] },
      { navn: 'Cordarone', former: ['tabletter'] },
    ],
  },
  atropin: {
    atc: 'A03BA01',
    preparater: [
      { navn: 'Atropin', former: ['injeksjon'] },
      { navn: 'Atropin Abboxia', former: ['injeksjon'] },
      { navn: 'Atropin Aguettant', former: ['injeksjon'] },
      { navn: 'Atropin NAF', former: ['injeksjon'] },
      { navn: 'Atropine Accord', former: ['injeksjon'] },
      { navn: 'Atropinsulfat köhler chemie', former: ['injeksjon'] },
    ],
  },
  benpen: {
    atc: 'J01CE01',
    preparater: [
      { navn: 'Benzylpenicillin Panpharma', former: ['injeksjon'] },
      { navn: 'Benzylpenicillin VM panpharma SA', former: ['injeksjon'] },
      { navn: 'Benzylpenicillinnatrium Sandoz', former: ['injeksjon'] },
      { navn: 'Benzylpenicillinnatrium VM sandoz SA', former: ['injeksjon'] },
    ],
  },
  bupivakain: {
    atc: 'N01BB01',
    preparater: [
      { navn: 'Bupivacaine Baxter', former: ['injeksjon'] },
      { navn: 'Marcain', former: ['injeksjon'] },
      { navn: 'Marcain Spinal', former: ['injeksjon'] },
      { navn: 'Marcain Spinal Tung', former: ['injeksjon'] },
    ],
  },
  calciumglukonat: {
    atc: 'B05XA19',
    preparater: [
      { navn: 'Calciumgluconat braun', former: ['injeksjon'] },
      { navn: 'Calciumgluconat specific', former: ['injeksjon'] },
      { navn: 'Calciumgluconaat braun', former: ['injeksjon'] },
      { navn: 'Zeltacin', former: ['injeksjon'] },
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
      { navn: 'Cisatracurium Kalceks', former: ['injeksjon'] },
      { navn: 'Nimbex', former: ['injeksjon'] },
    ],
  },
  deksametason: {
    atc: 'H02AB02',
    preparater: [
      { navn: 'Deksametason Aurora Medical', former: ['tabletter'] },
      { navn: 'Deksametason SA', former: ['mikstur'] },
      { navn: 'Dexacur', former: ['injeksjon'] },
      { navn: 'Dexametason Abcur', former: ['tabletter'] },
      { navn: 'Dexamethason galen', former: ['tabletter'] },
      { navn: 'Dexamethason jenapharm', former: ['tabletter'] },
      { navn: 'Dexamethasone Krka', former: ['tabletter'] },
      { navn: 'Dexamethasone Orifarm', former: ['tabletter'] },
      { navn: 'Dexamethasone phosphate Hameln', former: ['injeksjon'] },
      { navn: 'Dexamethasone phosphate Kalceks', former: ['injeksjon'] },
      { navn: 'Dexamethasone Zentiva', former: ['tabletter'] },
      { navn: 'Dexavit', former: ['injeksjon'] },
      { navn: 'Neofordex', former: ['tabletter'] },
      { navn: 'Zeqmelit', former: ['smeltefilm'] },
    ],
  },
  deksklorfeniramin: {
    atc: 'R06AB02',
    preparater: [
      { navn: 'Aniramin', former: ['tabletter'] },
      { navn: 'Deksklorfeniramin NAF', former: ['injeksjon'] },
      { navn: 'Dexclorfeniramina Maleato accord', former: ['injeksjon'] },
      { navn: 'Polaramine', former: ['injeksjon'] },
      { navn: 'Polaramine msd', former: ['mikstur'] },
      { navn: 'Polaramine rovi', former: ['tabletter'] },
    ],
  },
  deksmedetomidin: {
    atc: 'N05CM18',
    preparater: [
      { navn: 'Dexdor', former: ['injeksjon'] },
      { navn: 'Dexmedetomidine B. Braun', former: ['injeksjon'] },
      { navn: 'Dexmedetomidine Ever Pharma', former: ['injeksjon'] },
      { navn: 'Dexmedetomidine Kalceks', former: ['injeksjon'] },
    ],
  },
  diazepam: {
    atc: 'N05BA01',
    preparater: [
      { navn: 'Diazepam Macure', former: ['injeksjon'] },
      { navn: 'Diazepam ratiopharm', former: ['stikkpiller'] },
      { navn: 'Diazepam Xilmac', former: ['injeksjon'] },
      { navn: 'Diazepam-Lipuro', former: ['injeksjon'] },
      { navn: 'Diazepam-ratiopharm', former: ['injeksjon'] },
      { navn: 'Stesolid', former: ['injeksjon', 'stikkpiller', 'tabletter'] },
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
      { navn: 'Fentanyl Hameln', former: ['injeksjon'] },
      { navn: 'Fentanyl Kalceks', former: ['injeksjon'] },
      { navn: 'Fentanyl Piramal', former: ['injeksjon'] },
      { navn: 'Fentanyl ratiopharm', former: ['plaster'] },
      { navn: 'Fentanyl SA', former: ['injeksjon'] },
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
      { navn: 'Glycopyrronium bromide Martindale', former: ['injeksjon'] },
      { navn: 'Glyronul', former: ['injeksjon'] },
      { navn: 'Robinul', former: ['injeksjon'] },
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
      { navn: 'Ketalar', former: ['injeksjon'] },
      { navn: 'Ketamin Abcur', former: ['injeksjon'] },
    ],
  },
  ketorolak: {
    atc: 'M01AB15',
    preparater: [
      { navn: 'Caloket', former: ['injeksjon'] },
      { navn: 'Ketorolac trometamol S.A.L.F.', former: ['injeksjon'] },
      { navn: 'Toradol', former: ['injeksjon'] },
    ],
  },
  klonidin: {
    atc: ['N02CX02', 'C02AC01'],
    preparater: [
      { navn: 'Caruxin', former: ['injeksjon'] },
      { navn: 'Catapres-TTS-2', former: ['plaster'] },
      { navn: 'Catapresan', former: ['tabletter'] },
      { navn: 'Catapresan TTS-2', former: ['plaster'] },
      { navn: 'Catapresan øresund', former: ['injeksjon'] },
      { navn: 'Catapressan', former: ['tabletter'] },
      { navn: 'Clonidin-ratiopharm', former: ['tabletter'] },
      { navn: 'Clonidine HCl actavis', former: ['tabletter'] },
      { navn: 'Clonidine HCl aurobindo', former: ['tabletter'] },
      { navn: 'Clonidine HCl cf', former: ['tabletter'] },
      { navn: 'Clonidine teva', former: ['tabletter'] },
      { navn: 'Clotaxip', former: ['injeksjon'] },
      { navn: 'Iporel', former: ['tabletter'] },
      { navn: 'Kapvay', former: ['tabletter'] },
      { navn: 'Klonidin SA i Ora-Blend', former: ['mikstur'] },
      { navn: 'Mar-Clonidine', former: ['tabletter'] },
      { navn: 'Mint-Clonidine', former: ['tabletter'] },
      { navn: 'Paracefan', former: ['injeksjon'] },
      { navn: 'Teva-Clonidine', former: ['tabletter'] },
      { navn: 'Vempadix', former: ['tabletter'] },
    ],
  },
  lidokain: {
    atc: 'N01BB02',
    preparater: [
      { navn: 'Instillido', former: ['krem/salve'] },
      { navn: 'LIDOcain deltamedica', former: ['injeksjon'] },
      { navn: 'Lidocaine Accord', former: ['injeksjon'] },
      { navn: 'Lidocaine HCl lannett', former: ['munnhulepreparat'] },
      { navn: 'Lidocaine HCl novitium', former: ['munnhulepreparat'] },
      { navn: 'Lidocaine HCl viscous hikma', former: ['munnhulepreparat'] },
      { navn: 'Lidocaine HCl wockhardt', former: ['munnhulepreparat'] },
      { navn: 'Lidocaine hydrochloride hikma', former: ['munnhulepreparat'] },
      { navn: 'Lidodan viscous', former: ['munnhulepreparat'] },
      { navn: 'Lidokain Aguettant', former: ['injeksjon'] },
      { navn: 'Lidokain apl', former: ['munnhulepreparat'] },
      { navn: 'Lidokain glostrup', former: ['krem/salve'] },
      { navn: 'Lidokain SA', former: ['injeksjon'] },
      { navn: 'Lidokain Viatris', former: ['injeksjon'] },
      { navn: 'Versatis', former: ['plaster'] },
      { navn: 'Xylocain', former: ['injeksjon', 'krem/salve', 'spray'] },
      { navn: 'Xyloneural forte', former: ['injeksjon'] },
    ],
  },
  metronidazol: {
    atc: ['J01XD01', 'P01AB01'],
    preparater: [
      { navn: 'Flagyl', former: ['mikstur', 'stikkpiller', 'tabletter'] },
      { navn: 'Flagyl-S', former: ['mikstur'] },
      { navn: 'Flagyl-S orifarm', former: ['mikstur'] },
      { navn: 'Metronidazol Actavis', former: ['tabletter'] },
      { navn: 'Metronidazol Baxter Viaflo', former: ['injeksjon'] },
      { navn: 'Metronidazole Braun', former: ['injeksjon'] },
    ],
  },
  midazolam: {
    atc: 'N05CD08',
    preparater: [
      { navn: 'Buccolam', former: ['munnhulepreparat'] },
      { navn: 'Dormicum', former: ['tabletter'] },
      { navn: 'Epistatus', former: ['munnhulepreparat'] },
      { navn: 'Midazolam Accord', former: ['injeksjon'] },
      { navn: 'Midazolam Accordpharma', former: ['injeksjon'] },
      { navn: 'Midazolam B.Braun', former: ['injeksjon'] },
      { navn: 'Midazolam fagron', former: ['nesespray'] },
      { navn: 'Midazolam FrostPharma', former: ['nesespray'] },
      { navn: 'Midazolam hameln', former: ['injeksjon'] },
      { navn: 'Midazolam HCl tiofarma', former: ['nesespray'] },
      { navn: 'Midazolam Medical Valley', former: ['munnhulepreparat'] },
      { navn: 'Midazolam Panpharma', former: ['injeksjon'] },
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
      { navn: 'Morfin', former: ['injeksjon', 'tabletter'] },
      { navn: 'Morfin Abcur', former: ['injeksjon'] },
      { navn: 'Morfin Epidural', former: ['injeksjon'] },
      { navn: 'Morfin NAF', former: ['injeksjon', 'mikstur'] },
      { navn: 'Morfin Orifarm', former: ['injeksjon'] },
      { navn: 'Morfin SA', former: ['injeksjon', 'mikstur', 'stikkpiller'] },
      { navn: 'Morfine HCI centrafarm u/kons', former: ['injeksjon'] },
      { navn: 'Oramorph', former: ['mikstur'] },
      { navn: 'Sevre-Long', former: ['kapsler'] },
    ],
  },
  nacl: {
    atc: 'B05XA03',
    preparater: [
      { navn: 'Addex-Natriumklorid', former: ['injeksjon'] },
      { navn: 'Natriumklorid B. Braun', former: ['injeksjon'] },
    ],
  },
  ondansetron: {
    atc: 'A04AA01',
    preparater: [
      { navn: 'Ondansetron Accord', former: ['injeksjon'] },
      { navn: 'Ondansetron Accordpharma', former: ['injeksjon'] },
      { navn: 'Ondansetron Aurora Medical', former: ['tabletter'] },
      { navn: 'Ondansetron Bluefish', former: ['tabletter'] },
      { navn: 'Ondansetron crescent', former: ['mikstur'] },
      { navn: 'Ondansetron focus care', former: ['mikstur'] },
      { navn: 'Ondansetron Fresenius Kabi', former: ['injeksjon'] },
      { navn: 'Ondansetron Hameln', former: ['injeksjon'] },
      { navn: 'Ondansetron Kalceks', former: ['injeksjon'] },
      { navn: 'Zofran', former: ['injeksjon', 'mikstur', 'tabletter'] },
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
      { navn: 'Paracetamol B. Braun', former: ['injeksjon'] },
      { navn: 'Paracetamol Baxter', former: ['injeksjon'] },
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
      { navn: 'Diprivan', former: ['injeksjon'] },
      { navn: 'Disoprivan inf/inj', former: ['injeksjon'] },
      { navn: 'Profast', former: ['injeksjon'] },
      { navn: 'Propofol-Lipuro', former: ['injeksjon'] },
      { navn: 'Propolipid', former: ['injeksjon'] },
    ],
  },
  robinulNeostigmin: {
    atc: 'N07AA51',
    preparater: [
      { navn: 'Copneg', former: ['injeksjon'] },
      { navn: 'Robinul-Neostigmin', former: ['injeksjon'] },
    ],
  },
  rokuronium: {
    atc: 'M03AC09',
    preparater: [
      { navn: 'Esmeron', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
      { navn: 'Rocuronium bromide Aguettant', former: ['injeksjon'] },
      { navn: 'Rocuronium bromide Kalceks', former: ['injeksjon'] },
      { navn: 'Rokuroniumbromid Fresenius Kabi', former: ['injeksjon'] },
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
      { navn: 'Sufenta', former: ['injeksjon'] },
      { navn: 'Sufenta Forte', former: ['injeksjon'] },
      { navn: 'Sufentanil hameln', former: ['injeksjon'] },
    ],
  },
  sugammadex: {
    atc: 'V03AB35',
    preparater: [
      { navn: 'Bridion', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
      { navn: 'Sugammadex Mylan', former: ['injeksjon'] },
    ],
  },
  suksametonium: {
    atc: 'M03AB01',
    preparater: [
      { navn: 'Curacit', former: ['injeksjon'], kilde: 'hka: tidligere preparatnavn, fortsatt i bruk', utgått: true },
      { navn: 'Lysthenon', former: ['injeksjon'] },
      { navn: 'Suxamethonium chloride Aguettant', former: ['injeksjon'] },
      { navn: 'Suxamethonium chloride Panpharma', former: ['injeksjon'] },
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
      { navn: 'Cyklokapron', former: ['injeksjon', 'tabletter'] },
      { navn: 'Pilexam', former: ['injeksjon'] },
      { navn: 'Tracafour', former: ['tabletter'] },
      { navn: 'Tranexamic acid Stragen', former: ['injeksjon'] },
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
