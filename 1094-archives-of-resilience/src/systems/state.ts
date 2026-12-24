import EventEmitter from 'eventemitter3';
import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import {
  HISTORICAL_NODES,
  TUTORIAL_STEPS,
  getNodeById,
} from '../data/archivesData';
import type {
  CuratorSaveData,
  EraId,
  GameStateSnapshot,
  NodeId,
  WizardId,
} from '../types';

const SAVE_KEY = 'archives_resilience_v1';

const DEFAULT_SAVE: CuratorSaveData = {
  schemaVersion: 1,
  unlockedNodes: ['west_africa_rice'],
  completedNodes: [],
  tutorialCompleted: false,
  seenWizards: [],
  preservationScore: 0,
};

const VALID_NODE_IDS = new Set<NodeId>(HISTORICAL_NODES.map((n) => n.id));
const VALID_WIZARDS = new Set<WizardId>([
  'hydrological',
  'textile_ledger',
  'curator_folio',
]);

export interface ExhibitionEvents {
  change: (snapshot: GameStateSnapshot) => void;
  nodeCompleted: (nodeId: NodeId, newlyUnlocked: NodeId[]) => void;
  openWizard: (wizardId: WizardId) => void;
  openInvestigation: (nodeId: NodeId) => void;
}

export class ExhibitionStore extends EventEmitter<ExhibitionEvents> {
  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private save: CuratorSaveData = structuredClone(DEFAULT_SAVE);
  private activeEra: EraId = 'all';
  private selectedNode: NodeId | null = null;
  private hoveredNode: NodeId | null = null;
  private tutorialActive = false;
  private tutorialStep = 0;
  private modalOpen: 'none' | 'investigation' | 'wizard' | 'folio' | 'glossary' =
    'none';
  private hasExistingProgress = false;
  private unsubscribeAutoSave: (() => void) | null = null;

  async hydrate(): Promise<void> {
    const raw = await loadState<Partial<CuratorSaveData> | null>(SAVE_KEY, null);
    if (raw && typeof raw === 'object') {
      const unlocked = Array.isArray(raw.unlockedNodes)
        ? (raw.unlockedNodes.filter((id): id is NodeId =>
            VALID_NODE_IDS.has(id as NodeId)
          ) as NodeId[])
        : [...DEFAULT_SAVE.unlockedNodes];
      if (!unlocked.includes('west_africa_rice')) {
        unlocked.unshift('west_africa_rice');
      }
      const completed = Array.isArray(raw.completedNodes)
        ? (raw.completedNodes.filter((id): id is NodeId =>
            VALID_NODE_IDS.has(id as NodeId)
          ) as NodeId[])
        : [];
      const seenWizards = Array.isArray(raw.seenWizards)
        ? (raw.seenWizards.filter((id): id is WizardId =>
            VALID_WIZARDS.has(id as WizardId)
          ) as WizardId[])
        : [];

      this.save = {
        schemaVersion: 1,
        unlockedNodes: Array.from(new Set(unlocked)),
        completedNodes: Array.from(new Set(completed)),
        tutorialCompleted: Boolean(raw.tutorialCompleted),
        seenWizards: Array.from(new Set(seenWizards)),
        preservationScore: Number.isFinite(raw.preservationScore)
          ? Number(raw.preservationScore)
          : completed.length * 100,
      };
      this.hasExistingProgress =
        this.save.completedNodes.length > 0 || this.save.tutorialCompleted;
    }

    this.unsubscribeAutoSave = registerAutoSave(() => this.save, {
      intervalMs: 12000,
      key: SAVE_KEY,
    });
    this.emitChange();
  }

  getHasExistingProgress(): boolean {
    return this.hasExistingProgress;
  }

  getSave(): Readonly<CuratorSaveData> {
    return this.save;
  }

  isUnlocked(id: NodeId): boolean {
    return this.save.unlockedNodes.includes(id);
  }

  isCompleted(id: NodeId): boolean {
    return this.save.completedNodes.includes(id);
  }

  hasSeenWizard(id: WizardId): boolean {
    return this.save.seenWizards.includes(id);
  }

  markWizardSeen(id: WizardId): void {
    if (!this.save.seenWizards.includes(id)) {
      this.save.seenWizards.push(id);
      void saveState(SAVE_KEY, this.save);
    }
  }

  startExhibition(): void {
    this.screen = 'playing';
    if (!this.save.tutorialCompleted) {
      this.tutorialActive = true;
      this.tutorialStep = 0;
    } else {
      this.tutorialActive = false;
    }
    this.emitChange();
  }

  async resetArchive(): Promise<void> {
    await deleteState(SAVE_KEY);
    this.save = structuredClone(DEFAULT_SAVE);
    this.hasExistingProgress = false;
    this.activeEra = 'all';
    this.selectedNode = null;
    this.hoveredNode = null;
    this.modalOpen = 'none';
    this.screen = 'playing';
    this.tutorialActive = true;
    this.tutorialStep = 0;
    this.emitChange();
  }

  setActiveEra(era: EraId): void {
    this.activeEra = era;
    this.emitChange();
  }

  setHoveredNode(id: NodeId | null): void {
    if (this.hoveredNode === id) return;
    this.hoveredNode = id;
    this.emitChange();
  }

  selectNode(id: NodeId | null): void {
    this.selectedNode = id;
    if (id && this.isUnlocked(id)) {
      if (this.tutorialActive && id === 'west_africa_rice') {
        this.completeTutorial();
      }
      this.modalOpen = 'investigation';
      this.emit('openInvestigation', id);
      const node = getNodeById(id);
      if (node.puzzleType === 'hydrological' && !this.hasSeenWizard('hydrological')) {
        this.markWizardSeen('hydrological');
        this.emit('openWizard', 'hydrological');
      } else if (
        node.puzzleType === 'textile_ledger' &&
        !this.hasSeenWizard('textile_ledger')
      ) {
        this.markWizardSeen('textile_ledger');
        this.emit('openWizard', 'textile_ledger');
      }
    }
    this.emitChange();
  }

  setModalOpen(
    modal: 'none' | 'investigation' | 'wizard' | 'folio' | 'glossary'
  ): void {
    this.modalOpen = modal;
    if (modal === 'none') {
      this.selectedNode = null;
    }
    this.emitChange();
  }

  advanceTutorial(): void {
    if (!this.tutorialActive) return;
    if (this.tutorialStep + 1 >= TUTORIAL_STEPS.length) {
      this.completeTutorial();
    } else {
      this.tutorialStep += 1;
      this.emitChange();
    }
  }

  replayTutorial(): void {
    this.tutorialActive = true;
    this.tutorialStep = 0;
    this.modalOpen = 'none';
    this.emitChange();
  }

  completeTutorial(): void {
    this.tutorialActive = false;
    this.save.tutorialCompleted = true;
    this.hasExistingProgress = true;
    void saveState(SAVE_KEY, this.save);
    this.emitChange();
  }

  completeNode(id: NodeId): NodeId[] {
    const node = getNodeById(id);
    const newlyUnlocked: NodeId[] = [];
    const wasFirstCompletion = this.save.completedNodes.length === 0;

    if (!this.save.completedNodes.includes(id)) {
      this.save.completedNodes.push(id);
      this.save.preservationScore += 150;
    }

    for (const target of node.unlocks) {
      if (!this.save.unlockedNodes.includes(target)) {
        this.save.unlockedNodes.push(target);
        newlyUnlocked.push(target);
      }
    }

    this.hasExistingProgress = true;
    void saveState(SAVE_KEY, this.save);
    this.emit('nodeCompleted', id, newlyUnlocked);

    if (wasFirstCompletion && !this.hasSeenWizard('curator_folio')) {
      this.markWizardSeen('curator_folio');
      this.emit('openWizard', 'curator_folio');
    }

    this.emitChange();
    return newlyUnlocked;
  }

  getCuratorRank(): string {
    const count = this.save.completedNodes.length;
    if (count >= HISTORICAL_NODES.length) return 'Master Exhibition Curator';
    if (count >= 4) return 'Senior Archivist';
    if (count >= 2) return 'Field Historian';
    if (count >= 1) return 'Associate Curator';
    return 'Curator Apprentice';
  }

  getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.save.preservationScore,
      lives: 3,
      preservedCount: this.save.completedNodes.length,
      totalNodes: HISTORICAL_NODES.length,
      activeEra: this.activeEra,
      selectedNode: this.selectedNode,
      hoveredNode: this.hoveredNode,
      tutorialActive: this.tutorialActive,
      tutorialStep: this.tutorialStep,
      modalOpen: this.modalOpen,
      player: {
        rank: this.getCuratorRank(),
        unlockedCount: this.save.unlockedNodes.length,
      },
    };
  }

  private emitChange(): void {
    this.emit('change', this.getSnapshot());
  }

  dispose(): void {
    this.unsubscribeAutoSave?.();
    this.unsubscribeAutoSave = null;
    this.removeAllListeners();
  }
}
