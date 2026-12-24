import EventEmitter from 'eventemitter3';
import {
  RAIL_CORRIDORS,
  SHOWCASE_WORKS,
  getCityById,
  getCorridorById,
} from '../data/historicalData';
import type {
  CorridorProgress,
  ExplanationId,
  GameSnapshot,
  ScreenState,
  ShowcaseWork,
  TurnCorridorOutcome,
  TurnReport,
  TutorialStep,
} from '../types';

export interface GameEvents {
  stateChanged: (snapshot: GameSnapshot) => void;
  dispatchStarted: (report: TurnReport) => void;
  dispatchFinished: (report: TurnReport) => void;
  explanationTriggered: (id: ExplanationId) => void;
  workCurated: (work: ShowcaseWork) => void;
  victory: (snapshot: GameSnapshot) => void;
}

export class GameStateManager extends EventEmitter<GameEvents> {
  private screen: ScreenState = 'title';
  private turn = 1;
  private year = 1916;
  private score = 0;
  private trainCarsMax = 4;
  private inkMax = 3;
  private selectedCorridorId: string | null = null;
  private tutorialStep: TutorialStep = 'select_corridor';
  private dispatching = false;
  private victoryAcknowledged = false;
  private paused = false;
  private curatedWorks = new Set<string>();
  private seenExplanations = new Set<ExplanationId>();
  private explanationQueue: ExplanationId[] = [];
  private corridors: Record<string, CorridorProgress> = {};
  private pendingDispatchTimer = 0;
  private pendingReport: TurnReport | null = null;

  constructor() {
    super();
    this.initCorridors();
  }

  private initCorridors(): void {
    this.corridors = {};
    for (const c of RAIL_CORRIDORS) {
      this.corridors[c.id] = {
        corridorId: c.id,
        unlocked: c.unlockBranchesRequired === 0,
        progress: 0,
        branchEstablished: false,
        allocatedTrains: 0,
        allocatedInk: 0,
        lastShortfallMutualAid: false,
      };
    }
  }

  public startNewGame(skipTitle = true): void {
    this.screen = skipTitle ? 'playing' : 'title';
    this.turn = 1;
    this.year = 1916;
    this.score = 0;
    this.trainCarsMax = 4;
    this.inkMax = 3;
    this.selectedCorridorId = null;
    this.tutorialStep = 'select_corridor';
    this.dispatching = false;
    this.victoryAcknowledged = false;
    this.paused = false;
    this.curatedWorks.clear();
    this.seenExplanations.clear();
    this.explanationQueue = [];
    this.pendingDispatchTimer = 0;
    this.pendingReport = null;
    this.initCorridors();
    this.emitState();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public getAllocatedTrainsTotal(): number {
    return Object.values(this.corridors).reduce((s, c) => s + c.allocatedTrains, 0);
  }

  public getAllocatedInkTotal(): number {
    return Object.values(this.corridors).reduce((s, c) => s + c.allocatedInk, 0);
  }

  public getTrainCarsAvailable(): number {
    return Math.max(0, this.trainCarsMax - this.getAllocatedTrainsTotal());
  }

  public getInkAvailable(): number {
    return Math.max(0, this.inkMax - this.getAllocatedInkTotal());
  }

  public getBranchesEstablishedCount(): number {
    return Object.values(this.corridors).filter((c) => c.branchEstablished).length;
  }

  public getCuratableWorksCount(): number {
    const branches = this.getBranchesEstablishedCount();
    const inkAvail = this.getInkAvailable();
    return SHOWCASE_WORKS.filter(
      (w) =>
        !this.curatedWorks.has(w.id) &&
        branches >= w.requiredBranches &&
        inkAvail >= w.inkCost
    ).length;
  }

  public hasMoraleBoostPerk(): boolean {
    return SHOWCASE_WORKS.some(
      (w) => this.curatedWorks.has(w.id) && w.perkType === 'morale_boost'
    );
  }

  public getPassiveReachPerTurn(): number {
    let bonus = 0;
    for (const w of SHOWCASE_WORKS) {
      if (this.curatedWorks.has(w.id) && w.perkType === 'reach_per_turn') {
        bonus += w.id === 'migration_series' ? 35 : 25;
      }
    }
    return bonus;
  }

  public getSnapshot(): GameSnapshot {
    const corridorsCopy: Record<string, CorridorProgress> = {};
    for (const [k, v] of Object.entries(this.corridors)) {
      corridorsCopy[k] = { ...v };
    }
    const branches = this.getBranchesEstablishedCount();
    return {
      screen: this.screen,
      turn: this.turn,
      year: this.year,
      score: this.score,
      lives: Math.max(1, this.trainCarsMax),
      trainCarsMax: this.trainCarsMax,
      inkMax: this.inkMax,
      trainCarsAvailable: this.getTrainCarsAvailable(),
      inkAvailable: this.getInkAvailable(),
      branchesEstablished: branches,
      totalBranches: RAIL_CORRIDORS.length,
      curatedWorks: Array.from(this.curatedWorks),
      selectedCorridorId: this.selectedCorridorId,
      tutorialStep: this.tutorialStep,
      dispatching: this.dispatching,
      corridors: corridorsCopy,
      player: {
        role: 'Cultural-History Archivist',
        reach: this.score,
        branches,
      },
    };
  }

  private emitState(): void {
    this.emit('stateChanged', this.getSnapshot());
  }

  public selectCorridor(corridorId: string): boolean {
    const cp = this.corridors[corridorId];
    if (!cp || !cp.unlocked) return false;
    this.selectedCorridorId = corridorId;
    if (this.tutorialStep === 'select_corridor') {
      this.tutorialStep = 'allocate_resources';
    }
    this.emitState();
    return true;
  }

  public skipTutorial(): void {
    this.tutorialStep = 'done';
    if (!this.selectedCorridorId) {
      this.selectedCorridorId = RAIL_CORRIDORS[0].id;
    }
    this.emitState();
  }

  public adjustTrainAllocation(corridorId: string, delta: number): boolean {
    if (this.dispatching) return false;
    const cp = this.corridors[corridorId];
    if (!cp || !cp.unlocked) return false;
    if (delta > 0 && this.getTrainCarsAvailable() < delta) return false;
    if (delta < 0 && cp.allocatedTrains + delta < 0) return false;

    cp.allocatedTrains += delta;
    this.checkTutorialAllocationAdvance();
    this.emitState();
    return true;
  }

  public adjustInkAllocation(corridorId: string, delta: number): boolean {
    if (this.dispatching) return false;
    const cp = this.corridors[corridorId];
    if (!cp || !cp.unlocked) return false;
    if (delta > 0 && this.getInkAvailable() < delta) return false;
    if (delta < 0 && cp.allocatedInk + delta < 0) return false;

    cp.allocatedInk += delta;
    this.checkTutorialAllocationAdvance();
    this.emitState();
    return true;
  }

  private checkTutorialAllocationAdvance(): void {
    if (
      this.tutorialStep === 'allocate_resources' &&
      this.getAllocatedTrainsTotal() >= 1 &&
      this.getAllocatedInkTotal() >= 1
    ) {
      this.tutorialStep = 'dispatch_turn';
    }
  }

  public triggerShowcaseExplanationIfFirst(): void {
    this.queueExplanation('harlem_showcase');
    this.flushNextExplanation();
  }

  public curateWork(workId: string): boolean {
    if (this.dispatching) return false;
    const work = SHOWCASE_WORKS.find((w) => w.id === workId);
    if (!work || this.curatedWorks.has(workId)) return false;
    if (this.getBranchesEstablishedCount() < work.requiredBranches) return false;
    if (this.getInkAvailable() < work.inkCost) return false;

    // Spend available ink for this turn by reducing ink temporarily via a virtual allocation?
    // Even cleaner: deduct ink from current turn's unallocated pool by tracking spent ink, or simply allow curating if inkAvailable >= inkCost and immediately apply permanent upgrade!
    // Wait: if we want inkCost to feel meaningful, let's check if we need a turnInkSpent tracker.
    // Let's apply the perk immediately and record curation cleanly!
    this.curatedWorks.add(work.id);
    this.score += work.reachBonus;
    if (work.perkType === 'ink_cap') {
      this.inkMax += 1;
    } else if (work.perkType === 'train_cap') {
      this.trainCarsMax += 1;
    }

    this.emit('workCurated', work);
    this.emitState();
    return true;
  }

  public dispatchTurn(): TurnReport | null {
    if (this.screen !== 'playing' || this.dispatching) return null;

    // If player hasn't allocated anything yet on Turn 1, nudge or still allow Mutual Aid to demonstrate!
    const outcomes: TurnCorridorOutcome[] = [];
    let totalReachEarned = this.getPassiveReachPerTurn();
    const newlyUnlockedCorridors: string[] = [];
    let triggeredMutualAid = false;
    let triggeredNewBranch = false;

    const moraleMultiplier = this.hasMoraleBoostPerk() ? 1.2 : 1.0;

    for (const def of RAIL_CORRIDORS) {
      const cp = this.corridors[def.id];
      if (!cp.unlocked) continue;

      const destCity = getCityById(def.toCityId);
      const goal = destCity.milestoneGoal ?? 100;
      const reqTrains = destCity.baseTrainDemand ?? 2;
      const reqInk = destCity.baseInkDemand ?? 1;

      const trainsSent = cp.allocatedTrains;
      const inkSent = cp.allocatedInk;

      let progressAdded = 0;
      let mutualAidHelped = false;
      let mutualAidBonus = 0;
      let branchJustEstablished = false;
      let reachEarned = 0;

      if (!cp.branchEstablished) {
        // Base contribution from player resources
        const trainContrib = trainsSent * 18;
        const inkContrib = inkSent * 14;
        const synergyBonus = trainsSent > 0 && inkSent > 0 ? 10 : 0;
        let rawGain = trainContrib + inkContrib + synergyBonus;

        if (inkSent > 0) {
          rawGain = Math.round(rawGain * moraleMultiplier);
        }

        // Shortfall detection: if unlocked non-branch city got fewer trains or ink than demanded
        const trainShortfall = Math.max(0, reqTrains - trainsSent);
        const inkShortfall = Math.max(0, reqInk - inkSent);
        if (trainShortfall > 0 || inkShortfall > 0) {
          // Local Mutual-Aid groups step in to cover ~50% of the shortfall!
          mutualAidHelped = true;
          mutualAidBonus = Math.max(8, Math.round(trainShortfall * 7 + inkShortfall * 5));
          triggeredMutualAid = true;
        }

        cp.lastShortfallMutualAid = mutualAidHelped;
        progressAdded = rawGain + mutualAidBonus;
        cp.progress = Math.min(goal, cp.progress + progressAdded);

        reachEarned = Math.round(progressAdded * 2.2) + trainsSent * 10 + inkSent * 12;

        if (cp.progress >= goal) {
          cp.branchEstablished = true;
          branchJustEstablished = true;
          triggeredNewBranch = true;
          reachEarned += 150;

          // Apply City Branch permanent network reward
          if (destCity.branchRewardType === 'train') {
            this.trainCarsMax += 1;
          } else if (destCity.branchRewardType === 'ink') {
            this.inkMax += 1;
          } else if (destCity.branchRewardType === 'both') {
            this.trainCarsMax += 1;
            this.inkMax += 1;
          }
        }
      } else {
        // Already established branch still generates Cultural Reach when supported
        cp.lastShortfallMutualAid = false;
        if (trainsSent > 0 || inkSent > 0) {
          reachEarned = trainsSent * 25 + inkSent * 30;
        } else {
          reachEarned = 20; // thriving branch passive cultural reach
        }
      }

      totalReachEarned += reachEarned;

      outcomes.push({
        corridorId: def.id,
        cityName: destCity.name,
        trainsSent,
        inkSent,
        progressAdded,
        mutualAidHelped,
        mutualAidBonus,
        branchJustEstablished,
        reachEarned,
      });

      // Reset turn allocations after dispatching
      cp.allocatedTrains = 0;
      cp.allocatedInk = 0;
    }

    this.score += totalReachEarned;
    this.turn += 1;
    this.year = Math.min(1970, 1916 + (this.turn - 1) * 4);

    if (this.tutorialStep === 'dispatch_turn') {
      this.tutorialStep = 'done';
    }

    // Check newly unlocked corridors
    const branchesCount = this.getBranchesEstablishedCount();
    for (const def of RAIL_CORRIDORS) {
      const cp = this.corridors[def.id];
      if (!cp.unlocked) {
        const meetsBranches = branchesCount >= def.unlockBranchesRequired;
        const meetsFallback =
          def.unlockTurnFallback !== undefined && this.turn >= def.unlockTurnFallback;
        if (meetsBranches || meetsFallback) {
          cp.unlocked = true;
          newlyUnlockedCorridors.push(def.id);
        }
      }
    }

    const victoryReached =
      branchesCount >= RAIL_CORRIDORS.length && !this.victoryAcknowledged;

    if (triggeredNewBranch) {
      this.queueExplanation('city_branch');
    }
    if (triggeredMutualAid) {
      this.queueExplanation('mutual_aid');
    }
    if (branchesCount >= 1 && this.curatedWorks.size === 0) {
      this.queueExplanation('harlem_showcase');
    }

    const report: TurnReport = {
      turn: this.turn - 1,
      year: this.year,
      outcomes,
      totalReachEarned,
      newlyUnlockedCorridors,
      victoryReached,
    };

    this.dispatching = true;
    this.pendingReport = report;
    this.pendingDispatchTimer = 1.35; // seconds for train animation across corridors
    this.emit('dispatchStarted', report);
    this.emitState();
    return report;
  }

  public step(dtSeconds: number): void {
    if (this.paused || !this.dispatching) return;
    this.pendingDispatchTimer -= dtSeconds;
    if (this.pendingDispatchTimer <= 0) {
      this.finishDispatch();
    }
  }

  public finishDispatch(): void {
    if (!this.dispatching || !this.pendingReport) return;
    const report = this.pendingReport;
    this.dispatching = false;
    this.pendingReport = null;
    this.pendingDispatchTimer = 0;

    this.emit('dispatchFinished', report);

    if (report.victoryReached) {
      this.victoryAcknowledged = true;
      this.screen = 'gameover';
      this.emitState();
      this.emit('victory', this.getSnapshot());
      return;
    }

    this.emitState();
    this.flushNextExplanation();
  }

  public continueExploringAfterVictory(): void {
    this.screen = 'playing';
    this.emitState();
  }

  private queueExplanation(id: ExplanationId): void {
    if (this.seenExplanations.has(id)) return;
    if (!this.explanationQueue.includes(id)) {
      this.explanationQueue.push(id);
    }
  }

  public flushNextExplanation(): void {
    if (this.explanationQueue.length === 0) return;
    const next = this.explanationQueue.shift()!;
    this.seenExplanations.add(next);
    this.emit('explanationTriggered', next);
  }

  public getCorridorMeta(corridorId: string) {
    const def = getCorridorById(corridorId);
    const from = getCityById(def.fromCityId);
    const to = getCityById(def.toCityId);
    const state = this.corridors[corridorId];
    return { def, from, to, state };
  }
}
