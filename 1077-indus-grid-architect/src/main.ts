import Phaser from 'phaser';
import { audio } from './audio';
import { CityScene } from './scenes/CityScene';
import { CitySimulation } from './simulation';
import type { ToolId } from './types';
import { UIManager } from './ui';

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas text uses VarelaRound cleanly
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]);
    } catch {
      // ignore font loading timeout
    }
  }

  // Preload audio buffers in background (playback unlocks on first gesture)
  void audio.preload();

  const sim = new CitySimulation();
  const ui = new UIManager(sim);
  const cityScene = new CityScene();
  cityScene.attachSimulation(sim, () => ui.isModalOpen());

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#d8b282',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [cityScene],
  });

  // Expose deterministic window.game handle for automated playtesting & inspection
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const stepDt = 0.25;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(stepDt, remaining);
        sim.step(dt);
        remaining -= dt;
      }
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    start() {
      ui.startFromOverlay();
    },
    selectTool(tool: ToolId) {
      sim.setTool(tool);
    },
    clickTile(row: number, col: number) {
      return sim.interactTile(row, col);
    },
  };

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });
}

void bootstrap();
