import Phaser from 'phaser';
import { SoundManager } from './audio/soundManager';
import { CartographyScene } from './scenes/CartographyScene';
import { GamePhase, GameStateSnapshot } from './types';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Fallback gracefully if fonts API is unavailable
  }

  const soundMgr = new SoundManager();
  void soundMgr.preload();

  const scene = new CartographyScene();

  const hud = new HudController({
    onStart: () => scene.startExpedition(),
    onMentorNext: () => scene.advanceTutorial(),
    onConceptClose: () => scene.onConceptModalClosed(),
    onToggleMute: () => soundMgr.toggleMute(),
    onPlayAgain: () => scene.startExpedition(),
    onUiClick: () => soundMgr.playUiClick(),
  });

  scene.configure(soundMgr, hud);

  const parent = document.getElementById('game-canvas-wrap') ?? undefined;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0f2036',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        scene.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        scene.setPaused(false);
      });
    }
  });

  // Deterministic window.game handle for automated inspection & playtesting
  window.game = {
    get state(): GameStateSnapshot {
      return scene.getSnapshot();
    },
    sim(seconds: number): void {
      scene.sim(seconds);
    },
    pause(): void {
      scene.setPaused(true);
    },
    resume(): void {
      scene.setPaused(false);
    },
    startExpedition(): void {
      scene.startExpedition();
    },
    triggerPhaseForTest(phase: GamePhase): void {
      scene.triggerPhaseForTest(phase);
    },
  };
}

void bootstrap();
