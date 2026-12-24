import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { meijiAudio } from './audio';
import { MeijiPanorama } from './panorama';
import { advanceTurn, createInitialState, setBudgetAllocation } from './simulation';
import { BudgetKey, GameHandle, GameState, SavedProfile } from './types';
import { MeijiUI } from './ui';

const DEFAULT_PROFILE: SavedProfile = {
  schemaVersion: 1,
  bestScore: 0,
  bestGrade: 'C',
  runsCompleted: 0,
};

let state: GameState = createInitialState(true);
let profile: SavedProfile = { ...DEFAULT_PROFILE };
let panorama: MeijiPanorama | null = null;
let ui: MeijiUI | null = null;
let paused = false;
let lastFrameMs = 0;

function syncWindowHandle(): void {
  if (!window.game) return;
  window.game.state = {
    screen: state.screen,
    score: state.score,
    lives: Math.max(0, 100 - state.unrest),
    turn: state.turn,
    year: state.year,
    treasury: state.treasury,
    debt: state.debt,
    sovereignty: state.sovereignty,
    unrest: state.unrest,
    literacy: state.literacy,
    rail: state.rail,
    shipyards: state.shipyards,
    silkQuality: state.silkQuality,
    foodStability: state.foodStability,
    gdpIndex: state.gdpIndex,
    tutorialStep: state.tutorialStep,
    player: { x: state.turn, y: state.sovereignty },
  };
}

function renderAll(): void {
  syncWindowHandle();
  ui?.render(state);
  panorama?.render(state);
}

function startNewRun(withTutorial: boolean): void {
  state = createInitialState(withTutorial);
  state.screen = 'playing';
  ui?.closeModal();
  renderAll();
}

function handleEnactTurn(): void {
  if (state.screen !== 'playing' || state.activeEvent !== null) return;

  // Dismiss tutorial automatically once player enacts Turn 1
  if (state.tutorialStep >= 0) {
    state.tutorialStep = -1;
  }

  meijiAudio.playSfx('stamp');
  const result = advanceTurn(state);
  panorama?.triggerTurnFeedback(result.deltas);
  renderAll();

  const isGameOver = (state.screen as string) === 'gameover';
  if (isGameOver) {
    if (state.victory && state.score > profile.bestScore) {
      profile.bestScore = state.score;
      profile.bestGrade = state.grade;
    }
    if (state.victory) {
      profile.runsCompleted += 1;
    }
    void saveState('meiji_profile_v1', profile);
    ui?.updateBestRecord(profile);
    ui?.showFinalReport(state);
    return;
  }

  if (result.triggeredEvent && state.activeEvent) {
    ui?.showHistoricalEvent(state.activeEvent, state, (outcome) => {
      state.lastTurnSummary = outcome;
      renderAll();
    });
  }
}

function registerWindowGame(): void {
  const handle: GameHandle = {
    state: {
      screen: state.screen,
      score: state.score,
      lives: 100 - state.unrest,
      turn: state.turn,
      year: state.year,
      treasury: state.treasury,
      debt: state.debt,
      sovereignty: state.sovereignty,
      unrest: state.unrest,
      literacy: state.literacy,
      rail: state.rail,
      shipyards: state.shipyards,
      silkQuality: state.silkQuality,
      foodStability: state.foodStability,
      gdpIndex: state.gdpIndex,
      tutorialStep: state.tutorialStep,
      player: { x: 1, y: 52 },
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        panorama?.step(dt, state);
      }
      panorama?.render(state);
      syncWindowHandle();
    },
    pause(): void {
      paused = true;
    },
    resume(): void {
      paused = false;
    },
    start(withTutorial = false): void {
      startNewRun(withTutorial);
    },
    enactTurn(): void {
      handleEnactTurn();
    },
    setAllocation(key: BudgetKey, amount: number): void {
      setBudgetAllocation(state, key, amount);
      renderAll();
    },
  };
  window.game = handle;
}

function animationLoop(nowMs: number): void {
  const dt = lastFrameMs === 0 ? 1 / 60 : Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;

  if (!paused && panorama) {
    panorama.step(dt, state);
    panorama.render(state);
  }
  requestAnimationFrame(animationLoop);
}

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas text renders cleanly
  if (document.fonts?.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
  }

  void meijiAudio.init();

  const canvas = document.getElementById('panorama-canvas') as HTMLCanvasElement | null;
  if (canvas) {
    panorama = new MeijiPanorama(canvas);
  }

  ui = new MeijiUI({
    onStart: (withTutorial) => startNewRun(withTutorial),
    onEnactTurn: () => handleEnactTurn(),
    onRestart: () => startNewRun(false),
    onStateChanged: () => renderAll(),
  });

  // Load saved profile safely
  try {
    const loaded = await loadState<SavedProfile>('meiji_profile_v1', DEFAULT_PROFILE);
    if (loaded && typeof loaded === 'object') {
      profile = {
        ...DEFAULT_PROFILE,
        bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
        bestGrade: typeof loaded.bestGrade === 'string' ? loaded.bestGrade : 'C',
        runsCompleted: Number.isFinite(loaded.runsCompleted) ? loaded.runsCompleted : 0,
      };
    }
  } catch {
    profile = { ...DEFAULT_PROFILE };
  }

  ui.updateBestRecord(profile);
  registerAutoSave(() => ({ meiji_profile_v1: profile }), { intervalMs: 15000 });

  // Keyboard convenience (Esc closes Glossary/Concept modal)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ui?.closeModal();
    }
  });

  registerWindowGame();
  renderAll();
  requestAnimationFrame(animationLoop);
}

void boot();
