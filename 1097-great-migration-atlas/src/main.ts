import Phaser from 'phaser';
import { SoundManager } from './audio/soundManager';
import { AtlasScene } from './scenes/AtlasScene';
import { GameStateManager } from './state/gameState';
import { HudController } from './ui/hudController';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly if font API rejects
    }
  }

  const gsm = new GameStateManager();
  const sound = new SoundManager();
  const atlasScene = new AtlasScene();
  atlasScene.setGameStateManager(gsm);

  // Initialize HUD before Phaser boots so title screen is crisp immediately
  new HudController(gsm, sound);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0B1528',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [atlasScene],
  });

  // WebGL context loss resilience
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        gsm.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        gsm.setPaused(false);
      });
    }
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return gsm.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        gsm.step(dt);
      }
    },
    pause() {
      gsm.setPaused(true);
      game.scene.pause('AtlasScene');
    },
    resume() {
      gsm.setPaused(false);
      game.scene.resume('AtlasScene');
    },
    startNewGame() {
      gsm.startNewGame(true);
    },
    selectCorridor(corridorId: string) {
      gsm.selectCorridor(corridorId);
    },
    dispatchTurn() {
      gsm.dispatchTurn();
    },
  };
}

void bootstrap();
