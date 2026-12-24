export type GameScreen = 'title' | 'playing' | 'gameover';
export type FreezeTarget = 'none' | 'fiscal' | 'monetary';
export type AdvisorId = 'central_bank' | 'treasury';

export interface QuarterSnapshot {
  quarter: number;
  inflation: number;
  unemployment: number;
  satisfaction: number;
  debtGdp: number;
  interestRate: number;
  taxRate: number;
  infraSpending: number;
  adShift: number;
  srasShift: number;
  shockTitle: string;
}

export interface ShockEvent {
  id: string;
  quarter: number;
  title: string;
  badge: string;
  severity: 'alert' | 'warn' | 'calm';
  tickerText: string;
  adDelta: number;
  srasDelta: number;
  inflationPulse: number;
  unemploymentPulse: number;
  advisor: AdvisorId;
  briefing: string;
  termTitle: string;
  termDef: string;
  advice: string;
}

export interface CompromiseDeal {
  id: string;
  title: string;
  description: string;
  tradeoffLabel: string;
  debtDelta: number;
  satisfactionDelta: number;
  inflationDelta: number;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  definition: string;
  example: string;
}

export interface TutorialStep {
  id: string;
  advisor: AdvisorId;
  title: string;
  body: string;
  tip: string;
  highlightSelector: string | null;
}

export interface EconomyState {
  screen: GameScreen;
  quarter: number;
  maxQuarters: number;
  inflation: number;         // % annual rate (target ~2.0%)
  prevInflation: number;
  unemployment: number;      // % rate (target ~4.0-5.0%)
  prevUnemployment: number;
  satisfaction: number;      // 0-100%
  prevSatisfaction: number;
  debtGdp: number;           // % of GDP
  prevDebtGdp: number;

  // Player levers
  interestRate: number;      // 0.5% to 10.0%
  taxRate: number;           // 15% to 45%
  infraSpending: number;     // $100B to $400B

  // Internal economic curves (-2.5 to +2.5)
  adShift: number;
  srasShift: number;
  pendingFiscalImpulse: number; // queued fiscal AD impulse arriving next quarter
  pendingRateLag: number;       // 30% residual monetary impulse arriving next quarter

  // Cabinet Shuffle / Freeze state
  highInflationStreak: number;
  frozenLever: FreezeTarget;
  freezeQuartersLeft: number;
  shufflesTriggered: number;
  compromisesMade: number;

  // Active shock & tutorial flags
  activeShockId: string;
  activeTickerBadge: string;
  activeTickerSeverity: 'alert' | 'warn' | 'calm';
  activeTickerText: string;
  seenConcepts: string[];
  tutorialActive: boolean;
  tutorialStep: number;

  // History & Score
  history: QuarterSnapshot[];
  score: number;
  bestScore: number;
  paused: boolean;
}

export interface EvaluationResult {
  score: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  outcomeTitle: string;
  summary: string;
  coordinationLesson: string;
  avgInflation: number;
  avgUnemployment: number;
  finalDebt: number;
  finalSatisfaction: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    quarter: number;
    player: {
      inflation: number;
      unemployment: number;
      satisfaction: number;
      debtGdp: number;
      interestRate: number;
      taxRate: number;
      infraSpending: number;
      frozenLever: FreezeTarget;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  advanceQuarter(): void;
  startGame(): void;
  skipTutorial(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
