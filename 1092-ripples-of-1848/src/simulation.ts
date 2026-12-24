import {
  CRACKDOWN_POPUP,
  END_YEAR,
  ERAS,
  REFORM_GOAL_TARGET,
  START_YEAR,
  getEraForYear,
} from './data/eras';
import { REGION_MAP, REGIONS } from './data/regions';
import type {
  GameSnapshot,
  Ideology,
  PopupData,
  RailPulse,
  RegionId,
  RegionState,
  RippleWave,
  ScreenMode,
  ToolId,
} from './types';

export interface SimCallbacks {
  onSfx?: (
    key: 'click' | 'ripple' | 'tick' | 'crackdown' | 'unlock' | 'victory' | 'defeat'
  ) => void;
  onToast?: (msg: string) => void;
  onStateChange?: () => void;
}

const YEAR_INTERVAL_SEC = 2.4;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function normalizeIdeologies(r: RegionState): void {
  r.conservative = Math.max(4, r.conservative);
  r.liberal = Math.max(4, r.liberal);
  r.nationalist = Math.max(4, r.nationalist);
  const sum = r.conservative + r.liberal + r.nationalist;
  r.conservative = Math.round((r.conservative / sum) * 100);
  r.liberal = Math.round((r.liberal / sum) * 100);
  r.nationalist = Math.max(4, 100 - r.conservative - r.liberal);

  if (r.liberal >= r.conservative && r.liberal >= r.nationalist) {
    r.dominant = 'liberal';
  } else if (r.nationalist >= r.conservative && r.nationalist >= r.liberal) {
    r.dominant = 'nationalist';
  } else {
    r.dominant = 'conservative';
  }
}

export class AtlasSimulation {
  screen: ScreenMode = 'title';
  year = START_YEAR;
  playing = false;
  influence = 4;
  readonly maxInfluence = 6;
  reformGoalYears = 0;
  selectedRegion: RegionId | null = null;
  tutorialStep = 0; // 0: click region, 1: deploy tool, 2: advance timeline, 3: done
  outcome: 'none' | 'victory' | 'defeat' = 'none';
  outcomeTitle = '';
  outcomeReflection = '';
  activePopup: PopupData | null = null;

  regions: Record<RegionId, RegionState>;
  ripples: RippleWave[] = [];
  railPulses: RailPulse[] = [];

  private nextRippleId = 1;
  private yearTimer = 0;
  private titleAmbientTimer = 0;
  private simTime = 0;
  private shownEras = new Set<string>(['vienna']);
  private shownCrackdownPopup = false;
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.regions = this.createInitialRegions();
  }

  private createInitialRegions(): Record<RegionId, RegionState> {
    const map = {} as Record<RegionId, RegionState>;
    for (const def of REGIONS) {
      const state: RegionState = {
        id: def.id,
        conservative: def.initial.conservative,
        liberal: def.initial.liberal,
        nationalist: def.initial.nationalist,
        dominant: 'conservative',
        agitation: def.id === 'paris' ? 28 : 14,
        freedom: def.initial.freedom,
        economy: def.initial.economy,
        reformLocked: false,
        crackdownTurns: 0,
        crackdownCount: 0,
        reformYears: 0,
        railLinks: [],
        lastSurgeAt: -10,
      };
      normalizeIdeologies(state);
      map[def.id] = state;
    }
    return map;
  }

  reset(startImmediately = true): void {
    this.year = START_YEAR;
    this.playing = false;
    this.influence = 4;
    this.reformGoalYears = 0;
    this.selectedRegion = null;
    this.tutorialStep = 0;
    this.outcome = 'none';
    this.outcomeTitle = '';
    this.outcomeReflection = '';
    this.activePopup = null;
    this.yearTimer = 0;
    this.shownEras = new Set<string>(['vienna']);
    this.shownCrackdownPopup = false;
    this.regions = this.createInitialRegions();
    this.ripples = [];
    this.railPulses = [];
    this.screen = startImmediately ? 'playing' : 'title';
    this.spawnRipple('paris', 'liberal', 110);
    this.callbacks.onStateChange?.();
  }

  startGame(): void {
    this.reset(true);
    this.callbacks.onSfx?.('unlock');
  }

  getUnlockedTools(): Record<ToolId, boolean> {
    return {
      press: true,
      rally: true,
      rail: this.year >= 1830,
      convention: this.year >= 1848,
    };
  }

  selectRegion(id: RegionId | null): void {
    this.selectedRegion = id;
    if (id) {
      this.callbacks.onSfx?.('click');
      if (this.tutorialStep === 0 && this.screen === 'playing') {
        this.tutorialStep = 1;
      }
    }
    this.callbacks.onStateChange?.();
  }

  skipTutorial(): void {
    this.tutorialStep = 3;
    this.callbacks.onSfx?.('click');
    this.callbacks.onStateChange?.();
  }

  dismissPopup(): void {
    this.activePopup = null;
    this.callbacks.onSfx?.('click');
    this.callbacks.onStateChange?.();
  }

  togglePlay(): void {
    if (this.screen !== 'playing' || this.activePopup) return;
    this.playing = !this.playing;
    this.callbacks.onSfx?.('click');
    if (this.playing && this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this.callbacks.onToast?.('Tutorial complete! Guide Europe toward reform through 1871.');
    }
    this.callbacks.onStateChange?.();
  }

  setPlaying(value: boolean): void {
    this.playing = value;
    this.callbacks.onStateChange?.();
  }

  getNextUnlinkedNeighbor(regionId: RegionId): RegionId | null {
    const def = REGION_MAP[regionId];
    const state = this.regions[regionId];
    let best: RegionId | null = null;
    let bestDist = Infinity;
    for (const nId of def.neighbors) {
      if (state.railLinks.includes(nId)) continue;
      const nDef = REGION_MAP[nId];
      const dx = nDef.capitalPos.x - def.capitalPos.x;
      const dy = nDef.capitalPos.y - def.capitalPos.y;
      const d = Math.hypot(dx, dy);
      if (d < bestDist) {
        bestDist = d;
        best = nId;
      }
    }
    return best;
  }

  deployTool(regionId: RegionId, toolId: ToolId): boolean {
    if (this.screen !== 'playing' || this.activePopup) return false;
    const unlocked = this.getUnlockedTools();
    if (!unlocked[toolId]) return false;

    const r = this.regions[regionId];
    const def = REGION_MAP[regionId];
    const costs: Record<ToolId, number> = {
      press: 1,
      rally: 1,
      rail: 2,
      convention: 2,
    };
    const cost = costs[toolId];
    if (this.influence < cost) {
      this.callbacks.onToast?.('Not enough Influence. Advance the timeline (+1 Yr) to earn more.');
      return false;
    }

    if (toolId === 'press') {
      this.influence -= cost;
      const crackdownMod = r.crackdownTurns > 0 ? 0.72 : 1;
      r.liberal += Math.round(18 * crackdownMod);
      r.nationalist += Math.round(5 * crackdownMod);
      r.conservative -= Math.round(14 * crackdownMod);
      r.agitation = clamp(r.agitation + 22, 0, 100);
      r.freedom = clamp(r.freedom + 5, 0, 100);
      r.lastSurgeAt = this.simTime;
      normalizeIdeologies(r);
      this.spawnRipple(regionId, 'liberal', 155);
      this.spreadToNeighbors(regionId, 'liberal', 9);
      this.callbacks.onSfx?.('ripple');
      this.callbacks.onToast?.(`Printing Press distributed reform pamphlets from ${def.capital}!`);
    } else if (toolId === 'rally') {
      this.influence -= cost;
      const unificationBonus =
        this.year >= 1859 && (regionId === 'italy' || regionId === 'berlin' || regionId === 'frankfurt')
          ? 1.35
          : 1;
      r.nationalist += Math.round(19 * unificationBonus);
      r.liberal += 5;
      r.conservative -= Math.round(15 * unificationBonus);
      r.agitation = clamp(r.agitation + 24, 0, 100);
      r.lastSurgeAt = this.simTime;
      normalizeIdeologies(r);
      this.spawnRipple(regionId, 'nationalist', 160);
      this.spreadToNeighbors(regionId, 'nationalist', 9);
      this.callbacks.onSfx?.('ripple');
      this.callbacks.onToast?.(`Civic Coalition rallied national unity in ${def.name}!`);
    } else if (toolId === 'rail') {
      const targetNeighbor = this.getNextUnlinkedNeighbor(regionId);
      if (!targetNeighbor) {
        this.callbacks.onToast?.(`${def.capital} is already linked by rail to all neighbors.`);
        return false;
      }
      this.influence -= cost;
      r.railLinks.push(targetNeighbor);
      this.regions[targetNeighbor].railLinks.push(regionId);
      r.economy = clamp(r.economy + 9, 0, 100);
      this.regions[targetNeighbor].economy = clamp(this.regions[targetNeighbor].economy + 8, 0, 100);
      r.liberal += 6;
      this.regions[targetNeighbor].liberal += 6;
      normalizeIdeologies(r);
      normalizeIdeologies(this.regions[targetNeighbor]);
      this.spawnRailPulse(regionId, targetNeighbor, 'liberal');
      this.spawnRipple(regionId, 'liberal', 120);
      this.callbacks.onSfx?.('unlock');
      this.callbacks.onToast?.(
        `Rail & Telegraph linked ${def.capital} to ${REGION_MAP[targetNeighbor].capital}!`
      );
    } else if (toolId === 'convention') {
      if (r.reformLocked) {
        this.callbacks.onToast?.(`${def.capital} already has a Constitutional Convention active.`);
        return false;
      }
      if (r.liberal + r.nationalist < 45) {
        this.callbacks.onToast?.('Need at least 45% combined Liberal + Nationalist support first.');
        return false;
      }
      this.influence -= cost;
      r.reformLocked = true;
      r.crackdownTurns = 0;
      r.freedom = clamp(r.freedom + 14, 0, 100);
      r.economy = clamp(r.economy + 6, 0, 100);
      r.liberal += 10;
      r.nationalist += 6;
      normalizeIdeologies(r);
      const waveType: Ideology = r.nationalist > r.liberal ? 'nationalist' : 'liberal';
      this.spawnRipple(regionId, waveType, 185);
      this.spreadToNeighbors(regionId, waveType, 12);
      this.callbacks.onSfx?.('unlock');
      this.callbacks.onToast?.(`Constitutional Convention ratified in ${def.capital}!`);
    }

    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
    }

    this.callbacks.onStateChange?.();
    return true;
  }

  private spreadToNeighbors(sourceId: RegionId, ideology: Ideology, baseStrength: number): void {
    const source = this.regions[sourceId];
    const def = REGION_MAP[sourceId];
    for (const nId of def.neighbors) {
      const n = this.regions[nId];
      const hasRail = source.railLinks.includes(nId);
      const mult = hasRail ? 1.6 : 1.0;
      const delta = Math.round(baseStrength * mult);
      if (ideology === 'liberal') {
        n.liberal += delta;
        n.conservative -= Math.round(delta * 0.7);
      } else if (ideology === 'nationalist') {
        n.nationalist += delta;
        n.conservative -= Math.round(delta * 0.7);
      }
      n.agitation = clamp(n.agitation + Math.round(14 * mult), 0, 100);
      normalizeIdeologies(n);
      if (hasRail) {
        this.spawnRailPulse(sourceId, nId, ideology);
      }
    }
  }

  spawnRipple(regionId: RegionId, ideology: Ideology, maxRadius = 150, inward = false): void {
    const pos = REGION_MAP[regionId].capitalPos;
    this.ripples.push({
      id: this.nextRippleId++,
      x: pos.x,
      y: pos.y,
      ideology,
      radius: inward ? maxRadius * 0.75 : 14,
      maxRadius,
      alpha: 0.9,
      inward,
    });
  }

  private spawnRailPulse(from: RegionId, to: RegionId, ideology: Ideology): void {
    this.railPulses.push({ from, to, progress: 0, ideology });
  }

  stepYear(): void {
    if (this.screen !== 'playing' || this.activePopup) return;
    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this.callbacks.onToast?.('Great! Keep spreading reform and watch for era milestones.');
    }

    this.year += 1;
    this.yearTimer = 0;
    this.influence = Math.min(this.maxInfluence, this.influence + 2);
    this.callbacks.onSfx?.('tick');

    // 1. Check historical era milestones & scripted surges
    this.processEraMilestones();

    // 2. Passive spread from high-agitation / reformed regions + crackdown penalties
    const neighborBoosts: Record<RegionId, { lib: number; nat: number; agit: number }> = {
      paris: { lib: 0, nat: 0, agit: 0 },
      london: { lib: 0, nat: 0, agit: 0 },
      frankfurt: { lib: 0, nat: 0, agit: 0 },
      berlin: { lib: 0, nat: 0, agit: 0 },
      vienna: { lib: 0, nat: 0, agit: 0 },
      budapest: { lib: 0, nat: 0, agit: 0 },
      italy: { lib: 0, nat: 0, agit: 0 },
      stpetersburg: { lib: 0, nat: 0, agit: 0 },
    };

    for (const def of REGIONS) {
      const r = this.regions[def.id];

      // Active crackdown inflicts long-term Freedom & Economy penalties
      if (r.crackdownTurns > 0) {
        r.crackdownTurns -= 1;
        r.freedom = clamp(r.freedom - 5, 8, 100);
        r.economy = clamp(r.economy - 4, 10, 100);
        r.conservative += 4;
        r.agitation = clamp(r.agitation - 10, 0, 100);
      } else {
        // Gentle recovery when not suppressed
        if (r.dominant !== 'conservative') {
          r.freedom = clamp(r.freedom + 2, 0, 100);
          r.economy = clamp(r.economy + 1.5, 0, 100);
          r.reformYears += 1;
        } else {
          r.freedom = clamp(r.freedom - 0.5, 10, 100);
        }
        // Rail links grow economy organically
        if (r.railLinks.length > 0) {
          r.economy = clamp(r.economy + r.railLinks.length * 1.2, 0, 100);
        }
      }

      // Locked constitutional conventions resist conservative drift
      if (r.reformLocked) {
        r.conservative = Math.max(8, r.conservative - 3);
        r.freedom = clamp(r.freedom + 1.5, 0, 100);
      }

      // Natural ripple spillover to neighbors when agitation is high or region is reformed
      if (r.dominant !== 'conservative' && r.agitation >= 28) {
        for (const nId of def.neighbors) {
          const hasRail = r.railLinks.includes(nId);
          const rate = hasRail ? 4.5 : 2.5;
          if (r.dominant === 'liberal') neighborBoosts[nId].lib += rate;
          else neighborBoosts[nId].nat += rate;
          neighborBoosts[nId].agit += hasRail ? 8 : 4;
          if (hasRail) {
            this.spawnRailPulse(def.id, nId, r.dominant);
          }
        }
      }

      // Agitation cools slightly each year
      r.agitation = clamp(r.agitation - 5, 6, 100);
    }

    for (const def of REGIONS) {
      const r = this.regions[def.id];
      const b = neighborBoosts[def.id];
      r.liberal += b.lib;
      r.nationalist += b.nat;
      r.agitation = clamp(r.agitation + b.agit, 0, 100);
      normalizeIdeologies(r);
    }

    // 3. AI Monarchy Counter-Pressure (Conservative Crackdown)
    this.processConservativeAI();

    // 4. Check Reform Goal counter (4+ target capitals reformed)
    const reformedTargets = this.getReformedTargetCount();
    if (reformedTargets >= 4) {
      this.reformGoalYears += 1;
    }

    // 5. Evaluate Win / Loss conditions
    this.checkEndConditions();
    this.callbacks.onStateChange?.();
  }

  private processEraMilestones(): void {
    const era = getEraForYear(this.year);
    if (!this.shownEras.has(era.id)) {
      this.shownEras.add(era.id);
      this.playing = false;
      this.activePopup = {
        eyebrow: era.eyebrow,
        title: era.title,
        body: era.body,
        callout: era.callout,
      };
      this.callbacks.onSfx?.('unlock');

      if (era.id === 'railways') {
        // 1830 July Revolution surge in Paris!
        const paris = this.regions.paris;
        paris.liberal += 16;
        paris.agitation = clamp(paris.agitation + 30, 0, 100);
        normalizeIdeologies(paris);
        this.spawnRipple('paris', 'liberal', 190);
      } else if (era.id === 'springtime') {
        // 1848 synchronized wave across Europe!
        const waveCapitals: { id: RegionId; ideo: Ideology }[] = [
          { id: 'paris', ideo: 'liberal' },
          { id: 'vienna', ideo: 'liberal' },
          { id: 'berlin', ideo: 'liberal' },
          { id: 'budapest', ideo: 'nationalist' },
          { id: 'italy', ideo: 'nationalist' },
        ];
        for (const w of waveCapitals) {
          const r = this.regions[w.id];
          if (w.ideo === 'liberal') r.liberal += 15;
          else r.nationalist += 16;
          r.agitation = clamp(r.agitation + 32, 0, 100);
          normalizeIdeologies(r);
          this.spawnRipple(w.id, w.ideo, 175);
        }
      } else if (era.id === 'unification') {
        // 1859 Nationalist momentum in Italy & Germany
        for (const id of ['italy', 'berlin', 'frankfurt'] as RegionId[]) {
          const r = this.regions[id];
          r.nationalist += 14;
          r.agitation = clamp(r.agitation + 24, 0, 100);
          normalizeIdeologies(r);
          this.spawnRipple(id, 'nationalist', 165);
        }
      }
    }
  }

  private processConservativeAI(): void {
    // Crackdowns begin after 1821 and happen periodically on agitated, unlocked capitals
    if (this.year < 1822) return;
    const cadence = this.year >= 1849 ? 3 : 4;
    if ((this.year - 1822) % cadence !== 0) return;

    // Pick the most agitated target capital that is not locked and not already under crackdown
    const candidates = REGIONS.filter(
      (d) =>
        d.isTargetCapital &&
        !this.regions[d.id].reformLocked &&
        this.regions[d.id].crackdownTurns === 0
    ).sort((a, b) => this.regions[b.id].agitation - this.regions[a.id].agitation);

    const targetDef = candidates[0];
    if (!targetDef) return;

    const r = this.regions[targetDef.id];
    r.crackdownTurns = 3;
    r.crackdownCount += 1;
    r.conservative += 14;
    r.freedom = clamp(r.freedom - 8, 8, 100);
    r.economy = clamp(r.economy - 6, 10, 100);
    r.agitation = clamp(r.agitation - 18, 0, 100);
    normalizeIdeologies(r);

    this.spawnRipple(targetDef.id, 'conservative', 145, true);
    this.callbacks.onSfx?.('crackdown');
    this.callbacks.onToast?.(
      `Conservative Crackdown in ${targetDef.capital}! Censorship hurts Freedom & Economy.`
    );

    if (!this.shownCrackdownPopup && !this.activePopup) {
      this.shownCrackdownPopup = true;
      this.playing = false;
      this.activePopup = { ...CRACKDOWN_POPUP };
    }
  }

  private checkEndConditions(): void {
    const avgFreedom = this.getAvgFreedom();
    const avgEconomy = this.getAvgEconomy();
    const reformedTargets = this.getReformedTargetCount();

    if (this.reformGoalYears >= REFORM_GOAL_TARGET) {
      this.finishGame(
        'victory',
        'Constitutional Triumph!',
        `By ${this.year}, your analysis and civic networks kept Liberal and Nationalist reforms alive across ${reformedTargets} major European capitals for ${this.reformGoalYears} years. Just as 19th-century print culture, railways, and parliaments reshaped Europe, open societies paired political freedom (${avgFreedom}%) with steady economic growth (${avgEconomy}%).`
      );
      return;
    }

    if (avgFreedom < 22 || avgEconomy < 22) {
      this.finishGame(
        'defeat',
        'Age of Censorship & Stagnation',
        `By ${this.year}, repeated conservative crackdowns drove Europe's Political Freedom (${avgFreedom}%) and Economic Growth (${avgEconomy}%) into crisis. Historically, regimes that relied solely on censorship struggled to modernize—try building Rail Links and Constitutional Conventions to protect capitals from backlash!`
      );
      return;
    }

    if (this.year >= END_YEAR) {
      if (reformedTargets >= 3 && avgFreedom >= 48) {
        this.finishGame(
          'victory',
          '1871: A Reshaped Europe',
          `You guided Europe from the 1815 Congress of Vienna to 1871 with ${reformedTargets} of 5 target capitals transformed by reform and ${avgFreedom}% average Political Freedom. Even when conservative monarchies pushed back, railways, constitutions, and national identity permanently changed the continent.`
        );
      } else {
        this.finishGame(
          'defeat',
          '1871: The Old Order Endures',
          `Europe reached 1871 with only ${reformedTargets} of 5 target capitals reformed and ${avgFreedom}% Political Freedom. Try using Printing Presses early, connecting capitals with Rail Links in 1830, and locking in Constitutional Conventions starting in 1848!`
        );
      }
    }
  }

  private finishGame(outcome: 'victory' | 'defeat', title: string, reflection: string): void {
    this.screen = 'gameover';
    this.playing = false;
    this.outcome = outcome;
    this.outcomeTitle = title;
    this.outcomeReflection = reflection;
    this.activePopup = null;
    this.callbacks.onSfx?.(outcome === 'victory' ? 'victory' : 'defeat');
  }

  update(dt: number): void {
    const safeDt = Math.min(dt, 0.1);
    this.simTime += safeDt;

    // Gentle ambient ripples on title screen so the live map feels alive
    if (this.screen === 'title') {
      this.titleAmbientTimer += safeDt;
      if (this.titleAmbientTimer >= 1.7) {
        this.titleAmbientTimer = 0;
        const sampleIds: RegionId[] = ['paris', 'vienna', 'berlin', 'budapest', 'italy'];
        const pick = sampleIds[Math.floor(this.simTime) % sampleIds.length];
        const ideo: Ideology = pick === 'budapest' || pick === 'italy' ? 'nationalist' : 'liberal';
        this.spawnRipple(pick, ideo, 130);
      }
    }

    // Advance timeline if playing
    if (this.screen === 'playing' && this.playing && !this.activePopup) {
      this.yearTimer += safeDt;
      if (this.yearTimer >= YEAR_INTERVAL_SEC) {
        this.yearTimer -= YEAR_INTERVAL_SEC;
        this.stepYear();
      }
    }

    // Animate ripple waves
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      if (rp.inward) {
        rp.radius -= safeDt * 92;
        rp.alpha = clamp(rp.radius / (rp.maxRadius * 0.75), 0, 0.9);
        if (rp.radius <= 10) this.ripples.splice(i, 1);
      } else {
        rp.radius += safeDt * 115;
        rp.alpha = clamp(1 - rp.radius / rp.maxRadius, 0, 0.9);
        if (rp.radius >= rp.maxRadius) this.ripples.splice(i, 1);
      }
    }

    // Animate rail pulses
    for (let i = this.railPulses.length - 1; i >= 0; i--) {
      this.railPulses[i].progress += safeDt * 0.85;
      if (this.railPulses[i].progress >= 1) {
        this.railPulses.splice(i, 1);
      }
    }
  }

  sim(seconds: number): void {
    const step = 1 / 60;
    const steps = Math.max(1, Math.round(seconds / step));
    for (let i = 0; i < steps; i++) {
      this.update(step);
    }
  }

  getAvgFreedom(): number {
    let total = 0;
    for (const d of REGIONS) total += this.regions[d.id].freedom;
    return Math.round(total / REGIONS.length);
  }

  getAvgEconomy(): number {
    let total = 0;
    for (const d of REGIONS) total += this.regions[d.id].economy;
    return Math.round(total / REGIONS.length);
  }

  getReformedTargetCount(): number {
    let count = 0;
    for (const d of REGIONS) {
      if (d.isTargetCapital && this.regions[d.id].dominant !== 'conservative') {
        count += 1;
      }
    }
    return count;
  }

  getRailCount(): number {
    let links = 0;
    for (const d of REGIONS) links += this.regions[d.id].railLinks.length;
    return Math.floor(links / 2);
  }

  getScore(): number {
    const freedom = this.getAvgFreedom();
    const economy = this.getAvgEconomy();
    const targets = this.getReformedTargetCount();
    return Math.round(
      this.reformGoalYears * 120 + targets * 150 + freedom * 6 + economy * 4 + this.getRailCount() * 50
    );
  }

  getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      year: this.year,
      eraName: getEraForYear(this.year).shortName,
      playing: this.playing,
      influence: this.influence,
      maxInfluence: this.maxInfluence,
      avgFreedom: this.getAvgFreedom(),
      avgEconomy: this.getAvgEconomy(),
      reformedTargetCount: this.getReformedTargetCount(),
      targetCapitalTotal: 5,
      reformGoalYears: this.reformGoalYears,
      reformGoalTarget: REFORM_GOAL_TARGET,
      railCount: this.getRailCount(),
      score: this.getScore(),
      outcome: this.outcome,
      outcomeTitle: this.outcomeTitle,
      outcomeReflection: this.outcomeReflection,
      selectedRegion: this.selectedRegion,
      tutorialStep: this.tutorialStep,
      unlockedTools: this.getUnlockedTools(),
      activePopup: this.activePopup,
    };
  }
}
