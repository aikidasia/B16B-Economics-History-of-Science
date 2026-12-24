import { StudioCanvas } from './canvas/StudioCanvas';
import { AudioController } from './game/AudioController';
import { GameEngine } from './game/GameEngine';
import { StudioUI } from './ui/StudioUI';
import type { GameHandle } from './types';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvasEl = document.getElementById('studio-canvas') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui-root');
  if (!canvasEl || !uiRoot) {
    throw new Error('Missing #studio-canvas or #ui-root');
  }

  const studioCanvas = new StudioCanvas(canvasEl);
  const audio = new AudioController();
  const engine = new GameEngine();

  let audioUnlocked = false;
  const handleFirstGesture = () => {
    if (!audioUnlocked) {
      audioUnlocked = true;
      audio.unlockAndStartBgm();
    }
  };

  const handleToggleMute = () => {
    handleFirstGesture();
    engine.muted = audio.toggleMute();
    engine.emit('change');
  };

  const ui = new StudioUI(uiRoot, engine, studioCanvas, handleToggleMute, handleFirstGesture);

  engine.on('change', () => {
    ui.render();
  });

  engine.on('sfx', (key) => {
    audio.playSfx(key);
  });

  engine.on('celebrate', (count) => {
    studioCanvas.triggerConfetti(count ?? 54);
  });

  // Start preloading audio in the background
  void audio.preload();
  await engine.init();
  engine.muted = audio.isMuted();
  ui.render();

  // Keyboard shortcuts for desktop accessibility
  const onKeyDown = (e: KeyboardEvent) => {
    handleFirstGesture();
    if (e.key === 'm' || e.key === 'M') {
      handleToggleMute();
      return;
    }
    if (e.key === 'Escape' && engine.glossaryOpen) {
      engine.toggleGlossary(false);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      if (engine.activeConcept) {
        e.preventDefault();
        engine.dismissConcept();
        return;
      }
      if (engine.milestoneBanner) {
        e.preventDefault();
        engine.dismissMilestone(true);
        return;
      }
      if (engine.screen === 'title') {
        e.preventDefault();
        engine.startFromTitle();
        return;
      }
      if (engine.screen === 'playing' && engine.roundFeedback) {
        e.preventDefault();
        engine.advanceRound();
        return;
      }
    }
    if (engine.screen === 'playing' && !engine.activeConcept && !engine.milestoneBanner && !engine.roundFeedback) {
      if (e.key === '1') engine.selectOption(0);
      else if (e.key === '2') engine.selectOption(1);
      else if (e.key === '3') engine.selectOption(2);
    }
  };
  window.addEventListener('keydown', onKeyDown);

  const onResize = () => {
    studioCanvas.resize();
  };
  window.addEventListener('resize', onResize);

  // Main animation loop
  let lastTime = performance.now();
  let rafId = 0;

  const tick = (now: number) => {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    if (!engine.paused) {
      studioCanvas.step(dt);
    }
    studioCanvas.render();
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  // Expose deterministic window.game handle for playtesting and inspection
  const handle: GameHandle = {
    get state() {
      return engine.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        studioCanvas.step(dt);
      }
      studioCanvas.render();
    },
    pause() {
      engine.paused = true;
    },
    resume() {
      engine.paused = false;
      lastTime = performance.now();
    },
    startTutorial() {
      engine.startTutorial();
    },
    startLevel(levelId: number) {
      engine.startLevel(levelId);
    },
    dismissConcept() {
      engine.dismissConcept();
    },
    selectOption(index: number) {
      engine.selectOption(index);
    },
    advanceRound() {
      engine.advanceRound();
    },
    retryRound() {
      engine.retryRound();
    },
    dismissMilestone() {
      engine.dismissMilestone(true);
    },
  };
  window.game = handle;

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
    engine.dispose();
    audio.dispose();
  });
}

void bootstrap();
