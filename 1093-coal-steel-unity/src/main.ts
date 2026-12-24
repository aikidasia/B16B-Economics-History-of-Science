import Phaser from 'phaser';
import { gameState } from './gameState';
import { TableScene } from './scenes/TableScene';
import { OverlayUI } from './ui/OverlayUI';
import type { NationId } from './types';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed even if font API is unavailable
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b254a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [TableScene],
  };

  const phaserGame = new Phaser.Game(config);
  new OverlayUI();

  // Expose deterministic handle for playtesting and inspection
  window.game = {
    get state() {
      return {
        screen: gameState.screen,
        score: gameState.score,
        lives: 3,
        year: gameState.year,
        peaceStability: gameState.peaceStability,
        diplomaticPoints: gameState.diplomaticPoints,
        chapterIndex: gameState.chapterIndex,
        step: gameState.step,
        unlockedCount: gameState.unlockedNations.size,
        player: { x: 0, y: 0 },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        gameState.stepSimulation(dt);
      }
    },
    pause() {
      phaserGame.scene.pause('TableScene');
    },
    resume() {
      phaserGame.scene.resume('TableScene');
    },
    restart() {
      gameState.reset(true);
    },
    selectNation(id: NationId) {
      gameState.toggleNationLink(id);
    },
    choosePillar(pillarId: string) {
      gameState.selectPillar(pillarId);
    },
    stampTreaty() {
      gameState.beginStampTreaty();
    },
  };
}

void boot();
