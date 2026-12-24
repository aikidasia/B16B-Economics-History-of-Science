import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { CONCEPT_POPUPS, GLOSSARY_TERMS, TUTORIAL_STEPS, WORKER_CASES } from './data';
import { GaugeDeckRenderer } from './gauges';
import { FISCAL_STANCE_EFFECT, MacroSimulation } from './sim';
import {
  CpiSector,
  FiscalStance,
  GameStateSnapshot,
  RemedyType,
  ScreenMode,
  UnemploymentType,
  WorkerCase
} from './types';

const HIGH_SCORE_KEY = 'macro_dial_high_score';

const audio = createAudio({
  bgmVolume: 0.24,
  sfxVolume: 0.65,
  muteStorageKey: 'macro_dial_muted',
  defaultSfxMinGapMs: 45
});

const sim = new MacroSimulation();
const canvas = document.getElementById('gauge-canvas') as HTMLCanvasElement;
const renderer = new GaugeDeckRenderer(canvas);

let screen: ScreenMode = 'title';
let highScore = 0;
let paused = false;
let tutorialActive = false;
let tutorialIndex = 0;
let seenConcepts = new Set<string>();
let audioReady = false;
let audioUnlocked = false;

// Current quarter labor desk state
let selectedUtype: UnemploymentType | null = null;
let caseResolved = false;

// DOM references
const hudQuarter = document.getElementById('hud-quarter')!;
const hudScore = document.getElementById('hud-score')!;
const hudTrust = document.getElementById('hud-trust')!;
const eventBadge = document.getElementById('event-badge')!;
const eventText = document.getElementById('event-text')!;
const toastPill = document.getElementById('toast-pill')!;

const sliderRate = document.getElementById('slider-rate') as HTMLInputElement;
const valRate = document.getElementById('val-rate')!;
const hintRate = document.getElementById('hint-rate')!;
const sliderMoney = document.getElementById('slider-money') as HTMLInputElement;
const valMoney = document.getElementById('val-money')!;
const hintMoney = document.getElementById('hint-money')!;
const valFiscal = document.getElementById('val-fiscal')!;
const capacityTag = document.getElementById('capacity-tag')!;
const fiscalButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('#fiscal-buttons .fiscal-btn'));
const btnAdvance = document.getElementById('btn-advance') as HTMLButtonElement;

const eqReal = document.getElementById('eq-real')!;
const eqNom = document.getElementById('eq-nom')!;
const eqCpi = document.getElementById('eq-cpi')!;
const sectorList = document.getElementById('sector-list')!;
const btnResetCpi = document.getElementById('btn-reset-cpi') as HTMLButtonElement;

const zonesTag = document.getElementById('zones-tag')!;
const workerNameEl = document.getElementById('worker-name')!;
const workerLocEl = document.getElementById('worker-loc')!;
const workerStoryEl = document.getElementById('worker-story')!;
const utypeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('#unemp-type-btns .choice-btn'));
const remedyButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('#remedy-btns .remedy-btn'));
const caseFeedback = document.getElementById('case-feedback')!;

const overlayTitle = document.getElementById('overlay-title')!;
const titleHighscore = document.getElementById('title-highscore')!;
const btnStart = document.getElementById('btn-start') as HTMLButtonElement;

const tutorialBanner = document.getElementById('tutorial-banner')!;
const tutStepPill = document.getElementById('tut-step-pill')!;
const tutTitle = document.getElementById('tut-title')!;
const tutBody = document.getElementById('tut-body')!;
const btnTutPrev = document.getElementById('btn-tut-prev') as HTMLButtonElement;
const btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
const btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

const overlayConcept = document.getElementById('overlay-concept')!;
const conceptBadge = document.getElementById('concept-badge')!;
const conceptTitle = document.getElementById('concept-title')!;
const conceptSummary = document.getElementById('concept-summary')!;
const conceptRealworld = document.getElementById('concept-realworld')!;
const conceptTip = document.getElementById('concept-tip')!;
const btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

const overlayGlossary = document.getElementById('overlay-glossary')!;
const glossaryGrid = document.getElementById('glossary-grid')!;
const btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
const btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;
const btnTutorial = document.getElementById('btn-tutorial') as HTMLButtonElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

const overlayEnd = document.getElementById('overlay-end')!;
const endBadge = document.getElementById('end-badge')!;
const endTitle = document.getElementById('end-title')!;
const endSummary = document.getElementById('end-summary')!;
const endScore = document.getElementById('end-score')!;
const endCases = document.getElementById('end-cases')!;
const endZones = document.getElementById('end-zones')!;
const endGrade = document.getElementById('end-grade')!;
const btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

const panelPolicy = document.getElementById('panel-policy')!;
const panelCpi = document.getElementById('panel-cpi')!;
const panelLabor = document.getElementById('panel-labor')!;
const mobileTabBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.mobile-tab-btn'));

function getCurrentWorkerCase(): WorkerCase {
  const idx = (sim.quarter - 1) % WORKER_CASES.length;
  return WORKER_CASES[idx];
}

function unlockAndStartAudio(): void {
  if (!audioUnlocked) {
    audioUnlocked = true;
    audio.unlock();
  }
  if (audioReady && !audio.isMuted()) {
    audio.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
  }
}

function playSfx(key: string): void {
  if (!audioReady || audio.isMuted()) return;
  audio.playSfx(key);
}

function updateMuteButton(): void {
  btnMute.textContent = audio.isMuted() ? 'Sound: OFF' : 'Sound: ON';
}

function showToast(msg: string): void {
  toastPill.textContent = msg;
}

function triggerConcept(conceptId: string): void {
  if (seenConcepts.has(conceptId) || tutorialActive) return;
  const data = CONCEPT_POPUPS[conceptId];
  if (!data) return;
  seenConcepts.add(conceptId);
  conceptBadge.textContent = data.badge;
  conceptTitle.textContent = data.title;
  conceptSummary.textContent = data.summary;
  conceptRealworld.textContent = data.realWorld;
  conceptTip.textContent = data.tip;
  overlayConcept.classList.remove('hidden');
  playSfx('popup');
}

function clearTutorialHighlights(): void {
  panelPolicy.classList.remove('highlight-ring');
  panelCpi.classList.remove('highlight-ring');
  panelLabor.classList.remove('highlight-ring');
}

function renderTutorial(): void {
  clearTutorialHighlights();
  if (!tutorialActive) {
    tutorialBanner.classList.add('hidden');
    return;
  }
  const step = TUTORIAL_STEPS[tutorialIndex];
  tutStepPill.textContent = `GUIDE ${tutorialIndex + 1}/${TUTORIAL_STEPS.length}`;
  tutTitle.textContent = step.title;
  tutBody.textContent = `${step.body} ${step.actionHint}`;
  btnTutPrev.style.display = tutorialIndex === 0 ? 'none' : 'inline-flex';
  btnTutNext.textContent = tutorialIndex === TUTORIAL_STEPS.length - 1 ? 'Done' : 'Next →';

  if (step.highlight === 'policy') {
    panelPolicy.classList.add('highlight-ring');
    selectMobileTab('policy');
  } else if (step.highlight === 'cpi') {
    panelCpi.classList.add('highlight-ring');
    selectMobileTab('cpi');
  } else if (step.highlight === 'labor') {
    panelLabor.classList.add('highlight-ring');
    selectMobileTab('labor');
  }

  tutorialBanner.classList.remove('hidden');
}

function selectMobileTab(tab: 'policy' | 'cpi' | 'labor'): void {
  mobileTabBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  panelPolicy.classList.toggle('mobile-active', tab === 'policy');
  panelCpi.classList.toggle('mobile-active', tab === 'cpi');
  panelLabor.classList.toggle('mobile-active', tab === 'labor');
}

function renderGlossary(): void {
  glossaryGrid.innerHTML = '';
  for (const item of GLOSSARY_TERMS) {
    const div = document.createElement('div');
    div.className = 'glossary-item';
    div.innerHTML = `
      <span class="glossary-cat">${item.category}</span>
      <div class="glossary-term">${item.term}</div>
      <div class="glossary-def">${item.definition}</div>
      <div class="glossary-ex">Example: ${item.example}</div>
    `;
    glossaryGrid.appendChild(div);
  }
}

function renderCpiBasket(): void {
  const m = sim.getMetrics();
  eqReal.textContent = `${m.realGdp >= 0 ? '+' : ''}${m.realGdp.toFixed(1)}%`;
  eqNom.textContent = `${m.nominalGdp >= 0 ? '+' : ''}${m.nominalGdp.toFixed(1)}%`;
  eqCpi.textContent = `${m.cpi.toFixed(1)}%`;

  sectorList.innerHTML = '';
  for (const s of sim.sectors) {
    const row = document.createElement('div');
    row.className = 'sector-item';
    const priceClass = s.priceChange >= 4.0 ? 'hot' : s.priceChange <= 0.5 ? 'cool' : '';
    const sign = s.priceChange >= 0 ? '+' : '';
    row.innerHTML = `
      <div class="sector-top">
        <span>${s.label}</span>
        <div class="sector-meta">
          <span class="price-chip ${priceClass}">Price ${sign}${s.priceChange.toFixed(1)}%</span>
          <strong>${s.weight}%</strong>
        </div>
      </div>
      <input type="range" min="5" max="70" step="1" value="${s.weight}" data-sector="${s.id}" aria-label="${s.label} weight">
    `;
    const input = row.querySelector('input') as HTMLInputElement;
    input.addEventListener('input', () => {
      unlockAndStartAudio();
      sim.setSectorWeight(s.id as CpiSector['id'], Number(input.value));
      playSfx('slider');
      refreshUI();
      triggerConcept('cpi_basket');
    });
    sectorList.appendChild(row);
  }
}

function renderWorkerCase(): void {
  const wc = getCurrentWorkerCase();
  zonesTag.textContent = `Enterprise Zones: ${sim.enterpriseZones}`;
  workerNameEl.textContent = wc.name;
  workerLocEl.textContent = `${wc.role} • ${wc.location}`;
  workerStoryEl.textContent = wc.story;

  utypeButtons.forEach(btn => {
    const ut = btn.dataset.utype as UnemploymentType;
    btn.disabled = caseResolved;
    btn.classList.remove('selected', 'correct', 'wrong');
    if (caseResolved) {
      if (ut === wc.correctType) btn.classList.add('correct');
      else if (ut === selectedUtype) btn.classList.add('wrong');
    } else if (ut === selectedUtype) {
      btn.classList.add('selected');
    }
  });

  remedyButtons.forEach(btn => {
    const rem = btn.dataset.remedy as RemedyType;
    btn.disabled = caseResolved || selectedUtype === null;
    btn.classList.remove('correct', 'wrong');
    if (caseResolved) {
      if (rem === wc.correctRemedy) btn.classList.add('correct');
    }
  });

  if (!caseResolved) {
    caseFeedback.style.display = 'none';
  }
}

function refreshUI(): void {
  const m = sim.getMetrics();
  const yr = Math.ceil(sim.quarter / 4);
  const qInYr = ((sim.quarter - 1) % 4) + 1;
  hudQuarter.textContent = `Y${yr} Q${qInYr} / ${sim.maxQuarters}`;
  hudScore.textContent = String(sim.score);
  hudTrust.textContent = '★'.repeat(sim.lives) + '☆'.repeat(sim.maxLives - sim.lives);

  // Event ribbon
  const ev = sim.getCurrentEvent();
  eventBadge.textContent = `Q${sim.quarter} • ${ev.category.toUpperCase()}`;
  eventBadge.className = 'event-badge';
  if (ev.category === 'fiscal' || ev.category === 'supply') eventBadge.classList.add('warn');
  if (ev.category === 'demand' && ev.demandShock < 0) eventBadge.classList.add('danger');
  eventText.innerHTML = `<strong>${ev.title}:</strong> ${ev.headline}`;

  // Policy panel readouts
  capacityTag.textContent = `Capacity: ${m.productionCapacity.toFixed(1)}%`;
  sliderRate.value = String(sim.policy.interestRate);
  valRate.textContent = `${sim.policy.interestRate.toFixed(1)}%`;
  valRate.className = 'val-readout' + (sim.policy.interestRate >= 6.5 ? ' warn' : '');

  if (m.cpi > 3.5 && sim.policy.interestRate < 4.5) {
    hintRate.textContent = 'Inflation is running hot — try raising Interest Rates to cool spending!';
    hintRate.className = 'control-hint danger';
  } else if (m.unemployment > 6.5 && sim.policy.interestRate > 3.0) {
    hintRate.textContent = 'Unemployment is high — lowering rates helps businesses borrow and hire.';
    hintRate.className = 'control-hint danger';
  } else {
    hintRate.textContent = 'Raise rates to cool inflation; lower rates to boost jobs & GDP.';
    hintRate.className = 'control-hint';
  }

  sliderMoney.value = String(sim.policy.moneyGrowth);
  valMoney.textContent = `${sim.policy.moneyGrowth.toFixed(1)}%`;
  const excessMoney = sim.policy.moneyGrowth - (m.productionCapacity + 1.2);
  if (excessMoney > 0.5) {
    valMoney.className = 'val-readout danger';
    hintMoney.textContent = 'Warning: Printing money faster than real production fuels inflation!';
    hintMoney.className = 'control-hint danger';
  } else {
    valMoney.className = 'val-readout';
    hintMoney.textContent = 'Balanced near real production capacity.';
    hintMoney.className = 'control-hint';
  }

  valFiscal.textContent = FISCAL_STANCE_EFFECT[sim.policy.fiscalStance].label;
  fiscalButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.fiscal === sim.policy.fiscalStance);
  });

  btnAdvance.textContent = sim.quarter === sim.maxQuarters ? 'Finish Term & View Report →' : `Advance to Q${sim.quarter + 1} →`;

  renderCpiBasket();
  renderWorkerCase();
  syncWindowGameState();
}

function showEndModal(victory: boolean): void {
  screen = victory ? 'victory' : 'gameover';
  if (sim.score > highScore) {
    highScore = sim.score;
    saveState(HIGH_SCORE_KEY, highScore).catch(() => {});
  }

  endBadge.textContent = victory ? '3-Year Term Complete' : 'Bureau Confidence Lost';
  endTitle.textContent = victory ? 'Chief Economist Report Card' : 'Economic Crisis Debrief';
  endSummary.textContent = victory
    ? 'Great work steering Real GDP, CPI Inflation, and Unemployment through real-world shocks!'
    : 'Two or more dials stayed in the red danger zone too long. Try cooling inflation early with interest rates and matching labor remedies!';
  endScore.textContent = String(sim.score);
  endCases.textContent = `${sim.casesSolved}/${sim.maxQuarters}`;
  endZones.textContent = String(sim.enterpriseZones);

  const grade =
    !victory
      ? 'Grade: C — Keep an eye on excess money printing and red-zone alerts!'
      : sim.score >= 3400
        ? 'Grade: S (Master Macroeconomic Analyst) — Textbook soft landing!'
        : sim.score >= 2600
          ? 'Grade: A (Senior Bureau Director) — Strong price & job stability!'
          : 'Grade: B (Policy Analyst) — Solid stewardship through tricky shocks!';
  endGrade.textContent = grade;

  overlayEnd.classList.remove('hidden');
  playSfx(victory ? 'victory' : 'warning');
  syncWindowGameState();
}

function startNewGame(showGuide = false): void {
  unlockAndStartAudio();
  sim.reset();
  selectedUtype = null;
  caseResolved = false;
  screen = 'playing';
  seenConcepts = new Set<string>();
  document.body.classList.remove('screen-title');
  overlayTitle.classList.add('hidden');
  overlayEnd.classList.add('hidden');
  overlayConcept.classList.add('hidden');
  overlayGlossary.classList.add('hidden');
  showToast('Q1 Active');
  playSfx('advance');

  if (showGuide) {
    tutorialActive = true;
    tutorialIndex = 0;
    renderTutorial();
  } else {
    tutorialActive = false;
    renderTutorial();
  }
  renderer.resize();
  renderer.snapTo(sim.getMetrics());
  refreshUI();
}

function handleAdvanceQuarter(): void {
  if (screen !== 'playing') return;
  unlockAndStartAudio();

  const result = sim.advanceQuarter();
  showToast(result.summary);

  if (result.ended === 'victory') {
    refreshUI();
    showEndModal(true);
    return;
  }
  if (result.ended === 'gameover') {
    refreshUI();
    showEndModal(false);
    return;
  }

  // Reset labor case for the new quarter
  selectedUtype = null;
  caseResolved = false;
  playSfx(result.trustLost ? 'warning' : result.greenCount === 3 ? 'success' : 'advance');
  refreshUI();

  // Automatically explain new macroeconomic concepts as events introduce them
  const ev = sim.getCurrentEvent();
  if (ev.conceptId) {
    triggerConcept(ev.conceptId);
  }
}

// --- EVENT LISTENERS ---
btnStart.addEventListener('click', e => {
  e.stopPropagation();
  startNewGame(true);
});
overlayTitle.addEventListener('click', () => {
  if (screen === 'title') startNewGame(true);
});
btnRestart.addEventListener('click', () => startNewGame(false));

sliderRate.addEventListener('input', () => {
  unlockAndStartAudio();
  sim.policy.interestRate = Number(sliderRate.value);
  playSfx('slider');
  refreshUI();
  if (sim.policy.interestRate >= 6.0) {
    triggerConcept('interest_rates');
  }
});

sliderMoney.addEventListener('input', () => {
  unlockAndStartAudio();
  sim.policy.moneyGrowth = Number(sliderMoney.value);
  playSfx('slider');
  refreshUI();
  if (sim.policy.moneyGrowth >= 6.5) {
    triggerConcept('printing_money');
  }
});

fiscalButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    unlockAndStartAudio();
    sim.policy.fiscalStance = btn.dataset.fiscal as FiscalStance;
    playSfx('click');
    refreshUI();
    if (sim.policy.fiscalStance === 'surge') {
      triggerConcept('fiscal_spike');
    }
  });
});

btnResetCpi.addEventListener('click', () => {
  unlockAndStartAudio();
  sim.resetOfficialBasket();
  playSfx('click');
  showToast('Official CPI Basket restored');
  refreshUI();
});

utypeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    if (caseResolved) return;
    unlockAndStartAudio();
    selectedUtype = btn.dataset.utype as UnemploymentType;
    playSfx('click');
    renderWorkerCase();
    triggerConcept('unemployment_types');
  });
});

remedyButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    if (caseResolved || !selectedUtype) return;
    unlockAndStartAudio();
    const chosenRemedy = btn.dataset.remedy as RemedyType;
    const wc = getCurrentWorkerCase();
    const isCorrect = selectedUtype === wc.correctType && chosenRemedy === wc.correctRemedy;
    caseResolved = true;

    const outcome = sim.applyWorkerRemedy(chosenRemedy, isCorrect);
    caseFeedback.style.display = 'block';
    caseFeedback.className = isCorrect ? 'case-feedback' : 'case-feedback wrong';
    caseFeedback.innerHTML = `<strong>${isCorrect ? 'Spot On!' : 'Not Quite — '}</strong> ${wc.explanation} <br><em>${outcome.effectText}</em>`;

    showToast(isCorrect ? `Case Solved! +${outcome.points} pts` : 'Case Reviewed (+10 pts)');
    playSfx(isCorrect ? 'success' : 'warning');
    refreshUI();

    if (chosenRemedy === 'enterprise_zone' && isCorrect) {
      triggerConcept('enterprise_zones');
    }
  });
});

btnAdvance.addEventListener('click', handleAdvanceQuarter);

// Tutorial controls
btnTutPrev.addEventListener('click', () => {
  unlockAndStartAudio();
  tutorialIndex = Math.max(0, tutorialIndex - 1);
  playSfx('click');
  renderTutorial();
});

btnTutNext.addEventListener('click', () => {
  unlockAndStartAudio();
  playSfx('click');
  if (tutorialIndex < TUTORIAL_STEPS.length - 1) {
    tutorialIndex += 1;
    renderTutorial();
  } else {
    tutorialActive = false;
    renderTutorial();
    renderer.resize();
    showToast('Your turn! Adjust levers & advance Q1');
  }
});

btnTutSkip.addEventListener('click', () => {
  unlockAndStartAudio();
  tutorialActive = false;
  playSfx('click');
  renderTutorial();
  renderer.resize();
});

btnTutorial.addEventListener('click', () => {
  unlockAndStartAudio();
  if (screen === 'title') {
    startNewGame(true);
    return;
  }
  tutorialActive = true;
  tutorialIndex = 0;
  playSfx('popup');
  renderTutorial();
  renderer.resize();
});

btnConceptOk.addEventListener('click', () => {
  overlayConcept.classList.add('hidden');
  playSfx('click');
});

btnGlossary.addEventListener('click', () => {
  unlockAndStartAudio();
  overlayGlossary.classList.remove('hidden');
  playSfx('popup');
});

btnGlossaryClose.addEventListener('click', () => {
  overlayGlossary.classList.add('hidden');
  playSfx('click');
});

btnMute.addEventListener('click', () => {
  unlockAndStartAudio();
  audio.toggleMute();
  updateMuteButton();
  if (!audio.isMuted() && audioReady) {
    audio.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 300 });
  }
});

mobileTabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    unlockAndStartAudio();
    playSfx('click');
    selectMobileTab(btn.dataset.tab as 'policy' | 'cpi' | 'labor');
  });
});

// Keyboard accessibility & tactile dial controls
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    overlayConcept.classList.add('hidden');
    overlayGlossary.classList.add('hidden');
    if (tutorialActive) {
      tutorialActive = false;
      renderTutorial();
      renderer.resize();
    }
    return;
  }

  if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    startNewGame(true);
    return;
  }

  if (e.key === 'g' || e.key === 'G') {
    if (screen === 'playing') {
      overlayGlossary.classList.toggle('hidden');
    }
    return;
  }
  if (e.key === 'm' || e.key === 'M') {
    audio.toggleMute();
    updateMuteButton();
    return;
  }

  if (screen !== 'playing') return;
  const modalVisible =
    !overlayConcept.classList.contains('hidden') || !overlayGlossary.classList.contains('hidden');
  if (modalVisible) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      overlayConcept.classList.add('hidden');
      overlayGlossary.classList.add('hidden');
    }
    return;
  }

  // Arrow/WASD adjust Interest Rate & Money Supply; Space/Enter advances quarter
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    e.preventDefault();
    unlockAndStartAudio();
    sim.policy.interestRate = Math.min(10, Math.round((sim.policy.interestRate + 0.5) * 2) / 2);
    playSfx('slider');
    refreshUI();
  } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    e.preventDefault();
    unlockAndStartAudio();
    sim.policy.interestRate = Math.max(0, Math.round((sim.policy.interestRate - 0.5) * 2) / 2);
    playSfx('slider');
    refreshUI();
  } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
    e.preventDefault();
    unlockAndStartAudio();
    sim.policy.moneyGrowth = Math.min(12, Math.round((sim.policy.moneyGrowth + 0.5) * 2) / 2);
    playSfx('slider');
    refreshUI();
  } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
    e.preventDefault();
    unlockAndStartAudio();
    sim.policy.moneyGrowth = Math.max(0, Math.round((sim.policy.moneyGrowth - 0.5) * 2) / 2);
    playSfx('slider');
    refreshUI();
  } else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    handleAdvanceQuarter();
  }
});

window.addEventListener('resize', () => {
  renderer.resize();
  renderer.render(sim.getMetrics(), sim.history, tutorialActive && TUTORIAL_STEPS[tutorialIndex]?.highlight === 'dials');
});

// --- WINDOW.GAME DETERMINISTIC HANDLE ---
const gameState: GameStateSnapshot = {
  screen: 'title',
  score: 0,
  highScore: 0,
  lives: 5,
  maxLives: 5,
  quarter: 1,
  maxQuarters: 12,
  metrics: sim.getMetrics(),
  policy: { ...sim.policy },
  player: {
    x: 0,
    y: 0,
    score: 0,
    trust: 5,
    casesSolved: 0,
    enterpriseZones: 0
  }
};

function syncWindowGameState(): void {
  const m = sim.getMetrics();
  gameState.screen = screen === 'victory' ? 'gameover' : screen;
  gameState.score = sim.score;
  gameState.highScore = Math.max(highScore, sim.score);
  gameState.lives = sim.lives;
  gameState.quarter = sim.quarter;
  gameState.metrics = m;
  gameState.policy = { ...sim.policy };
  gameState.player.score = sim.score;
  gameState.player.trust = sim.lives;
  gameState.player.casesSolved = sim.casesSolved;
  gameState.player.enterpriseZones = sim.enterpriseZones;
}

window.game = {
  state: gameState,
  sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = seconds / steps;
    const m = sim.getMetrics();
    for (let i = 0; i < steps; i++) {
      renderer.step(dt, m, screen === 'title');
    }
    renderer.render(m, sim.history, tutorialActive && TUTORIAL_STEPS[tutorialIndex]?.highlight === 'dials');
    syncWindowGameState();
  },
  pause(): void {
    paused = true;
  },
  resume(): void {
    paused = false;
  },
  startGame(): void {
    startNewGame(false);
  },
  advanceQuarter(): void {
    handleAdvanceQuarter();
  }
};

// --- MAIN ANIMATION LOOP ---
let lastTime = performance.now();
function loop(now: number): void {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  if (!paused) {
    const m = sim.getMetrics();
    renderer.step(dt, m, screen === 'title');
    renderer.render(m, sim.history, tutorialActive && TUTORIAL_STEPS[tutorialIndex]?.highlight === 'dials');
  }
  requestAnimationFrame(loop);
}

async function init(): Promise<void> {
  renderGlossary();
  updateMuteButton();

  // Wait for bundled OFL fonts before first crisp canvas draw
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => {});
  }
  renderer.resize();
  refreshUI();

  // Load persistent high score
  try {
    const savedHigh = await loadState<number>(HIGH_SCORE_KEY, 0);
    if (Number.isFinite(savedHigh) && savedHigh > 0) {
      highScore = savedHigh;
      titleHighscore.textContent = `Best Stability Score: ${highScore}`;
      syncWindowGameState();
    }
  } catch {
    // ignore storage errors
  }

  // Preload audio assets in background
  audio
    .load({
      bgm: 'assets/audio/bureau_bgm.mp3',
      click: 'assets/audio/sfx_click.wav',
      slider: 'assets/audio/sfx_slider.wav',
      advance: 'assets/audio/sfx_advance.wav',
      success: 'assets/audio/sfx_success.wav',
      warning: 'assets/audio/sfx_warning.wav',
      popup: 'assets/audio/sfx_popup.wav',
      victory: 'assets/audio/sfx_victory.wav'
    })
    .then(() => {
      audioReady = true;
      if (audioUnlocked && !audio.isMuted()) {
        audio.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
      }
    })
    .catch(() => {});

  requestAnimationFrame(loop);
}

init();
