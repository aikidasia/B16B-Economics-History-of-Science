import { ITEMS } from './data/items';
import { CONCEPTS, CULINARY_REMIXES, MISSIONS } from './data/missions';
import { REGION_ORDER, REGIONS } from './data/regions';
import {
  ActiveShipment,
  ConceptCard,
  ConceptId,
  CulinaryRemix,
  FloatingCallout,
  ItemId,
  MissionConfig,
  RegionId,
  RegionState,
  ScreenMode,
  SimSnapshot,
  TradeRoute,
  TutorialState,
} from './types';

export interface SimEvents {
  onSfx?: (kind: 'select' | 'launch' | 'arrive' | 'remix' | 'mission' | 'warning' | 'page') => void;
  onStateChange?: () => void;
}

export class AtlasSimulation {
  private screen: ScreenMode = 'title';
  private year = 1492;
  private score = 0;
  private paused = false;
  private speed: 1 | 2 = 1;
  private activeMissionIndex = 0;
  private completedMissions: string[] = [];
  private discoveredRemixes: string[] = [];
  private seenConcepts: ConceptId[] = [];
  private conceptQueue: ConceptId[] = [];
  private pendingConcept: ConceptCard | null = null;
  private latestRemix: CulinaryRemix | null = null;
  private remixTimer = 0;

  private selectedSource: RegionId | null = null;
  private selectedItem: ItemId | null = null;
  private hoveredRegion: RegionId | null = null;

  private tutorial: TutorialState = {
    active: true,
    step: 0,
    completed: false,
  };

  private regions: Record<RegionId, RegionState>;
  private routes: TradeRoute[] = [];
  private shipments: ActiveShipment[] = [];
  private callouts: FloatingCallout[] = [];
  private nextId = 1;
  private events: SimEvents;

  constructor(events: SimEvents = {}) {
    this.events = events;
    this.regions = this.createInitialRegions();
  }

  private createInitialRegions(): Record<RegionId, RegionState> {
    const map = {} as Record<RegionId, RegionState>;
    for (const id of REGION_ORDER) {
      const cfg = REGIONS[id];
      map[id] = {
        id,
        unlocked: cfg.initiallyUnlocked,
        populationM: cfg.initialPopM,
        targetPopulationM: cfg.initialPopM,
        caloricIndex: cfg.initialCalories,
        stress: 0,
        stressReason: null,
        items: [...cfg.nativeItems],
        receivedCounts: {},
        epidemicTriggered: false,
        recoveryBoost: 0,
      };
    }
    return map;
  }

  reset(startImmediately = true): void {
    this.screen = startImmediately ? 'playing' : 'title';
    this.year = 1492;
    this.score = 0;
    this.paused = false;
    this.speed = 1;
    this.activeMissionIndex = 0;
    this.completedMissions = [];
    this.discoveredRemixes = [];
    this.seenConcepts = [];
    this.conceptQueue = [];
    this.pendingConcept = null;
    this.latestRemix = null;
    this.remixTimer = 0;
    this.selectedSource = null;
    this.selectedItem = null;
    this.hoveredRegion = null;
    this.tutorial = { active: true, step: 0, completed: false };
    this.regions = this.createInitialRegions();
    this.routes = [];
    this.shipments = [];
    this.callouts = [];
    this.events.onStateChange?.();
  }

  start(): void {
    if (this.screen === 'title') {
      this.screen = 'playing';
      this.events.onSfx?.('select');
      this.events.onStateChange?.();
    }
  }

  continueSandbox(): void {
    if (this.screen === 'victory') {
      this.screen = 'playing';
      for (const id of REGION_ORDER) {
        this.regions[id].unlocked = true;
      }
      this.events.onSfx?.('select');
      this.events.onStateChange?.();
    }
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.events.onStateChange?.();
  }

  togglePause(): void {
    this.paused = !this.paused;
    this.events.onSfx?.('select');
    this.events.onStateChange?.();
  }

  toggleSpeed(): void {
    this.speed = this.speed === 1 ? 2 : 1;
    this.events.onSfx?.('select');
    this.events.onStateChange?.();
  }

  skipTutorial(): void {
    this.tutorial = { active: false, step: 3, completed: true };
    this.events.onSfx?.('page');
    this.events.onStateChange?.();
  }

  finishTutorialStep3(): void {
    if (this.tutorial.active && this.tutorial.step === 3) {
      this.tutorial = { active: false, step: 3, completed: true };
      this.events.onSfx?.('select');
      this.events.onStateChange?.();
    }
  }

  setHoveredRegion(regionId: RegionId | null): void {
    if (this.hoveredRegion !== regionId) {
      this.hoveredRegion = regionId;
    }
  }

  selectRegion(regionId: RegionId): void {
    if (this.screen !== 'playing') return;
    const reg = this.regions[regionId];
    if (!reg || !reg.unlocked) return;

    // If we already have a source and item selected, clicking a different region executes transfer!
    if (this.selectedSource && this.selectedItem && regionId !== this.selectedSource) {
      const ok = this.launchTransfer(this.selectedSource, regionId, this.selectedItem);
      if (ok) {
        return;
      }
    }

    this.selectedSource = regionId;
    this.selectedItem = null;
    this.events.onSfx?.('select');

    // Tutorial Step 0 -> 1 when player clicks Andes
    if (this.tutorial.active && this.tutorial.step === 0 && regionId === 'andes') {
      this.tutorial.step = 1;
    }
    this.events.onStateChange?.();
  }

  selectItem(itemId: ItemId): void {
    if (this.screen !== 'playing' || !this.selectedSource) return;
    const reg = this.regions[this.selectedSource];
    if (!reg.items.includes(itemId)) return;

    this.selectedItem = this.selectedItem === itemId ? null : itemId;
    this.events.onSfx?.('select');

    // Tutorial Step 1 -> 2 when player picks Potatoes
    if (
      this.tutorial.active &&
      this.tutorial.step === 1 &&
      this.selectedSource === 'andes' &&
      this.selectedItem === 'potatoes'
    ) {
      this.tutorial.step = 2;
    }
    this.events.onStateChange?.();
  }

  clearSelection(): void {
    this.selectedSource = null;
    this.selectedItem = null;
    this.events.onStateChange?.();
  }

  launchTransfer(from: RegionId, to: RegionId, item: ItemId): boolean {
    if (this.screen !== 'playing') return false;
    if (from === to) return false;
    const src = this.regions[from];
    const dst = this.regions[to];
    if (!src || !dst || !src.unlocked || !dst.unlocked) return false;
    if (!src.items.includes(item)) return false;

    // Avoid duplicate in-flight shipment of exact same item on same route
    const duplicateInFlight = this.shipments.some(
      (s) => s.from === from && s.to === to && s.item === item
    );
    if (duplicateInFlight) return false;

    const shipment: ActiveShipment = {
      id: `ship_${this.nextId++}`,
      from,
      to,
      item,
      progress: 0,
      duration: 2.1,
    };
    this.shipments.push(shipment);
    this.selectedItem = null;
    this.events.onSfx?.('launch');

    // Tutorial Step 2 -> 3 when player launches Andes -> Europe potatoes
    if (
      this.tutorial.active &&
      this.tutorial.step === 2 &&
      from === 'andes' &&
      to === 'europe' &&
      item === 'potatoes'
    ) {
      this.tutorial.step = 3;
    }

    this.events.onStateChange?.();
    return true;
  }

  dismissConceptModal(): void {
    if (!this.pendingConcept) return;
    this.pendingConcept = null;
    this.events.onSfx?.('page');
    // Pop next queued concept if any
    if (this.conceptQueue.length > 0) {
      const nextId = this.conceptQueue.shift()!;
      this.pendingConcept = CONCEPTS[nextId];
    }
    this.events.onStateChange?.();
  }

  private queueConcept(id: ConceptId): void {
    if (this.seenConcepts.includes(id)) return;
    this.seenConcepts.push(id);
    if (!this.pendingConcept) {
      this.pendingConcept = CONCEPTS[id];
    } else {
      this.conceptQueue.push(id);
    }
  }

  step(dtSeconds: number): void {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
    if (this.screen !== 'playing') return;

    // Update remix toast timer even while concept modal is open
    if (this.remixTimer > 0) {
      this.remixTimer -= dt;
      if (this.remixTimer <= 0) {
        this.latestRemix = null;
        this.events.onStateChange?.();
      }
    }

    // Update floating callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      this.callouts[i].age += dt;
      if (this.callouts[i].age >= this.callouts[i].maxAge) {
        this.callouts.splice(i, 1);
      }
    }

    // Pause simulation progression while paused or reading an explanation card
    if (this.paused || this.pendingConcept) return;

    const simDt = dt * this.speed;

    // Advance historical year smoothly (approx 1.8 years per real second at 1x, capped gently around 1765)
    if (this.year < 1765) {
      this.year += simDt * 1.8;
    }

    // Pulse existing trade routes
    for (const r of this.routes) {
      r.pulse = (r.pulse + simDt * 0.35) % 1;
    }

    // Advance active shipments
    let stateChanged = false;
    for (let i = this.shipments.length - 1; i >= 0; i--) {
      const s = this.shipments[i];
      s.progress += simDt / s.duration;
      if (s.progress >= 1) {
        this.shipments.splice(i, 1);
        this.resolveShipmentArrival(s);
        stateChanged = true;
      }
    }

    // Smooth population convergence and gradual stress recovery
    for (const id of REGION_ORDER) {
      const reg = this.regions[id];
      const popDiff = reg.targetPopulationM - reg.populationM;
      if (Math.abs(popDiff) > 0.02) {
        reg.populationM += popDiff * Math.min(1, simDt * 0.65);
      }

      // Gradual stress recovery when diversified or time passes
      if (reg.stress > 0) {
        const recoveryRate = 0.018 + reg.recoveryBoost * 0.09;
        reg.stress = Math.max(0, reg.stress - recoveryRate * simDt);
        if (reg.stress <= 0.04) {
          reg.stress = 0;
          reg.stressReason = null;
          reg.recoveryBoost = 0;
          stateChanged = true;
        }
      }
    }

    if (stateChanged) {
      this.events.onStateChange?.();
    }
  }

  private resolveShipmentArrival(s: ActiveShipment): void {
    const itemCfg = ITEMS[s.item];
    const dst = this.regions[s.to];
    const dstCfg = REGIONS[s.to];
    const srcCfg = REGIONS[s.from];

    // Record permanent route if new
    const routeKey = `${s.from}->${s.to}:${s.item}`;
    const existingRoute = this.routes.find((r) => r.id === routeKey);
    if (!existingRoute) {
      this.routes.push({
        id: routeKey,
        from: s.from,
        to: s.to,
        item: s.item,
        establishedYear: Math.floor(this.year),
        pulse: 0,
      });
    }

    // Add item to destination's catalog so it can also re-export if desired
    if (!dst.items.includes(s.item)) {
      dst.items.push(s.item);
    }

    const prevCount = dst.receivedCounts[s.item] ?? 0;
    dst.receivedCounts[s.item] = prevCount + 1;

    // Calculate caloric & population impact
    const isCrossHemisphere = srcCfg.hemisphere !== dstCfg.hemisphere;
    const isFirstTimeForItem = prevCount === 0;

    // Stress penalty multiplier if region is currently stressed
    const stressMultiplier = 1 - dst.stress * 0.45;
    let calGain = Math.round(
      itemCfg.caloricValue * (isFirstTimeForItem ? 1.0 : 0.35) * stressMultiplier
    );

    // Iconic historical super-yields
    if (s.item === 'potatoes' && s.to === 'europe') calGain += 16;
    if (s.item === 'cassava' && s.to === 'west_africa') calGain += 14;
    if (s.item === 'maize' && s.to === 'east_asia') calGain += 14;

    dst.caloricIndex = Math.min(220, dst.caloricIndex + calGain);
    const popGainM = Math.max(1.2, (dst.populationM * (calGain / 180)));
    dst.targetPopulationM = Math.min(340, dst.targetPopulationM + popGainM);

    this.score += isFirstTimeForItem ? 100 : 35;
    this.events.onSfx?.('arrive');

    this.addCallout(
      s.to,
      `+${calGain} Cal · ${itemCfg.name}`,
      itemCfg.color
    );

    // 1. Trigger Caloric Surplus concept on first major boom
    if (calGain >= 28 && !this.seenConcepts.includes('caloric_surplus')) {
      this.queueConcept('caloric_surplus');
    }

    // 2. Check Monoculture Bottleneck / Ecological Load
    const uniqueImportedCount = Object.keys(dst.receivedCounts).length;
    if (s.to === 'europe' && s.item === 'potatoes' && uniqueImportedCount === 1) {
      // Western Europe initially leans heavily on potatoes -> teach Monoculture Bottleneck!
      dst.stress = Math.max(dst.stress, 0.58);
      dst.stressReason = 'Potato Monoculture';
      this.addCallout(s.to, 'Monoculture Risk!', '#C26D2D');
      this.events.onSfx?.('warning');
      this.queueConcept('monoculture_bottleneck');
    } else if (prevCount >= 1 && uniqueImportedCount <= 1 && itemCfg.ecologicalLoad >= 12) {
      dst.stress = Math.min(0.85, dst.stress + 0.35);
      dst.stressReason = 'Resource Bottleneck';
      this.addCallout(s.to, 'Soil Bottleneck', '#C26D2D');
      this.events.onSfx?.('warning');
      this.queueConcept('monoculture_bottleneck');
    } else if (dst.stress > 0.1 && isFirstTimeForItem && itemCfg.category === 'crop') {
      // Diversifying with a new crop helps stabilize & recover color!
      dst.stress = Math.max(0, dst.stress - 0.42);
      dst.recoveryBoost = Math.min(1, dst.recoveryBoost + 0.75);
      this.addCallout(s.to, 'Soil Diversified!', '#3F7D4E');
      if (dst.stress <= 0.15) {
        dst.stress = 0;
        dst.stressReason = null;
        this.queueConcept('ecological_recovery');
      }
    }

    // 3. Honest K-12 Reckoning with Old-World Epidemics when Old-World -> Americas contact opens
    if (
      isCrossHemisphere &&
      srcCfg.hemisphere === 'east' &&
      dstCfg.hemisphere === 'west' &&
      !this.seenConcepts.includes('demographic_collapse')
    ) {
      this.triggerEpidemicReckoning(s.to);
    }

    // 4. Check Culinary Remix milestones
    const remix = CULINARY_REMIXES.find(
      (r) => r.item === s.item && r.targetRegion === s.to && !this.discoveredRemixes.includes(r.id)
    );
    if (remix) {
      this.discoveredRemixes.push(remix.id);
      this.latestRemix = remix;
      this.remixTimer = 7.0;
      this.score += 150;
      this.events.onSfx?.('remix');
      this.addCallout(s.to, `Remix: ${remix.title}`, '#B97A18');
      if (!this.seenConcepts.includes('culinary_remix') && this.discoveredRemixes.length >= 2) {
        this.queueConcept('culinary_remix');
      }
    }

    // 5. Check Global Silver Web concept
    if (s.item === 'silver' && s.to === 'east_asia') {
      this.queueConcept('global_silver_web');
    }

    // 6. Evaluate Active Mission completion
    this.checkMissionProgress();
  }

  private triggerEpidemicReckoning(primaryTarget: RegionId): void {
    const affected: RegionId[] = ['mesoamerica', 'andes', primaryTarget];
    const uniqueAffected = Array.from(new Set(affected));
    for (const id of uniqueAffected) {
      const reg = this.regions[id];
      if (!reg.epidemicTriggered) {
        reg.epidemicTriggered = true;
        // Reflect devastating demographic toll respectfully & accurately
        reg.targetPopulationM = Math.max(2.5, reg.populationM * 0.42);
        reg.stress = 0.82;
        reg.stressReason = 'Old-World Epidemic';
        this.addCallout(id, 'Epidemic Shock', '#8C3B3B');
      }
    }
    this.events.onSfx?.('warning');
    this.queueConcept('demographic_collapse');
  }

  private addCallout(regionId: RegionId, text: string, color: string): void {
    this.callouts.push({
      id: `call_${this.nextId++}`,
      regionId,
      text,
      color,
      age: 0,
      maxAge: 2.8,
    });
  }

  private checkMissionProgress(): void {
    const mission = MISSIONS[this.activeMissionIndex];
    if (!mission) return;

    const allMet = mission.requirements.every((req) =>
      this.routes.some(
        (r) =>
          r.to === req.to &&
          r.item === req.item &&
          (req.from ? r.from === req.from : true)
      )
    );

    if (allMet) {
      if (!this.completedMissions.includes(mission.id)) {
        this.completedMissions.push(mission.id);
        this.score += mission.rewardScore;
        this.events.onSfx?.('mission');
      }

      // Unlock new regions
      for (const unlockId of mission.unlocksRegions) {
        if (!this.regions[unlockId].unlocked) {
          this.regions[unlockId].unlocked = true;
          this.addCallout(unlockId, 'Route Unlocked!', '#2B6E7D');
        }
      }

      // Advance mission or complete Atlas campaign
      if (this.activeMissionIndex < MISSIONS.length - 1) {
        this.activeMissionIndex += 1;
      } else {
        this.screen = 'victory';
      }
    }
  }

  isRequirementMet(mission: MissionConfig, reqIndex: number): boolean {
    const req = mission.requirements[reqIndex];
    if (!req) return false;
    return this.routes.some(
      (r) =>
        r.to === req.to &&
        r.item === req.item &&
        (req.from ? r.from === req.from : true)
    );
  }

  getGlobalPopulationM(): number {
    let sum = 0;
    for (const id of REGION_ORDER) {
      sum += this.regions[id].populationM;
    }
    return Math.round(sum);
  }

  getGlobalCaloricIndex(): number {
    let totalWeighted = 0;
    let totalPop = 0;
    for (const id of REGION_ORDER) {
      const r = this.regions[id];
      totalWeighted += r.caloricIndex * r.populationM;
      totalPop += r.populationM;
    }
    return totalPop > 0 ? Math.round(totalWeighted / totalPop) : 100;
  }

  getSnapshot(): SimSnapshot {
    return {
      screen: this.screen,
      year: Math.floor(this.year),
      score: this.score,
      paused: this.paused,
      speed: this.speed,
      globalPopulationM: this.getGlobalPopulationM(),
      globalCaloricIndex: this.getGlobalCaloricIndex(),
      activeMissionIndex: this.activeMissionIndex,
      completedMissions: [...this.completedMissions],
      discoveredRemixes: [...this.discoveredRemixes],
      seenConcepts: [...this.seenConcepts],
      pendingConcept: this.pendingConcept,
      latestRemix: this.latestRemix,
      selectedSource: this.selectedSource,
      selectedItem: this.selectedItem,
      hoveredRegion: this.hoveredRegion,
      tutorial: { ...this.tutorial },
      regions: this.regions,
      routes: this.routes,
      shipments: this.shipments,
      callouts: this.callouts,
    };
  }
}
