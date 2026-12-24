import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundController } from './audio';
import { MapScene } from './scenes/MapScene';
import { SaveData } from './types';
import { OverlayManager } from './ui/OverlayManager';

const SAVE_KEY = 'lanterns_of_freedom_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedChapter: 1,
  collectedQuoteIds: [],
  seenExplanations: [],
  highScore: 0,
  tutorialCompleted: false,
};

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    unlockedChapter: Number.isFinite(obj.unlockedChapter)
      ? Math.max(1, Math.min(3, Math.floor(obj.unlockedChapter!)))
      : 1,
    collectedQuoteIds: Array.isArray(obj.collectedQuoteIds)
      ? obj.collectedQuoteIds.filter((x): x is string => typeof x === 'string')
      : [],
    seenExplanations: Array.isArray(obj.seenExplanations)
      ? obj.seenExplanations.filter((x): x is string => typeof x === 'string')
      : [],
    highScore: Number.isFinite(obj.highScore) ? Math.max(0, obj.highScore!) : 0,
    tutorialCompleted: Boolean(obj.tutorialCompleted),
  };
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const rawSave = await loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE);
  const saveData = hydrateSave(rawSave);

  const sound = new SoundController();
  void sound.preload();

  const mapScene = new MapScene();

  const persistSave = (): void => {
    void saveState(SAVE_KEY, saveData);
  };

  registerAutoSave(() => ({ [SAVE_KEY]: saveData }), { intervalMs: 12000 });

  const overlay = new OverlayManager({
    onStartGame: (chapterId) => {
      sound.unlock();
      mapScene.startChapter(chapterId);
    },
    onUseLantern: () => mapScene.useLantern(),
    onUseMap: () => mapScene.useCodedMap(),
    onUsePass: () => mapScene.useTravelPass(),
    onToggleMute: () => sound.toggleMute(),
    onSkipTutorial: () => mapScene.skipTutorial(),
    onModalPauseChange: (paused) => mapScene.setModalPaused(paused),
    onNextChapter: () => mapScene.nextChapter(),
    onRetryChapter: () => mapScene.retryChapter(),
    onReturnToTitle: () => mapScene.showTitleScreen(),
    getCollectedQuoteIds: () => saveData.collectedQuoteIds,
    getUnlockedChapter: () => saveData.unlockedChapter,
  });

  overlay.setMutedVisual(sound.isMuted());
  mapScene.setDependencies({ sound, overlay, saveData, persistSave });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0b1324',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [mapScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose typed window.game handle for deterministic testing & debugging
  window.game = {
    get state() {
      return mapScene.getStateSnapshot();
    },
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        mapScene.stepSim(step);
      }
    },
    pause() {
      mapScene.setModalPaused(true);
    },
    resume() {
      mapScene.setModalPaused(false);
    },
    startChapter(chapterNum: number) {
      mapScene.startChapter(chapterNum);
    },
    skipTutorial() {
      mapScene.skipTutorial();
    },
  };
}

void boot();
