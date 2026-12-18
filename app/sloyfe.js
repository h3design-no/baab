// Sløyfeguiden (AHLR). Flyttet fra v1 sloyfe.html. Tilstandsmaskinen, tidene
// og kvitteringene er uendret; dosene kommer nå fra motor/sloyfe.js og
// luftveisutstyret fra motor/beregninger.js, med samme data som fanene.

import { lagPasient } from '../motor/pasient.js';
import { sloyfeDoser } from '../motor/sloyfe.js';
import { luftvei } from '../motor/beregninger.js';
import { kortMg, kortMl } from '../motor/format.js';
import { startFelles } from './felles.js';

startFelles();

// Pasienten kommer fra hovedsiden: sloyfe.html?alder=<mnd>&vekt=<kg>[&anslatt=1]
const params = new URLSearchParams(window.location.search);
const alderParam = params.get('alder');
const vektParam = params.get('vekt');
const anslått = params.get('anslatt') === '1';
const pasient = lagPasient({ alderMnd: alderParam === null ? NaN : Number(alderParam), vekt: vektParam ?? '' });
const hasAge = !pasient.feil.some(f => f.startsWith('Ugyldig alder'));
const hasWeight = vektParam !== null && !pasient.feil.some(f => f.startsWith('Vekt')) && pasient.vektKg > 0;
const weight = pasient.vektKg;

const doser = hasWeight ? sloyfeDoser(pasient) : null;
const joule = doser?.joule ?? null;
const adrMg = doser?.adrenalin.mg ?? null;
const adrMl = doser?.adrenalin.ml ?? null;
const ami1Mg = doser?.amiodaron1.mg ?? null;
const ami1Ml = doser?.amiodaron1.ml ?? null;
const ami2Mg = doser?.amiodaron2.mg ?? null;
const ami2Ml = doser?.amiodaron2.ml ?? null;

const fmtMg = v => (v == null ? '—' : kortMg(v));
const fmtMl = v => (v == null ? '—' : kortMl(v));
function fmtClock(ms) {
  if (ms < 0) ms = 0;
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

// Pasientlinje øverst
{
  const el = document.getElementById('sloyfe-pasient');
  const deler = [];
  if (hasAge) deler.push(pasient.alderTekst);
  if (hasWeight) deler.push((anslått ? '~' : '') + String(weight).replace('.', ',') + ' kg');
  el.textContent = deler.join(' · ');
  if (hasWeight && anslått) {
    const a = document.createElement('span');
    a.className = 'anslaatt';
    a.textContent = ' (anslått)';
    el.append(a);
  }
}

// Initielt panel 1
if (hasWeight) {
  document.getElementById('joule-display').textContent = joule + ' J';
  document.getElementById('adr-mg').textContent = fmtMg(adrMg);
  document.getElementById('adr-ml').textContent = fmtMl(adrMl);
  document.getElementById('adr-styrke').textContent = doser.adrenalin.styrke;
  document.getElementById('ami-styrke').textContent = doser.amiodaron1.styrke;
  // Doseringsmodal
  document.getElementById('meds-adr-mg').textContent = fmtMg(adrMg) + ' mg';
  document.getElementById('meds-adr-ml').textContent = fmtMl(adrMl) + ' ml';
  document.getElementById('meds-ami1-mg').textContent = fmtMg(ami1Mg) + ' mg';
  document.getElementById('meds-ami1-ml').textContent = fmtMl(ami1Ml) + ' ml';
  document.getElementById('meds-ami2-mg').textContent = fmtMg(ami2Mg) + ' mg';
  document.getElementById('meds-ami2-ml').textContent = fmtMl(ami2Ml) + ' ml';
} else {
  document.getElementById('weight-warning').classList.remove('hidden');
  document.getElementById('btn-start-shockable').disabled = true;
  document.getElementById('btn-start-non-shockable').disabled = true;
}

// Tilstand
const state = {
  mode: 'idle',                 // 'idle' | 'shockable' | 'non-shockable' | 'rosc'
  loopNumber: 0,
  loopStartMs: null,
  totalStartMs: null,
  roscStartMs: null,            // når ROSC ble trykket (for ROSC-klokken)
  rafId: null,
  wakeLock: null,
  amiodaronGiven: 0,            // antall kvitterte amiodaron-doser
  amiodaronGivenInLoop: false,  // amiodaron kvittert i nåværende sløyfe
  adrenalinGivenInLoop: false,  // adrenalin kvittert i nåværende sløyfe
  currentLoopDrugs: [],         // [{name, mg, label, ts}] — kvitterte i nåværende sløyfe
  loopHistory: []               // [{loopNum, mode, durationMs, drugs}]
};

const LOOP_MS = 180_000;
const CIRC_CHECK_MS = 60_000;
const CIRC_CHECK_HOLD_MS = 10_000;

const $rhythmChoice = document.getElementById('rhythm-choice');
const $loopCounter = document.getElementById('loop-counter');
const $clockLoop = document.getElementById('clock-loop');
const $clockTotal = document.getElementById('clock-total');
const $clockTotalWrap = document.getElementById('clock-total-wrap');
const $statusText = document.getElementById('status-text');
const $drugSection = document.getElementById('drug-section');
const $drugLead = document.getElementById('drug-section-lead');
const $drugAdr = document.getElementById('drug-adrenalin');
const $drugAmi = document.getElementById('drug-amiodaron');
const $btnRosc = document.getElementById('btn-rosc');
const $btnEnd = document.getElementById('btn-end');
const $btnResume = document.getElementById('btn-resume');

function showAdrenalin(show) {
  $drugAdr.classList.toggle('hidden', !show);
}
function showAmiodaron(show) {
  $drugAmi.classList.toggle('hidden', !show);
  if (show) {
    // Doseringen baseres på antall kvitterte doser, ikke på sløyfenummer.
    const isFirstDose = state.amiodaronGiven === 0;
    const mg = isFirstDose ? ami1Mg : ami2Mg;
    document.getElementById('ami-mg').textContent = fmtMg(mg);
    document.getElementById('ami-ml').textContent = fmtMl(isFirstDose ? ami1Ml : ami2Ml);
    document.getElementById('ami-label').textContent = isFirstDose ? '1. dose' : '2. og siste dose';
  }
}
function updateDrugSectionVisibility(leadText) {
  const anyVisible = !$drugAdr.classList.contains('hidden') || !$drugAmi.classList.contains('hidden');
  $drugSection.classList.toggle('hidden', !anyVisible);
  if (anyVisible && leadText) $drugLead.textContent = leadText;
}

async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) {
      state.wakeLock = await navigator.wakeLock.request('screen');
    }
  } catch (e) { /* ignorer */ }
}
function releaseWakeLock() {
  if (state.wakeLock) {
    state.wakeLock.release().catch(() => {});
    state.wakeLock = null;
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.mode !== 'idle' && !state.wakeLock) {
    requestWakeLock();
  }
});

function setClockActive(active) {
  $loopCounter.classList.toggle('hidden', !active);
  $clockTotalWrap.classList.toggle('hidden', !active);
  $clockLoop.classList.toggle('idle', !active);
  if (!active) {
    $clockLoop.textContent = 'Koble på elektroder';
    $clockLoop.classList.remove('overtime');
  }
}
function setRhythmChoiceVisible(visible) {
  $rhythmChoice.classList.toggle('hidden', !visible);
}
function setRoscButtonVisible(visible) {
  $btnRosc.classList.toggle('hidden', !visible);
}
function setEndButtonVisible(visible) {
  $btnEnd.classList.toggle('hidden', !visible);
}
function setResumeButtonVisible(visible) {
  $btnResume.classList.toggle('hidden', !visible);
}

function startSession(mode) {
  const isFirstStart = state.totalStartMs == null;
  state.mode = mode;
  state.loopNumber = isFirstStart ? 1 : state.loopNumber + 1;
  if (isFirstStart) {
    state.totalStartMs = performance.now();
    state.amiodaronGiven = 0;
    state.loopHistory = [];
  }
  state.loopStartMs = performance.now();
  state.amiodaronGivenInLoop = false;
  state.adrenalinGivenInLoop = false;
  state.currentLoopDrugs = [];
  setClockActive(true);
  setRhythmChoiceVisible(false);
  setRoscButtonVisible(true);
  setEndButtonVisible(true);
  setResumeButtonVisible(false);
  requestWakeLock();
  tick();
}

function pauseSession(pauseMode) {
  // Felles for ROSC og 'ended': logg pågående sløyfe, bytt mode, vis Gjenoppta-knapp.
  if (state.mode === 'idle' || state.mode === 'rosc' || state.mode === 'ended') return;
  const now = performance.now();
  state.loopHistory.push({
    loopNum: state.loopNumber,
    mode: state.mode,
    durationMs: now - state.loopStartMs,
    drugs: state.currentLoopDrugs
  });
  state.mode = pauseMode;
  state.roscStartMs = now;  // gjenbrukes for både rosc og ended (pause-start)
  state.currentLoopDrugs = [];
  setRhythmChoiceVisible(false);
  showAdrenalin(false);
  showAmiodaron(false);
  updateDrugSectionVisibility();
  setRoscButtonVisible(false);
  setEndButtonVisible(false);
  setResumeButtonVisible(true);
}

function startRosc() { pauseSession('rosc'); }
function endTreatment() { pauseSession('ended'); }

function resumeFromPause() {
  if (state.mode !== 'rosc' && state.mode !== 'ended') return;
  // Logg pause-perioden (rosc eller ended) i historikken
  const now = performance.now();
  state.loopHistory.push({
    loopNum: '—',
    mode: state.mode,
    durationMs: now - state.roscStartMs,
    drugs: []
  });
  // Gå til idle-lignende tilstand: bruker velger ny rytme for å starte ny sløyfe
  state.mode = 'idle';
  state.roscStartMs = null;
  setClockActive(false);
  setStatus('Rytmeanalyse', 'idle-status');
  setRhythmChoiceVisible(true);
  setRoscButtonVisible(false);
  setEndButtonVisible(false);
  setResumeButtonVisible(false);
  // Sett loopNumber slik at neste sløyfe får riktig nummer (etter siste reelle sløyfe).
  const lastRealLoop = [...state.loopHistory].reverse().find(l => l.mode !== 'rosc' && l.mode !== 'ended');
  state.loopNumber = lastRealLoop ? lastRealLoop.loopNum : 0;
}

function recordLoopAndStartNext(mode) {
  const now = performance.now();
  const previousElapsed = now - state.loopStartMs;
  // Lagre forrige sløyfe i historikken
  state.loopHistory.push({
    loopNum: state.loopNumber,
    mode: state.mode,
    durationMs: previousElapsed,
    drugs: state.currentLoopDrugs
  });
  // Tidskompensasjon: overfør overtid til neste sløyfe
  const overtime = Math.max(0, previousElapsed - LOOP_MS);
  state.mode = mode;
  state.loopNumber += 1;
  state.loopStartMs = now - overtime;
  state.currentLoopDrugs = [];
  state.adrenalinGivenInLoop = false;
  state.amiodaronGivenInLoop = false;
  setRhythmChoiceVisible(false);
}

function tick() {
  if (state.mode === 'idle') return;

  const now = performance.now();
  const totalElapsed = now - state.totalStartMs;
  $clockTotal.textContent = fmtClock(totalElapsed);

  if (state.mode === 'rosc' || state.mode === 'ended') {
    const pauseElapsed = now - state.roscStartMs;
    const isRosc = state.mode === 'rosc';
    $clockLoop.textContent = (isRosc ? 'ROSC ' : 'Avsluttet ') + fmtClock(pauseElapsed);
    $clockLoop.classList.remove('overtime');
    $loopCounter.textContent = isRosc ? 'ROSC' : 'Behandling avsluttet';
    setStatus(isRosc ? 'Postresuscitering — overvåk pasienten' : 'Behandling avsluttet', '');
  } else {
    const loopElapsed = now - state.loopStartMs;
    $clockLoop.textContent = fmtClock(loopElapsed);
    $loopCounter.textContent = 'Sløyfe ' + state.loopNumber;
    $clockLoop.classList.toggle('overtime', loopElapsed >= LOOP_MS);
    updateStatus(loopElapsed);
  }

  state.rafId = requestAnimationFrame(tick);
}

function updateStatus(elapsed) {
  const inAnalysis = elapsed >= LOOP_MS;
  // Når i rytmeanalyse, vis rytmevalg-knappene som overlay over sløyfa
  $rhythmChoice.classList.toggle('hidden', !inAnalysis);

  if (state.mode === 'shockable') {
    updateStatusShockable(elapsed, inAnalysis);
  } else if (state.mode === 'non-shockable') {
    updateStatusNonShockable(elapsed, inAnalysis);
  }
}

// Vindu der medikamentknappene er synlige i sjokkbar sløyfe:
// fra sirk.sjekk-start (1:00) til 30 sek etter (1:30). Forsvinner deretter automatisk.
const SHOCK_DRUG_END_MS = CIRC_CHECK_MS + 30_000;

function updateStatusShockable(elapsed, inAnalysis) {
  const beforeCirc = elapsed < CIRC_CHECK_MS;
  const inCircHold = elapsed >= CIRC_CHECK_MS && elapsed < CIRC_CHECK_MS + CIRC_CHECK_HOLD_MS;
  const inDrugWindow = elapsed >= CIRC_CHECK_MS && elapsed < SHOCK_DRUG_END_MS;

  if (inAnalysis) {
    setStatus('RYTMEANALYSE', 'analyse');
  } else if (beforeCirc) {
    const remaining = CIRC_CHECK_MS - elapsed;
    setStatus('Fortsett kompresjoner — sirkulasjonssjekk om ' + fmtClock(remaining), '');
  } else if (inCircHold) {
    setStatus('SIRKULASJONSSJEKK', 'alert');
  } else {
    const remainingToAnalysis = LOOP_MS - elapsed;
    setStatus('Fortsett kompresjoner — rytmeanalyse om ' + fmtClock(remainingToAnalysis), '');
  }

  // Vis medikamentknappene kun i 30-sek-vinduet etter sirk.sjekk, ikke etter rytmeanalyse,
  // og bare hvis ikke allerede kvittert i denne sløyfen.
  if (inDrugWindow && !inAnalysis) {
    showAdrenalin(state.loopNumber >= 2 && !state.adrenalinGivenInLoop);
    showAmiodaron(state.loopNumber >= 2 && state.amiodaronGiven < 2 && !state.amiodaronGivenInLoop);
  } else {
    showAdrenalin(false);
    showAmiodaron(false);
  }
  updateDrugSectionVisibility('Vurder medikamenter hvis ikke ROSC');
}

function updateStatusNonShockable(elapsed, inAnalysis) {
  if (inAnalysis) {
    setStatus('RYTMEANALYSE', 'analyse');
    showAdrenalin(false);
    showAmiodaron(false);
  } else if (elapsed < CIRC_CHECK_MS) {
    setStatus('Fortsett kompresjoner', '');
    showAdrenalin(!state.adrenalinGivenInLoop);
    showAmiodaron(false);
  } else {
    const remaining = LOOP_MS - elapsed;
    setStatus('Fortsett kompresjoner — rytmeanalyse om ' + fmtClock(remaining), '');
    showAdrenalin(false);
    showAmiodaron(false);
  }
  updateDrugSectionVisibility('Vurder adrenalin i løpet av første minutt');
}

function setStatus(text, className) {
  $statusText.textContent = text;
  $statusText.classList.remove('alert', 'analyse', 'idle-status');
  if (className) $statusText.classList.add(className);
}

// Kvitteringer
function ackAdrenalin() {
  state.currentLoopDrugs.push({
    name: 'Adrenalin',
    mg: adrMg,
    label: '',
    ts: performance.now() - state.totalStartMs
  });
  state.adrenalinGivenInLoop = true;
  showAdrenalin(false);
  updateDrugSectionVisibility();
}
function ackAmiodaron() {
  const isFirstDose = state.amiodaronGiven === 0;
  const mg = isFirstDose ? ami1Mg : ami2Mg;
  state.currentLoopDrugs.push({
    name: 'Amiodaron',
    mg: mg,
    label: isFirstDose ? '1. dose' : '2. og siste dose',
    ts: performance.now() - state.totalStartMs
  });
  state.amiodaronGiven += 1;
  state.amiodaronGivenInLoop = true;
  showAmiodaron(false);
  updateDrugSectionVisibility();
}

// Modaler
function openDialog(id) {
  const d = document.getElementById(id);
  if (id === 'dlg-summary') renderSummary();
  if (id === 'dlg-airway') renderAirway();
  if (typeof d.showModal === 'function') d.showModal();
  else d.setAttribute('open', '');
}

function renderAirway() {
  const noAge = document.getElementById('airway-no-age');
  const table = document.getElementById('airway-table');
  if (!hasAge) {
    noAge.classList.remove('hidden');
    table.classList.add('hidden');
    return;
  }
  noAge.classList.add('hidden');
  table.classList.remove('hidden');
  const rows = luftvei(pasient);
  const tbody = table.querySelector('tbody');
  tbody.innerHTML = rows.map(r =>
    '<tr><td>' + r.tittel + '</td><td class="value">' + r.verdi + '</td></tr>'
  ).join('');
}
function closeDialog(id) {
  const d = document.getElementById(id);
  if (typeof d.close === 'function') d.close();
  else d.removeAttribute('open');
}
// Lukk ved klikk på backdrop
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('click', (e) => {
    const rect = d.getBoundingClientRect();
    const inDialog = e.clientX >= rect.left && e.clientX <= rect.right
                   && e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (!inDialog) closeDialog(d.id);
  });
});
document.querySelectorAll('[data-close]').forEach(b => {
  b.addEventListener('click', () => closeDialog(b.getAttribute('data-close')));
});

function renderSummary() {
  const tbody = document.getElementById('summary-tbody');
  const empty = document.getElementById('summary-empty');
  const meta = document.getElementById('summary-meta');

  // Inkluder pågående sløyfe / pause i oppsummering hvis aktiv
  const allLoops = state.loopHistory.slice();
  if (state.mode !== 'idle') {
    const isPause = state.mode === 'rosc' || state.mode === 'ended';
    allLoops.push({
      loopNum: isPause ? '—' : state.loopNumber,
      mode: state.mode,
      durationMs: performance.now() - (isPause ? state.roscStartMs : state.loopStartMs),
      drugs: isPause ? [] : state.currentLoopDrugs,
      ongoing: true
    });
  }

  tbody.innerHTML = '';
  if (allLoops.length === 0) {
    empty.classList.remove('hidden');
    meta.textContent = '';
    return;
  }
  empty.classList.add('hidden');

  const totalMs = state.totalStartMs ? performance.now() - state.totalStartMs : 0;
  const dateStr = new Date().toLocaleString('no-NO');
  meta.textContent = 'Vekt: ' + (hasWeight ? String(weight).replace('.', ',') + ' kg' + (anslått ? ' (anslått)' : '') : '—') + ' · '
                    + 'Total tid: ' + fmtClock(totalMs) + ' · '
                    + 'Tidspunkt: ' + dateStr;

  for (const l of allLoops) {
    const tr = document.createElement('tr');
    let rytmeText, cellClass;
    if (l.mode === 'rosc') {
      rytmeText = 'ROSC' + (l.ongoing ? ' — pågår' : '');
      cellClass = 'rosc-cell';
    } else if (l.mode === 'ended') {
      rytmeText = 'Behandling avsluttet' + (l.ongoing ? ' — pågår' : '');
      cellClass = 'ended-cell';
    } else if (l.mode === 'shockable') {
      rytmeText = 'Sjokkbar (VF/VT)' + (l.ongoing ? ' — pågår' : '');
      cellClass = 'shockable-cell';
    } else {
      rytmeText = 'Ikke sjokkbar (PEA/asystole)' + (l.ongoing ? ' — pågår' : '');
      cellClass = 'non-shockable-cell';
    }
    const drugsText = l.drugs.length === 0
      ? '—'
      : l.drugs.map(d => {
          const time = fmtClock(d.ts);
          const label = d.label ? ' (' + d.label + ')' : '';
          return d.name + ' ' + fmtMg(d.mg) + ' mg' + label + ' @ ' + time;
        }).join('; ');

    tr.innerHTML = '<td>' + l.loopNum + '</td>'
                 + '<td class="' + cellClass + '">' + rytmeText + '</td>'
                 + '<td>' + fmtClock(l.durationMs) + '</td>'
                 + '<td>' + drugsText + '</td>';
    tbody.appendChild(tr);
  }
}

// Event listeners
document.getElementById('btn-start-shockable').addEventListener('click', () => {
  if (state.mode === 'idle') startSession('shockable');
  else recordLoopAndStartNext('shockable');
});
document.getElementById('btn-start-non-shockable').addEventListener('click', () => {
  if (state.mode === 'idle') startSession('non-shockable');
  else recordLoopAndStartNext('non-shockable');
});
$btnRosc.addEventListener('click', startRosc);
$btnEnd.addEventListener('click', endTreatment);
$btnResume.addEventListener('click', resumeFromPause);
document.getElementById('btn-given-adr').addEventListener('click', ackAdrenalin);
document.getElementById('btn-given-ami').addEventListener('click', ackAmiodaron);

document.getElementById('btn-tool-airway').addEventListener('click', () => openDialog('dlg-airway'));
document.getElementById('btn-tool-meds').addEventListener('click', () => openDialog('dlg-meds'));
document.getElementById('btn-tool-hht').addEventListener('click', () => openDialog('dlg-hht'));
document.getElementById('btn-tool-summary').addEventListener('click', () => openDialog('dlg-summary'));
document.getElementById('btn-print-summary').addEventListener('click', () => window.print());

