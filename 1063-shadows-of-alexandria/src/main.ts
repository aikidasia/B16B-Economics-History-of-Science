import Phaser from 'phaser';
import { CHAPTER_META } from './content';
import { BootScene } from './scenes/BootScene';
import { Chapter1Scene } from './scenes/Chapter1Scene';
import { Chapter2Scene } from './scenes/Chapter2Scene';
import { Chapter3Scene } from './scenes/Chapter3Scene';
import { TitleScene } from './scenes/TitleScene';
import { gameState } from './state';
import { ChapterId } from './types';
import { ui } from './ui';

async function bootstrap(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Fallback gracefully if fonts API rejects
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#e6d4b1',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [BootScene, TitleScene, Chapter1Scene, Chapter2Scene, Chapter3Scene],
  };

  const phaserGame = new Phaser.Game(config);

  const navigateToChapter = (chapter: ChapterId) => {
    const meta = CHAPTER_META[chapter];
    gameState.setScreen('playing');
    gameState.setChapter(chapter);
    ui.hideTitle();

    // Stop any other active gameplay/title scenes cleanly before starting target chapter
    for (const key of ['TitleScene', 'Chapter1Scene', 'Chapter2Scene', 'Chapter3Scene']) {
      if (key !== meta.sceneKey && phaserGame.scene.isActive(key)) {
        phaserGame.scene.stop(key);
      }
    }
    phaserGame.scene.start(meta.sceneKey);
  };

  ui.bindCallbacks({
    onStart: () => {
      const targetChapter = gameState.data.currentChapter;
      navigateToChapter(targetChapter);
      if (!gameState.data.tutorialSeen) {
        ui.openTutorial(() => {
          ui.showConceptIfUnseen('shadow_angles');
        });
      }
    },
    onNavigateChapter: navigateToChapter,
  });

  // Handle WebGL context loss gracefully
  phaserGame.events.once(Phaser.Core.Events.READY, () => {
    const canvas = phaserGame.canvas;
    canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  });

  // Expose typed window.game handle for deterministic testing & inspection
  const stateProxy = {
    get screen() {
      return gameState.screen;
    },
    get chapter() {
      return gameState.data.currentChapter;
    },
    get score() {
      return gameState.data.score;
    },
    get lives() {
      return 3;
    },
    get badgesEarned() {
      return gameState.getBadgeCount();
    },
    get player() {
      return { x: Math.round(phaserGame.scale.width * 0.5), y: Math.round(phaserGame.scale.height * 0.5) };
    },
  };

  window.game = {
    state: stateProxy,
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      for (let i = 0; i < steps; i++) {
        phaserGame.step(performance.now() + i * 16.666, 16.666);
      }
    },
    pause() {
      phaserGame.scene.getScenes(true).forEach((s) => phaserGame.scene.pause(s.scene.key));
    },
    resume() {
      phaserGame.scene.getScenes(false).forEach((s) => {
        if (phaserGame.scene.isPaused(s.scene.key)) {
          phaserGame.scene.resume(s.scene.key);
        }
      });
    },
    goToChapter: navigateToChapter,
  };
}

void bootstrap();
