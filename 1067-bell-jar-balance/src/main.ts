import Phaser from 'phaser';
import { registerAutoSave } from '@pillowfort/web-kit/platform';
import {
  CONCEPT_GUIDES,
  EXPERIMENTS,
  NOMENCLATURE_PUZZLES,
} from './data';
import { labAudio } from './audio';
import { clearLabSave, DEFAULT_SAVE, loadLabSave, saveLabState } from './storage';
import { LabScene } from './scenes/LabScene';
import { LabUI } from './ui/LabUI';
import type {
  ExperimentStep,
  GameScreen,
  GameStateSnapshot,
  JournalExperimentRecord,
  SaveData,
} from './types';

class BellJarBalanceController {
  private phaserGame: Phaser.Game;
  private scene: LabScene;
  private ui: LabUI;

  private screen: GameScreen = 'title';
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private experimentIndex = 0;
  private step: ExperimentStep = 'place_jar';

  private jarPlaced = false;
  private jarSealed = false;
  private isCombusting = false;
  private combustionProgress = 0;
  private combusted = false;
  private weightsOnRightPan: number[] = [];
  private wasBalanced = false;
  private pendingAfterConcept: (() => void) | null = null;
  private combustionTimerId: number | null = null;

  constructor(phaserGame: Phaser.Game, scene: LabScene) {
    this.phaserGame = phaserGame;
    this.scene = scene;

    this.scene.setOnRemoveWeight(() => this.handleUndoWeight());

    this.ui = new LabUI({
      onStartNew: () => void this.startNewRun(),
      onContinue: () => this.continueSavedRun(),
      onSealJar: () => this.handleSealJar(),
      onAddWeight: (mg) => this.handleAddWeight(mg),
      onUndoWeight: () => this.handleUndoWeight(),
      onClearWeights: () => this.handleClearWeights(),
      onConfirmCalibration: () => this.handleConfirmCalibration(),
      onIgnite: () => this.handleIgnite(),
      onRecordConservation: () => this.handleRecordConservation(),
      onUnsealJar: () => this.handleUnsealJar(),
      onCompleteExperiment: () => this.handleCompleteExperiment(),
      onDismissConcept: () => this.handleDismissConcept(),
      onNomenclatureMatched: (pair) => {
        labAudio.playSfx('match_ok');
        this.saveData.score += 75;
        if (!this.saveData.unlockedNomenclatureIds.includes(pair.id)) {
          this.saveData.unlockedNomenclatureIds.push(pair.id);
        }
        this.ui.updateJournalData(
          this.saveData.completedExperiments,
          this.saveData.unlockedNomenclatureIds
        );
        this.syncAll();
      },
      onNomenclatureWrong: () => {
        labAudio.playSfx('match_err');
      },
      onNomenclatureFinished: (puzzleId) => this.handleNomenclatureFinished(puzzleId),
      onToggleMute: () => labAudio.toggleMute(),
      onOpenJournal: () => labAudio.playSfx('page_turn'),
      onReplay: () => void this.startNewRun(),
    });

    this.registerWindowHandle();
  }

  public async init(): Promise<void> {
    await labAudio.preload();
    this.ui.setMutedLabel(labAudio.isMuted());

    this.saveData = await loadLabSave();
    const hasProgress =
      this.saveData.completedExperiments.length > 0 ||
      this.saveData.currentExperimentIndex > 0;
    this.ui.setContinueVisible(hasProgress);
    this.ui.updateJournalData(
      this.saveData.completedExperiments,
      this.saveData.unlockedNomenclatureIds
    );

    registerAutoSave(() => this.saveData, {
      intervalMs: 12000,
      key: 'bell_jar_balance_save_v1',
    });

    this.ui.showTitle();
    this.syncAll();
  }

  private getCurrentExperiment() {
    return EXPERIMENTS[Math.min(this.experimentIndex, EXPERIMENTS.length - 1)];
  }

  private getLeftMassMg(): number {
    if (!this.jarPlaced) return 0;
    const exp = this.getCurrentExperiment();
    if (this.jarSealed) {
      // Law of Conservation of Mass: total mass inside sealed jar stays identical!
      return exp.sampleMassMg + exp.jarAndAirMassMg;
    }
    // Unsealed: weighing solid oxide alone (original metal + gained oxygen)
    return exp.sampleMassMg + exp.oxygenGainedMg;
  }

  private getRightMassMg(): number {
    return this.weightsOnRightPan.reduce((sum, w) => sum + w, 0);
  }

  private isBalanced(): boolean {
    const left = this.getLeftMassMg();
    return left > 0 && left === this.getRightMassMg();
  }

  private async startNewRun(): Promise<void> {
    labAudio.unlockAndStartBgm();
    labAudio.playSfx('page_turn');
    this.stopCombustionTimer();
    this.saveData = structuredClone(DEFAULT_SAVE);
    await clearLabSave();

    this.screen = 'playing';
    this.experimentIndex = 0;
    this.ui.updateJournalData([], []);
    this.ui.showGameplay();
    this.beginExperiment(0);
    this.triggerConceptIfUnseen('phlogiston');
  }

  private continueSavedRun(): void {
    labAudio.unlockAndStartBgm();
    labAudio.playSfx('page_turn');
    this.stopCombustionTimer();

    this.screen = 'playing';
    const nextIdx = Math.min(
      this.saveData.completedExperiments.length,
      EXPERIMENTS.length - 1
    );
    this.ui.showGameplay();
    this.beginExperiment(nextIdx);
  }

  private beginExperiment(index: number): void {
    this.experimentIndex = index;
    this.saveData.currentExperimentIndex = index;
    this.step = 'place_jar';
    this.jarPlaced = false;
    this.jarSealed = false;
    this.isCombusting = false;
    this.combustionProgress = 0;
    this.combusted = false;
    this.weightsOnRightPan = [];
    this.wasBalanced = false;
    this.syncAll();
  }

  private triggerConceptIfUnseen(conceptId: string, afterDismiss?: () => void): void {
    if (this.saveData.seenConceptIds.includes(conceptId)) {
      afterDismiss?.();
      return;
    }
    const guide = CONCEPT_GUIDES[conceptId];
    if (!guide) {
      afterDismiss?.();
      return;
    }
    this.saveData.seenConceptIds.push(conceptId);
    this.pendingAfterConcept = afterDismiss ?? null;
    labAudio.playSfx('page_turn');
    this.ui.showConcept(guide);
  }

  private handleDismissConcept(): void {
    labAudio.playSfx('page_turn');
    const fn = this.pendingAfterConcept;
    this.pendingAfterConcept = null;
    fn?.();
  }

  private handleSealJar(): void {
    if (this.step !== 'place_jar') return;
    labAudio.unlockAndStartBgm();
    labAudio.playSfx('glass_seal');
    this.jarPlaced = true;
    this.jarSealed = true;
    this.step = 'weigh_initial';
    this.weightsOnRightPan = [];
    this.wasBalanced = false;
    this.syncAll();
    this.triggerConceptIfUnseen('calibration');
  }

  private handleAddWeight(mg: number): void {
    if (this.step !== 'weigh_initial' && this.step !== 'weigh_oxide') return;
    if (this.weightsOnRightPan.length >= 18) return;
    this.weightsOnRightPan.push(mg);
    this.checkBalanceSound('brass_clink');
    this.syncAll();
  }

  private handleUndoWeight(): void {
    if (this.step !== 'weigh_initial' && this.step !== 'weigh_oxide') return;
    if (this.weightsOnRightPan.length === 0) return;
    this.weightsOnRightPan.pop();
    this.checkBalanceSound('brass_remove');
    this.syncAll();
  }

  private handleClearWeights(): void {
    if (this.step !== 'weigh_initial' && this.step !== 'weigh_oxide') return;
    if (this.weightsOnRightPan.length === 0) return;
    this.weightsOnRightPan = [];
    this.wasBalanced = false;
    labAudio.playSfx('brass_remove');
    this.syncAll();
  }

  private checkBalanceSound(baseSfx: 'brass_clink' | 'brass_remove'): void {
    const balancedNow = this.isBalanced();
    if (balancedNow && !this.wasBalanced) {
      labAudio.playSfx('golden_chime', 0.01);
    } else {
      labAudio.playSfx(baseSfx);
    }
    this.wasBalanced = balancedNow;
  }

  private handleConfirmCalibration(): void {
    if (this.step !== 'weigh_initial' || !this.isBalanced()) return;
    labAudio.playSfx('golden_chime', 0.01);
    this.saveData.score += 100;
    this.step = 'ignite';
    this.syncAll();
    this.triggerConceptIfUnseen('sealed_combustion');
  }

  private handleIgnite(): void {
    if (this.step !== 'ignite' || this.isCombusting) return;
    labAudio.playSfx('ignite', 0.02);
    this.isCombusting = true;
    this.combustionProgress = 0;
    this.syncAll();

    const durationMs = 2200;
    const start = performance.now();
    this.stopCombustionTimer();

    const tick = () => {
      const elapsed = performance.now() - start;
      this.combustionProgress = Math.min(1, elapsed / durationMs);
      this.syncAll();
      if (this.combustionProgress >= 1) {
        this.finishCombustion();
      } else {
        this.combustionTimerId = window.setTimeout(tick, 40);
      }
    };
    this.combustionTimerId = window.setTimeout(tick, 40);
  }

  private finishCombustion(): void {
    this.stopCombustionTimer();
    this.isCombusting = false;
    this.combusted = true;
    this.combustionProgress = 1;
    this.step = 'verify_sealed';
    labAudio.playSfx('golden_chime', 0.01);
    this.syncAll();
    this.triggerConceptIfUnseen('conservation');
  }

  private stopCombustionTimer(): void {
    if (this.combustionTimerId !== null) {
      window.clearTimeout(this.combustionTimerId);
      this.combustionTimerId = null;
    }
  }

  private handleRecordConservation(): void {
    if (this.step !== 'verify_sealed') return;
    labAudio.playSfx('page_turn');
    this.saveData.score += 150;
    this.step = 'unseal_jar';
    this.syncAll();
  }

  private handleUnsealJar(): void {
    if (this.step !== 'unseal_jar') return;
    labAudio.playSfx('glass_seal');
    this.jarSealed = false;
    // Start right pan with the original metal's mass so the player immediately sees the oxide is HEAVIER!
    const exp = this.getCurrentExperiment();
    this.weightsOnRightPan = this.decomposeMass(exp.sampleMassMg);
    this.wasBalanced = false;
    this.step = 'weigh_oxide';
    this.syncAll();
    this.triggerConceptIfUnseen('refuting_phlogiston');
  }

  private decomposeMass(targetMg: number): number[] {
    const denoms = [2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
    const out: number[] = [];
    let rem = targetMg;
    for (const d of denoms) {
      while (rem >= d) {
        out.push(d);
        rem -= d;
      }
    }
    return out;
  }

  private handleCompleteExperiment(): void {
    if (this.step !== 'weigh_oxide' || !this.isBalanced()) return;
    labAudio.playSfx('golden_chime', 0.01);
    const exp = this.getCurrentExperiment();
    this.saveData.score += 200;

    const record: JournalExperimentRecord = {
      experimentId: exp.id,
      title: exp.title,
      metalName: exp.metalName,
      modernProduct: exp.modernProduct,
      initialSealedMg: exp.sampleMassMg + exp.jarAndAirMassMg,
      postCombustionSealedMg: exp.sampleMassMg + exp.jarAndAirMassMg,
      initialMetalMg: exp.sampleMassMg,
      finalOxideMg: exp.sampleMassMg + exp.oxygenGainedMg,
      oxygenGainedMg: exp.oxygenGainedMg,
      takeaway: exp.takeaway,
    };

    const existingIdx = this.saveData.completedExperiments.findIndex(
      (r) => r.experimentId === exp.id
    );
    if (existingIdx >= 0) {
      this.saveData.completedExperiments[existingIdx] = record;
    } else {
      this.saveData.completedExperiments.push(record);
    }

    this.ui.updateJournalData(
      this.saveData.completedExperiments,
      this.saveData.unlockedNomenclatureIds
    );
    this.ui.markJournalUnread();
    void saveLabState(this.saveData);

    // Check if a Nomenclature Sorting Puzzle triggers after this experiment
    const puzzle = NOMENCLATURE_PUZZLES.find(
      (p) => p.afterExperimentIndex === this.experimentIndex
    );
    if (puzzle && !this.saveData.completedPuzzleIds.includes(puzzle.id)) {
      this.screen = 'nomenclature';
      this.syncAll();
      this.triggerConceptIfUnseen('nomenclature', () => {
        this.ui.openNomenclaturePuzzle(puzzle);
      });
      return;
    }

    this.advanceAfterExperiment();
  }

  private handleNomenclatureFinished(puzzleId: string): void {
    labAudio.playSfx('golden_chime', 0.01);
    if (!this.saveData.completedPuzzleIds.includes(puzzleId)) {
      this.saveData.completedPuzzleIds.push(puzzleId);
    }
    this.ui.markJournalUnread();
    void saveLabState(this.saveData);
    this.advanceAfterExperiment();
  }

  private advanceAfterExperiment(): void {
    if (this.experimentIndex + 1 < EXPERIMENTS.length) {
      this.screen = 'playing';
      this.beginExperiment(this.experimentIndex + 1);
    } else {
      this.screen = 'gameover';
      this.step = 'complete_exp';
      this.syncAll();
      this.ui.showCompletion(
        this.saveData.score,
        this.saveData.completedExperiments.length,
        this.saveData.unlockedNomenclatureIds.length
      );
    }
  }

  private syncAll(): void {
    const exp = this.getCurrentExperiment();
    const leftMassMg = this.getLeftMassMg();
    const rightMassMg = this.getRightMassMg();
    const balanced = this.isBalanced();

    this.scene.setVisualState({
      experiment: exp,
      step: this.step,
      jarPlaced: this.jarPlaced,
      jarSealed: this.jarSealed,
      isCombusting: this.isCombusting,
      combustionProgress: this.combustionProgress,
      combusted: this.combusted,
      leftMassMg,
      rightMassMg,
      weightsOnRightPan: this.weightsOnRightPan,
      isBalanced: balanced,
    });

    if (this.screen !== 'title') {
      this.ui.renderLabHUD({
        experiment: exp,
        step: this.step,
        score: this.saveData.score,
        leftMassMg,
        rightMassMg,
        isBalanced: balanced,
        isCombusting: this.isCombusting,
        combustionProgress: this.combustionProgress,
      });
    }

    this.syncWindowState();
  }

  private buildStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.saveData.score,
      lives: 1,
      experimentIndex: this.experimentIndex,
      step: this.step,
      leftMassMg: this.getLeftMassMg(),
      rightMassMg: this.getRightMassMg(),
      isBalanced: this.isBalanced(),
      completedCount: this.saveData.completedExperiments.length,
      unlockedNomenclatureCount: this.saveData.unlockedNomenclatureIds.length,
      player: { x: 0, y: 0 },
    };
  }

  private syncWindowState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          if (this.isCombusting) {
            this.combustionProgress = Math.min(1, this.combustionProgress + dt / 2.2);
            if (this.combustionProgress >= 1) {
              this.finishCombustion();
            }
          }
          this.scene.stepSimulation(dt);
        }
        this.syncWindowState();
      },
      pause: () => {
        this.phaserGame.scene.pause('LabScene');
      },
      resume: () => {
        this.phaserGame.scene.resume('LabScene');
      },
    };
  }
}

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const labScene = new LabScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#24140d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [labScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  const controller = new BellJarBalanceController(game, labScene);
  await controller.init();
}

void bootstrap();
