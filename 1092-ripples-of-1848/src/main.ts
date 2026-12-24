import { AtlasAudio } from './audio';
import { AtlasRenderer } from './renderer';
import { AtlasSimulation } from './simulation';
import { AtlasUI } from './ui';
import type { GameHandle } from './types';

async function boot(): Promise<void> {
  // Wait for bundled OFL fonts before rendering canvas labels
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if fonts API rejects
    }
  }

  const canvas = document.getElementById('atlas-canvas') as HTMLCanvasElement | null;
  if (!canvas) throw new Error('Missing #atlas-canvas element');

  const audio = new AtlasAudio();
  void audio.init();

  let ui: AtlasUI | null = null;
  const sim = new AtlasSimulation({
    onSfx: (key) => audio.play(key),
    onToast: (msg) => ui?.showToast(msg),
    onStateChange: () => ui?.sync(),
  });

  const renderer = new AtlasRenderer(canvas);
  renderer.resize();
  ui = new AtlasUI(sim, audio);

  // Pointer & touch map selection
  canvas.addEventListener('pointermove', (e) => {
    if (sim.screen !== 'playing') {
      renderer.setHovered(null);
      return;
    }
    renderer.setHovered(renderer.hitTest(e.clientX, e.clientY));
  });

  canvas.addEventListener('pointerdown', (e) => {
    audio.unlockAndStartBgm();
    if (sim.screen !== 'playing' || sim.activePopup) return;
    const hit = renderer.hitTest(e.clientX, e.clientY);
    sim.selectRegion(hit);
  });

  // Keyboard shortcuts for desktop players
  window.addEventListener('keydown', (e) => {
    if (sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      audio.unlockAndStartBgm();
      sim.startGame();
      return;
    }
    if (sim.screen !== 'playing') return;

    if (e.key === 'Escape') {
      if (sim.activePopup) sim.dismissPopup();
      else if (sim.selectedRegion) sim.selectRegion(null);
    } else if (e.key === ' ') {
      e.preventDefault();
      audio.unlockAndStartBgm();
      sim.togglePlay();
    } else if (e.key === 'Enter') {
      if (sim.activePopup) sim.dismissPopup();
      else {
        audio.unlockAndStartBgm();
        sim.stepYear();
      }
    } else if (e.key.toLowerCase() === 'm') {
      audio.toggleMute();
      ui?.sync();
    }
  });

  window.addEventListener('resize', () => renderer.resize());

  // Expose deterministic window.game handle for playtesting and inspection
  const handle: GameHandle = {
    get state() {
      const s = sim.getSnapshot();
      return {
        screen: s.screen,
        score: s.score,
        year: s.year,
        lives: Math.max(0, Math.round(s.avgFreedom / 20)),
        player: {
          influence: s.influence,
          reformGoalYears: s.reformGoalYears,
          reformedTargetCount: s.reformedTargetCount,
          avgFreedom: s.avgFreedom,
          avgEconomy: s.avgEconomy,
        },
        selectedRegion: s.selectedRegion,
        tutorialStep: s.tutorialStep,
        outcome: s.outcome,
      };
    },
    sim: (seconds: number) => {
      sim.sim(seconds);
      renderer.render(sim, 0);
      ui?.sync();
    },
    pause: () => sim.setPlaying(false),
    resume: () => sim.setPlaying(true),
    selectRegion: (id) => sim.selectRegion(id),
    deployTool: (regionId, toolId) => sim.deployTool(regionId, toolId),
    stepYear: () => sim.stepYear(),
  };
  window.game = handle;

  // Main 60fps animation loop
  let lastTime = performance.now();
  const frame = (now: number) => {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    sim.update(dt);
    renderer.render(sim, dt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

void boot();
