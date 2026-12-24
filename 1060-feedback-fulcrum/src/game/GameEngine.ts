import EventEmitter from 'eventemitter3';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import {
  CONCEPT_POPUPS,
  LEVELS,
  TUTORIAL_TRY_CARDS,
} from '../data/curriculum';
import type {
  ActiveRoundFeedback,
  ConceptId,
  ExpressionIndex,
  GameStateSnapshot,
  LevelData,
  MilestoneBannerData,
  RoundData,
  SaveData,
  SbiBuilderPart,
  ScreenId,
  TutorialTryCard,
  WorkflowCardItem,
} from '../types';
import type { SfxKey } from './AudioController';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  tutorialDone: false,
  unlockedLevels: [1],
  completedLevels: [],
  seenConcepts: [],
  bestScore: 0,
  trophiesEarned: [],
};

export interface EngineEvents {
  change: () => void;
  sfx: (key: SfxKey) => void;
  celebrate: (count?: number) => void;
}

export class GameEngine extends EventEmitter<EngineEvents> {
  public screen: ScreenId = 'title';
  public score = 0;
  public levelId = 1;
  public roundIndex = 0;
  public safety = 50;
  public quality = 50;
  public paused = false;

  // Interactive tutorial state
  public tutorialStep = 0; // 0 = welcome/rules, 1 = interactive fulcrum try-it, 2 = SBI preview
  public tutorialTriedIds: Set<string> = new Set();
  public activeTutorialCard: TutorialTryCard | null = null;

  // Active scenario state
  public currentExpression: ExpressionIndex = 0;
  public secondaryExpression: ExpressionIndex = 0;
  public currentWorkflowItems: WorkflowCardItem[] = [];
  public sbiParts: SbiBuilderPart[] = [];
  public roundFeedback: ActiveRoundFeedback | null = null;

  // Overlays
  public activeConcept: ConceptId | null = null;
  public milestoneBanner: MilestoneBannerData | null = null;
  public glossaryOpen = false;
  public muted = false;

  // Persisted progress
  public save: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;

  public async init(): Promise<void> {
    const raw = await loadState<Partial<SaveData>>('feedback_fulcrum_save', DEFAULT_SAVE);
    if (raw && typeof raw === 'object') {
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw,
        unlockedLevels: Array.isArray(raw.unlockedLevels) && raw.unlockedLevels.length > 0
          ? raw.unlockedLevels.filter((n) => Number.isFinite(n))
          : [1],
        completedLevels: Array.isArray(raw.completedLevels)
          ? raw.completedLevels.filter((n) => Number.isFinite(n))
          : [],
        seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
        trophiesEarned: Array.isArray(raw.trophiesEarned)
          ? raw.trophiesEarned.filter((n) => Number.isFinite(n))
          : [],
        bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
      };
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        feedback_fulcrum_save: this.save,
      }),
      { intervalMs: 12000 },
    );

    this.emit('change');
  }

  public dispose(): void {
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
  }

  private persist(): void {
    this.save.bestScore = Math.max(this.save.bestScore, this.score);
    void saveState('feedback_fulcrum_save', this.save);
  }

  public getCurrentLevel(): LevelData {
    return LEVELS.find((l) => l.id === this.levelId) ?? LEVELS[0];
  }

  public getCurrentRound(): RoundData {
    const level = this.getCurrentLevel();
    return level.rounds[Math.min(this.roundIndex, level.rounds.length - 1)];
  }

  public startFromTitle(): void {
    this.emit('sfx', 'select');
    if (!this.save.tutorialDone) {
      this.startTutorial();
    } else {
      this.openLevelSelect();
    }
  }

  public startTutorial(): void {
    this.screen = 'tutorial';
    this.tutorialStep = 0;
    this.tutorialTriedIds.clear();
    this.activeTutorialCard = null;
    this.safety = 50;
    this.quality = 50;
    this.currentExpression = 1;
    this.milestoneBanner = null;
    this.glossaryOpen = false;
    this.activeConcept = 'fulcrum_intro';
    this.emit('sfx', 'popup');
    this.emit('change');
  }

  public tryTutorialCard(cardId: string): void {
    const card = TUTORIAL_TRY_CARDS.find((c) => c.id === cardId);
    if (!card) return;
    this.activeTutorialCard = card;
    this.tutorialTriedIds.add(cardId);
    this.safety = card.safety;
    this.quality = card.quality;
    this.currentExpression = card.mayaExpression;

    if (card.tone === 'balanced') {
      this.emit('sfx', 'good');
      this.emit('celebrate', 24);
    } else {
      this.emit('sfx', 'warn');
    }
    this.emit('change');
  }

  public nextTutorialStep(): void {
    this.emit('sfx', 'step');
    if (this.tutorialStep < 2) {
      this.tutorialStep += 1;
      if (this.tutorialStep === 2) {
        this.safety = 86;
        this.quality = 86;
        this.currentExpression = 2;
      }
      this.emit('change');
    } else {
      this.save.tutorialDone = true;
      this.persist();
      this.startLevel(1);
    }
  }

  public openLevelSelect(): void {
    this.screen = 'level_select';
    this.activeConcept = null;
    this.milestoneBanner = null;
    this.roundFeedback = null;
    this.glossaryOpen = false;
    this.emit('sfx', 'select');
    this.emit('change');
  }

  public startLevel(levelId: number): void {
    const level = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
    this.levelId = level.id;
    this.roundIndex = 0;
    this.screen = 'playing';
    this.safety = level.startSafety;
    this.quality = level.startQuality;
    this.sbiParts = [];
    this.roundFeedback = null;
    this.milestoneBanner = null;
    this.glossaryOpen = false;
    this.currentWorkflowItems = level.workflow.items.map((item) => ({ ...item }));

    const firstRound = level.rounds[0];
    this.currentExpression = firstRound.initialExpression;
    this.secondaryExpression = firstRound.secondarySpeaker?.initialExpression ?? 0;

    // Automatically trigger concept popup for this level's new system/rule
    this.activeConcept = level.conceptPopupId;
    if (!this.save.seenConcepts.includes(level.conceptPopupId)) {
      this.save.seenConcepts.push(level.conceptPopupId);
      this.persist();
    }
    this.emit('sfx', 'popup');
    this.emit('change');
  }

  public dismissConcept(): void {
    if (!this.activeConcept) return;
    this.activeConcept = null;
    this.emit('sfx', 'select');
    this.emit('change');
  }

  public openConceptGuide(): void {
    if (this.screen === 'tutorial') {
      this.activeConcept = 'fulcrum_intro';
    } else {
      this.activeConcept = this.getCurrentLevel().conceptPopupId;
    }
    this.emit('sfx', 'popup');
    this.emit('change');
  }

  public toggleGlossary(open?: boolean): void {
    this.glossaryOpen = open ?? !this.glossaryOpen;
    this.emit('sfx', 'select');
    this.emit('change');
  }

  public selectOption(index: number): void {
    if (this.screen !== 'playing' || this.activeConcept || this.milestoneBanner || this.roundFeedback) {
      return;
    }
    const round = this.getCurrentRound();
    const option = round.options[index];
    if (!option) return;

    const prevSafety = this.safety;
    const prevQuality = this.quality;
    this.safety = Math.max(5, Math.min(100, prevSafety + option.safetyDelta));
    this.quality = Math.max(5, Math.min(100, prevQuality + option.qualityDelta));
    this.currentExpression = option.teammateExpression;
    if (option.secondaryExpression !== undefined) {
      this.secondaryExpression = option.secondaryExpression;
    }

    if (option.tone === 'balanced') {
      this.score += 150 + Math.round((this.safety + this.quality) * 0.5);
      if (option.sbiSnippet) {
        this.sbiParts.push(option.sbiSnippet);
      }
      if (option.workflowPatch) {
        this.currentWorkflowItems = option.workflowPatch.map((i) => ({ ...i }));
      }
      this.emit('sfx', 'good');
      if (this.safety >= 80 && this.quality >= 80) {
        this.emit('celebrate', 22);
      }
    } else {
      this.emit('sfx', 'warn');
    }

    this.roundFeedback = {
      option,
      canRetry: option.tone !== 'balanced',
    };
    this.persist();
    this.emit('change');
  }

  public retryRound(): void {
    if (!this.roundFeedback) return;
    const option = this.roundFeedback.option;
    // Restore gauges to pre-mistake values so the player can cleanly try the balanced approach
    this.safety = Math.max(5, Math.min(100, this.safety - option.safetyDelta));
    this.quality = Math.max(5, Math.min(100, this.quality - option.qualityDelta));
    const round = this.getCurrentRound();
    this.currentExpression = round.initialExpression;
    this.secondaryExpression = round.secondarySpeaker?.initialExpression ?? 0;
    this.roundFeedback = null;
    this.emit('sfx', 'select');
    this.emit('change');
  }

  public advanceRound(): void {
    if (!this.roundFeedback) return;
    const level = this.getCurrentLevel();
    this.roundFeedback = null;

    if (this.roundIndex + 1 < level.rounds.length) {
      this.roundIndex += 1;
      const nextRound = level.rounds[this.roundIndex];
      this.currentExpression = nextRound.initialExpression;
      this.secondaryExpression = nextRound.secondarySpeaker?.initialExpression ?? 0;
      this.emit('sfx', 'step');
      this.emit('change');
      return;
    }

    // Level complete! Unlock next level & award Trust Trophy milestone banner
    if (!this.save.completedLevels.includes(level.id)) {
      this.save.completedLevels.push(level.id);
    }
    if (!this.save.trophiesEarned.includes(level.id)) {
      this.save.trophiesEarned.push(level.id);
    }
    const nextLevelId = level.id + 1;
    if (
      LEVELS.some((l) => l.id === nextLevelId) &&
      !this.save.unlockedLevels.includes(nextLevelId)
    ) {
      this.save.unlockedLevels.push(nextLevelId);
    }

    const isGrandVictory = level.id === LEVELS[LEVELS.length - 1].id;
    this.milestoneBanner = {
      levelId: level.id,
      trophyTitle: level.trophyTitle,
      subtitle: isGrandVictory
        ? 'All 3 Leadership Scenarios Mastered!'
        : `Level ${level.id} Mastered • Level ${nextLevelId} Unlocked!`,
      takeaway: level.trophyTakeaway,
      safety: this.safety,
      quality: this.quality,
      score: this.score,
      isGrandVictory,
    };
    this.persist();
    this.emit('sfx', 'trophy');
    this.emit('celebrate', 68);
    this.emit('change');
  }

  public dismissMilestone(goNext = true): void {
    if (!this.milestoneBanner) return;
    const finishedId = this.milestoneBanner.levelId;
    const isGrand = this.milestoneBanner.isGrandVictory;
    this.milestoneBanner = null;

    if (goNext && !isGrand) {
      const nextId = finishedId + 1;
      if (LEVELS.some((l) => l.id === nextId)) {
        this.startLevel(nextId);
        return;
      }
    }

    if (isGrand && goNext) {
      this.screen = 'victory';
      this.emit('sfx', 'trophy');
      this.emit('celebrate', 60);
      this.emit('change');
      return;
    }

    this.openLevelSelect();
  }

  public getConceptData() {
    return this.activeConcept ? CONCEPT_POPUPS[this.activeConcept] : null;
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      levelId: this.levelId,
      roundIndex: this.roundIndex,
      safety: this.safety,
      quality: this.quality,
      tutorialStep: this.tutorialStep,
      tutorialDone: this.save.tutorialDone,
      unlockedLevels: [...this.save.unlockedLevels],
      completedLevels: [...this.save.completedLevels],
      trophiesEarned: [...this.save.trophiesEarned],
      activeConcept: this.activeConcept,
      showingMilestone: Boolean(this.milestoneBanner),
      glossaryOpen: this.glossaryOpen,
      muted: this.muted,
      paused: this.paused,
      lives: 3,
      player: { x: this.safety, y: this.quality },
    };
  }
}
