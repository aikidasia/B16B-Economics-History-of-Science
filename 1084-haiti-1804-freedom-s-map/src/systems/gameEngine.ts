import EventEmitter from 'eventemitter3';
import {
  ACTIONS,
  HISTORICAL_EVENTS,
  PHASES,
  REGIONS,
  SYSTEM_GUIDES,
  TUTORIAL_STEPS,
} from '../data/historicalData';
import {
  ActionId,
  FactionId,
  GameState,
  HistoricalEvent,
  PhaseConfig,
  RegionId,
  RegionState,
  SystemGuide,
} from '../types';

export interface ActionEffectPayload {
  regionId: RegionId;
  actionId: ActionId;
  floatingText: string;
  color: string;
}

export interface HazardPayload {
  type: 'storm' | 'invasion';
  targetRegions: RegionId[];
  message: string;
  mitigated: boolean;
}

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function createInitialRegions(): Record<RegionId, RegionState> {
  return {
    northern_plain: {
      id: 'northern_plain',
      fortressLevel: 0,
      farmLevel: 1,
      cropsDiversified: false,
      portDefended: false,
      stormDamaged: false,
      control: 'independent',
    },
    central_mountains: {
      id: 'central_mountains',
      fortressLevel: 1,
      farmLevel: 0,
      cropsDiversified: false,
      portDefended: false,
      stormDamaged: false,
      control: 'independent',
    },
    inland_valleys: {
      id: 'inland_valleys',
      fortressLevel: 0,
      farmLevel: 1,
      cropsDiversified: false,
      portDefended: false,
      stormDamaged: false,
      control: 'independent',
    },
    port_cities: {
      id: 'port_cities',
      fortressLevel: 0,
      farmLevel: 0,
      cropsDiversified: false,
      portDefended: false,
      stormDamaged: false,
      control: 'france',
    },
    southern_coast: {
      id: 'southern_coast',
      fortressLevel: 0,
      farmLevel: 1,
      cropsDiversified: false,
      portDefended: false,
      stormDamaged: false,
      control: 'independent',
    },
  };
}

function createInitialState(): GameState {
  return {
    screen: 'title',
    phaseIndex: 0,
    ap: 3,
    maxAp: 3,
    resources: {
      supplies: 58,
      morale: 68,
      diplomacy: 48,
      defense: 44,
      sovereignty: 20,
    },
    regions: createInitialRegions(),
    diplomacy: {
      france: 'hostile',
      spain: 'neutral',
      britain: 'neutral',
      independent: 'allied',
    },
    selectedRegion: 'central_mountains',
    tutorialActive: true,
    tutorialStep: 0,
    seenGuides: {},
    phaseEventResolved: false,
    decisions: [],
    score: 0,
    lossReason: '',
    stormsSurvived: 0,
    invasionsRepelled: 0,
  };
}

function cloneState(state: GameState): GameState {
  return JSON.parse(JSON.stringify(state)) as GameState;
}

export class GameEngine extends EventEmitter {
  public state: GameState;
  private phaseCheckpoint: GameState | null = null;
  private paused = false;

  constructor() {
    super();
    this.state = createInitialState();
  }

  public getCurrentPhase(): PhaseConfig {
    return PHASES[Math.min(this.state.phaseIndex, PHASES.length - 1)];
  }

  public getCurrentEvent(): HistoricalEvent | undefined {
    return HISTORICAL_EVENTS.find((e) => e.phaseIndex === this.state.phaseIndex);
  }

  public startNewGame(skipTutorial = false): void {
    this.state = createInitialState();
    this.state.screen = 'playing';
    this.state.tutorialActive = !skipTutorial;
    this.state.tutorialStep = 0;
    this.phaseCheckpoint = cloneState(this.state);
    this.emit('state-change', this.state);
    this.emit('phase-change', this.getCurrentPhase());
  }

  public retryCurrentPhase(): void {
    if (this.phaseCheckpoint) {
      this.state = cloneState(this.phaseCheckpoint);
      this.state.screen = 'playing';
      this.state.tutorialActive = false;
      this.state.lossReason = '';
      // Give a small recovery boost so the player has a fair second chance
      this.state.resources.morale = Math.max(40, this.state.resources.morale);
      this.state.resources.defense = Math.max(40, this.state.resources.defense);
      this.state.resources.supplies = Math.max(35, this.state.resources.supplies);
      this.emit('state-change', this.state);
      this.emit('phase-change', this.getCurrentPhase());
    } else {
      this.startNewGame(true);
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public selectRegion(id: RegionId): void {
    if (this.state.screen !== 'playing') return;
    this.state.selectedRegion = id;
    if (this.state.tutorialActive && this.state.tutorialStep === 1) {
      this.state.tutorialStep = 2;
    }
    this.emit('region-selected', id);
    this.emit('state-change', this.state);
  }

  public nextTutorialStep(): void {
    if (!this.state.tutorialActive) return;
    if (this.state.tutorialStep >= TUTORIAL_STEPS.length - 1) {
      this.state.tutorialActive = false;
    } else {
      this.state.tutorialStep += 1;
      const step = TUTORIAL_STEPS[this.state.tutorialStep];
      if (step?.highlightRegion) {
        this.state.selectedRegion = step.highlightRegion;
        this.emit('region-selected', step.highlightRegion);
      }
    }
    this.emit('state-change', this.state);
  }

  public skipTutorial(): void {
    this.state.tutorialActive = false;
    this.emit('state-change', this.state);
  }

  public canPerformAction(regionId: RegionId, actionId: ActionId): {
    ok: boolean;
    reason?: string;
  } {
    if (this.state.screen !== 'playing') return { ok: false, reason: 'Not playing' };
    const cfg = REGIONS[regionId];
    const reg = this.state.regions[regionId];
    const def = ACTIONS[actionId];
    if (!cfg.availableActions.includes(actionId)) {
      return { ok: false, reason: 'Unavailable in this region' };
    }
    if (this.state.ap < def.apCost) {
      return { ok: false, reason: 'No Actions left — Advance Timeline' };
    }
    if (this.state.resources.supplies < def.suppliesCost) {
      return { ok: false, reason: `Needs ${def.suppliesCost} Supplies` };
    }
    if (actionId === 'upgrade_fortress' && reg.fortressLevel >= 3) {
      return { ok: false, reason: 'Fortress already Max Lv 3' };
    }
    if (actionId === 'diversify_crops' && reg.cropsDiversified) {
      return { ok: false, reason: 'Crops already diversified here' };
    }
    if (actionId === 'defend_port' && reg.portDefended) {
      return { ok: false, reason: 'Harbor defenses already active' };
    }
    return { ok: true };
  }

  public performAction(actionId: ActionId, targetRegionId?: RegionId): boolean {
    const regionId = targetRegionId ?? this.state.selectedRegion;
    const check = this.canPerformAction(regionId, actionId);
    if (!check.ok) {
      this.emit('toast', check.reason ?? 'Cannot perform action');
      return false;
    }

    const def = ACTIONS[actionId];
    const reg = this.state.regions[regionId];
    this.state.ap -= def.apCost;
    this.state.resources.supplies = clamp(
      this.state.resources.supplies - def.suppliesCost
    );

    let floatingText = '';
    let color = '#1f7a4c';
    let sfx: 'build' | 'seal' | 'click' = 'build';

    switch (actionId) {
      case 'upgrade_fortress': {
        reg.fortressLevel = Math.min(3, reg.fortressLevel + 1);
        reg.control = 'independent';
        this.state.resources.defense = clamp(this.state.resources.defense + 18);
        this.state.score += 120;
        floatingText = `Fortress Lv.${reg.fortressLevel} (+18 Defense)`;
        color = '#1d3975';
        sfx = 'build';
        break;
      }
      case 'cultivate_valley': {
        reg.farmLevel = Math.min(2, reg.farmLevel + 1);
        reg.stormDamaged = false;
        const gain = reg.cropsDiversified ? 28 : 24;
        this.state.resources.supplies = clamp(this.state.resources.supplies + gain);
        this.state.score += 90;
        floatingText = `+${gain} Supplies`;
        color = '#1f7a4c';
        sfx = 'build';
        break;
      }
      case 'diversify_crops': {
        reg.cropsDiversified = true;
        reg.farmLevel = Math.max(2, reg.farmLevel);
        reg.stormDamaged = false;
        this.state.resources.supplies = clamp(this.state.resources.supplies + 10);
        this.state.resources.morale = clamp(this.state.resources.morale + 6);
        this.state.score += 140;
        floatingText = 'Crops Diversified! (+10 Supplies)';
        color = '#1f7a4c';
        sfx = 'build';
        break;
      }
      case 'diplomatic_envoy': {
        this.state.resources.diplomacy = clamp(this.state.resources.diplomacy + 14);
        this.improveMostTenseFaction();
        this.state.score += 110;
        floatingText = '+14 Diplomacy';
        color = '#8a5a10';
        sfx = 'seal';
        break;
      }
      case 'defend_port': {
        reg.portDefended = true;
        reg.control = 'independent';
        this.state.resources.defense = clamp(this.state.resources.defense + 14);
        this.state.score += 110;
        floatingText = 'Port Defended (+14 Defense)';
        color = '#1d3975';
        sfx = 'build';
        break;
      }
      case 'rally_morale': {
        this.state.resources.morale = clamp(this.state.resources.morale + 14);
        this.state.score += 100;
        floatingText = '+14 Morale';
        color = '#b22a34';
        sfx = 'seal';
        break;
      }
    }

    if (this.state.tutorialActive && this.state.tutorialStep === 2) {
      this.state.tutorialStep = 3;
    }

    const payload: ActionEffectPayload = {
      regionId,
      actionId,
      floatingText,
      color,
    };
    this.emit('action-effect', payload, sfx);
    this.emit('state-change', this.state);
    return true;
  }

  private improveMostTenseFaction(): void {
    const order: FactionId[] = ['britain', 'spain', 'france'];
    for (const f of order) {
      if (this.state.diplomacy[f] === 'hostile') {
        this.state.diplomacy[f] = 'neutral';
        return;
      }
    }
    for (const f of order) {
      if (this.state.diplomacy[f] === 'neutral') {
        this.state.diplomacy[f] = 'allied';
        return;
      }
    }
  }

  public requestAdvanceTimeline(): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.tutorialActive) {
      this.state.tutorialActive = false;
    }
    // If current phase's historical event has not been resolved yet, trigger it!
    const evt = this.getCurrentEvent();
    if (evt && !this.state.phaseEventResolved) {
      this.emit('event-modal', evt);
      return;
    }
    this.completeCurrentPhaseAndAdvance();
  }

  public resolveEventChoice(eventId: string, choiceId: string): void {
    const evt = HISTORICAL_EVENTS.find((e) => e.id === eventId);
    if (!evt) return;
    const choice = evt.choices.find((c) => c.id === choiceId);
    if (!choice) return;

    const feedback = choice.apply(this.state);
    this.state.phaseEventResolved = true;
    this.state.decisions.push({
      year: evt.yearLabel,
      eventTitle: evt.title,
      choiceTitle: choice.title,
    });
    this.state.score += 150;
    this.emit('toast', feedback);
    this.completeCurrentPhaseAndAdvance();
  }

  private completeCurrentPhaseAndAdvance(): void {
    const phase = this.getCurrentPhase();

    // 1. Resolve Tropical Storm if active in this phase
    if (phase.hasStormRisk) {
      const affected: RegionId[] = ['southern_coast', 'inland_valleys'];
      let totalSupplyLoss = 0;
      let anyMitigated = false;

      for (const rId of affected) {
        const reg = this.state.regions[rId];
        if (reg.cropsDiversified) {
          totalSupplyLoss += 4;
          anyMitigated = true;
        } else {
          totalSupplyLoss += 13;
          reg.stormDamaged = true;
        }
      }
      this.state.resources.supplies = clamp(
        this.state.resources.supplies - totalSupplyLoss
      );
      if (!anyMitigated) {
        this.state.resources.morale = clamp(this.state.resources.morale - 8);
      }
      this.state.stormsSurvived += 1;

      const stormPayload: HazardPayload = {
        type: 'storm',
        targetRegions: affected,
        mitigated: anyMitigated,
        message: anyMitigated
          ? `Tropical Storm struck! Diversified crops limited losses to -${totalSupplyLoss} Supplies.`
          : `Tropical Storm damaged single-crop farms! -${totalSupplyLoss} Supplies, -8 Morale.`,
      };
      this.emit('hazard', stormPayload);
    }

    // 2. Resolve Imperial Invasion if active in this phase
    if (phase.hasInvasionRisk) {
      const fortBonus =
        this.state.regions.central_mountains.fortressLevel * 8 +
        (this.state.regions.port_cities.portDefended ? 8 : 0);
      const effectiveDefense = this.state.resources.defense + fortBonus;
      const repelled = effectiveDefense >= phase.invasionStrength;

      if (repelled) {
        this.state.resources.morale = clamp(this.state.resources.morale + 6);
        this.state.resources.supplies = clamp(this.state.resources.supplies - 8);
        this.state.invasionsRepelled += 1;
        this.state.score += 220;
      } else {
        const gap = Math.max(10, phase.invasionStrength - effectiveDefense);
        this.state.resources.morale = clamp(
          this.state.resources.morale - Math.round(gap * 0.8)
        );
        this.state.resources.defense = clamp(
          this.state.resources.defense - Math.round(gap * 0.65)
        );
        this.state.resources.supplies = clamp(this.state.resources.supplies - 12);
      }

      const invPayload: HazardPayload = {
        type: 'invasion',
        targetRegions: ['port_cities', 'central_mountains'],
        mitigated: repelled,
        message: repelled
          ? 'Mountain Fortresses & coastal defenses repelled the imperial fleet! (+6 Morale)'
          : 'Imperial forces breached coastal lines! Build Mountain Fortresses & Defend Ports.',
      };
      this.emit('hazard', invPayload);
    }

    // 3. Resolve International Embargo drain in 1804
    if (phase.embargoActive) {
      const diversifiedCount = Object.values(this.state.regions).filter(
        (r) => r.cropsDiversified
      ).length;
      const drain = Math.max(4, 16 - diversifiedCount * 5);
      this.state.resources.supplies = clamp(this.state.resources.supplies - drain);
    }

    // 4. Check Loss Conditions
    if (this.state.resources.morale <= 0) {
      this.triggerLoss(
        'Public Morale collapsed under relentless pressure. Rally communities and choose diplomatic alliances wisely.'
      );
      return;
    }
    if (this.state.resources.defense <= 0) {
      this.triggerLoss(
        'Island Defenses collapsed against imperial expeditions. Upgrade Mountain Fortresses and Defend Ports.'
      );
      return;
    }

    // 5. Check Victory Condition (completed Phase 4: 1804 Independence)
    if (this.state.phaseIndex >= PHASES.length - 1) {
      this.state.screen = 'victory';
      this.state.resources.sovereignty = 100;
      this.state.score +=
        this.state.resources.morale * 5 +
        this.state.resources.defense * 5 +
        this.state.resources.supplies * 4;
      this.emit('victory', this.state);
      this.emit('state-change', this.state);
      return;
    }

    // 6. Advance to Next Historical Phase
    this.state.phaseIndex += 1;
    this.state.ap = this.state.maxAp;
    this.state.phaseEventResolved = false;
    this.state.resources.sovereignty = clamp(
      20 + this.state.phaseIndex * 20
    );

    // Passive harvest from cultivated farms each phase
    const farmIncome = Object.values(this.state.regions).reduce(
      (sum, r) => sum + r.farmLevel * 5 + (r.cropsDiversified ? 5 : 0),
      0
    );
    this.state.resources.supplies = clamp(
      this.state.resources.supplies + Math.min(20, farmIncome)
    );

    // Apply historical diplomatic shifts for the new era
    const nextPhase = this.getCurrentPhase();
    if (nextPhase.index === 1) {
      // 1793-1794: Britain attacks, Spain offers arms
      this.state.diplomacy.britain = 'hostile';
      this.state.diplomacy.spain = 'allied';
      this.state.diplomacy.france = 'neutral';
    } else if (nextPhase.index === 3) {
      // 1802-1803: Imperial expedition arrives
      this.state.diplomacy.france = 'hostile';
    } else if (nextPhase.index === 4) {
      // 1804: International isolation / embargoes
      this.state.diplomacy.france = 'embargo';
      this.state.diplomacy.spain = 'embargo';
      this.state.diplomacy.britain = 'neutral';
      this.state.regions.port_cities.control = 'independent';
    }

    // Save checkpoint for "Try Again" from current phase
    this.phaseCheckpoint = cloneState(this.state);

    this.emit('phase-change', nextPhase);
    this.emit('state-change', this.state);

    // Auto-trigger step-by-step System Guide popup the first time a new system appears
    if (
      nextPhase.systemGuideId &&
      !this.state.seenGuides[nextPhase.systemGuideId]
    ) {
      this.state.seenGuides[nextPhase.systemGuideId] = true;
      const guide: SystemGuide = SYSTEM_GUIDES[nextPhase.systemGuideId];
      this.emit('guide-popup', guide);
    }
  }

  private triggerLoss(reason: string): void {
    this.state.screen = 'gameover';
    this.state.lossReason = reason;
    this.emit('game-over', this.state);
    this.emit('state-change', this.state);
  }
}
