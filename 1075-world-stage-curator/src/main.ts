import Phaser from 'phaser';
import { soundController } from './audio/soundController';
import { StageScene } from './scenes/StageScene';
import { hydrateSaveData, initAutoSave } from './storage';
import type { GameHandle } from './types';
import { UIOverlay } from './ui/UIOverlay';

async function waitForFonts(): Promise<void> {
  if (!document.fonts?.ready) return;
  await Promise.race([
    document.fonts.ready,
    new Promise<void>((resolve) => window.setTimeout(resolve, 1500)),
  ]);
}

async function bootstrap(): Promise<void> {
  await Promise.all([waitForFonts(), hydrateSaveData()]);
  initAutoSave();

  let stageScene: StageScene | null = null;

  const ui = new UIOverlay({
    startAct: (actNum: number) => {
      stageScene?.startAct(actNum);
    },
    pauseForModal: (reason: string) => {
      stageScene?.pauseForModal(reason);
    },
    resumeFromModal: (reason: string) => {
      stageScene?.resumeFromModal(reason);
    },
    toggleUserPause: () => {
      // Handled via UIOverlay modal toggle
    },
    returnToTitle: () => {
      stageScene?.returnToTitle();
    },
    startGuidedPractice: () => {
      stageScene?.startGuidedPractice();
    },
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'phaser-container',
    backgroundColor: '#140b12',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [StageScene],
    callbacks: {
      postBoot: (game) => {
        stageScene = game.scene.getScene('StageScene') as StageScene;
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }
      },
    },
  };

  const phaserGame = new Phaser.Game(config);

  // Unlock WebAudio on very first pointer/keyboard interaction
  const unlockOnce = () => {
    soundController.unlockAndLoad();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // Expose deterministic debug/playtest handle on window.game
  const handle: GameHandle = {
    get state() {
      const snap = stageScene?.getSnapshot();
      const rawScreen = snap?.screen ?? 'title';
      const normalizedScreen =
        rawScreen === 'title'
          ? 'title'
          : rawScreen === 'gameover'
            ? 'gameover'
            : 'playing';
      return {
        screen: normalizedScreen,
        detailedScreen: rawScreen,
        score: snap?.score ?? 0,
        lives: Math.max(0, Math.ceil((snap?.approval ?? 100) / 20)),
        actNumber: snap?.actNumber ?? 1,
        approval: snap?.approval ?? 100,
        matches: snap?.matches ?? 0,
        targetMatches: snap?.targetMatches ?? 6,
        timeRemaining: snap?.timeRemaining ?? 70,
        vipActive: snap?.vipActive ?? false,
        propsOnBelt: snap?.propsOnBelt ?? 0,
        player: { x: 0, y: 0 },
      };
    },
    sim(seconds: number) {
      if (!stageScene) return;
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        stageScene.simStep(dt);
      }
    },
    pause() {
      stageScene?.pauseForModal('external');
    },
    resume() {
      stageScene?.resumeFromModal('external');
    },
    startAct(actNumber = 1) {
      stageScene?.startAct(actNumber);
    },
    openGlossary() {
      ui.openGlossary();
    },
  };

  window.game = handle;

  // Avoid unused reference warning
  void phaserGame;
}

void bootstrap();
