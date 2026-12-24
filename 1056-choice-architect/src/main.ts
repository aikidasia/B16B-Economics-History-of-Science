import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { gameAudio } from './audio';
import { CONCEPTS, FOOD_ITEMS, LEVELS } from './data/levels';
import { CafeteriaScene } from './scenes/CafeteriaScene';
import { evaluateLevel } from './simulation';
import type { FoodId, GameHandle, LevelDef, SaveData, SimulationMetrics } from './types';
import { OverlayUI } from './ui/OverlayUI';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 1,
  completedLevels: [],
  earnedBadges: [],
  unlockedConcepts: ['eye_level_nudge'],
  bestScore: 0,
};

class ChoiceArchitectApp {
  private game!: Phaser.Game;
  private scene!: CafeteriaScene;
  private ui!: OverlayUI;

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private currentLevel: LevelDef = LEVELS[0];
  private grid: FoodId[] = [];
  private formSelections: Record<string, string> = {};
  private comboTab: 'cafeteria' | 'form' = 'cafeteria';
  private metrics: SimulationMetrics = {
    nutritionRate: 0,
    savingsRate: 0,
    clientHappiness: 100,
    freedomScore: 100,
    meetsTargets: false,
    missingReasons: [],
  };

  private score = 0;
  private tutorialStep = 1;
  private seenConceptsThisSession = new Set<string>();
  private sceneReady = false;
  private paused = false;

  async init(): Promise<void> {
    // Wait for curated offline fonts so canvas text renders cleanly
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 800)),
      ]);
    }

    // Load saved progress defensively
    const raw = await loadState<Partial<SaveData>>('choice_architect_save', DEFAULT_SAVE);
    this.saveData = {
      ...DEFAULT_SAVE,
      ...raw,
      unlockedLevel:
        Number.isFinite(raw.unlockedLevel) && (raw.unlockedLevel ?? 1) >= 1
          ? Math.min(LEVELS.length, raw.unlockedLevel as number)
          : 1,
      completedLevels: Array.isArray(raw.completedLevels) ? raw.completedLevels : [],
      earnedBadges: Array.isArray(raw.earnedBadges) ? raw.earnedBadges : [],
      unlockedConcepts: Array.isArray(raw.unlockedConcepts)
        ? raw.unlockedConcepts
        : [...DEFAULT_SAVE.unlockedConcepts],
      bestScore: Number.isFinite(raw.bestScore) ? (raw.bestScore as number) : 0,
    };

    // Preload audio assets (playback starts only after first gesture)
    void gameAudio.preload();

    // Initialize UI overlay
    const uiRoot = document.getElementById('ui-root')!;
    this.ui = new OverlayUI(uiRoot, {
      onStartNew: () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.playClick();
        this.startGame(1);
      },
      onContinue: () => {
        gameAudio.unlockAndStartBgm();
        gameAudio.playClick();
        this.startGame(this.saveData.unlockedLevel);
      },
      onSelectFormOption: (qid, cid) => this.selectFormOption(qid, cid),
      onSubmitLevel: () => this.submitLevel(),
      onResetLevel: () => {
        gameAudio.playClick();
        this.loadLevel(this.currentLevel.id, false);
      },
      onNextLevel: () => {
        gameAudio.playClick();
        const nextId = this.currentLevel.id < LEVELS.length ? this.currentLevel.id + 1 : 1;
        this.loadLevel(nextId, true);
      },
      onSelectLevel: (levelId) => {
        gameAudio.playClick();
        this.loadLevel(levelId, true);
      },
      onToggleMute: () => {
        const muted = gameAudio.toggleMute();
        return muted;
      },
      onSetComboTab: (tab) => {
        gameAudio.playClick();
        this.comboTab = tab;
        this.syncSceneAndUI();
      },
      onDismissModal: () => {
        gameAudio.playClick();
        this.syncTutorialHighlights();
      },
    });

    // Boot Phaser 4
    this.scene = new CafeteriaScene();
    this.scene.setCallbacks({
      onSwapTiles: (a, b) => this.swapTiles(a, b),
      onTileSelected: () => gameAudio.playClick(),
      onReady: () => {
        this.sceneReady = true;
        if (this.screen === 'title') {
          const demoLvl = LEVELS[0];
          this.scene.configureBoard(
            ['fruit', 'salad', 'water', 'cookie', 'fries', 'soda', 'fruit', 'salad', 'water'],
            demoLvl.gridCols ?? 3,
            demoLvl.gridRows ?? 3,
            false,
            false,
            78
          );
        } else {
          this.syncSceneAndUI();
        }
      },
    });

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#F4EFE2',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    });

    // Handle WebGL context loss gracefully
    this.game.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    // Auto-save on tab close & periodically
    registerAutoSave(
      () => ({
        choice_architect_save: {
          ...this.saveData,
          bestScore: Math.max(this.saveData.bestScore, this.score),
        },
      }),
      { intervalMs: 12000 }
    );

    // Show Title overlay immediately over the live cafeteria scene
    this.ui.renderTitle(
      this.saveData.unlockedLevel,
      this.saveData.earnedBadges.length,
      gameAudio.isMuted()
    );

    // Keyboard shortcut: Enter/Space starts from title or dismisses open concept modal
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (this.screen === 'title') {
          e.preventDefault();
          gameAudio.unlockAndStartBgm();
          gameAudio.playClick();
          this.startGame(1);
        } else if (this.ui.isModalOpen()) {
          const okBtn = document.querySelector<HTMLButtonElement>(
            '#btn-modal-ok, #btn-next-level, #btn-close-glossary'
          );
          if (okBtn) {
            e.preventDefault();
            okBtn.click();
          }
        }
      }
    });

    // Register window.game handle for deterministic playtesting
    this.exposeWindowHandle();
  }

  startGame(levelId = 1): void {
    this.screen = 'playing';
    this.ui.hideTitle();
    this.loadLevel(levelId, true);
  }

  loadLevel(levelId: number, showIntroConcept = true): void {
    const found = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
    this.currentLevel = found;
    this.comboTab = found.mode === 'form' ? 'form' : 'cafeteria';

    // Initialize grid
    this.grid = found.initialGrid ? [...found.initialGrid] : [];

    // Initialize form selections to defaults
    this.formSelections = {};
    if (found.questions) {
      for (const q of found.questions) {
        this.formSelections[q.id] = q.defaultChoiceId;
      }
    }

    this.tutorialStep = found.isTutorial ? 1 : 0;
    this.recomputeMetrics();
    this.syncSceneAndUI();

    // Unlock concept & show friendly Coach Maya explanation on first appearance
    if (!this.saveData.unlockedConcepts.includes(found.introConceptId)) {
      this.saveData.unlockedConcepts.push(found.introConceptId);
    }
    const concept = CONCEPTS[found.introConceptId];
    if (showIntroConcept && concept && !this.seenConceptsThisSession.has(found.introConceptId)) {
      this.seenConceptsThisSession.add(found.introConceptId);
      this.ui.showConceptModal(concept, found.title);
    }

    this.syncWindowState();
  }

  swapTiles(indexA: number, indexB: number): void {
    if (this.screen !== 'playing') return;
    if (indexA < 0 || indexB < 0 || indexA >= this.grid.length || indexB >= this.grid.length) return;
    if (indexA === indexB) return;

    const prevNutrition = this.metrics.nutritionRate;
    const tmp = this.grid[indexA];
    this.grid[indexA] = this.grid[indexB];
    this.grid[indexB] = tmp;

    this.recomputeMetrics();
    const delta = this.metrics.nutritionRate - prevNutrition;

    gameAudio.playSwap();
    if (delta >= 5) {
      gameAudio.playNudgeUp();
    }

    if (this.sceneReady) {
      this.scene.updateGrid(this.grid, this.metrics.nutritionRate, indexA, indexB);
      if (delta !== 0) {
        const targetSlot = Math.min(indexA, indexB);
        this.scene.showFloatingFeedback(
          targetSlot,
          delta > 0 ? `+${delta}% Healthy!` : `${delta}% Healthy`,
          delta > 0
        );
      }
    }

    this.advanceTutorialIfNeeded();
    this.syncUIOnly();
    this.syncWindowState();
  }

  selectFormOption(questionId: string, choiceId: string): void {
    if (this.screen !== 'playing') return;
    const prevSavings = this.metrics.savingsRate;
    const prevFreedom = this.metrics.freedomScore;

    this.formSelections[questionId] = choiceId;
    this.recomputeMetrics();

    if (this.metrics.freedomScore < prevFreedom) {
      gameAudio.playWarn();
      this.ui.showToast('⚠️ Locking opt-out restricts Freedom of Choice! Try an ethical nudge instead.');
    } else if (this.metrics.savingsRate > prevSavings + 6) {
      gameAudio.playNudgeUp();
    } else {
      gameAudio.playToggle();
    }

    this.syncUIOnly();
    this.syncWindowState();
  }

  submitLevel(): boolean {
    if (this.screen !== 'playing') return false;
    this.recomputeMetrics();

    if (!this.metrics.meetsTargets) {
      gameAudio.playWarn();
      this.ui.showToast(this.metrics.missingReasons[0] ?? 'Keep tweaking your nudges!');
      return false;
    }

    // Level completed! Celebrate with confetti + fanfare + badge + score
    const levelBonus = 150 + this.currentLevel.id * 50;
    this.score += levelBonus;

    if (!this.saveData.completedLevels.includes(this.currentLevel.id)) {
      this.saveData.completedLevels.push(this.currentLevel.id);
    }
    if (!this.saveData.earnedBadges.includes(this.currentLevel.badge.id)) {
      this.saveData.earnedBadges.push(this.currentLevel.badge.id);
    }
    if (this.currentLevel.id < LEVELS.length) {
      this.saveData.unlockedLevel = Math.max(
        this.saveData.unlockedLevel,
        this.currentLevel.id + 1
      );
    }
    this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
    void saveState('choice_architect_save', this.saveData);

    gameAudio.playCelebrate();
    if (this.sceneReady) {
      this.scene.burstConfetti();
    }

    this.ui.renderTutorialStep(0, false);
    this.ui.showCelebrationModal(
      this.currentLevel,
      this.metrics,
      this.currentLevel.id === LEVELS.length
    );

    this.syncWindowState();
    return true;
  }

  private recomputeMetrics(): void {
    this.metrics = evaluateLevel(this.currentLevel, this.grid, this.formSelections);
  }

  private advanceTutorialIfNeeded(): void {
    if (!this.currentLevel.isTutorial) return;
    const cols = this.currentLevel.gridCols ?? 3;
    let eyeHealthy = 0;
    for (let c = 0; c < cols; c++) {
      if (FOOD_ITEMS[this.grid[c]]?.healthy) eyeHealthy++;
    }

    if (this.metrics.meetsTargets) {
      this.tutorialStep = 3;
    } else if (eyeHealthy >= 1) {
      this.tutorialStep = 2;
    } else {
      this.tutorialStep = 1;
    }
    this.syncTutorialHighlights();
  }

  private syncTutorialHighlights(): void {
    if (!this.sceneReady) return;
    if (!this.currentLevel.isTutorial || this.ui.isModalOpen()) {
      this.scene.setTutorialHighlights([]);
      return;
    }
    if (this.tutorialStep === 1) {
      // Highlight Cookies (index 0) and Fresh Fruit (index 6)
      this.scene.setTutorialHighlights([0, 6]);
    } else if (this.tutorialStep === 2) {
      // Highlight remaining non-healthy Eye-Level slots and healthy slots below
      const cols = this.currentLevel.gridCols ?? 3;
      const highlights: number[] = [];
      for (let c = 0; c < cols; c++) {
        if (!FOOD_ITEMS[this.grid[c]]?.healthy) highlights.push(c);
      }
      for (let i = cols; i < this.grid.length; i++) {
        if (FOOD_ITEMS[this.grid[i]]?.healthy) highlights.push(i);
      }
      this.scene.setTutorialHighlights(highlights.slice(0, 2));
    } else {
      this.scene.setTutorialHighlights([]);
    }
  }

  private syncSceneAndUI(): void {
    const showCafeteria =
      this.currentLevel.mode === 'cafeteria' ||
      (this.currentLevel.mode === 'combo' && this.comboTab === 'cafeteria');

    if (this.sceneReady) {
      const cols = this.currentLevel.gridCols ?? 3;
      const rows = this.currentLevel.gridRows ?? 3;
      const displayGrid =
        this.grid.length > 0
          ? this.grid
          : (['fruit', 'salad', 'water', 'cookie', 'fries', 'soda', 'fruit', 'salad', 'water'] as FoodId[]);
      this.scene.configureBoard(
        displayGrid,
        cols,
        rows,
        showCafeteria,
        !showCafeteria,
        this.metrics.nutritionRate || 75
      );
      this.syncTutorialHighlights();
    }

    this.syncUIOnly();
  }

  private syncUIOnly(): void {
    const showForm =
      this.currentLevel.mode === 'form' ||
      (this.currentLevel.mode === 'combo' && this.comboTab === 'form');

    this.ui.renderHUD(
      this.currentLevel,
      this.metrics,
      this.score,
      gameAudio.isMuted(),
      this.comboTab
    );
    this.ui.renderFormPanel(this.currentLevel, this.formSelections, showForm);
    this.ui.renderTutorialStep(
      this.tutorialStep,
      Boolean(this.currentLevel.isTutorial && this.tutorialStep > 0)
    );
  }

  private exposeWindowHandle(): void {
    const handle: GameHandle = {
      state: {
        screen: this.screen,
        score: this.score,
        lives: 3,
        level: this.currentLevel.id,
        mode: this.currentLevel.mode,
        nutritionRate: this.metrics.nutritionRate,
        savingsRate: this.metrics.savingsRate,
        clientHappiness: this.metrics.clientHappiness,
        freedomScore: this.metrics.freedomScore,
        meetsTargets: this.metrics.meetsTargets,
        tutorialStep: this.tutorialStep,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          if (this.sceneReady && !this.paused) {
            this.scene.stepSimulation(dt);
          }
        }
      },
      pause: () => {
        this.paused = true;
        this.scene?.scene.pause();
      },
      resume: () => {
        this.paused = false;
        this.scene?.scene.resume();
      },
      startGame: (levelId?: number) => this.startGame(levelId ?? 1),
      loadLevel: (levelId: number) => this.loadLevel(levelId, false),
      dismissModal: () => {
        this.ui.closeModal();
        this.syncTutorialHighlights();
      },
      swapTiles: (a: number, b: number) => this.swapTiles(a, b),
      selectFormOption: (qid: string, cid: string) => this.selectFormOption(qid, cid),
      submitLevel: () => this.submitLevel(),
    };
    window.game = handle;
  }

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.score;
    window.game.state.level = this.currentLevel.id;
    window.game.state.mode = this.currentLevel.mode;
    window.game.state.nutritionRate = this.metrics.nutritionRate;
    window.game.state.savingsRate = this.metrics.savingsRate;
    window.game.state.clientHappiness = this.metrics.clientHappiness;
    window.game.state.freedomScore = this.metrics.freedomScore;
    window.game.state.meetsTargets = this.metrics.meetsTargets;
    window.game.state.tutorialStep = this.tutorialStep;
  }
}

const app = new ChoiceArchitectApp();
void app.init();
