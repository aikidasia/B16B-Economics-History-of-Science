import Phaser from 'phaser';
import { LabScene } from './scenes/LabScene';
import { OverlayUI } from './ui/OverlayUI';
import { LabAudio } from './audio/sfx';
import { attachAutoSave, hydrateSave, persistSave, resetSave } from './storage';
import { GameStateSnapshot, SaveData, StageId } from './types';

async function bootstrap(): Promise<void> {
  // Wait for local OFL fonts so typography renders crisply offline
  try {
    await document.fonts.ready;
  } catch {
    // Non-fatal fallback
  }

  const audio = new LabAudio();
  void audio.preload();

  const saved = await hydrateSave();

  const labScene = new LabScene();
  labScene.audio = audio;
  labScene.unlockedStage = saved.unlockedStage;
  saved.completedStages.forEach((s) => labScene.completedStages.add(s));

  let bestScore = saved.bestScore;
  let tutorialSeen = saved.tutorialSeen;

  const buildSaveSnapshot = (): SaveData => {
    bestScore = Math.max(bestScore, labScene.score);
    return {
      schemaVersion: 1,
      unlockedStage: labScene.unlockedStage,
      completedStages: Array.from(labScene.completedStages),
      bestScore,
      tutorialSeen,
    };
  };

  let ui!: OverlayUI;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b111e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scene: [labScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const saveNow = () => {
    if (!ui.tutorialOpen && labScene.screen === 'playing') {
      tutorialSeen = true;
    }
    void persistSave(buildSaveSnapshot());
  };

  const resetExpedition = () => {
    void resetSave();
    labScene.score = 0;
    labScene.unlockedStage = 1;
    labScene.completedStages.clear();
    labScene.seenConcepts.clear();
    labScene.resetStage1State();
    labScene.resetStage2State();
    labScene.resetStage3State();
    labScene.setStage(1, true);
    ui.syncHud();
  };

  ui = new OverlayUI(labScene, audio, saveNow, resetExpedition);

  labScene.bus.on('ready', () => {
    ui.enableStart(saved.tutorialSeen);
  });

  attachAutoSave(buildSaveSnapshot);

  // Expose deterministic window.game handle for playtesting & inspection
  const getState = (): GameStateSnapshot => ({
    screen: labScene.screen,
    stage: labScene.stage,
    score: labScene.score,
    lives: labScene.lives,
    player: {
      leadGear: labScene.s1.leadGear,
      radiation: Math.round(labScene.s1.radiation),
      stage1Step: labScene.s1.step,
      purity: labScene.s1.purity,
      alphaTotal:
        labScene.s2.straight + labScene.s2.deflected + labScene.s2.bounceBacks,
      bounceBacks: labScene.s2.bounceBacks,
      patientsTreated: labScene.s3.treated.filter(Boolean).length,
    },
    unlockedStage: labScene.unlockedStage,
    completedStages: Array.from(labScene.completedStages),
    tutorialOpen: ui.tutorialOpen,
    conceptOpen: ui.conceptOpen,
    glossaryOpen: ui.glossaryOpen,
  });

  window.game = {
    get state() {
      return getState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        labScene.stepSimulation(dt);
      }
      ui.syncHud();
    },
    pause() {
      game.scene.pause('LabScene');
    },
    resume() {
      game.scene.resume('LabScene');
    },
    goToStage(stage: StageId) {
      if (labScene.unlockedStage < stage) labScene.unlockedStage = stage;
      document.getElementById('title-overlay')?.classList.add('hidden');
      document.getElementById('ui-layer')?.classList.remove('hidden');
      ui.closeModal();
      labScene.screen = 'playing';
      labScene.setStage(stage, false);
      ui.syncHud();
    },
  };
}

void bootstrap();
