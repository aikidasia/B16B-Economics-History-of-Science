export type ScreenState = 'title' | 'playing' | 'gameover';

export type BudgetKey = 'literacy' | 'rail' | 'shipyards' | 'silk';

export interface BudgetAllocation {
  literacy: number;
  rail: number;
  shipyards: number;
  silk: number;
}

export interface PolicyFlags {
  emergencyBond: boolean;
  reformCompromise: boolean;
  farmSubsidy: boolean;
  centralizedAcademies: boolean;
}

export interface LedgerBreakdown {
  landTax: number;
  silkExportRev: number;
  railTradeRev: number;
  bondProceeds: number;
  totalIncome: number;
  budgetSpend: number;
  subsidyCost: number;
  debtInterest: number;
  feudalStipends: number;
  totalExpenses: number;
  netChange: number;
}

export interface HistoryPoint {
  year: number;
  turn: number;
  gdpIndex: number;
  silkExportRev: number;
  sovereignty: number;
  unrest: number;
  literacy: number;
}

export interface EventChoice {
  id: string;
  label: string;
  summary: string;
  effectText: string;
  apply: (state: GameState) => string;
}

export interface HistoricalEvent {
  id: string;
  year: number;
  title: string;
  badge: string;
  isCrisis?: boolean;
  conceptId?: ConceptId;
  description: string;
  historicalNote: string;
  choices: EventChoice[];
}

export type ConceptId =
  | 'feudal_stipends'
  | 'study_missions'
  | 'centralized_academies'
  | 'trade_shock'
  | 'emergency_bonds'
  | 'reform_compromise'
  | 'farm_subsidies';

export interface ConceptExplanation {
  id: ConceptId;
  title: string;
  badge: string;
  plainExplanation: string;
  realWorldLink: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  definition: string;
  realWorld: string;
}

export interface TutorialStep {
  title: string;
  text: string;
  hint: string;
  highlightSelector?: string;
  mobileTab?: string;
}

export interface TurnDelta {
  label: string;
  positive: boolean;
}

export interface GameState {
  screen: ScreenState;
  turn: number;
  maxTurns: number;
  year: number;
  treasury: number;
  debt: number;
  literacy: number;
  rail: number;
  shipyards: number;
  silkQuality: number;
  foodStability: number;
  unrest: number;
  sovereignty: number;
  gdpIndex: number;
  silkMarketMult: number;
  stipendsAbolished: boolean;
  academiesUnlocked: boolean;
  gunboatPressure: number;
  allocation: BudgetAllocation;
  policies: PolicyFlags;
  seenConcepts: Record<string, boolean>;
  history: HistoryPoint[];
  lastTurnSummary: string;
  lastDeltas: TurnDelta[];
  activeEvent: HistoricalEvent | null;
  victory: boolean;
  endReason: string;
  score: number;
  grade: string;
  tutorialStep: number; // -1 when inactive/done
}

export interface SavedProfile {
  schemaVersion: number;
  bestScore: number;
  bestGrade: string;
  runsCompleted: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    turn: number;
    year: number;
    treasury: number;
    debt: number;
    sovereignty: number;
    unrest: number;
    literacy: number;
    rail: number;
    shipyards: number;
    silkQuality: number;
    foodStability: number;
    gdpIndex: number;
    tutorialStep: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(withTutorial?: boolean): void;
  enactTurn(): void;
  setAllocation(key: BudgetKey, amount: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
