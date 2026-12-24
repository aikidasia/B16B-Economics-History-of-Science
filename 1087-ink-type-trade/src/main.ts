import Phaser from 'phaser';
import { MapScene } from './MapScene';
import { GameSimulation } from './simulation';
import { UIController } from './ui';
import type { TownId } from './types';

async function boot(): Promise<void> {
  // Wait for offline OFL fonts before rendering canvas town nameplates
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const sim = new GameSimulation();
  const mapScene = new MapScene();
  mapScene.setSimulation(sim);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#cbb68f',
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
  };

  const game = new Phaser.Game(config);

  new UIController(sim, () => {
    return (game.scene.getScene('MapScene') as MapScene | null) ?? null;
  });

  // Expose deterministic debug/playtest handle on window.game
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startGame() {
      sim.startNewGame();
    },
    selectTown(id: TownId) {
      sim.selectTown(id);
    },
  };
}

void boot();
