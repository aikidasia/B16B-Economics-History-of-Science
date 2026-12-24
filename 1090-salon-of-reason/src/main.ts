import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SalonAudio } from './audio';
import { SalonScene } from './scenes/SalonScene';
import { ThinkerId } from './types';
import { HudOverlay } from './ui/HudOverlay';

async function boot(): Promise<void> {
  // Ensure offline Spectral fonts are ready before Phaser renders text
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue even if font promise rejects
    }
  }

  const audio = new SalonAudio();
  void audio.preload();

  const savedHighScore = await loadState<number>('salon_high_score', 0);
  let highScore = Number.isFinite(savedHighScore) ? savedHighScore : 0;

  const scene = new SalonScene();
  const hud = new HudOverlay({
    onStartGame: () => scene.startNewCampaign(),
    onRestartGame: () => scene.startNewCampaign(),
    onTogglePort: () => scene.togglePortMode(),
    onToggleMute: () => scene.toggleMute(),
    onSkipTutorial: () => scene.skipTutorial(),
    onModalPauseChange: (paused) => scene.setModalPaused(paused)
  });

  scene.configure({
    hud,
    audio,
    highScore,
    onSaveHighScore: (nextScore: number) => {
      highScore = nextScore;
      void saveState('salon_high_score', nextScore);
    }
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2b1a10',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    scene: [scene]
  });

  // Guard WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return scene.getDebugState();
    },
    sim(seconds: number) {
      scene.sim(seconds);
    },
    pause() {
      scene.setModalPaused(true);
    },
    resume() {
      scene.setModalPaused(false);
    },
    startGame() {
      scene.startNewCampaign();
    },
    armPort() {
      scene.togglePortMode();
    },
    pairById(thinkerId: ThinkerId) {
      return scene.pairById(thinkerId);
    }
  };
}

void boot();
