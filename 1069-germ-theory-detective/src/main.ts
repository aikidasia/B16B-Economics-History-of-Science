import Phaser from 'phaser';
import { GameAudio } from './audio';
import { GameScene } from './scenes/GameScene';
import { UIController } from './ui';
import { GamePhase } from './types';

async function boot(): Promise<void> {
  // Wait for offline Victorian @font-face before rendering canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if fonts API rejects
    }
  }

  const audio = new GameAudio();
  void audio.preload();

  const gameScene = new GameScene();
  gameScene.attachAudio(audio);

  new UIController(gameScene, audio);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#231912',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [gameScene],
  };

  const phaserGame = new Phaser.Game(config);

  // WebGL context loss guard
  phaserGame.events.once(Phaser.Core.Events.READY, () => {
    const canvas = phaserGame.canvas;
    canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  });

  // Expose deterministic debug/state handle for automated playtests
  window.game = {
    get state() {
      return gameScene.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        gameScene.stepSimulation(dt);
      }
    },
    pause() {
      phaserGame.scene.pause('GameScene');
    },
    resume() {
      phaserGame.scene.resume('GameScene');
    },
    startGame() {
      gameScene.startGame();
    },
    jumpToPhase(phase: GamePhase) {
      gameScene.jumpToPhase(phase);
    },
  };
}

void boot();
