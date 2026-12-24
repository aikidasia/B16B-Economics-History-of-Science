import Phaser from 'phaser';
import { deleteState, loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { MapScene } from './scenes/MapScene';
import { AudioController } from './systems/AudioController';
import { Simulation } from './systems/Simulation';
import { OverlayUI } from './ui/OverlayUI';
import { GameHandle, SavePayload } from './types';

const SAVE_KEY = 'ccc_imperial_save_v1';

async function bootstrap(): Promise<void> {
  // Kick off font readiness without blocking Phaser scene preload
  void document.fonts?.ready?.catch(() => {});

  const sim = new Simulation();
  const audio = new AudioController();
  void audio.preload();

  const mapScene = new MapScene();
  mapScene.bindSimulation(sim);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0c1a33',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [mapScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  let savedPayload: SavePayload | null = null;
  try {
    savedPayload = await loadState<SavePayload | null>(SAVE_KEY, null);
  } catch {
    savedPayload = null;
  }

  const ui = new OverlayUI(sim, audio, {
    onStartNew: () => {
      void deleteState(SAVE_KEY);
      sim.resetNewGame();
    },
    onContinue: () => {
      if (savedPayload) {
        sim.hydrateFromSave(savedPayload);
      } else {
        sim.resetNewGame();
      }
    },
  });

  if (savedPayload && savedPayload.schemaVersion === 1) {
    ui.setHasSavedGame(true);
  }

  // Auto-save active reign periodically and on tab close
  registerAutoSave(
    () => {
      if (sim.screen === 'playing') {
        return { [SAVE_KEY]: sim.buildSavePayload() };
      }
      return undefined;
    },
    { intervalMs: 12000 }
  );

  sim.on('screenChanged', () => {
    if (sim.screen === 'playing') {
      void saveState(SAVE_KEY, sim.buildSavePayload());
    }
  });

  // Keyboard shortcuts (Space = pause, Esc = close inspector, M = mute)
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing') return;
    if (e.code === 'Space') {
      e.preventDefault();
      sim.paused = !sim.paused;
      ui.render();
    } else if (e.code === 'Escape') {
      sim.selectProvince(null);
      sim.selectRoute(null);
    } else if (e.key.toLowerCase() === 'm') {
      audio.toggleMute();
    }
  });

  // Expose deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      const m = sim.metrics;
      return {
        screen: sim.screen,
        score: m.score,
        lives: Math.max(0, Math.round(m.stability)),
        gold: Math.round(m.gold),
        stability: Math.round(m.stability),
        tradeVitality: Math.round(m.tradeVitality),
        publicTrust: Math.round(m.publicTrust),
        wondersBuilt: m.wondersBuilt,
        selectedProvinceId: sim.selectedProvinceId,
        selectedRouteId: sim.selectedRouteId,
        player: { x: 1024, y: 512 },
      };
    },
    sim(seconds: number) {
      const stepDt = 1 / 30;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(stepDt, remaining);
        sim.step(dt);
        remaining -= dt;
      }
    },
    pause() {
      sim.paused = true;
      ui.render();
    },
    resume() {
      sim.paused = false;
      ui.render();
    },
    selectProvince(id: string) {
      sim.selectProvince(id);
    },
    selectRoute(id: string) {
      sim.selectRoute(id);
    },
    startGame() {
      sim.resetNewGame();
    },
  };
  window.game = handle;
}

void bootstrap();
