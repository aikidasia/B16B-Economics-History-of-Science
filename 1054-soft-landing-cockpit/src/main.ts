import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { CockpitAudio } from './audio';
import { CockpitRenderer } from './renderer';
import { advanceQuarter, applyCompromise, createInitialState } from './simulation';
import { EconomyState } from './types';
import { CockpitUI } from './ui';

const SAVE_KEY = 'soft_landing_cockpit_best_v1';

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts before first canvas draw
  try {
    await document.fonts.ready;
  } catch {
    // Fallback gracefully if fonts API rejects
  }

  const savedBest = await loadState<number>(SAVE_KEY, 0);
  let state: EconomyState = createInitialState(savedBest);

  const canvas = document.getElementById('cockpit-canvas') as HTMLCanvasElement;
  const renderer = new CockpitRenderer(canvas);
  const audio = new CockpitAudio();

  const handleStart = (): void => {
    void audio.initAndUnlock();
    audio.playQuarterAdvance();
    state = createInitialState(state.bestScore);
    state.screen = 'playing';
    state.tutorialActive = true;
    state.tutorialStep = 0;
    renderer.impulseScale(0.35);
    ui.sync(state);
  };

  const handleAdvance = (): void => {
    if (state.screen !== 'playing') return;
    void audio.initAndUnlock();
    const res = advanceQuarter(state);

    // Visual & audio feedback
    renderer.impulseScale((state.inflation - state.prevInflation) * 0.25);
    if (res.finished) {
      if (state.score >= 78) audio.playSoftLanding();
      else audio.playQuarterAdvance();
      void saveState(SAVE_KEY, state.bestScore);
    } else if (res.newShock || res.shuffleTriggered || state.inflation >= 4.2) {
      audio.playWarning();
    } else {
      audio.playQuarterAdvance();
    }

    ui.sync(state);

    // Trigger just-in-time concept pop-ups for new shocks or first cabinet shuffle
    if (!res.finished) {
      if (res.shuffleTriggered && res.shuffleTarget && !state.seenConcepts.includes('cabinet_shuffle')) {
        state.seenConcepts.push('cabinet_shuffle');
        ui.showShuffleConcept(res.shuffleTarget);
      } else if (res.newShock && !state.seenConcepts.includes(res.newShock.id)) {
        state.seenConcepts.push(res.newShock.id);
        ui.showShockConcept(res.newShock);
      }
    }
  };

  const ui = new CockpitUI({
    onStart: handleStart,
    onAdvanceQuarter: handleAdvance,
    onLeverChange: (kind, value) => {
      if (state.screen !== 'playing') return;
      void audio.initAndUnlock();
      if (kind === 'tax' && state.frozenLever !== 'fiscal') {
        state.taxRate = value;
        audio.playClick(0.95);
        renderer.impulseScale(-0.04);
      } else if (kind === 'spending' && state.frozenLever !== 'fiscal') {
        state.infraSpending = value;
        audio.playClick(1.05);
        renderer.impulseScale(0.04);
      } else if (kind === 'rate' && state.frozenLever !== 'monetary') {
        state.interestRate = value;
        audio.playClick(1.15);
        renderer.impulseScale(-0.05);
      }
      ui.sync(state);
    },
    onCompromiseSelect: (dealId) => {
      void audio.initAndUnlock();
      if (applyCompromise(state, dealId)) {
        audio.playGavel();
        renderer.impulseScale(-0.18);
        ui.sync(state);
      }
    },
    onToggleMute: () => {
      const muted = audio.toggleMute();
      ui.updateMuteButton(muted);
    },
    onPlayAgain: () => {
      void audio.initAndUnlock();
      audio.playQuarterAdvance();
      state = createInitialState(state.bestScore);
      state.screen = 'playing';
      state.tutorialActive = false;
      renderer.impulseScale(0.25);
      ui.sync(state);
    },
    onTutorialDone: () => {
      audio.playClick(1.1);
      state.tutorialActive = false;
      ui.sync(state);
    },
    onTutorialStepChange: (step) => {
      audio.playClick(1.05);
      state.tutorialStep = step;
      ui.sync(state);
    },
  });

  ui.updateMuteButton(audio.isMuted());
  ui.sync(state);

  // Resize handling
  const onResize = (): void => {
    renderer.resize();
  };
  window.addEventListener('resize', onResize);

  // Main animation loop
  let lastTs = performance.now();
  const frame = (ts: number): void => {
    const dt = Math.max(0, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!state.paused) {
      renderer.step(dt, state);
    }
    renderer.render(state, ui.getStageRect());
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // Expose typed window.game handle for deterministic playtest inspection
  window.game = {
    get state() {
      return {
        screen: state.screen,
        score: state.score,
        lives: Math.max(0, state.maxQuarters - state.quarter + 1),
        quarter: state.quarter,
        player: {
          inflation: state.inflation,
          unemployment: state.unemployment,
          satisfaction: state.satisfaction,
          debtGdp: state.debtGdp,
          interestRate: state.interestRate,
          taxRate: state.taxRate,
          infraSpending: state.infraSpending,
          frozenLever: state.frozenLever,
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        renderer.step(dt, state);
      }
      renderer.render(state, ui.getStageRect());
    },
    pause() {
      state.paused = true;
    },
    resume() {
      state.paused = false;
    },
    advanceQuarter() {
      handleAdvance();
    },
    startGame() {
      handleStart();
    },
    skipTutorial() {
      state.tutorialActive = false;
      ui.sync(state);
    },
  };
}

void bootstrap();
