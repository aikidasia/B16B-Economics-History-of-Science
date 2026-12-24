import EventEmitter from 'eventemitter3';
import {
  CaravanEntity,
  ConceptId,
  EscortEntity,
  Province,
  SavePayload,
  ScreenMode,
  SimMetrics,
  TaxPolicy,
  TradeRoute,
  WonderDef,
} from '../types';
import {
  createInitialProvinces,
  createInitialRoutes,
  createInitialWonders,
  SEASONS,
} from '../data/worldData';

export interface SimEvents {
  stateChanged: () => void;
  conceptTriggered: (conceptId: ConceptId) => void;
  toast: (message: string, kind: 'good' | 'warn' | 'danger') => void;
  sfx: (key: 'click' | 'coin' | 'court' | 'musket' | 'raid' | 'wonder' | 'revolt') => void;
  caravanDelivered: (routeId: string, provinceId: string, gold: number) => void;
  skirmish: (routeId: string, repelled: boolean, goldLost: number) => void;
  screenChanged: (screen: ScreenMode) => void;
  selectionChanged: (provinceId: string | null, routeId: string | null) => void;
}

const SEASON_DURATION_SEC = 14;
const ESCORT_RECRUIT_COST = 95;
const ESCORT_UPKEEP_PER_SEASON = 12;
const GUILD_UPGRADE_BASE = 85;
const COURT_UPGRADE_BASE = 80;

export class Simulation extends EventEmitter<SimEvents> {
  public screen: ScreenMode = 'title';
  public paused = false;
  public provinces: Province[] = createInitialProvinces();
  public routes: TradeRoute[] = createInitialRoutes();
  public wonders: WonderDef[] = createInitialWonders();
  public caravans: CaravanEntity[] = [];
  public escorts: EscortEntity[] = [];
  public seenConcepts: Set<ConceptId> = new Set();
  public tutorialStepIndex = 0;
  public tutorialDone = false;

  public selectedProvinceId: string | null = null;
  public selectedRouteId: string | null = null;

  public metrics: SimMetrics = {
    gold: 420,
    stability: 74,
    tradeVitality: 65,
    publicTrust: 70,
    year: 1560,
    seasonIndex: 0,
    seasonProgress: 0,
    score: 0,
    caravansDelivered: 0,
    raidsRepelled: 0,
    wondersBuilt: 0,
  };

  private nextCaravanId = 1;
  private eventCooldown = 12;
  private rngSeed = 156042;

  constructor() {
    super();
    this.syncCaravansAndEscorts();
  }

  private rand(): number {
    // Deterministic LCG so window.game.sim() is repeatable
    this.rngSeed = (this.rngSeed * 1664525 + 1013904223) >>> 0;
    return this.rngSeed / 4294967296;
  }

  public resetNewGame(): void {
    this.provinces = createInitialProvinces();
    this.routes = createInitialRoutes();
    this.wonders = createInitialWonders();
    this.caravans = [];
    this.escorts = [];
    this.seenConcepts.clear();
    this.tutorialStepIndex = 0;
    this.tutorialDone = false;
    this.selectedProvinceId = null;
    this.selectedRouteId = null;
    this.paused = false;
    this.eventCooldown = 10;
    this.metrics = {
      gold: 420,
      stability: 74,
      tradeVitality: 65,
      publicTrust: 70,
      year: 1560,
      seasonIndex: 0,
      seasonProgress: 0,
      score: 0,
      caravansDelivered: 0,
      raidsRepelled: 0,
      wondersBuilt: 0,
    };
    this.syncCaravansAndEscorts();
    this.screen = 'playing';
    this.emit('screenChanged', this.screen);
    this.emit('stateChanged');
  }

  public hydrateFromSave(save: SavePayload): void {
    this.provinces = createInitialProvinces();
    for (const sp of save.provinces) {
      const p = this.provinces.find((x) => x.id === sp.id);
      if (p) {
        p.taxPolicy = sp.taxPolicy;
        p.guildLevel = Math.max(1, Math.min(4, Math.round(sp.guildLevel || 1)));
        p.courtLevel = Math.max(1, Math.min(4, Math.round(sp.courtLevel || 1)));
        p.prosperity = Math.max(0, Math.min(100, Number(sp.prosperity) || 65));
        p.unrest = Math.max(0, Math.min(100, Number(sp.unrest) || 15));
        p.revoltActive = Boolean(sp.revoltActive);
        p.wonderBuilt = sp.wonderBuilt ?? null;
      }
    }
    this.routes = createInitialRoutes();
    for (const sr of save.routes) {
      const r = this.routes.find((x) => x.id === sr.id);
      if (r) {
        r.useMountainPass = Boolean(sr.useMountainPass);
        r.escortAssigned = Boolean(sr.escortAssigned);
        r.lowlandBlockaded = Boolean(sr.lowlandBlockaded);
      }
    }
    this.wonders = createInitialWonders();
    for (const sw of save.wonders) {
      const w = this.wonders.find((x) => x.id === sw.id);
      if (w) {
        w.built = Boolean(sw.built);
        w.level = Math.max(0, Math.min(2, Math.round(sw.level || 0)));
      }
    }
    this.seenConcepts = new Set(Array.isArray(save.seenConcepts) ? save.seenConcepts : []);
    this.tutorialDone = Boolean(save.tutorialDone);
    this.metrics = {
      ...this.metrics,
      ...save.metrics,
      gold: Number.isFinite(save.metrics?.gold) ? save.metrics.gold : 420,
      stability: Number.isFinite(save.metrics?.stability) ? save.metrics.stability : 74,
      tradeVitality: Number.isFinite(save.metrics?.tradeVitality) ? save.metrics.tradeVitality : 65,
      publicTrust: Number.isFinite(save.metrics?.publicTrust) ? save.metrics.publicTrust : 70,
    };
    this.caravans = [];
    this.escorts = [];
    this.syncCaravansAndEscorts();
    this.screen = 'playing';
    this.paused = false;
    this.emit('screenChanged', this.screen);
    this.emit('stateChanged');
  }

  public buildSavePayload(): SavePayload {
    return {
      schemaVersion: 1,
      metrics: { ...this.metrics },
      provinces: this.provinces.map((p) => ({
        id: p.id,
        taxPolicy: p.taxPolicy,
        guildLevel: p.guildLevel,
        courtLevel: p.courtLevel,
        prosperity: Math.round(p.prosperity),
        unrest: Math.round(p.unrest),
        revoltActive: p.revoltActive,
        wonderBuilt: p.wonderBuilt,
      })),
      routes: this.routes.map((r) => ({
        id: r.id,
        useMountainPass: r.useMountainPass,
        escortAssigned: r.escortAssigned,
        lowlandBlockaded: r.lowlandBlockaded,
      })),
      wonders: this.wonders.map((w) => ({
        id: w.id,
        built: w.built,
        level: w.level,
      })),
      seenConcepts: Array.from(this.seenConcepts),
      tutorialDone: this.tutorialDone,
    };
  }

  private syncCaravansAndEscorts(): void {
    // Ensure each route has one active caravan
    for (let i = 0; i < this.routes.length; i++) {
      const route = this.routes[i];
      if (!this.caravans.some((c) => c.routeId === route.id)) {
        this.caravans.push({
          id: this.nextCaravanId++,
          routeId: route.id,
          progress: (i * 0.19) % 1,
          direction: i % 2 === 0 ? 1 : -1,
          speed: 0.085 + (i % 3) * 0.012,
          cargoGold: this.computeCaravanGold(route),
          underAttack: false,
        });
      }
      const hasEscort = this.escorts.some((e) => e.routeId === route.id);
      if (route.escortAssigned && !hasEscort) {
        this.escorts.push({
          routeId: route.id,
          progress: 0.5,
          direction: 1,
          firingTimer: 0,
        });
      } else if (!route.escortAssigned && hasEscort) {
        this.escorts = this.escorts.filter((e) => e.routeId !== route.id);
      }
    }
  }

  public triggerConceptIfNew(id: ConceptId): void {
    if (!this.seenConcepts.has(id)) {
      this.seenConcepts.add(id);
      this.emit('conceptTriggered', id);
    }
  }

  public selectProvince(id: string | null): void {
    this.selectedProvinceId = id;
    this.selectedRouteId = null;
    if (id) {
      this.emit('sfx', 'click');
      if (!this.tutorialDone && this.tutorialStepIndex === 0) {
        this.tutorialStepIndex = 1;
      }
      this.triggerConceptIfNew('zabt');
    }
    this.emit('selectionChanged', this.selectedProvinceId, this.selectedRouteId);
    this.emit('stateChanged');
  }

  public selectRoute(id: string | null): void {
    this.selectedRouteId = id;
    this.selectedProvinceId = null;
    if (id) {
      this.emit('sfx', 'click');
      if (!this.tutorialDone && this.tutorialStepIndex <= 2) {
        this.tutorialStepIndex = 3;
      }
      this.triggerConceptIfNew('caravan_detour');
    }
    this.emit('selectionChanged', this.selectedProvinceId, this.selectedRouteId);
    this.emit('stateChanged');
  }

  public setTaxPolicy(provinceId: string, policy: TaxPolicy): void {
    const p = this.provinces.find((x) => x.id === provinceId);
    if (!p || p.taxPolicy === policy) return;
    p.taxPolicy = policy;
    this.emit('sfx', 'click');

    if (policy === 'zabt_fair') {
      p.unrest = Math.max(0, p.unrest - 6);
      if (p.revoltActive && p.unrest < 45) {
        p.revoltActive = false;
      }
      this.emit('toast', `${p.name}: Fair Zabt land-tax survey enacted.`, 'good');
      this.triggerConceptIfNew('zabt');
    } else if (policy === 'tax_farming') {
      p.unrest = Math.min(100, p.unrest + 14);
      this.emit('toast', `${p.name}: Tax-farming raises fast gold but angers villagers!`, 'warn');
      this.triggerConceptIfNew('tax_farming');
    } else {
      this.emit('toast', `${p.name}: Standard imperial levy set.`, 'good');
    }
    if (!this.tutorialDone && this.tutorialStepIndex === 1) {
      this.tutorialStepIndex = 2;
    }
    this.emit('stateChanged');
  }

  public getGuildUpgradeCost(p: Province): number {
    return GUILD_UPGRADE_BASE * p.guildLevel;
  }

  public upgradeGuild(provinceId: string): boolean {
    const p = this.provinces.find((x) => x.id === provinceId);
    if (!p || p.guildLevel >= 4) return false;
    const cost = this.getGuildUpgradeCost(p);
    if (this.metrics.gold < cost) {
      this.emit('toast', `Need ${cost}g to expand guilds in ${p.name}.`, 'warn');
      return false;
    }
    this.metrics.gold -= cost;
    p.guildLevel += 1;
    p.prosperity = Math.min(100, p.prosperity + 8);
    this.metrics.tradeVitality = Math.min(100, this.metrics.tradeVitality + 5);
    this.metrics.score += 40;
    this.emit('sfx', 'coin');
    this.emit('toast', `${p.name} artisan guilds reached Tier ${p.guildLevel}!`, 'good');
    this.triggerConceptIfNew('guilds');
    if (!this.tutorialDone && this.tutorialStepIndex === 1) {
      this.tutorialStepIndex = 2;
    }
    this.emit('stateChanged');
    return true;
  }

  public getCourtUpgradeCost(p: Province): number {
    return COURT_UPGRADE_BASE * p.courtLevel;
  }

  public upgradeCourt(provinceId: string): boolean {
    const p = this.provinces.find((x) => x.id === provinceId);
    if (!p || p.courtLevel >= 4) return false;
    const cost = this.getCourtUpgradeCost(p);
    if (this.metrics.gold < cost) {
      this.emit('toast', `Need ${cost}g to expand civic courts in ${p.name}.`, 'warn');
      return false;
    }
    this.metrics.gold -= cost;
    p.courtLevel += 1;
    p.unrest = Math.max(0, p.unrest - 16);
    if (p.unrest < 45) p.revoltActive = false;
    this.metrics.publicTrust = Math.min(100, this.metrics.publicTrust + 6);
    this.metrics.stability = Math.min(100, this.metrics.stability + 4);
    this.metrics.score += 50;
    this.emit('sfx', 'court');
    this.emit('toast', `${p.name} Inclusive Civic Court expanded (Sulh-i Kul)!`, 'good');
    this.triggerConceptIfNew('sulh_i_kul');
    if (!this.tutorialDone && this.tutorialStepIndex === 1) {
      this.tutorialStepIndex = 2;
    }
    this.emit('stateChanged');
    return true;
  }

  public toggleMountainDetour(routeId: string): void {
    const r = this.routes.find((x) => x.id === routeId);
    if (!r) return;
    r.useMountainPass = !r.useMountainPass;
    this.emit('sfx', 'click');
    if (r.useMountainPass) {
      this.emit(
        'toast',
        `${r.name}: Rerouted through Mountain Pass (+60% profit, watch for bandits!).`,
        'warn'
      );
      this.triggerConceptIfNew('caravan_detour');
    } else {
      this.emit('toast', `${r.name}: Returned to safer Lowland Imperial Road.`, 'good');
    }
    if (!this.tutorialDone && this.tutorialStepIndex === 2) {
      this.tutorialStepIndex = 3;
    }
    this.emit('stateChanged');
  }

  public getEscortCost(): number {
    return ESCORT_RECRUIT_COST;
  }

  public toggleEscortPatrol(routeId: string): boolean {
    const r = this.routes.find((x) => x.id === routeId);
    if (!r) return false;
    if (r.escortAssigned) {
      r.escortAssigned = false;
      this.syncCaravansAndEscorts();
      this.emit('sfx', 'click');
      this.emit('toast', `Recalled Musketeer Escort from ${r.name}.`, 'warn');
      this.emit('stateChanged');
      return true;
    }
    if (this.metrics.gold < ESCORT_RECRUIT_COST) {
      this.emit('toast', `Need ${ESCORT_RECRUIT_COST}g to recruit a Musketeer Escort Patrol.`, 'warn');
      return false;
    }
    this.metrics.gold -= ESCORT_RECRUIT_COST;
    r.escortAssigned = true;
    this.metrics.score += 35;
    this.syncCaravansAndEscorts();
    this.emit('sfx', 'musket');
    this.emit('toast', `Imperial Musketeer Escort deployed to ${r.name}!`, 'good');
    this.triggerConceptIfNew('musketeers');
    if (!this.tutorialDone && this.tutorialStepIndex === 3) {
      this.tutorialStepIndex = 4;
    }
    this.emit('stateChanged');
    return true;
  }

  public commissionWonder(wonderId: string): boolean {
    const w = this.wonders.find((x) => x.id === wonderId);
    if (!w || w.built) return false;
    if (this.metrics.gold < w.cost) {
      this.emit('toast', `Need ${w.cost}g to commission ${w.name}.`, 'warn');
      return false;
    }
    this.metrics.gold -= w.cost;
    w.built = true;
    w.level = 1;
    const prov = this.provinces.find((p) => p.id === w.provinceId);
    if (prov) {
      prov.wonderBuilt = w.spriteKey;
      prov.prosperity = Math.min(100, prov.prosperity + 12);
      prov.unrest = Math.max(0, prov.unrest - 15);
    }
    if (w.id === 'grand_mosque') {
      this.metrics.stability = Math.min(100, this.metrics.stability + 12);
      this.metrics.publicTrust = Math.min(100, this.metrics.publicTrust + 10);
    } else if (w.id === 'royal_caravanserai') {
      this.metrics.tradeVitality = Math.min(100, this.metrics.tradeVitality + 12);
    } else if (w.id === 'paradise_garden') {
      this.metrics.tradeVitality = Math.min(100, this.metrics.tradeVitality + 14);
      this.metrics.publicTrust = Math.min(100, this.metrics.publicTrust + 12);
    }

    this.metrics.wondersBuilt = this.wonders.filter((x) => x.built).length;
    this.metrics.score += 250;
    this.emit('sfx', 'wonder');
    this.emit('toast', `Wonder Completed: ${w.name}!`, 'good');
    this.triggerConceptIfNew('wonders');
    this.tutorialDone = true;
    this.checkEndConditions();
    this.emit('stateChanged');
    return true;
  }

  public computeCaravanGold(route: TradeRoute): number {
    const fromP = this.provinces.find((p) => p.id === route.fromId);
    const toP = this.provinces.find((p) => p.id === route.toId);
    const guildFactor = 1 + (((fromP?.guildLevel ?? 1) + (toP?.guildLevel ?? 1)) - 2) * 0.16;
    const mountainBonus = route.useMountainPass ? 1.6 : 1.0;
    const blockadePenalty = !route.useMountainPass && route.lowlandBlockaded ? 0.55 : 1.0;
    const caravanseraiBonus = this.wonders.find((w) => w.id === 'royal_caravanserai')?.built ? 1.3 : 1.0;
    return Math.round(route.baseValue * guildFactor * mountainBonus * blockadePenalty * caravanseraiBonus);
  }

  public getSeasonName(): string {
    return SEASONS[this.metrics.seasonIndex % 4];
  }

  public step(dt: number): void {
    // Allow animated caravans to travel even on the title screen for a live world backdrop!
    const clampedDt = Math.min(0.2, Math.max(0, dt));
    if (this.screen === 'title') {
      this.stepAmbientCaravans(clampedDt);
      return;
    }
    if (this.screen !== 'playing' || this.paused) return;

    this.stepCaravansAndEscorts(clampedDt);

    // Season progression
    this.metrics.seasonProgress += clampedDt / SEASON_DURATION_SEC;
    if (this.metrics.seasonProgress >= 1) {
      this.metrics.seasonProgress -= 1;
      this.settleSeason();
    }

    // Periodic dynamic events (blockades / court petitions)
    this.eventCooldown -= clampedDt;
    if (this.eventCooldown <= 0) {
      this.eventCooldown = 22 + this.rand() * 14;
      this.triggerDynamicEvent();
    }

    this.checkEndConditions();
    this.emit('stateChanged');
  }

  private stepAmbientCaravans(dt: number): void {
    for (const c of this.caravans) {
      c.progress += c.direction * c.speed * 0.75 * dt;
      if (c.progress >= 1) {
        c.progress = 1;
        c.direction = -1;
      } else if (c.progress <= 0) {
        c.progress = 0;
        c.direction = 1;
      }
    }
    for (const e of this.escorts) {
      e.progress += e.direction * 0.065 * dt;
      if (e.progress >= 0.85) {
        e.progress = 0.85;
        e.direction = -1;
      } else if (e.progress <= 0.15) {
        e.progress = 0.15;
        e.direction = 1;
      }
    }
  }

  private stepCaravansAndEscorts(dt: number): void {
    for (const route of this.routes) {
      if (route.activeRaidTimer > 0) {
        route.activeRaidTimer = Math.max(0, route.activeRaidTimer - dt);
      }
    }

    for (const e of this.escorts) {
      if (e.firingTimer > 0) {
        e.firingTimer = Math.max(0, e.firingTimer - dt);
      }
      e.progress += e.direction * 0.095 * dt;
      if (e.progress >= 0.85) {
        e.progress = 0.85;
        e.direction = -1;
      } else if (e.progress <= 0.15) {
        e.progress = 0.15;
        e.direction = 1;
      }
    }

    for (const c of this.caravans) {
      const route = this.routes.find((r) => r.id === c.routeId);
      if (!route) continue;

      const prevProgress = c.progress;
      const speedMult = !route.useMountainPass && route.lowlandBlockaded ? 0.6 : 1.0;
      c.progress += c.direction * c.speed * speedMult * dt;

      // Midpoint bandit ambush check on Mountain Pass!
      const crossedMid =
        (prevProgress < 0.5 && c.progress >= 0.5) ||
        (prevProgress > 0.5 && c.progress <= 0.5);

      if (crossedMid && route.useMountainPass) {
        const ambushRoll = this.rand();
        if (ambushRoll < route.banditRisk) {
          route.activeRaidTimer = 2.6;
          if (route.escortAssigned) {
            const escort = this.escorts.find((e) => e.routeId === route.id);
            if (escort) escort.firingTimer = 0.7;
            this.metrics.raidsRepelled += 1;
            this.metrics.score += 30;
            this.metrics.stability = Math.min(100, this.metrics.stability + 0.8);
            this.emit('sfx', 'musket');
            this.emit('skirmish', route.id, true, 0);
            this.emit('toast', `Musketeer Escort repelled outlaws on ${route.name}!`, 'good');
          } else {
            const hasCaravanserai = this.wonders.find((w) => w.id === 'royal_caravanserai')?.built;
            const lossRatio = hasCaravanserai ? 0.25 : 0.52;
            const goldLost = Math.round(c.cargoGold * lossRatio);
            c.cargoGold = Math.max(10, c.cargoGold - goldLost);
            this.metrics.stability = Math.max(0, this.metrics.stability - 2.5);
            this.emit('sfx', 'raid');
            this.emit('skirmish', route.id, false, goldLost);
            this.emit(
              'toast',
              `Bandit ambush on ${route.name}! Lost ${goldLost}g — assign a Musketeer Escort!`,
              'danger'
            );
            this.triggerConceptIfNew('musketeers');
          }
        }
      }

      // Caravan arrival
      if (c.progress >= 1 || c.progress <= 0) {
        const arrivedCityId = c.progress >= 1 ? route.toId : route.fromId;
        c.progress = c.progress >= 1 ? 1 : 0;
        c.direction = c.progress >= 1 ? -1 : 1;

        const earned = c.cargoGold;
        this.metrics.gold += earned;
        this.metrics.caravansDelivered += 1;
        this.metrics.score += Math.round(earned * 0.5);
        this.emit('caravanDelivered', route.id, arrivedCityId, earned);
        this.emit('sfx', 'coin');

        // Reload cargo for return trip
        c.cargoGold = this.computeCaravanGold(route);
      }
    }
  }

  private settleSeason(): void {
    this.metrics.seasonIndex = (this.metrics.seasonIndex + 1) % 4;
    if (this.metrics.seasonIndex === 0) {
      this.metrics.year += 1;
    }

    const hasMosque = this.wonders.find((w) => w.id === 'grand_mosque')?.built ?? false;
    const hasGarden = this.wonders.find((w) => w.id === 'paradise_garden')?.built ?? false;

    let seasonTaxIncome = 0;
    let totalTrustDelta = 0;
    let totalStabilityDelta = 0;
    let revoltsCount = 0;

    for (const p of this.provinces) {
      const baseTax = 16 + p.prosperity * 0.22;
      if (p.taxPolicy === 'zabt_fair') {
        seasonTaxIncome += Math.round(baseTax * 1.0);
        p.unrest = Math.max(0, p.unrest - (3.5 + p.courtLevel * 1.5));
        p.prosperity = Math.min(100, p.prosperity + 1.5 + (hasGarden ? 1.5 : 0));
        totalTrustDelta += 0.9;
      } else if (p.taxPolicy === 'moderate') {
        seasonTaxIncome += Math.round(baseTax * 1.25);
        p.unrest = Math.max(0, Math.min(100, p.unrest + (2.5 - p.courtLevel * 1.4)));
        p.prosperity = Math.min(100, p.prosperity + (hasGarden ? 1.2 : 0.3));
      } else {
        // tax_farming
        seasonTaxIncome += Math.round(baseTax * 1.75);
        p.unrest = Math.min(100, p.unrest + Math.max(4, 13 - p.courtLevel * 2));
        p.prosperity = Math.max(20, p.prosperity - 3.5);
        totalTrustDelta -= 2.2;
      }

      if (hasMosque) {
        p.unrest = Math.max(0, p.unrest - 2.5);
      }

      // Revolt check
      if (p.unrest >= 72 && !p.revoltActive) {
        p.revoltActive = true;
        this.emit('sfx', 'revolt');
        this.emit(
          'toast',
          `Tax Revolt in ${p.name}! Switch to Fair Zabt taxes or expand Civic Courts!`,
          'danger'
        );
        this.triggerConceptIfNew('tax_farming');
      } else if (p.revoltActive && p.unrest < 45) {
        p.revoltActive = false;
        this.emit('toast', `Order restored in ${p.name}!`, 'good');
      }

      if (p.revoltActive) {
        revoltsCount += 1;
        seasonTaxIncome -= 18;
        totalStabilityDelta -= 4.5;
      } else if (p.courtLevel >= 2 && p.unrest < 25) {
        totalStabilityDelta += 0.9;
      }
    }

    // Escort & court upkeep
    const escortCount = this.routes.filter((r) => r.escortAssigned).length;
    const upkeep = escortCount * ESCORT_UPKEEP_PER_SEASON;
    const netSeasonGold = Math.max(-40, seasonTaxIncome - upkeep);
    this.metrics.gold = Math.max(0, this.metrics.gold + netSeasonGold);

    const avgProsperity =
      this.provinces.reduce((sum, p) => sum + p.prosperity, 0) / this.provinces.length;
    const avgGuild =
      this.provinces.reduce((sum, p) => sum + p.guildLevel, 0) / this.provinces.length;

    this.metrics.publicTrust = Math.max(0, Math.min(100, this.metrics.publicTrust + totalTrustDelta));
    this.metrics.tradeVitality = Math.max(
      15,
      Math.min(100, Math.round(avgProsperity * 0.65 + avgGuild * 10 + (hasGarden ? 8 : 0)))
    );
    this.metrics.stability = Math.max(
      0,
      Math.min(
        100,
        this.metrics.stability +
          totalStabilityDelta +
          (this.metrics.publicTrust >= 70 ? 1.2 : this.metrics.publicTrust < 40 ? -2.0 : 0)
      )
    );

    if (revoltsCount === 0) {
      this.emit(
        'toast',
        `${this.getSeasonName()} ${this.metrics.year}: Net Treasury ${netSeasonGold >= 0 ? '+' : ''}${netSeasonGold}g`,
        'good'
      );
    }
  }

  private triggerDynamicEvent(): void {
    // Toggle a lowland customs blockade on one route to encourage mountain pass detours
    const blockaded = this.routes.find((r) => r.lowlandBlockaded);
    if (blockaded) {
      blockaded.lowlandBlockaded = false;
      this.emit('toast', `Lowland customs cleared on ${blockaded.name}.`, 'good');
      return;
    }
    const candidates = this.routes.filter((r) => !r.useMountainPass);
    if (candidates.length > 0) {
      const target = candidates[Math.floor(this.rand() * candidates.length)];
      target.lowlandBlockaded = true;
      this.emit(
        'toast',
        `Customs delay on ${target.name}! Click the route to detour via Mountain Pass.`,
        'warn'
      );
    }
  }

  private checkEndConditions(): void {
    if (this.screen !== 'playing') return;
    if (this.metrics.stability <= 0) {
      this.screen = 'gameover';
      this.emit('sfx', 'revolt');
      this.emit('screenChanged', this.screen);
    } else if (this.metrics.wondersBuilt >= 3 && this.metrics.stability >= 80) {
      this.screen = 'victory';
      this.emit('sfx', 'wonder');
      this.emit('screenChanged', this.screen);
    }
  }
}
