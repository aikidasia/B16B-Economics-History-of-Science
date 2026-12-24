export type PillarId = 'macro' | 'dialogue' | 'research' | 'democracy';

export type ScreenState = 'title' | 'playing' | 'gameover';

export interface PolicyDef {
  id: string;
  pillar: PillarId;
  name: string;
  shortLabel: string;
  annualCost: number; // in $M/year
  conceptId: string;
  effects: {
    prosperity?: number;
    trust?: number;
    innovation?: number;
    equity?: number;
  };
}

export interface ActionDef {
  id: string;
  pillar: PillarId;
  name: string;
  cost: number; // one-time $M
  cooldownYears: number;
  conceptId: string;
  description: string;
  effects: {
    prosperity?: number;
    trust?: number;
    innovation?: number;
    equity?: number;
    treasury?: number;
  };
}

export interface PillarDef {
  id: PillarId;
  title: string;
  shortTitle: string;
  icon: string;
  color: string;
  landmarkKey: string;
  conceptId: string;
  summary: string;
}

export interface ConceptDef {
  id: string;
  term: string;
  category: string;
  plainEnglish: string;
  realWorld: string;
  inGame: string;
}

export interface CivicEventChoice {
  id: string;
  title: string;
  description: string;
  effectsSummary: string;
  conceptId?: string;
  effects: {
    prosperity?: number;
    trust?: number;
    innovation?: number;
    equity?: number;
    treasury?: number;
  };
}

export interface CivicEventDef {
  id: string;
  year: number;
  title: string;
  category: string;
  description: string;
  conceptId: string;
  choices: CivicEventChoice[];
}

export interface MilestoneDef {
  id: string;
  year: number;
  title: string;
  message: string;
  minAvgScore: number;
}

export interface CivicMetrics {
  prosperity: number; // 0..100
  trust: number; // 0..100
  innovation: number; // 0..100
  equity: number; // 0..100
  treasury: number; // in $M
}

export interface MetricDeltas {
  prosperity: number;
  trust: number;
  innovation: number;
  equity: number;
  treasury: number;
}

export interface SimulationState {
  screen: ScreenState;
  year: number;
  maxYears: number;
  yearProgress: number; // 0..1 within current year
  speed: 0 | 1 | 2; // 0 = paused, 1 = 1x, 2 = 2x
  metrics: CivicMetrics;
  deltas: MetricDeltas;
  budgets: Record<PillarId, number>; // 0..100 allocation slider per pillar
  activePolicies: Record<string, boolean>;
  actionCooldowns: Record<string, number>; // years remaining
  unlockedConcepts: string[];
  triggeredEvents: string[];
  activeEventId: string | null;
  achievedMilestones: string[];
  synergyLevel: 'Strained' | 'Balanced' | 'Harmonious' | 'Golden Age';
  tutorialStep: number; // 0..4 while active, -1 when completed/skipped
  endReason: 'completed' | 'trust_collapse' | 'insolvency' | null;
  score: number;
  highScore: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    year: number;
    treasury: number;
    metrics: CivicMetrics;
    tutorialStep: number;
    activeEventId: string | null;
    player: { role: string; year: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(skipTutorial?: boolean): void;
  advanceYear(): void;
  togglePolicy(policyId: string): void;
  triggerAction(actionId: string): void;
  resolveEvent(choiceId: string): void;
  setBudget(pillar: PillarId, value: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
