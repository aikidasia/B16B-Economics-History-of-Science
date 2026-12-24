import EventEmitter from 'eventemitter3';
import {
  ACTIONS,
  CIVIC_EVENTS,
  CONCEPTS,
  MILESTONES,
  POLICIES,
  TUTORIAL_STEPS,
} from '../data/civicData';
import type {
  CivicEventDef,
  CivicMetrics,
  MetricDeltas,
  MilestoneDef,
  PillarId,
  SimulationState,
} from '../types';

const SECONDS_PER_YEAR_1X = 6.5;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

export interface SimulationEvents {
  stateChanged: (state: SimulationState) => void;
  yearAdvanced: (year: number, state: SimulationState) => void;
  conceptUnlocked: (conceptId: string) => void;
  eventTriggered: (event: CivicEventDef) => void;
  milestoneAchieved: (milestone: MilestoneDef) => void;
  policyToggled: (policyId: string, enabled: boolean, pillar: PillarId) => void;
  actionTriggered: (actionId: string, pillar: PillarId) => void;
  gameEnded: (state: SimulationState) => void;
  bannerMessage: (msg: string) => void;
}

export function createInitialState(highScore = 0): SimulationState {
  const state: SimulationState = {
    screen: 'title',
    year: 1,
    maxYears: 30,
    yearProgress: 0,
    speed: 1,
    metrics: {
      prosperity: 56,
      trust: 56,
      innovation: 52,
      equity: 54,
      treasury: 120,
    },
    deltas: {
      prosperity: 0,
      trust: 0,
      innovation: 0,
      equity: 0,
      treasury: 0,
    },
    budgets: {
      macro: 55,
      dialogue: 50,
      research: 50,
      democracy: 50,
    },
    activePolicies: {
      transit_parks: true,
      fin_literacy: false,
      media_workshops: false,
      town_halls: true,
      open_libraries: false,
      green_grants: false,
      part_budget: false,
      accessible_voting: false,
    },
    actionCooldowns: {},
    unlockedConcepts: ['balanced_budget', 'civic_synergy'],
    triggeredEvents: [],
    activeEventId: null,
    achievedMilestones: [],
    synergyLevel: 'Balanced',
    tutorialStep: 0,
    endReason: null,
    score: 0,
    highScore,
  };
  return state;
}

export class CivicSimulation extends EventEmitter<SimulationEvents> {
  public state: SimulationState;
  private consecutiveInsolventYears = 0;

  constructor(highScore = 0) {
    super();
    this.state = createInitialState(highScore);
    this.recomputeProjectedDeltas();
  }

  public hydrate(saved: Partial<SimulationState> | null, highScore: number): void {
    const base = createInitialState(highScore);
    if (!saved || typeof saved !== 'object') {
      this.state = base;
      this.recomputeProjectedDeltas();
      return;
    }
    const m = saved.metrics && typeof saved.metrics === 'object' ? saved.metrics : base.metrics;
    const b = saved.budgets && typeof saved.budgets === 'object' ? saved.budgets : base.budgets;
    this.state = {
      ...base,
      ...saved,
      screen: 'title',
      year: Number.isFinite(saved.year) ? clamp(Math.floor(saved.year!), 1, 30) : 1,
      yearProgress: Number.isFinite(saved.yearProgress) ? clamp(saved.yearProgress!, 0, 1) : 0,
      speed: saved.speed === 0 || saved.speed === 1 || saved.speed === 2 ? saved.speed : 1,
      metrics: {
        prosperity: Number.isFinite(m.prosperity) ? clamp(m.prosperity, 0, 100) : base.metrics.prosperity,
        trust: Number.isFinite(m.trust) ? clamp(m.trust, 0, 100) : base.metrics.trust,
        innovation: Number.isFinite(m.innovation) ? clamp(m.innovation, 0, 100) : base.metrics.innovation,
        equity: Number.isFinite(m.equity) ? clamp(m.equity, 0, 100) : base.metrics.equity,
        treasury: Number.isFinite(m.treasury) ? clamp(m.treasury, -200, 999) : base.metrics.treasury,
      },
      budgets: {
        macro: Number.isFinite(b.macro) ? clamp(b.macro, 0, 100) : base.budgets.macro,
        dialogue: Number.isFinite(b.dialogue) ? clamp(b.dialogue, 0, 100) : base.budgets.dialogue,
        research: Number.isFinite(b.research) ? clamp(b.research, 0, 100) : base.budgets.research,
        democracy: Number.isFinite(b.democracy) ? clamp(b.democracy, 0, 100) : base.budgets.democracy,
      },
      activePolicies: saved.activePolicies && typeof saved.activePolicies === 'object'
        ? { ...base.activePolicies, ...saved.activePolicies }
        : { ...base.activePolicies },
      actionCooldowns: saved.actionCooldowns && typeof saved.actionCooldowns === 'object'
        ? { ...saved.actionCooldowns }
        : {},
      unlockedConcepts: Array.isArray(saved.unlockedConcepts)
        ? saved.unlockedConcepts
        : [...base.unlockedConcepts],
      triggeredEvents: Array.isArray(saved.triggeredEvents) ? saved.triggeredEvents : [],
      activeEventId: typeof saved.activeEventId === 'string' ? saved.activeEventId : null,
      achievedMilestones: Array.isArray(saved.achievedMilestones) ? saved.achievedMilestones : [],
      tutorialStep: Number.isFinite(saved.tutorialStep) ? saved.tutorialStep! : -1,
      endReason: null,
      highScore: Math.max(highScore, Number.isFinite(saved.highScore) ? saved.highScore! : 0),
    };
    this.recomputeProjectedDeltas();
    this.updateScore();
    this.emit('stateChanged', this.state);
  }

  public startNewTerm(skipTutorial = false): void {
    const hs = this.state.highScore;
    this.state = createInitialState(hs);
    this.consecutiveInsolventYears = 0;
    this.state.screen = 'playing';
    this.state.tutorialStep = skipTutorial ? -1 : 0;
    this.state.speed = skipTutorial ? 1 : 0; // Pause during onboarding tutorial so player isn't rushed
    this.recomputeProjectedDeltas();
    this.updateScore();
    this.emit('stateChanged', this.state);
  }

  public resumeSavedTerm(): void {
    this.state.screen = 'playing';
    this.state.tutorialStep = -1;
    this.state.speed = 1;
    this.recomputeProjectedDeltas();
    this.updateScore();
    this.emit('stateChanged', this.state);
  }

  public setSpeed(speed: 0 | 1 | 2): void {
    this.state.speed = speed;
    this.emit('stateChanged', this.state);
  }

  public setTutorialStep(step: number): void {
    if (step >= TUTORIAL_STEPS.length || step < 0) {
      this.state.tutorialStep = -1;
      if (this.state.speed === 0) {
        this.state.speed = 1;
      }
      this.emit('bannerMessage', 'Tutorial complete! Guide Knowledge City to Year 30.');
    } else {
      this.state.tutorialStep = step;
    }
    this.emit('stateChanged', this.state);
  }

  public setBudget(pillar: PillarId, value: number): void {
    this.state.budgets[pillar] = clamp(Math.round(value), 0, 100);
    this.recomputeProjectedDeltas();
    this.emit('stateChanged', this.state);
  }

  public togglePolicy(policyId: string): void {
    const policy = POLICIES.find((p) => p.id === policyId);
    if (!policy) return;
    const next = !this.state.activePolicies[policyId];
    this.state.activePolicies[policyId] = next;
    this.recomputeProjectedDeltas();
    this.emit('policyToggled', policyId, next, policy.pillar);
    if (next) {
      this.unlockConcept(policy.conceptId, true);
      this.emit('bannerMessage', `Activated: ${policy.name}`);
    } else {
      this.emit('bannerMessage', `Paused: ${policy.name}`);
    }
    if (this.state.tutorialStep === TUTORIAL_STEPS.length - 1) {
      this.setTutorialStep(-1);
    }
    this.emit('stateChanged', this.state);
  }

  public triggerAction(actionId: string): boolean {
    const action = ACTIONS.find((a) => a.id === actionId);
    if (!action) return false;
    const cd = this.state.actionCooldowns[actionId] ?? 0;
    if (cd > 0) return false;
    if (this.state.metrics.treasury < action.cost - 20) {
      this.emit('bannerMessage', 'Treasury too low for this civic action right now!');
      return false;
    }

    this.state.metrics.treasury = round1(this.state.metrics.treasury - action.cost);
    this.applyEffects(action.effects);
    this.state.actionCooldowns[actionId] = action.cooldownYears;
    this.recomputeProjectedDeltas();
    this.updateScore();
    this.emit('actionTriggered', actionId, action.pillar);
    this.unlockConcept(action.conceptId, true);
    this.emit('bannerMessage', `Completed: ${action.name}!`);
    if (this.state.tutorialStep === TUTORIAL_STEPS.length - 1) {
      this.setTutorialStep(-1);
    }
    this.emit('stateChanged', this.state);
    return true;
  }

  public resolveEvent(choiceId: string): void {
    if (!this.state.activeEventId) return;
    const ev = CIVIC_EVENTS.find((e) => e.id === this.state.activeEventId);
    if (!ev) return;
    const choice = ev.choices.find((c) => c.id === choiceId);
    if (!choice) return;

    this.applyEffects(choice.effects);
    this.state.activeEventId = null;
    if (this.state.speed === 0) {
      this.state.speed = 1;
    }
    this.recomputeProjectedDeltas();
    this.updateScore();
    if (choice.conceptId) {
      this.unlockConcept(choice.conceptId, false);
    }
    this.emit('bannerMessage', `Decision enacted: ${choice.title}`);
    this.emit('stateChanged', this.state);
  }

  public unlockConcept(conceptId: string, notifyPopup: boolean): void {
    if (!CONCEPTS[conceptId]) return;
    if (!this.state.unlockedConcepts.includes(conceptId)) {
      this.state.unlockedConcepts.push(conceptId);
      if (notifyPopup && this.state.tutorialStep === -1 && !this.state.activeEventId) {
        this.emit('conceptUnlocked', conceptId);
      }
    }
  }

  public step(dtSeconds: number): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.speed === 0) return;
    if (this.state.activeEventId !== null) return;
    if (this.state.tutorialStep >= 0) return;

    const rate = this.state.speed === 2 ? 2 : 1;
    this.state.yearProgress += (dtSeconds * rate) / SECONDS_PER_YEAR_1X;
    if (this.state.yearProgress >= 1) {
      this.state.yearProgress -= 1;
      this.advanceYear();
    } else {
      this.emit('stateChanged', this.state);
    }
  }

  public advanceYear(): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.activeEventId !== null) return;

    // Apply annual deltas
    this.recomputeProjectedDeltas();
    const d = this.state.deltas;
    const m = this.state.metrics;
    m.prosperity = round1(clamp(m.prosperity + d.prosperity, 0, 100));
    m.trust = round1(clamp(m.trust + d.trust, 0, 100));
    m.innovation = round1(clamp(m.innovation + d.innovation, 0, 100));
    m.equity = round1(clamp(m.equity + d.equity, 0, 100));
    m.treasury = round1(clamp(m.treasury + d.treasury, -150, 999));

    // Decrement cooldowns
    for (const key of Object.keys(this.state.actionCooldowns)) {
      if (this.state.actionCooldowns[key] > 0) {
        this.state.actionCooldowns[key] -= 1;
      }
    }

    // Track insolvency
    if (m.treasury < -60) {
      this.consecutiveInsolventYears += 1;
    } else {
      this.consecutiveInsolventYears = 0;
    }

    this.state.year += 1;
    this.state.yearProgress = 0;
    this.recomputeProjectedDeltas();
    this.updateScore();

    // Check loss conditions
    if (m.trust <= 0) {
      this.state.screen = 'gameover';
      this.state.endReason = 'trust_collapse';
      this.state.speed = 0;
      this.emit('gameEnded', this.state);
      this.emit('stateChanged', this.state);
      return;
    }
    if (this.consecutiveInsolventYears >= 3) {
      this.state.screen = 'gameover';
      this.state.endReason = 'insolvency';
      this.state.speed = 0;
      this.emit('gameEnded', this.state);
      this.emit('stateChanged', this.state);
      return;
    }

    // Check Year 30 Completion!
    if (this.state.year >= this.state.maxYears) {
      this.state.year = this.state.maxYears;
      this.state.screen = 'gameover';
      this.state.endReason = 'completed';
      this.state.speed = 0;
      this.updateScore();
      this.emit('gameEnded', this.state);
      this.emit('stateChanged', this.state);
      return;
    }

    this.emit('yearAdvanced', this.state.year, this.state);

    // Check milestones
    const avg = this.getAveragePillarScore();
    for (const ms of MILESTONES) {
      if (
        this.state.year === ms.year &&
        avg >= ms.minAvgScore &&
        !this.state.achievedMilestones.includes(ms.id)
      ) {
        this.state.achievedMilestones.push(ms.id);
        this.emit('milestoneAchieved', ms);
      }
    }

    // Check scheduled dynamic civic events
    const dueEvent = CIVIC_EVENTS.find(
      (ev) => ev.year === this.state.year && !this.state.triggeredEvents.includes(ev.id)
    );
    if (dueEvent) {
      this.state.triggeredEvents.push(dueEvent.id);
      this.state.activeEventId = dueEvent.id;
      this.unlockConcept(dueEvent.conceptId, false);
      this.emit('eventTriggered', dueEvent);
    }

    this.emit('stateChanged', this.state);
  }

  public getAveragePillarScore(): number {
    const m = this.state.metrics;
    return (m.prosperity + m.trust + m.innovation + m.equity) / 4;
  }

  public getPillarScore(pillar: PillarId): number {
    const m = this.state.metrics;
    switch (pillar) {
      case 'macro':
        return m.prosperity;
      case 'dialogue':
        return m.trust;
      case 'research':
        return m.innovation;
      case 'democracy':
        return m.equity;
    }
  }

  private applyEffects(effects: {
    prosperity?: number;
    trust?: number;
    innovation?: number;
    equity?: number;
    treasury?: number;
  }): void {
    const m = this.state.metrics;
    if (effects.prosperity) m.prosperity = round1(clamp(m.prosperity + effects.prosperity, 0, 100));
    if (effects.trust) m.trust = round1(clamp(m.trust + effects.trust, 0, 100));
    if (effects.innovation) m.innovation = round1(clamp(m.innovation + effects.innovation, 0, 100));
    if (effects.equity) m.equity = round1(clamp(m.equity + effects.equity, 0, 100));
    if (effects.treasury) m.treasury = round1(clamp(m.treasury + effects.treasury, -150, 999));
  }

  public recomputeProjectedDeltas(): void {
    const m = this.state.metrics;
    const b = this.state.budgets;

    // Base budget effects: 50 is neutral (0), 100 gives +2.4, 0 gives -2.4
    let dProsperity = ((b.macro - 50) / 50) * 2.2;
    let dTrust = ((b.dialogue - 50) / 50) * 2.2;
    let dInnovation = ((b.research - 50) / 50) * 2.2;
    let dEquity = ((b.democracy - 50) / 50) * 2.2;

    // Policy effects and costs
    let policyCost = 0;
    for (const pol of POLICIES) {
      if (this.state.activePolicies[pol.id]) {
        policyCost += pol.annualCost;
        if (pol.effects.prosperity) dProsperity += pol.effects.prosperity;
        if (pol.effects.trust) dTrust += pol.effects.trust;
        if (pol.effects.innovation) dInnovation += pol.effects.innovation;
        if (pol.effects.equity) dEquity += pol.effects.equity;
      }
    }

    // Four-pillar synergy check
    const scores = [m.prosperity, m.trust, m.innovation, m.equity];
    const minScore = Math.min(...scores);
    const maxScore = Math.max(...scores);
    const avgScore = (m.prosperity + m.trust + m.innovation + m.equity) / 4;
    const spread = maxScore - minScore;

    let synergyBonus = 0;
    if (minScore >= 72 && spread <= 22) {
      this.state.synergyLevel = 'Golden Age';
      synergyBonus = 0.9;
    } else if (minScore >= 58 && spread <= 28) {
      this.state.synergyLevel = 'Harmonious';
      synergyBonus = 0.45;
    } else if (minScore < 35 || spread > 40) {
      this.state.synergyLevel = 'Strained';
      synergyBonus = -0.5;
    } else {
      this.state.synergyLevel = 'Balanced';
      synergyBonus = 0.15;
    }

    // Gentle natural equilibrium drag near 100 so choices stay meaningful
    const drag = (val: number) => (val > 78 ? (val - 78) * 0.08 : 0);

    dProsperity = round1(dProsperity + synergyBonus - drag(m.prosperity));
    dTrust = round1(dTrust + synergyBonus - drag(m.trust));
    dInnovation = round1(dInnovation + synergyBonus - drag(m.innovation));
    dEquity = round1(dEquity + synergyBonus - drag(m.equity));

    // Debt penalty if treasury is negative
    if (m.treasury < 0) {
      dTrust = round1(dTrust - 1.2);
      dProsperity = round1(dProsperity - 0.8);
    }

    // Tax Revenue vs Budget + Policy Spending
    const revenue = 16 + m.prosperity * 0.36 + m.innovation * 0.16 + (avgScore >= 70 ? 4 : 0);
    const sliderSpend = (b.macro + b.dialogue + b.research + b.democracy) * 0.165;
    const dTreasury = round1(revenue - sliderSpend - policyCost);

    const deltas: MetricDeltas = {
      prosperity: dProsperity,
      trust: dTrust,
      innovation: dInnovation,
      equity: dEquity,
      treasury: dTreasury,
    };
    this.state.deltas = deltas;
  }

  private updateScore(): void {
    const avg = this.getAveragePillarScore();
    const treasuryBonus = Math.max(0, Math.min(200, this.state.metrics.treasury));
    const conceptBonus = this.state.unlockedConcepts.length * 15;
    const milestoneBonus = this.state.achievedMilestones.length * 50;
    const yearFactor = this.state.year * 12;
    this.state.score = Math.round(avg * 10 + treasuryBonus + conceptBonus + milestoneBonus + yearFactor);
    if (this.state.score > this.state.highScore) {
      this.state.highScore = this.state.score;
    }
  }
}
