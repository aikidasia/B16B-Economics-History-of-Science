import EventEmitter from 'eventemitter3';
import { loadState, saveState, deleteState, registerAutoSave } from '@pillowfort/web-kit/platform';
import {
  GameScreen,
  GameStateSnapshot,
  MarketSlice,
  PersistedSave,
  SectorId,
  SectorRuntimeState
} from './types';
import { SECTORS, MERGER_CASES } from './data/sectors';
import { CONCEPTS, TUTORIAL_STEPS } from './data/concepts';
import { sound } from './audio';

const SAVE_KEY = 'market_matrix_save_v1';

const DEFAULT_SAVE: PersistedSave = {
  schemaVersion: 1,
  currentSector: 1,
  unlockedSectors: [1],
  clearedSectors: [],
  funds: 1000,
  score: 0,
  seenConcepts: [],
  tutorialDone: false
};

export interface AdvisorState {
  tone: 'info' | 'good' | 'warn' | 'bad';
  title: string;
  text: string;
}

export class MarketSimulation extends EventEmitter {
  public screen: GameScreen = 'title';
  public paused = false;
  public hasSavedProgress = false;

  public currentSector: SectorId = 1;
  public unlockedSectors: SectorId[] = [1];
  public clearedSectors: SectorId[] = [];
  public funds = 1000;
  public score = 0;

  public seenConcepts: Set<string> = new Set();
  public tutorialDone = false;
  public tutorialStep: number | null = null;
  public activeConceptId: string | null = null;
  public glossaryOpen = false;
  public sectorClearedModal: SectorId | null = null;

  public marketFreezeRemaining = 0;
  public advisor: AdvisorState = {
    tone: 'info',
    title: 'Policy Desk Briefing',
    text: 'Click any cell in the 2×2 payoff matrix to analyze how firms react.'
  };

  public runtime: Record<SectorId, SectorRuntimeState>;
  private stopAutoSave: (() => void) | null = null;

  constructor() {
    super();
    this.runtime = this.createInitialRuntime();
  }

  private createInitialRuntime(): Record<SectorId, SectorRuntimeState> {
    return {
      1: {
        mysterySolved: true,
        nashFound: false,
        selectedCellId: null,
        farmerTestPrice: 4.0,
        cartelTested: false,
        fairRulingIssued: false,
        waterPriceCap: 7.5,
        pipeUpgradeGrant: false,
        mergerIndex: 0,
        checkedIds: [],
        resolvedMergers: []
      },
      2: {
        mysterySolved: false,
        nashFound: false,
        selectedCellId: null,
        farmerTestPrice: 4.0,
        cartelTested: false,
        fairRulingIssued: false,
        waterPriceCap: 7.5,
        pipeUpgradeGrant: false,
        mergerIndex: 0,
        checkedIds: [],
        resolvedMergers: []
      },
      3: {
        mysterySolved: true,
        nashFound: false,
        selectedCellId: null,
        farmerTestPrice: 4.0,
        cartelTested: false,
        fairRulingIssued: false,
        waterPriceCap: 7.5,
        pipeUpgradeGrant: false,
        mergerIndex: 0,
        checkedIds: [],
        resolvedMergers: []
      },
      4: {
        mysterySolved: true,
        nashFound: false,
        selectedCellId: null,
        farmerTestPrice: 4.0,
        cartelTested: false,
        fairRulingIssued: false,
        waterPriceCap: 7.5,
        pipeUpgradeGrant: false,
        mergerIndex: 0,
        checkedIds: [],
        resolvedMergers: []
      }
    };
  }

  async hydrateSave(): Promise<void> {
    const raw = await loadState<PersistedSave | null>(SAVE_KEY, null);
    if (raw && typeof raw === 'object' && Array.isArray(raw.unlockedSectors)) {
      this.hasSavedProgress = raw.clearedSectors.length > 0 || raw.score > 0;
      const validSector = (n: number): n is SectorId => n === 1 || n === 2 || n === 3 || n === 4;
      this.currentSector = validSector(raw.currentSector) ? raw.currentSector : 1;
      this.unlockedSectors = raw.unlockedSectors.filter(validSector);
      if (this.unlockedSectors.length === 0) this.unlockedSectors = [1];
      this.clearedSectors = Array.isArray(raw.clearedSectors)
        ? raw.clearedSectors.filter(validSector)
        : [];
      this.funds = Number.isFinite(raw.funds) ? Math.max(0, raw.funds) : DEFAULT_SAVE.funds;
      this.score = Number.isFinite(raw.score) ? Math.max(0, raw.score) : DEFAULT_SAVE.score;
      this.seenConcepts = new Set(Array.isArray(raw.seenConcepts) ? raw.seenConcepts : []);
      this.tutorialDone = Boolean(raw.tutorialDone);
    }

    this.stopAutoSave = registerAutoSave(() => this.buildSave(), {
      key: SAVE_KEY,
      intervalMs: 12000
    });
    this.emit('change');
  }

  private buildSave(): PersistedSave {
    return {
      schemaVersion: 1,
      currentSector: this.currentSector,
      unlockedSectors: [...this.unlockedSectors],
      clearedSectors: [...this.clearedSectors],
      funds: this.funds,
      score: this.score,
      seenConcepts: Array.from(this.seenConcepts),
      tutorialDone: this.tutorialDone
    };
  }

  private persist(): void {
    void saveState(SAVE_KEY, this.buildSave());
  }

  startNewGame(continueSaved = false): void {
    sound.unlockAndStartBgm();
    sound.play('click');

    if (!continueSaved) {
      this.currentSector = 1;
      this.unlockedSectors = [1];
      this.clearedSectors = [];
      this.funds = 1000;
      this.score = 0;
      this.seenConcepts.clear();
      this.tutorialDone = false;
      this.runtime = this.createInitialRuntime();
      void deleteState(SAVE_KEY);
    }

    this.screen = 'playing';
    this.marketFreezeRemaining = 0;
    this.glossaryOpen = false;
    this.sectorClearedModal = null;
    this.activeConceptId = null;

    if (!this.tutorialDone) {
      this.tutorialStep = 0;
    } else {
      this.tutorialStep = null;
      this.triggerConceptIfUnseen(SECTORS[this.currentSector].conceptId);
    }

    this.setDefaultAdvisor();
    this.emit('change');
  }

  nextTutorialStep(): void {
    sound.play('click');
    if (this.tutorialStep === null) return;
    if (this.tutorialStep + 1 < TUTORIAL_STEPS.length) {
      this.tutorialStep += 1;
    } else {
      this.finishTutorial();
      return;
    }
    this.emit('change');
  }

  finishTutorial(): void {
    sound.play('pass');
    this.tutorialStep = null;
    this.tutorialDone = true;
    this.persist();
    this.triggerConceptIfUnseen(SECTORS[this.currentSector].conceptId);
    this.emit('change');
  }

  triggerConceptIfUnseen(conceptId: string): void {
    if (!CONCEPTS[conceptId] || this.seenConcepts.has(conceptId)) return;
    this.seenConcepts.add(conceptId);
    this.activeConceptId = conceptId;
    sound.play('popup');
    this.persist();
    this.emit('change');
  }

  dismissModal(): void {
    if (this.tutorialStep !== null) {
      this.finishTutorial();
      return;
    }
    if (this.activeConceptId !== null) {
      sound.play('click');
      this.activeConceptId = null;
      this.emit('change');
      return;
    }
    if (this.glossaryOpen) {
      sound.play('click');
      this.glossaryOpen = false;
      this.emit('change');
      return;
    }
    if (this.sectorClearedModal !== null) {
      sound.play('click');
      const cleared = this.sectorClearedModal;
      this.sectorClearedModal = null;
      if (cleared < 4) {
        this.selectSector((cleared + 1) as SectorId);
      } else {
        this.screen = 'victory';
        this.emit('change');
      }
    }
  }

  toggleGlossary(): void {
    sound.play('click');
    this.glossaryOpen = !this.glossaryOpen;
    this.emit('change');
  }

  selectSector(id: SectorId): void {
    if (!this.unlockedSectors.includes(id)) return;
    sound.play('click');
    this.currentSector = id;
    this.sectorClearedModal = null;
    this.setDefaultAdvisor();
    this.triggerConceptIfUnseen(SECTORS[id].conceptId);
    this.persist();
    this.emit('change');
  }

  private setDefaultAdvisor(): void {
    const sec = SECTORS[this.currentSector];
    this.advisor = {
      tone: 'info',
      title: `${sec.title} Briefing`,
      text: `Reach Consumer Surplus ≥ ${sec.targetSurplus}% and R&D ≥ ${sec.targetRd}% to clear this sector.`
    };
  }

  isFrozen(): boolean {
    return this.marketFreezeRemaining > 0;
  }

  step(dt: number): void {
    if (this.paused || this.screen !== 'playing') return;
    if (this.marketFreezeRemaining > 0) {
      this.marketFreezeRemaining = Math.max(0, this.marketFreezeRemaining - dt);
      if (this.marketFreezeRemaining === 0) {
        this.advisor = {
          tone: 'info',
          title: 'Market Freeze Lifted',
          text: 'Trading has resumed. Review the Antitrust Checklist carefully before ruling!'
        };
      }
      this.emit('tick');
    }
  }

  // ---------- Matrix & Policy Actions ----------

  selectMatrixCell(cellId: string): void {
    if (this.isFrozen() || this.screen !== 'playing') return;
    const sec = SECTORS[this.currentSector];
    const rt = this.runtime[this.currentSector];
    const cell = sec.cells.find((c) => c.id === cellId);
    if (!cell) return;

    if (cell.isMystery && !rt.mysterySolved) {
      sound.play('click');
      this.advisor = {
        tone: 'warn',
        title: 'Fill Missing Cell First',
        text: 'Use the buttons below the matrix to calculate the missing payoff before locking in this cell.'
      };
      this.emit('change');
      return;
    }

    rt.selectedCellId = cellId;

    if (cell.isNash) {
      if (!rt.nashFound) {
        rt.nashFound = true;
        this.score += 120;
        sound.play('nash');
        this.emit('burst', '#22c55e');
        if (this.currentSector === 2) {
          this.triggerConceptIfUnseen('nash_equilibrium');
        }
      } else {
        sound.play('click');
      }
      this.advisor = {
        tone: 'good',
        title: 'Nash Equilibrium Confirmed!',
        text: cell.advisorHint
      };
    } else {
      sound.play('click');
      this.advisor = {
        tone: cell.payoffA <= 0 ? 'warn' : 'info',
        title: 'Outcome Inspected',
        text: cell.advisorHint
      };
    }

    this.checkSectorCleared();
    this.emit('change');
  }

  answerMystery(optionIndex: number): void {
    if (this.isFrozen() || this.screen !== 'playing') return;
    const sec = SECTORS[this.currentSector];
    const rt = this.runtime[this.currentSector];
    const opt = sec.mysteryOptions?.[optionIndex];
    if (!opt || rt.mysterySolved) return;

    if (opt.correct) {
      rt.mysterySolved = true;
      this.score += 100;
      sound.play('pass');
      this.emit('burst', '#38bdf8');
      this.advisor = {
        tone: 'good',
        title: 'Payoff Matrix Completed!',
        text: opt.feedback
      };
    } else {
      sound.play('fail');
      this.advisor = {
        tone: 'warn',
        title: 'Check the Incentive Again',
        text: opt.feedback
      };
    }
    this.emit('change');
  }

  // Sector 1: Farmer price test slider
  setFarmerTestPrice(price: number): void {
    if (this.isFrozen() || this.currentSector !== 1) return;
    const rt = this.runtime[1];
    rt.farmerTestPrice = Math.round(price * 10) / 10;
    sound.play('slider');

    if (rt.farmerTestPrice > 4.2) {
      this.triggerConceptIfUnseen('marginal_cost');
      this.advisor = {
        tone: 'warn',
        title: `Price Hike Test ($${rt.farmerTestPrice.toFixed(2)})`,
        text: 'Shoppers immediately walk to rival stalls selling apples at $4.00! Watch Valley Farm’s market share shrink in the pie chart.'
      };
    } else {
      this.advisor = {
        tone: 'good',
        title: `Competitive Price ($${rt.farmerTestPrice.toFixed(2)})`,
        text: 'Pricing near the $3.50 marginal cost keeps Valley Farm bustling and Consumer Surplus high!'
      };
    }

    this.checkSectorCleared();
    this.emit('change');
  }

  // Sector 2: Cartel simulator & Fair-Competition ruling
  testCartelDeal(): void {
    if (this.isFrozen() || this.currentSector !== 2) return;
    const rt = this.runtime[2];
    rt.cartelTested = true;
    rt.selectedCellId = '0-0';
    sound.play('fail');
    this.advisor = {
      tone: 'warn',
      title: 'Cartel Instability!',
      text: 'Both brands tried fixing prices at $3, crushing Consumer Surplus—and each rival is immediately tempted to undercut for $110M!'
    };
    this.emit('change');
  }

  issueFairCompetitionRuling(): void {
    if (this.isFrozen() || this.currentSector !== 2) return;
    const rt = this.runtime[2];
    if (!rt.nashFound) {
      sound.play('fail');
      this.advisor = {
        tone: 'warn',
        title: 'Locate Nash Equilibrium First',
        text: 'Complete the missing payoff and click the Nash Equilibrium cell (Undercut, Undercut) before issuing your competition ruling.'
      };
      this.emit('change');
      return;
    }
    rt.fairRulingIssued = true;
    this.score += 120;
    sound.play('pass');
    this.emit('burst', '#22c55e');
    this.advisor = {
      tone: 'good',
      title: 'Anti-Cartel Ruling Enforced!',
      text: 'Secret price-fixing is banned. FizzCo and PopStar compete on price and new flavors, lifting both Consumer Surplus and R&D!'
    };
    this.checkSectorCleared();
    this.emit('change');
  }

  // Sector 3: Public Utility Price Cap & Pipe Upgrade Grant
  setWaterPriceCap(cap: number): void {
    if (this.isFrozen() || this.currentSector !== 3) return;
    const rt = this.runtime[3];
    rt.waterPriceCap = Math.round(cap * 2) / 2;
    sound.play('slider');

    if (rt.waterPriceCap < 3.5) {
      this.advisor = {
        tone: 'warn',
        title: `Price Cap Too Low ($${rt.waterPriceCap.toFixed(2)})`,
        text: 'Families love cheap water, but Metro Water cannot afford to repair aging pipes—R&D & maintenance drop!'
      };
    } else if (rt.waterPriceCap > 5.5) {
      this.advisor = {
        tone: 'warn',
        title: `Price Cap Too High ($${rt.waterPriceCap.toFixed(2)})`,
        text: 'Monopoly markup! Metro Water earns big profits, but household water bills hurt Consumer Surplus.'
      };
    } else {
      this.advisor = {
        tone: 'good',
        title: `Fair Public Rate ($${rt.waterPriceCap.toFixed(2)})`,
        text: 'Balanced regulation! Water bills stay affordable while Metro Water funds clean-pipe maintenance.'
      };
    }

    this.checkSectorCleared();
    this.emit('change');
  }

  togglePipeUpgradeGrant(): void {
    if (this.isFrozen() || this.currentSector !== 3) return;
    const rt = this.runtime[3];
    rt.pipeUpgradeGrant = !rt.pipeUpgradeGrant;
    sound.play('click');
    this.advisor = {
      tone: rt.pipeUpgradeGrant ? 'good' : 'info',
      title: rt.pipeUpgradeGrant ? 'Smart-Sensor Pipe Grant Active' : 'Pipe Grant Paused',
      text: rt.pipeUpgradeGrant
        ? 'Targeting a small innovation bonus rewards Metro Water for cutting leaks (+14% R&D).'
        : 'Relying solely on rate revenue for pipe upgrades.'
    };
    this.checkSectorCleared();
    this.emit('change');
  }

  // Sector 4: Antitrust Merger Review
  toggleChecklistItem(checkId: string): void {
    if (this.isFrozen() || this.currentSector !== 4) return;
    const rt = this.runtime[4];
    const idx = rt.checkedIds.indexOf(checkId);
    if (idx >= 0) {
      rt.checkedIds.splice(idx, 1);
    } else {
      rt.checkedIds.push(checkId);
    }
    sound.play('click');
    this.emit('change');
  }

  submitMergerDecision(decision: 'block' | 'approve'): void {
    if (this.isFrozen() || this.currentSector !== 4) return;
    const rt = this.runtime[4];
    const mCase = MERGER_CASES[rt.mergerIndex];
    if (!mCase || rt.resolvedMergers.includes(mCase.id)) return;

    const allChecked = mCase.checklist.every((c) => rt.checkedIds.includes(c.id));
    if (!allChecked) {
      sound.play('fail');
      this.advisor = {
        tone: 'warn',
        title: 'Complete the Antitrust Checklist',
        text: 'Inspect all 3 Antitrust Checklist factors (Market Share, Consumer Surplus, R&D) before issuing a binding ruling.'
      };
      this.emit('change');
      return;
    }

    if (decision === mCase.correctDecision) {
      rt.resolvedMergers.push(mCase.id);
      this.score += 200;
      sound.play('pass');
      this.emit('burst', '#22c55e');
      this.advisor = {
        tone: 'good',
        title: 'Antitrust Ruling Upheld!',
        text: mCase.passFeedback
      };
      if (rt.mergerIndex + 1 < MERGER_CASES.length) {
        rt.mergerIndex += 1;
        rt.checkedIds = [];
      }
      this.checkSectorCleared();
    } else {
      // Penalty: lose accumulated funds + temporary market freeze cooldown
      this.funds = Math.max(0, this.funds - 300);
      this.marketFreezeRemaining = 5.0;
      sound.play('fail');
      this.advisor = {
        tone: 'bad',
        title: 'Antitrust Review Failed! (-$300M)',
        text: mCase.failFeedback
      };

      if (this.funds <= 0) {
        this.screen = 'gameover';
      }
      this.persist();
    }

    this.emit('change');
  }

  // ---------- Computed Metrics ----------

  getMetrics(): { surplus: number; rd: number; slices: MarketSlice[]; hhi: number } {
    const sec = SECTORS[this.currentSector];
    const rt = this.runtime[this.currentSector];
    let surplus = sec.baseSurplus;
    let rd = sec.baseRd;
    let slices: MarketSlice[] = sec.baseSlices.map((s) => ({ ...s }));

    const selectedCell = sec.cells.find((c) => c.id === rt.selectedCellId);
    if (selectedCell) {
      surplus += selectedCell.surplusDelta;
      rd += selectedCell.rdDelta;
    }

    if (this.currentSector === 1) {
      if (rt.farmerTestPrice <= 4.1) {
        surplus += 4;
        rd += 4;
      } else {
        const over = rt.farmerTestPrice - 4.0;
        const valleyShare = Math.max(1, Math.round(15 - over * 7));
        const diff = 15 - valleyShare;
        slices[0].share = valleyShare;
        slices[4].share += diff;
        surplus -= Math.round(over * 4);
      }
    } else if (this.currentSector === 2) {
      if (rt.selectedCellId === '0-1') {
        slices = [
          { name: 'FizzCo', share: 15, color: '#38bdf8' },
          { name: 'PopStar', share: 80, color: '#f59e0b' },
          { name: 'Craft Sodas', share: 5, color: '#22c55e' }
        ];
      } else if (rt.selectedCellId === '1-0') {
        slices = [
          { name: 'FizzCo', share: 80, color: '#38bdf8' },
          { name: 'PopStar', share: 15, color: '#f59e0b' },
          { name: 'Craft Sodas', share: 5, color: '#22c55e' }
        ];
      }
      if (rt.fairRulingIssued) {
        surplus += 14;
        rd += 10;
        slices = [
          { name: 'FizzCo', share: 42, color: '#38bdf8' },
          { name: 'PopStar', share: 42, color: '#f59e0b' },
          { name: 'Craft Sodas', share: 16, color: '#22c55e' }
        ];
      }
    } else if (this.currentSector === 3) {
      // Water price cap from $2.0 to $9.0; sweet spot $4.0-$5.0
      surplus = Math.round(105 - (rt.waterPriceCap - 2.0) * 11) + (rt.nashFound ? 6 : 0);
      rd = Math.round(32 + (rt.waterPriceCap - 2.0) * 12) + (rt.pipeUpgradeGrant ? 14 : 0);
    } else if (this.currentSector === 4) {
      const mCase = MERGER_CASES[rt.mergerIndex];
      if (mCase) {
        const previewMerged = rt.checkedIds.length > 0 && !rt.resolvedMergers.includes(mCase.id);
        slices = (previewMerged ? mCase.afterSlices : mCase.beforeSlices).map((s) => ({ ...s }));
      }
      for (const solvedId of rt.resolvedMergers) {
        const mc = MERGER_CASES.find((c) => c.id === solvedId);
        if (mc) {
          surplus += mc.surplusGain;
          rd += mc.rdGain;
        }
      }
    }

    surplus = Math.max(0, Math.min(100, surplus));
    rd = Math.max(0, Math.min(100, rd));

    // Herfindahl-Hirschman Index (0 - 10,000), dividing grouped small-firm slices across their count
    const hhi = Math.round(
      slices.reduce((sum, s) => {
        const count = s.aggregateCount && s.aggregateCount > 1 ? s.aggregateCount : 1;
        const perFirm = s.share / count;
        return sum + count * perFirm * perFirm;
      }, 0)
    );
    return { surplus, rd, slices, hhi };
  }

  private checkSectorCleared(): void {
    const id = this.currentSector;
    if (this.clearedSectors.includes(id)) return;

    const sec = SECTORS[id];
    const rt = this.runtime[id];
    const { surplus, rd } = this.getMetrics();

    const meetsGoals = surplus >= sec.targetSurplus && rd >= sec.targetRd && rt.nashFound;
    const extraMet =
      id === 4 ? rt.resolvedMergers.length === MERGER_CASES.length : true;

    if (meetsGoals && extraMet) {
      this.clearedSectors.push(id);
      this.funds += sec.rewardFunds;
      this.score += sec.rewardScore;

      if (id < 4) {
        const nextId = (id + 1) as SectorId;
        if (!this.unlockedSectors.includes(nextId)) {
          this.unlockedSectors.push(nextId);
        }
      }

      this.sectorClearedModal = id;
      sound.play('unlock');
      this.emit('burst', '#22c55e');
      this.emit('burst', '#38bdf8');
      this.persist();
    }
  }

  getSnapshot(): GameStateSnapshot {
    const sec = SECTORS[this.currentSector];
    const { surplus, rd } = this.getMetrics();
    return {
      screen: this.screen,
      score: this.score,
      funds: this.funds,
      currentSector: this.currentSector,
      unlockedSectors: [...this.unlockedSectors],
      clearedSectors: [...this.clearedSectors],
      surplus,
      rd,
      targetSurplus: sec.targetSurplus,
      targetRd: sec.targetRd,
      marketFreezeRemaining: Math.round(this.marketFreezeRemaining * 10) / 10,
      tutorialStep: this.tutorialStep,
      activeConceptId: this.activeConceptId,
      player: {
        sector: this.currentSector,
        funds: this.funds,
        clearedCount: this.clearedSectors.length
      }
    };
  }

  dispose(): void {
    if (this.stopAutoSave) {
      this.stopAutoSave();
      this.stopAutoSave = null;
    }
  }
}
