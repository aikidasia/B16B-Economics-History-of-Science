import { AtlasAudio } from './audio';
import { AtlasRenderer } from './renderer';
import { AtlasSimulation } from './simulation';
import { AtlasUI } from './ui';
import { ItemId, RegionId } from './types';

function bootstrap(): void {
  const canvas = document.getElementById('atlas-canvas') as HTMLCanvasElement | null;
  if (!canvas) throw new Error('Missing #atlas-canvas');

  const audio = new AtlasAudio();
  void audio.init();

  const sim = new AtlasSimulation({
    onSfx: (kind) => audio.play(kind),
  });

  const renderer = new AtlasRenderer(canvas);

  const ui = new AtlasUI(sim, {
    onStart: () => {
      audio.unlockAndPlayBgm();
      sim.start();
      ui.sync(sim.getSnapshot());
    },
    onToggleMute: () => audio.toggleMute(),
    isMuted: () => audio.isMuted(),
    onPlayPageSfx: () => audio.play('page'),
  });

  // Unlock audio on first pointer or key interaction anywhere
  const unlockOnce = () => {
    audio.unlockAndPlayBgm();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // Resize canvas cleanly to fill 100vw x 100dvh
  const handleResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.resize(w, h);
  };
  handleResize();
  window.addEventListener('resize', handleResize);

  // Canvas Pointer Interactions (Click/Tap & Drag-to-Trace)
  const getCanvasPoint = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  let dragStartRegion: RegionId | null = null;

  canvas.addEventListener('pointermove', (e) => {
    const pt = getCanvasPoint(e);
    renderer.setPointer(pt);
    const snap = sim.getSnapshot();
    const hit = renderer.hitTestRegion(pt.x, pt.y, snap);
    sim.setHoveredRegion(hit);
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    renderer.setPointer(null);
    sim.setHoveredRegion(null);
  });

  canvas.addEventListener('pointerdown', (e) => {
    audio.unlockAndPlayBgm();
    const pt = getCanvasPoint(e);
    const snap = sim.getSnapshot();
    if (snap.screen !== 'playing' || snap.pendingConcept || ui.isGlossaryOpen()) return;

    const hit = renderer.hitTestRegion(pt.x, pt.y, snap);
    if (hit) {
      dragStartRegion = hit;
      sim.selectRegion(hit);
      ui.sync(sim.getSnapshot());
    } else if (snap.selectedSource) {
      sim.clearSelection();
      ui.sync(sim.getSnapshot());
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!dragStartRegion) return;
    const pt = getCanvasPoint(e);
    const snap = sim.getSnapshot();
    const hit = renderer.hitTestRegion(pt.x, pt.y, snap);
    if (hit && hit !== dragStartRegion && snap.selectedSource && snap.selectedItem) {
      sim.launchTransfer(snap.selectedSource, hit, snap.selectedItem);
      ui.sync(sim.getSnapshot());
    }
    dragStartRegion = null;
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const snap = sim.getSnapshot();
    if (e.key === 'Enter' && snap.screen === 'title') {
      audio.unlockAndPlayBgm();
      sim.start();
      ui.sync(sim.getSnapshot());
      return;
    }
    if (snap.screen !== 'playing') return;

    if (e.key === 'Escape') {
      if (ui.isGlossaryOpen()) ui.setGlossaryOpen(false);
      else if (snap.pendingConcept) sim.dismissConceptModal();
      else sim.clearSelection();
      ui.sync(sim.getSnapshot());
    } else if (e.key === ' ' && !snap.pendingConcept && !ui.isGlossaryOpen()) {
      e.preventDefault();
      sim.togglePause();
      ui.sync(sim.getSnapshot());
    } else if (e.key.toLowerCase() === 'g' && !snap.pendingConcept) {
      ui.toggleGlossary();
    } else if (e.key.toLowerCase() === 'm') {
      audio.toggleMute();
      ui.updateMuteLabel();
    }
  });

  // Expose deterministic window.game handle for automated playtesting & inspection
  const updateWindowHandle = () => {
    const snap = sim.getSnapshot();
    const layout = renderer.getLayout();
    const selPos = snap.selectedSource
      ? layout.pinPositions[snap.selectedSource]
      : layout.west;

    if (window.game) {
      window.game.state = {
        screen: snap.screen === 'victory' ? 'gameover' : snap.screen,
        score: snap.score,
        lives: 3,
        year: snap.year,
        globalPopulationM: snap.globalPopulationM,
        globalCaloricIndex: snap.globalCaloricIndex,
        missionIndex: snap.activeMissionIndex,
        completedMissions: snap.completedMissions.length,
        routesCount: snap.routes.length,
        tutorialStep: snap.tutorial.step,
        tutorialActive: snap.tutorial.active,
        player: {
          x: Math.round('x' in selPos ? selPos.x : selPos.cx),
          y: Math.round('y' in selPos ? selPos.y : selPos.cy),
          selectedRegion: snap.selectedSource,
        },
      };
    }
  };

  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 3,
      year: 1492,
      globalPopulationM: 438,
      globalCaloricIndex: 101,
      missionIndex: 0,
      completedMissions: 0,
      routesCount: 0,
      tutorialStep: 0,
      tutorialActive: true,
      player: { x: 0, y: 0, selectedRegion: null },
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      const snap = sim.getSnapshot();
      renderer.render(snap, dt);
      ui.sync(snap);
      updateWindowHandle();
    },
    pause() {
      sim.setPaused(true);
      ui.sync(sim.getSnapshot());
      updateWindowHandle();
    },
    resume() {
      sim.setPaused(false);
      ui.sync(sim.getSnapshot());
      updateWindowHandle();
    },
    start() {
      sim.start();
      ui.sync(sim.getSnapshot());
      updateWindowHandle();
    },
    transfer(from: RegionId, to: RegionId, item: ItemId) {
      const ok = sim.launchTransfer(from, to, item);
      ui.sync(sim.getSnapshot());
      updateWindowHandle();
      return ok;
    },
    dismissModal() {
      sim.dismissConceptModal();
      ui.setGlossaryOpen(false);
      ui.sync(sim.getSnapshot());
      updateWindowHandle();
    },
    skipTutorial() {
      sim.skipTutorial();
      ui.sync(sim.getSnapshot());
      updateWindowHandle();
    },
  };

  // Main requestAnimationFrame loop
  let lastTs = performance.now();
  const loop = (ts: number) => {
    const dt = Math.min(0.1, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    sim.step(dt);
    const snap = sim.getSnapshot();
    renderer.render(snap, dt);
    ui.sync(snap);
    updateWindowHandle();

    requestAnimationFrame(loop);
  };

  // Wait for bundled Spectral fonts before initial draw, with safe fallback
  const startLoop = () => {
    const snap = sim.getSnapshot();
    renderer.render(snap, 0);
    ui.sync(snap);
    updateWindowHandle();
    requestAnimationFrame(loop);
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startLoop, startLoop);
  } else {
    startLoop();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
