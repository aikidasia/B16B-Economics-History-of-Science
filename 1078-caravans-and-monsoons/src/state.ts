import EventEmitter from 'eventemitter3';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import {
  CARGOS,
  CONCEPT_POPUPS,
  findConnectedRoutes,
  getRouteById,
  GOLD_GOAL,
  HUBS,
  IDEAS,
  KNOWLEDGE_GOAL,
  MAX_SEASONS,
  SEASON_DURATION_SEC,
  STARTING_GOLD,
  VEHICLE_SPECS,
} from './data';
import {
  CargoId,
  ConceptId,
  DeliveryResult,
  DisruptionEvent,
  Expedition,
  GameSnapshot,
  HubId,
  IdeaId,
  MonsoonPhase,
  ScreenState,
  VehicleKind,
} from './types';

interface SavedRecords {
  highScore: number;
  bestGold: number;
  wins: number;
}

const DEFAULT_RECORDS: SavedRecords = {
  highScore: 0,
  bestGold: 0,
  wins: 0,
};

export interface DispatchPreview {
  cost: number;
  estimatedGold: number;
  estimatedProfit: number;
  travelTime: number;
  windStatus: 'with' | 'against' | 'steady';
  windLabel: string;
  units: number;
  matchQuality: 'ideal' | 'good' | 'poor';
  willSpreadIdea: IdeaId | null;
}

export class GameStateManager extends EventEmitter {
  public screen: ScreenState = 'title';
  public gold = STARTING_GOLD;
  public knowledge = 0;
  public season = 1;
  public seasonTimer = 0;
  public monsoon: MonsoonPhase = 'SW_SUMMER';
  public speed = 1; // 0 = paused, 1 = normal, 2 = fast
  public expeditions: Expedition[] = [];
  public unlockedIdeas: Set<IdeaId> = new Set();
  public hubIdeas: Record<HubId, Set<IdeaId>>;
  public activeDisruption: DisruptionEvent | null = null;
  public activeConcept: ConceptId | null = null;
  public seenConcepts: Set<ConceptId> = new Set();
  public selectedHubId: HubId | null = null;
  public tutorialStep = 0; // 0..3 active, 4 = done
  public endlessMode = false;
  public won = false;
  public totalDeliveries = 0;
  public records: SavedRecords = { ...DEFAULT_RECORDS };

  private nextExpId = 1;
  private dispatchedVehicles: Set<VehicleKind> = new Set();
  private modalPauseBackup = 1;
  private unsubscribeAutoSave: (() => void) | null = null;
  private rngSeed = 1337;

  constructor() {
    super();
    this.hubIdeas = this.createInitialHubIdeas();
  }

  private createInitialHubIdeas(): Record<HubId, Set<IdeaId>> {
    const map = {} as Record<HubId, Set<IdeaId>>;
    for (const id of Object.keys(HUBS) as HubId[]) {
      map[id] = new Set();
      const origin = HUBS[id].originIdea;
      if (origin) map[id].add(origin);
    }
    return map;
  }

  async initStorage(): Promise<void> {
    try {
      const saved = await loadState<SavedRecords>('caravans_records_v1', DEFAULT_RECORDS);
      if (saved && typeof saved === 'object') {
        this.records = {
          highScore: Number.isFinite(saved.highScore) ? saved.highScore : 0,
          bestGold: Number.isFinite(saved.bestGold) ? saved.bestGold : 0,
          wins: Number.isFinite(saved.wins) ? saved.wins : 0,
        };
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          caravans_records_v1: this.records,
        }),
        { intervalMs: 15000 }
      );
      this.emit('recordsLoaded', this.records);
    } catch {
      // Safe fallback when storage is unavailable
    }
  }

  dispose(): void {
    this.unsubscribeAutoSave?.();
    this.unsubscribeAutoSave = null;
  }

  private nextRand(): number {
    this.rngSeed = (this.rngSeed * 1664525 + 1013904223) >>> 0;
    return this.rngSeed / 0xffffffff;
  }

  startNewGame(): void {
    this.screen = 'playing';
    this.gold = STARTING_GOLD;
    this.knowledge = 0;
    this.season = 1;
    this.seasonTimer = 0;
    this.monsoon = 'SW_SUMMER';
    this.speed = 1;
    this.expeditions = [];
    this.unlockedIdeas = new Set();
    this.hubIdeas = this.createInitialHubIdeas();
    this.activeDisruption = null;
    this.activeConcept = null;
    this.seenConcepts = new Set();
    this.selectedHubId = null;
    this.tutorialStep = 0;
    this.endlessMode = false;
    this.won = false;
    this.totalDeliveries = 0;
    this.dispatchedVehicles = new Set();
    this.nextExpId = 1;
    this.emit('stateChange', this.getSnapshot());
    this.emit('gameStarted');
  }

  continueEndless(): void {
    this.endlessMode = true;
    this.screen = 'playing';
    this.speed = 1;
    this.emit('stateChange', this.getSnapshot());
  }

  selectHub(hubId: HubId | null): void {
    this.selectedHubId = hubId;
    if (hubId && this.tutorialStep === 0) {
      this.tutorialStep = 1;
    }
    this.emit('hubSelected', hubId);
    this.emit('stateChange', this.getSnapshot());
  }

  advanceTutorialTo(step: number): void {
    if (this.tutorialStep < step && this.tutorialStep < 4) {
      this.tutorialStep = step;
      this.emit('stateChange', this.getSnapshot());
    }
  }

  skipTutorial(): void {
    this.tutorialStep = 4;
    this.emit('stateChange', this.getSnapshot());
  }

  setSpeed(newSpeed: number): void {
    if (this.activeDisruption || this.activeConcept) return;
    this.speed = Math.max(0, Math.min(2, newSpeed));
    this.emit('stateChange', this.getSnapshot());
  }

  pause(): void {
    if (this.speed > 0) {
      this.modalPauseBackup = this.speed;
      this.speed = 0;
      this.emit('stateChange', this.getSnapshot());
    }
  }

  resume(): void {
    if (this.speed === 0 && !this.activeDisruption && !this.activeConcept) {
      this.speed = this.modalPauseBackup || 1;
      this.emit('stateChange', this.getSnapshot());
    }
  }

  getWindSpeedMultiplier(routeId: string, reverse: boolean): number {
    const route = getRouteById(routeId);
    if (!route || route.kind === 'overland') return 1.0;
    const compassBonus = this.unlockedIdeas.has('compass') ? 1.2 : 1.0;
    const isForwardFavorable = route.favorableMonsoonForward === this.monsoon;
    const sailingWithWind = reverse ? !isForwardFavorable : isForwardFavorable;
    return (sailingWithWind ? 1.7 : 0.42) * compassBonus;
  }

  previewDispatch(
    from: HubId,
    to: HubId,
    vehicle: VehicleKind,
    cargoId: CargoId
  ): DispatchPreview | null {
    const conn = findConnectedRoutes(from, vehicle).find((c) => c.to === to);
    if (!conn) return null;
    const spec = VEHICLE_SPECS[vehicle];
    const cargo = CARGOS[cargoId];
    const destHub = HUBS[to];

    const units = spec.capacity;
    const cost = spec.dispatchCost + cargo.costPerUnit * units;

    // Match bonus: Luxury shines on Caravan, Bulk shines on Dhow
    let matchMult = 1.0;
    let matchQuality: 'ideal' | 'good' | 'poor' = 'good';
    if (cargo.bestVehicle === vehicle) {
      matchMult = 1.25;
      matchQuality = 'ideal';
    } else if (cargo.bestVehicle === 'both') {
      matchMult = 1.1;
      matchQuality = 'good';
    } else {
      matchMult = 0.72;
      matchQuality = 'poor';
    }

    const demandMult = destHub.demands.includes(cargoId) ? 1.28 : 1.0;
    const paperBonus = vehicle === 'caravan' && this.unlockedIdeas.has('papermaking') ? 1.15 : 1.0;
    const numeralBonus = this.unlockedIdeas.has('numerals') ? 1.15 : 1.0;

    const estimatedGold = Math.round(
      cargo.baseValue * units * matchMult * demandMult * paperBonus * numeralBonus
    );

    const windMult = this.getWindSpeedMultiplier(conn.route.id, conn.reverse);
    const travelTime = Math.max(3.5, Math.round((conn.route.baseTime / windMult) * 10) / 10);

    let windStatus: 'with' | 'against' | 'steady' = 'steady';
    let windLabel = 'Steady Year-Round (Overland)';
    if (conn.route.kind === 'maritime') {
      const isForwardFavorable = conn.route.favorableMonsoonForward === this.monsoon;
      const withWind = conn.reverse ? !isForwardFavorable : isForwardFavorable;
      windStatus = withWind ? 'with' : 'against';
      windLabel = withWind ? 'WITH Monsoon Wind (Fast!)' : 'AGAINST Wind (Very Slow)';
    }

    const willSpreadIdea = this.pickIdeaToCarry(from, to);

    return {
      cost,
      estimatedGold,
      estimatedProfit: estimatedGold - cost,
      travelTime,
      windStatus,
      windLabel,
      units,
      matchQuality,
      willSpreadIdea,
    };
  }

  private pickIdeaToCarry(from: HubId, to: HubId): IdeaId | null {
    const fromIdeas = this.hubIdeas[from];
    const toIdeas = this.hubIdeas[to];
    for (const ideaId of fromIdeas) {
      if (!toIdeas.has(ideaId)) {
        return ideaId;
      }
    }
    return null;
  }

  dispatchExpedition(
    from: HubId,
    to: HubId,
    vehicle: VehicleKind,
    cargoId: CargoId
  ): boolean {
    if (this.screen !== 'playing') return false;
    const conn = findConnectedRoutes(from, vehicle).find((c) => c.to === to);
    if (!conn) return false;
    const preview = this.previewDispatch(from, to, vehicle, cargoId);
    if (!preview) return false;
    if (this.gold < preview.cost) return false;

    this.gold -= preview.cost;

    const exp: Expedition = {
      id: this.nextExpId++,
      vehicle,
      routeId: conn.route.id,
      from,
      to,
      reverse: conn.reverse,
      cargoId,
      units: preview.units,
      progress: 0,
      baseTime: conn.route.baseTime,
      delayTimer: 0,
      haltedByDisruption: false,
      disruptionChecked: false,
      carryingIdea: preview.willSpreadIdea,
    };

    this.expeditions.push(exp);
    this.dispatchedVehicles.add(vehicle);

    if (this.tutorialStep < 4) {
      this.tutorialStep = 4;
    }

    this.emit('expeditionDispatched', exp);
    this.emit('stateChange', this.getSnapshot());

    // Trigger Bulk vs. Luxury explanation once player tries both transport types
    if (this.dispatchedVehicles.size === 2 && !this.seenConcepts.has('bulk_vs_luxury')) {
      this.triggerConcept('bulk_vs_luxury');
    }

    return true;
  }

  triggerConcept(conceptId: ConceptId): void {
    if (this.seenConcepts.has(conceptId)) return;
    if (this.activeConcept || this.activeDisruption) return;
    this.seenConcepts.add(conceptId);
    this.activeConcept = conceptId;
    if (this.speed > 0) {
      this.modalPauseBackup = this.speed;
      this.speed = 0;
    }
    this.emit('conceptTriggered', CONCEPT_POPUPS[conceptId]);
    this.emit('stateChange', this.getSnapshot());
  }

  dismissConcept(): void {
    if (!this.activeConcept) return;
    this.activeConcept = null;
    if (!this.activeDisruption) {
      this.speed = this.modalPauseBackup || 1;
    }
    this.emit('conceptDismissed');
    this.emit('stateChange', this.getSnapshot());
  }

  resolveDisruption(choice: 'drop' | 'wait'): void {
    if (!this.activeDisruption) return;
    const d = this.activeDisruption;
    const exp = this.expeditions.find((e) => e.id === d.expeditionId);
    if (exp) {
      exp.haltedByDisruption = false;
      if (choice === 'drop') {
        exp.units = Math.max(1, Math.round(exp.units * (1 - d.dropFraction)));
      } else {
        const culinaryReduction = this.unlockedIdeas.has('culinary') ? 0.75 : 1.0;
        exp.delayTimer = d.delaySeconds * culinaryReduction;
      }
    }
    this.activeDisruption = null;
    if (!this.activeConcept) {
      this.speed = this.modalPauseBackup || 1;
    }
    this.emit('disruptionResolved', { choice, expeditionId: d.expeditionId });
    this.emit('stateChange', this.getSnapshot());
  }

  step(dtSeconds: number): void {
    if (this.screen !== 'playing') return;
    if (this.speed <= 0 || this.activeDisruption || this.activeConcept) return;

    const simDt = dtSeconds * this.speed;

    // Advance season clock
    this.seasonTimer += simDt;
    if (this.seasonTimer >= SEASON_DURATION_SEC) {
      this.seasonTimer -= SEASON_DURATION_SEC;
      this.advanceSeason();
      if (this.screen !== 'playing') return;
    }

    // Advance expeditions
    const completed: Expedition[] = [];
    for (const exp of this.expeditions) {
      if (exp.haltedByDisruption) continue;
      if (exp.delayTimer > 0) {
        exp.delayTimer = Math.max(0, exp.delayTimer - simDt);
        continue;
      }

      const windMult = this.getWindSpeedMultiplier(exp.routeId, exp.reverse);
      const effectiveDuration = exp.baseTime / windMult;
      exp.progress += simDt / effectiveDuration;

      // Chance for a realistic disruption near midpoint (after at least 1 delivery so Turn 1 feels joyful)
      if (
        !exp.disruptionChecked &&
        exp.progress >= 0.45 &&
        this.totalDeliveries >= 1 &&
        !this.activeDisruption &&
        !this.activeConcept
      ) {
        exp.disruptionChecked = true;
        const chance = this.seenConcepts.has('disruption_intro') ? 0.22 : 0.48;
        if (this.nextRand() < chance) {
          this.spawnDisruption(exp);
          break;
        }
      }

      if (exp.progress >= 1) {
        completed.push(exp);
      }
    }

    for (const exp of completed) {
      this.completeExpedition(exp);
    }

    this.emit('tick', this.getSnapshot());
  }

  private spawnDisruption(exp: Expedition): void {
    exp.haltedByDisruption = true;
    const isLand = exp.vehicle === 'caravan';
    const roll = this.nextRand();
    let title: string;
    let description: string;
    if (isLand) {
      if (roll < 0.5) {
        title = 'Desert Sandstorm!';
        description = `Your camel caravan between ${HUBS[exp.from].name} and ${HUBS[exp.to].name} is caught in a howling Taklamakan sandstorm. Lighten the load to push through quickly, or shelter behind the dunes and wait it out?`;
      } else {
        title = 'Mountain Pass Bandit Toll!';
        description = `Raiders block the Silk Road pass toward ${HUBS[exp.to].name}. Hand over 35% of your cargo as a quick toll to keep moving, or take a longer, safer caravan detour?`;
      }
    } else {
      if (roll < 0.5) {
        title = 'Sudden Monsoon Squall!';
        description = `Dark storm clouds roll over the Indian Ocean near ${HUBS[exp.to].name}! Jettison some heavy deck cargo to outrun the squall, or drop anchor in a sheltered cove until the storm clears?`;
      } else {
        title = 'Calm Ocean Doldrums!';
        description = `The wind dies completely along the sea lane to ${HUBS[exp.to].name}. Lighten the dhow to row through the glassy waters, or wait patiently for the monsoon breeze to return?`;
      }
    }

    this.activeDisruption = {
      expeditionId: exp.id,
      title,
      description,
      vehicle: exp.vehicle,
      delaySeconds: 5.5,
      dropFraction: 0.35,
    };

    if (this.speed > 0) {
      this.modalPauseBackup = this.speed;
      this.speed = 0;
    }

    this.seenConcepts.add('disruption_intro');
    this.emit('disruptionTriggered', this.activeDisruption);
    this.emit('stateChange', this.getSnapshot());
  }

  private completeExpedition(exp: Expedition): void {
    this.expeditions = this.expeditions.filter((e) => e.id !== exp.id);
    this.totalDeliveries += 1;

    const cargo = CARGOS[exp.cargoId];
    const destHub = HUBS[exp.to];

    let matchMult = 1.0;
    if (cargo.bestVehicle === exp.vehicle) matchMult = 1.25;
    else if (cargo.bestVehicle === 'both') matchMult = 1.1;
    else matchMult = 0.72;

    const demandMult = destHub.demands.includes(exp.cargoId) ? 1.28 : 1.0;
    const paperBonus = exp.vehicle === 'caravan' && this.unlockedIdeas.has('papermaking') ? 1.15 : 1.0;
    const numeralBonus = this.unlockedIdeas.has('numerals') ? 1.15 : 1.0;

    const goldEarned = Math.round(
      cargo.baseValue * exp.units * matchMult * demandMult * paperBonus * numeralBonus
    );
    this.gold += goldEarned;

    // Knowledge & cultural exchange at hubs
    let knowledgeEarned = 10;
    let ideaUnlocked: IdeaId | null = null;

    if (exp.carryingIdea) {
      this.hubIdeas[exp.to].add(exp.carryingIdea);
      knowledgeEarned += 15;
      if (!this.unlockedIdeas.has(exp.carryingIdea)) {
        this.unlockedIdeas.add(exp.carryingIdea);
        ideaUnlocked = exp.carryingIdea;
        knowledgeEarned += 10;
      }
    }

    this.knowledge += knowledgeEarned;

    const result: DeliveryResult = {
      expeditionId: exp.id,
      hubId: exp.to,
      cargoId: exp.cargoId,
      vehicle: exp.vehicle,
      goldEarned,
      knowledgeEarned,
      ideaUnlocked,
    };

    this.emit('delivery', result);
    this.checkWinOrRecords();

    if (ideaUnlocked && !this.seenConcepts.has('caravanserai_spread')) {
      this.triggerConcept('caravanserai_spread');
    }

    this.emit('stateChange', this.getSnapshot());
  }

  private advanceSeason(): void {
    this.season += 1;
    this.monsoon = this.monsoon === 'SW_SUMMER' ? 'NE_WINTER' : 'SW_SUMMER';
    this.emit('monsoonShifted', this.monsoon);

    if (!this.seenConcepts.has('monsoon_shift')) {
      this.triggerConcept('monsoon_shift');
    }

    if (!this.endlessMode && this.season > MAX_SEASONS) {
      this.screen = 'gameover';
      this.won = this.gold >= GOLD_GOAL && this.knowledge >= KNOWLEDGE_GOAL;
      this.saveRecords();
      this.emit('gameOver', { won: this.won, snapshot: this.getSnapshot() });
    }

    this.emit('stateChange', this.getSnapshot());
  }

  private checkWinOrRecords(): void {
    const score = this.computeScore();
    if (score > this.records.highScore || this.gold > this.records.bestGold) {
      this.records.highScore = Math.max(this.records.highScore, score);
      this.records.bestGold = Math.max(this.records.bestGold, this.gold);
      this.saveRecords();
    }

    if (!this.endlessMode && !this.won && this.gold >= GOLD_GOAL && this.knowledge >= KNOWLEDGE_GOAL) {
      this.won = true;
      this.records.wins += 1;
      this.screen = 'gameover';
      this.speed = 0;
      this.saveRecords();
      this.emit('gameOver', { won: true, snapshot: this.getSnapshot() });
    }
  }

  private saveRecords(): void {
    saveState('caravans_records_v1', this.records).catch(() => {});
  }

  computeScore(): number {
    return this.gold + this.knowledge * 15 + this.unlockedIdeas.size * 250;
  }

  getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      score: this.computeScore(),
      gold: this.gold,
      goldGoal: GOLD_GOAL,
      knowledge: this.knowledge,
      knowledgeGoal: KNOWLEDGE_GOAL,
      season: Math.min(this.season, this.endlessMode ? this.season : MAX_SEASONS),
      maxSeasons: MAX_SEASONS,
      seasonProgress: Math.min(1, this.seasonTimer / SEASON_DURATION_SEC),
      monsoon: this.monsoon,
      speed: this.speed,
      expeditionsCount: this.expeditions.length,
      unlockedIdeas: Array.from(this.unlockedIdeas),
      selectedHubId: this.selectedHubId,
      tutorialStep: this.tutorialStep,
      endlessMode: this.endlessMode,
      won: this.won,
      totalDeliveries: this.totalDeliveries,
      lives: 1,
      player: {
        hub: this.selectedHubId,
        gold: this.gold,
        knowledge: this.knowledge,
      },
    };
  }
}
