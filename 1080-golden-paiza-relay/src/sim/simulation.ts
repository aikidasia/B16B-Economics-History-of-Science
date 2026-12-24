import EventEmitter from 'eventemitter3';
import {
  CITIES,
  CORRIDORS,
  DISPATCH_TEMPLATES,
  EDU_POPUPS,
  GOLD_PAIZA_BONUS_COST,
  MAX_MISSED_DELIVERIES,
  MOUNT_BREEDS,
  OPTIMAL_SPACING_KM,
  REGION_LABELS,
  STATION_COST,
  TARGET_DELIVERIES,
  TIRED_SPACING_KM,
  WARM_UPGRADE_COST,
} from '../data/worldData';
import {
  ActiveRider,
  BlizzardState,
  City,
  CityId,
  Corridor,
  DispatchRequest,
  EduPopupData,
  GameStateSnapshot,
  MountBreed,
  PaizaTier,
  RegionId,
  RouteLeg,
  ScreenState,
  Vec2,
  YamStation,
} from '../types';

export interface CorridorProjection {
  corridor: Corridor;
  t: number;
  x: number;
  y: number;
  distPx: number;
  leftGapKm: number;
  rightGapKm: number;
  tooClose: boolean;
  isOptimal: boolean;
}

export interface SimulationEvents {
  stateChanged: () => void;
  stationBuilt: (station: YamStation) => void;
  stationUpgraded: (station: YamStation) => void;
  riderDispatched: (rider: ActiveRider) => void;
  horseSwapped: (rider: ActiveRider, x: number, y: number) => void;
  deliveryCompleted: (rider: ActiveRider, silverEarned: number, prestigeEarned: number) => void;
  deliveryMissed: (dispatch: DispatchRequest) => void;
  popupTriggered: (popup: EduPopupData) => void;
  blizzardStarted: (blizzard: BlizzardState) => void;
  blizzardEnded: () => void;
  mountUnlocked: (breed: MountBreed) => void;
  floatingText: (x: number, y: number, text: string, color: string) => void;
}

const WEEKS_PER_REAL_SECOND = 0.28; // 1 week ≈ 3.57 real seconds
const BASE_SPEED_KM_PER_WEEK = 68; // Well-spaced corridor (160 km) takes ~2.35 weeks

export class GameSimulation extends EventEmitter<SimulationEvents> {
  public screen: ScreenState = 'title';
  public silver = 180;
  public prestige = 0;
  public goldSeals = 1;
  public maxGoldSeals = 2;
  public goldSealRechargeSec = 0;
  public goldUnlocked = false;

  public deliveriesCompleted = 0;
  public missedDeliveries = 0;
  public totalDeliveryWeeks = 0;
  public totalTradeVolume = 0;

  public stations: YamStation[] = [];
  public dispatches: DispatchRequest[] = [];
  public riders: ActiveRider[] = [];

  public tutorialStep = 0; // 0=not started, 1=place station, 2=issue paiza, 3=watch delivery, 4=done
  public activePopup: EduPopupData | null = null;
  public seenPopups = new Set<string>();
  public unlockedMountIds = new Set<string>();

  public paused = false;
  public manualPaused = false;
  public speedMultiplier = 1;
  public endlessMode = false;

  public elapsedSec = 0;
  private dispatchCooldownSec = 0;
  private blizzardCooldownSec = 26;
  private nextId = 1;
  private rngState = 1279;

  public blizzard: BlizzardState = {
    active: false,
    region: 'central',
    regionLabel: REGION_LABELS.central,
    remainingSec: 0,
    durationSec: 24,
    intensity: 0,
  };

  public readonly cityMap = new Map<CityId, City>();
  public readonly corridorMap = new Map<string, Corridor>();

  constructor() {
    super();
    for (const c of CITIES) this.cityMap.set(c.id, c);
    for (const r of CORRIDORS) this.corridorMap.set(r.id, r);
  }

  private rand(): number {
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  public getOptimalSpacingKm(): number {
    let bonus = 0;
    for (const breed of MOUNT_BREEDS) {
      if (this.unlockedMountIds.has(breed.id)) bonus += breed.optimalKmBonus;
    }
    return OPTIMAL_SPACING_KM + bonus;
  }

  public getMountSpeedBonus(): number {
    let bonus = 0;
    for (const breed of MOUNT_BREEDS) {
      if (this.unlockedMountIds.has(breed.id)) bonus += breed.speedBonus;
    }
    return bonus;
  }

  public getMountBlizzardResist(): number {
    let resist = 0;
    for (const breed of MOUNT_BREEDS) {
      if (this.unlockedMountIds.has(breed.id)) resist += breed.blizzardResist;
    }
    return Math.min(0.85, resist);
  }

  public startNewGame(): void {
    this.screen = 'playing';
    this.silver = 180;
    this.prestige = 0;
    this.goldSeals = 1;
    this.maxGoldSeals = 2;
    this.goldSealRechargeSec = 0;
    this.goldUnlocked = false;
    this.deliveriesCompleted = 0;
    this.missedDeliveries = 0;
    this.totalDeliveryWeeks = 0;
    this.totalTradeVolume = 0;
    this.stations = [];
    this.dispatches = [];
    this.riders = [];
    this.tutorialStep = 1;
    this.activePopup = null;
    this.seenPopups.clear();
    this.unlockedMountIds.clear();
    this.paused = false;
    this.manualPaused = false;
    this.speedMultiplier = 1;
    this.endlessMode = false;
    this.elapsedSec = 0;
    this.dispatchCooldownSec = 4;
    this.blizzardCooldownSec = 26;
    this.rngState = 1279;

    this.blizzard = {
      active: false,
      region: 'central',
      regionLabel: REGION_LABELS.central,
      remainingSec: 0,
      durationSec: 24,
      intensity: 0,
    };

    // Seed two starter Yam stations so the network feels alive immediately,
    // leaving a clear ~80 km gap on Karakorum <-> Samarkand for Tutorial Step 1!
    this.addStationInternal('karakorum_samarkand', 0.25, false);
    this.addStationInternal('karakorum_samarkand', 0.75, false);
    this.addStationInternal('karakorum_khanbaliq', 0.33, false);
    this.addStationInternal('karakorum_khanbaliq', 0.67, false);

    // First tutorial dispatch
    this.dispatches.push({
      id: `disp_${this.nextId++}`,
      title: 'Imperial Edict',
      cargo: 'Urgent decree from Karakorum to Samarkand',
      from: 'karakorum',
      to: 'samarkand',
      deadlineWeeks: 6.5,
      remainingWeeks: 6.5,
      historicalWeeks: 18,
      rewardSilver: 65,
      rewardPrestige: 140,
      isTutorial: true,
    });

    this.emit('stateChanged');
  }

  public continueEndless(): void {
    if (this.screen === 'victory') {
      this.endlessMode = true;
      this.screen = 'playing';
      this.emit('stateChanged');
    }
  }

  public skipTutorial(): void {
    if (this.tutorialStep > 0 && this.tutorialStep < 4) {
      this.tutorialStep = 4;
      this.spawnDispatchIfNeeded(true);
      this.emit('stateChanged');
    }
  }

  public dismissPopup(): void {
    if (this.activePopup) {
      this.activePopup = null;
      this.emit('stateChanged');
    }
  }

  public setPaused(p: boolean): void {
    this.manualPaused = p;
    this.paused = p;
    this.emit('stateChanged');
  }

  public toggleSpeed(): void {
    this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
    this.emit('stateChanged');
  }

  public isEffectivelyPaused(): boolean {
    return this.screen !== 'playing' || this.manualPaused || this.activePopup !== null;
  }

  public evalCorridor(corridor: Corridor, t: number): Vec2 {
    const a = this.cityMap.get(corridor.from)!;
    const b = this.cityMap.get(corridor.to)!;
    const inv = 1 - t;
    return {
      x: inv * inv * a.x + 2 * inv * t * corridor.ctrl.x + t * t * b.x,
      y: inv * inv * a.y + 2 * inv * t * corridor.ctrl.y + t * t * b.y,
    };
  }

  public getStationsOnCorridor(corridorId: string): YamStation[] {
    return this.stations
      .filter((s) => s.corridorId === corridorId)
      .sort((a, b) => a.t - b.t);
  }

  public projectPointToCorridor(worldX: number, worldY: number, maxDistPx = 42): CorridorProjection | null {
    let best: CorridorProjection | null = null;
    const optKm = this.getOptimalSpacingKm();

    for (const corridor of CORRIDORS) {
      const samples = 36;
      for (let i = 2; i <= samples - 2; i++) {
        const t = i / samples;
        const p = this.evalCorridor(corridor, t);
        const dx = p.x - worldX;
        const dy = p.y - worldY;
        const distPx = Math.hypot(dx, dy);
        if (distPx <= maxDistPx && (!best || distPx < best.distPx)) {
          const existing = this.getStationsOnCorridor(corridor.id);
          let leftT = 0;
          let rightT = 1;
          for (const st of existing) {
            if (st.t <= t && st.t > leftT) leftT = st.t;
            if (st.t >= t && st.t < rightT) rightT = st.t;
          }
          const leftGapKm = Math.round((t - leftT) * corridor.lengthKm);
          const rightGapKm = Math.round((rightT - t) * corridor.lengthKm);
          const tooClose = leftGapKm < 16 || rightGapKm < 16;
          const isOptimal = !tooClose && leftGapKm <= optKm && rightGapKm <= optKm;
          best = {
            corridor,
            t,
            x: p.x,
            y: p.y,
            distPx,
            leftGapKm,
            rightGapKm,
            tooClose,
            isOptimal,
          };
        }
      }
    }
    return best;
  }

  private addStationInternal(corridorId: string, t: number, warm: boolean): YamStation {
    const corridor = this.corridorMap.get(corridorId)!;
    const pos = this.evalCorridor(corridor, t);
    const station: YamStation = {
      id: `yam_${this.nextId++}`,
      corridorId,
      t,
      x: pos.x,
      y: pos.y,
      warm,
      builtAtSec: this.elapsedSec,
    };
    this.stations.push(station);
    return station;
  }

  public placeStation(corridorId: string, t: number): boolean {
    if (this.screen !== 'playing') return false;
    if (this.silver < STATION_COST) return false;
    const corridor = this.corridorMap.get(corridorId);
    if (!corridor) return false;
    const clampedT = Math.max(0.08, Math.min(0.92, t));

    // Prevent overlapping existing stations
    const existing = this.getStationsOnCorridor(corridorId);
    for (const st of existing) {
      if (Math.abs(st.t - clampedT) * corridor.lengthKm < 15) {
        return false;
      }
    }

    this.silver -= STATION_COST;
    const station = this.addStationInternal(corridorId, clampedT, false);
    this.emit('stationBuilt', station);
    this.emit('floatingText', station.x, station.y - 24, 'Yam Station Built!', '#f4cd63');

    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
    }

    this.emit('stateChanged');
    return true;
  }

  public upgradeStation(stationId: string): boolean {
    if (this.screen !== 'playing') return false;
    const st = this.stations.find((s) => s.id === stationId);
    if (!st || st.warm) return false;
    if (this.silver < WARM_UPGRADE_COST) return false;

    this.silver -= WARM_UPGRADE_COST;
    st.warm = true;
    this.prestige += 35;
    this.emit('stationUpgraded', st);
    this.emit('floatingText', st.x, st.y - 26, 'Warm Hearth Upgraded!', '#ffbe55');
    this.emit('stateChanged');
    return true;
  }

  public getCorridorLegs(corridor: Corridor, reversed: boolean): RouteLeg[] {
    const stations = this.getStationsOnCorridor(corridor.id);
    const points: { t: number; warm: boolean }[] = [
      { t: 0, warm: true }, // Cities always have warm stables
      ...stations.map((s) => ({ t: s.t, warm: s.warm })),
      { t: 1, warm: true },
    ];
    if (reversed) points.reverse();

    const optKm = this.getOptimalSpacingKm();
    const legs: RouteLeg[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const lengthKm = Math.abs(b.t - a.t) * corridor.lengthKm;
      const isOptimalSpacing = lengthKm <= optKm;
      // Protected from blizzard if either endpoint station is warm-upgraded (or a city when <= 65 km)
      const warmProtected = (a.warm && b.warm) || (lengthKm <= optKm && (a.warm || b.warm));
      legs.push({
        corridorId: corridor.id,
        reversed,
        startT: a.t,
        endT: b.t,
        lengthKm,
        isOptimalSpacing,
        warmProtected,
        region: corridor.region,
      });
    }
    return legs;
  }

  public estimateCorridorWeeks(corridor: Corridor): number {
    const legs = this.getCorridorLegs(corridor, false);
    let weeks = 0;
    for (const leg of legs) {
      const mult = this.getLegSpeedFactor(leg, false);
      weeks += leg.lengthKm / (BASE_SPEED_KM_PER_WEEK * mult);
    }
    return weeks;
  }

  private getLegSpeedFactor(leg: RouteLeg, inActiveBlizzard: boolean): number {
    let factor = 1.0 + this.getMountSpeedBonus();
    if (leg.lengthKm > TIRED_SPACING_KM) {
      factor *= 0.38;
    } else if (!leg.isOptimalSpacing) {
      factor *= 0.65;
    }
    if (inActiveBlizzard && !leg.warmProtected) {
      const penalty = 0.55 * (1 - this.getMountBlizzardResist());
      factor *= 1 - penalty;
    }
    return Math.max(0.22, factor);
  }

  public findBestRoute(from: CityId, to: CityId): RouteLeg[] {
    // Dijkstra over cities weighted by estimated travel weeks
    const dist = new Map<CityId, number>();
    const prev = new Map<CityId, { city: CityId; corridor: Corridor; reversed: boolean }>();
    const visited = new Set<CityId>();

    for (const c of CITIES) dist.set(c.id, Infinity);
    dist.set(from, 0);

    while (visited.size < CITIES.length) {
      let current: CityId | null = null;
      let bestD = Infinity;
      for (const [cid, d] of dist.entries()) {
        if (!visited.has(cid) && d < bestD) {
          bestD = d;
          current = cid;
        }
      }
      if (!current || current === to) break;
      visited.add(current);

      for (const corridor of CORRIDORS) {
        let neighbor: CityId | null = null;
        let reversed = false;
        if (corridor.from === current) {
          neighbor = corridor.to;
          reversed = false;
        } else if (corridor.to === current) {
          neighbor = corridor.from;
          reversed = true;
        }
        if (!neighbor || visited.has(neighbor)) continue;
        const w = this.estimateCorridorWeeks(corridor);
        const alt = bestD + w;
        if (alt < (dist.get(neighbor) ?? Infinity)) {
          dist.set(neighbor, alt);
          prev.set(neighbor, { city: current, corridor, reversed });
        }
      }
    }

    const chain: { corridor: Corridor; reversed: boolean }[] = [];
    let cur: CityId = to;
    while (cur !== from) {
      const step = prev.get(cur);
      if (!step) break;
      chain.unshift({ corridor: step.corridor, reversed: step.reversed });
      cur = step.city;
    }

    const allLegs: RouteLeg[] = [];
    for (const item of chain) {
      allLegs.push(...this.getCorridorLegs(item.corridor, item.reversed));
    }
    return allLegs;
  }

  public issueDispatch(dispatchId: string, paiza: PaizaTier): boolean {
    if (this.screen !== 'playing') return false;
    const idx = this.dispatches.findIndex((d) => d.id === dispatchId);
    if (idx === -1) return false;

    if (paiza === 'gold') {
      if (!this.goldUnlocked) return false;
      if (this.goldSeals <= 0 && this.silver < GOLD_PAIZA_BONUS_COST) return false;
      if (this.goldSeals > 0) {
        this.goldSeals -= 1;
      } else {
        this.silver -= GOLD_PAIZA_BONUS_COST;
      }
    }

    const dispatch = this.dispatches.splice(idx, 1)[0];
    const legs = this.findBestRoute(dispatch.from, dispatch.to);
    if (legs.length === 0) return false;

    const startCity = this.cityMap.get(dispatch.from)!;
    const rider: ActiveRider = {
      id: `rider_${this.nextId++}`,
      dispatchId: dispatch.id,
      title: dispatch.title,
      from: dispatch.from,
      to: dispatch.to,
      paiza,
      legs,
      currentLegIndex: 0,
      legProgress: 0,
      x: startCity.x,
      y: startCity.y,
      facingLeft: false,
      elapsedWeeks: 0,
      deadlineWeeks: dispatch.remainingWeeks,
      historicalWeeks: dispatch.historicalWeeks,
      rewardSilver: paiza === 'gold' ? Math.round(dispatch.rewardSilver * 1.25) : dispatch.rewardSilver,
      rewardPrestige: paiza === 'gold' ? Math.round(dispatch.rewardPrestige * 1.5) : dispatch.rewardPrestige,
      speedMultiplier: paiza === 'gold' ? 1.45 : 1.0,
      inBlizzard: false,
      exhausted: false,
    };

    this.riders.push(rider);
    this.emit('riderDispatched', rider);
    this.emit(
      'floatingText',
      startCity.x,
      startCity.y - 28,
      paiza === 'gold' ? 'Gold Paiza Priority!' : 'Silver Paiza Issued',
      paiza === 'gold' ? '#f4cd63' : '#e4edf5'
    );

    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
    }

    this.emit('stateChanged');
    return true;
  }

  public getNetworkCoveragePct(): number {
    let totalKm = 0;
    let optimalKm = 0;
    for (const corridor of CORRIDORS) {
      totalKm += corridor.lengthKm;
      const legs = this.getCorridorLegs(corridor, false);
      for (const leg of legs) {
        if (leg.isOptimalSpacing) {
          optimalKm += leg.lengthKm;
        }
      }
    }
    return totalKm > 0 ? Math.round((optimalKm / totalKm) * 100) : 0;
  }

  public triggerBlizzard(forcedRegion?: RegionId): void {
    const regions: RegionId[] = ['central', 'east', 'west'];
    const region = forcedRegion ?? regions[Math.floor(this.rand() * regions.length)];
    this.blizzard = {
      active: true,
      region,
      regionLabel: REGION_LABELS[region],
      remainingSec: 22,
      durationSec: 22,
      intensity: 0.1,
    };
    this.emit('blizzardStarted', this.blizzard);
    if (!this.seenPopups.has('blizzard')) {
      this.triggerEduPopup('blizzard');
    }
    this.emit('stateChanged');
  }

  private triggerEduPopup(id: string): void {
    const data = EDU_POPUPS[id];
    if (!data || this.seenPopups.has(id)) return;
    this.seenPopups.add(id);
    this.activePopup = data;
    this.emit('popupTriggered', data);
    this.emit('stateChanged');
  }

  private spawnDispatchIfNeeded(force = false): void {
    if (this.tutorialStep > 0 && this.tutorialStep < 4) return;
    const maxConcurrent = this.deliveriesCompleted >= 5 ? 3 : 2;
    if (!force && this.dispatches.length >= maxConcurrent) return;

    // Unlock wider Eurasia progressively as player completes deliveries
    const activePool: CityId[] =
      this.deliveriesCompleted < 2
        ? ['karakorum', 'samarkand', 'khanbaliq']
        : this.deliveriesCompleted < 5
        ? ['karakorum', 'samarkand', 'khanbaliq', 'sarai', 'tabriz']
        : ['budapest', 'sarai', 'tabriz', 'samarkand', 'karakorum', 'khanbaliq', 'gaegyeong'];

    let from = activePool[Math.floor(this.rand() * activePool.length)];
    let to = activePool[Math.floor(this.rand() * activePool.length)];
    let guard = 0;
    while (to === from && guard < 12) {
      to = activePool[Math.floor(this.rand() * activePool.length)];
      guard++;
    }
    if (to === from) to = 'samarkand';

    const template = DISPATCH_TEMPLATES[Math.floor(this.rand() * DISPATCH_TEMPLATES.length)];
    const legs = this.findBestRoute(from, to);
    const totalKm = legs.reduce((acc, l) => acc + l.lengthKm, 0);
    const idealWeeks = totalKm / BASE_SPEED_KM_PER_WEEK;
    const deadlineWeeks = Math.max(4.5, Math.round((idealWeeks * 2.15 * template.urgencyFactor) * 10) / 10);
    const historicalWeeks = Math.round(idealWeeks * 5.2 + 6);

    this.dispatches.push({
      id: `disp_${this.nextId++}`,
      title: template.title,
      cargo: template.cargo,
      from,
      to,
      deadlineWeeks,
      remainingWeeks: deadlineWeeks,
      historicalWeeks,
      rewardSilver: template.rewardSilver + Math.round(totalKm * 0.08),
      rewardPrestige: template.rewardPrestige + Math.round(totalKm * 0.15),
    });
    this.emit('stateChanged');
  }

  public step(rawDt: number): void {
    if (this.isEffectivelyPaused()) return;
    const dt = Math.min(rawDt, 0.1) * this.speedMultiplier;
    this.elapsedSec += dt;
    const deltaWeeks = dt * WEEKS_PER_REAL_SECOND;

    // Gold seal recharge
    if (this.goldUnlocked && this.goldSeals < this.maxGoldSeals) {
      const rechargeTime = this.unlockedMountIds.has('fergana_swiftfoot') ? 16 : 22;
      this.goldSealRechargeSec += dt;
      if (this.goldSealRechargeSec >= rechargeTime) {
        this.goldSealRechargeSec = 0;
        this.goldSeals += 1;
        this.emit('stateChanged');
      }
    }

    // Blizzard lifecycle
    if (this.blizzard.active) {
      this.blizzard.remainingSec -= dt;
      if (this.blizzard.remainingSec > 2.5) {
        this.blizzard.intensity = Math.min(1, this.blizzard.intensity + dt * 0.9);
      } else {
        this.blizzard.intensity = Math.max(0, this.blizzard.remainingSec / 2.5);
      }
      if (this.blizzard.remainingSec <= 0) {
        this.blizzard.active = false;
        this.blizzard.intensity = 0;
        this.blizzardCooldownSec = 28 + this.rand() * 14;
        this.emit('blizzardEnded');
        this.emit('stateChanged');
      }
    } else if (this.deliveriesCompleted >= 3) {
      this.blizzardCooldownSec -= dt;
      if (this.blizzardCooldownSec <= 0) {
        this.triggerBlizzard();
      }
    }

    // Spawn new dispatches
    if (this.tutorialStep >= 4) {
      this.dispatchCooldownSec -= dt;
      if (this.dispatchCooldownSec <= 0) {
        this.spawnDispatchIfNeeded();
        this.dispatchCooldownSec = this.dispatches.length === 0 ? 2.5 : 8.5;
      }
    }

    // Tick pending dispatch deadlines (don't expire during tutorial)
    if (this.tutorialStep >= 4) {
      for (let i = this.dispatches.length - 1; i >= 0; i--) {
        const d = this.dispatches[i];
        d.remainingWeeks -= deltaWeeks * 0.52;
        if (d.remainingWeeks <= 0) {
          this.dispatches.splice(i, 1);
          this.missedDeliveries += 1;
          this.emit('deliveryMissed', d);
          const origin = this.cityMap.get(d.from)!;
          this.emit('floatingText', origin.x, origin.y - 22, 'Dispatch Expired!', '#ff7676');
          if (this.missedDeliveries >= MAX_MISSED_DELIVERIES && !this.endlessMode) {
            this.screen = 'gameover';
          }
          this.emit('stateChanged');
        }
      }
    }

    // Advance active riders
    for (let i = this.riders.length - 1; i >= 0; i--) {
      const rider = this.riders[i];
      rider.elapsedWeeks += deltaWeeks;
      const leg = rider.legs[rider.currentLegIndex];
      if (!leg) {
        this.completeRiderDelivery(i);
        continue;
      }

      const inBlizzard = this.blizzard.active && this.blizzard.region === leg.region && !leg.warmProtected;
      rider.inBlizzard = inBlizzard;
      rider.exhausted = !leg.isOptimalSpacing;

      const legFactor = this.getLegSpeedFactor(leg, inBlizzard) * rider.speedMultiplier;
      const kmAdvanced = BASE_SPEED_KM_PER_WEEK * legFactor * deltaWeeks;
      const progressDelta = kmAdvanced / Math.max(10, leg.lengthKm);
      rider.legProgress += progressDelta;

      const corridor = this.corridorMap.get(leg.corridorId)!;
      const prevX = rider.x;

      if (rider.legProgress >= 1) {
        rider.currentLegIndex += 1;
        rider.legProgress = 0;

        if (rider.currentLegIndex >= rider.legs.length) {
          const dest = this.cityMap.get(rider.to)!;
          rider.x = dest.x;
          rider.y = dest.y;
          this.completeRiderDelivery(i);
          continue;
        } else {
          // Swapped to a fresh horse at a Yam station or intermediate city!
          const swapPos = this.evalCorridor(corridor, leg.endT);
          rider.x = swapPos.x;
          rider.y = swapPos.y;
          this.emit('horseSwapped', rider, swapPos.x, swapPos.y);
          if (leg.isOptimalSpacing) {
            this.emit('floatingText', swapPos.x, swapPos.y - 24, 'Fresh Mount!', '#9be0a5');
          }
        }
      } else {
        const curT = leg.startT + (leg.endT - leg.startT) * rider.legProgress;
        const pos = this.evalCorridor(corridor, curT);
        rider.x = pos.x;
        rider.y = pos.y;
      }

      if (Math.abs(rider.x - prevX) > 0.15) {
        rider.facingLeft = rider.x < prevX;
      }
    }
  }

  private completeRiderDelivery(riderIndex: number): void {
    const rider = this.riders.splice(riderIndex, 1)[0];
    const dest = this.cityMap.get(rider.to)!;
    const onTime = rider.elapsedWeeks <= rider.deadlineWeeks;
    const speedBonusSilver = onTime ? 15 : 0;
    const totalSilver = rider.rewardSilver + speedBonusSilver;
    const totalPrestige = onTime ? rider.rewardPrestige : Math.round(rider.rewardPrestige * 0.65);

    this.silver += totalSilver;
    this.prestige += totalPrestige;
    this.deliveriesCompleted += 1;
    this.totalDeliveryWeeks += rider.elapsedWeeks;
    this.totalTradeVolume += Math.round(totalSilver * 12);

    this.emit('deliveryCompleted', rider, totalSilver, totalPrestige);
    this.emit(
      'floatingText',
      dest.x,
      dest.y - 30,
      `+${totalSilver} Silver (${rider.elapsedWeeks.toFixed(1)} wks!)`,
      '#f4cd63'
    );

    // Tutorial completion
    if (this.tutorialStep === 3) {
      this.tutorialStep = 4;
      this.spawnDispatchIfNeeded(true);
      this.dispatchCooldownSec = 4;
    }

    // Unlock Gold Paiza after 2nd delivery
    if (this.deliveriesCompleted >= 2 && !this.goldUnlocked) {
      this.goldUnlocked = true;
      this.goldSeals = this.maxGoldSeals;
      this.triggerEduPopup('gold_paiza');
    }

    // Unlock Rare Mount Breeds on milestones
    for (const breed of MOUNT_BREEDS) {
      if (this.deliveriesCompleted >= breed.unlockDeliveries && !this.unlockedMountIds.has(breed.id)) {
        this.unlockedMountIds.add(breed.id);
        this.emit('mountUnlocked', breed);
        this.triggerEduPopup(`mount_${breed.id}`);
      }
    }

    // Trigger first blizzard shortly after 3rd delivery
    if (this.deliveriesCompleted === 3 && !this.seenPopups.has('blizzard')) {
      this.blizzardCooldownSec = 6;
    }

    // Victory check
    if (this.deliveriesCompleted >= TARGET_DELIVERIES && !this.endlessMode && this.screen === 'playing') {
      this.screen = 'victory';
    }

    this.emit('stateChanged');
  }

  public getSnapshot(): GameStateSnapshot {
    const avgDeliveryWeeks =
      this.deliveriesCompleted > 0
        ? Math.round((this.totalDeliveryWeeks / this.deliveriesCompleted) * 10) / 10
        : null;
    const leadRider = this.riders[0];
    return {
      screen: this.screen,
      score: this.prestige,
      lives: Math.max(0, MAX_MISSED_DELIVERIES - this.missedDeliveries),
      silver: this.silver,
      prestige: this.prestige,
      goldSeals: this.goldSeals,
      maxGoldSeals: this.maxGoldSeals,
      goldUnlocked: this.goldUnlocked,
      deliveriesCompleted: this.deliveriesCompleted,
      targetDeliveries: TARGET_DELIVERIES,
      missedDeliveries: this.missedDeliveries,
      maxMissedDeliveries: MAX_MISSED_DELIVERIES,
      avgDeliveryWeeks,
      networkCoveragePct: this.getNetworkCoveragePct(),
      totalTradeVolume: this.totalTradeVolume,
      stationCount: this.stations.length,
      warmStationCount: this.stations.filter((s) => s.warm).length,
      activeRiderCount: this.riders.length,
      pendingDispatchCount: this.dispatches.length,
      tutorialStep: this.tutorialStep,
      blizzardActive: this.blizzard.active,
      blizzardRegion: this.blizzard.active ? this.blizzard.region : null,
      unlockedMounts: Array.from(this.unlockedMountIds),
      paused: this.isEffectivelyPaused(),
      speedMultiplier: this.speedMultiplier,
      endlessMode: this.endlessMode,
      player: leadRider ? { x: Math.round(leadRider.x), y: Math.round(leadRider.y) } : { x: 1030, y: 370 },
    };
  }
}
