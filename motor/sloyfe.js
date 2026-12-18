// Dosene sløyfeguiden (AHLR) viser, regnet med samme motor og data som fanene.

import { medikamenter } from '../data/medikamenter.js';
import { defibrillering as D } from '../data/tabeller.js';
import { beregnDose } from './dose.js';
import { defibrilleringJ } from './beregninger.js';
import { kortMg, kortMl } from './format.js';

// Dose i mg og volum i ml for ett regime (sløyfeguiden viser alltid mg).
function mgOgMl(id, regime, pasient) {
  const r = beregnDose(medikamenter[id], regime, pasient);
  if (r.doseType !== 'masse' || r.doseGrunn.length !== 1) {
    throw new Error(`Sløyfeguiden trenger én fast dose i masse for ${id}.${regime}.`);
  }
  const mg = r.doseGrunn[0] / 1000;
  return { mg, ml: r.volumMl[0], mgTekst: kortMg(mg), mlTekst: kortMl(r.volumMl[0]), styrke: medikamenter[id].regimer[regime].styrke ?? medikamenter[id].styrke };
}

export function sloyfeDoser(pasient) {
  return {
    joule: defibrilleringJ(pasient, D.maksJSloyfe),
    adrenalin: mgOgMl('adrenalin', 'stans', pasient),
    amiodaron1: mgOgMl('amiodaron', 'dose1', pasient),
    amiodaron2: mgOgMl('amiodaron', 'dose2', pasient),
  };
}
