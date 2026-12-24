export type ScreenMode = 'title' | 'playing' | 'gameover' | 'victory';

export type DialStatus = 'green' | 'amber' | 'red';

export type UnemploymentType = 'frictional' | 'structural' | 'cyclical';

export type RemedyType = 'job_portal' | 'enterprise_zone' | 'demand_boost';

export type FiscalStance = 'austerity' | 'balanced' | 'stimulus' | 'surge';

export interface CpiSector {
  id: 'housing' | 'food' | 'energy' | 'care';
  label: string;
  weight: number; // percentage 0..100, sum = 100
  officialWeight: number;
  priceChange: number; // quarterly annualized sector price change %
}

export interface PolicyState {
  interestRate: number; // 0.0 to 10.0 (%)
  moneyGrowth: number; // 0.0 to 12.0 (%)
  fiscalStance: FiscalStance;
}

export interface WorkerCase {
  id: string;
  name: string;
  role: string;
  location: string;
  story: string;
  correctType: UnemploymentType;
  correctRemedy: RemedyType;
  explanation: string;
  realWorldTip: string;
}

export interface MacroEvent {
  quarter: number;
  title: string;
  headline: string;
  category: 'baseline' | 'fiscal' | 'supply' | 'demand' | 'structural' | 'boom';
  nominalShock: number;
  demandShock: number;
  cyclicalShock: number;
  structuralShock: number;
  sectorPriceChanges: Record<'housing' | 'food' | 'energy' | 'care', number>;
  conceptId?: string;
}

export interface ConceptPopup {
  id: string;
  title: string;
  badge: string;
  summary: string;
  realWorld: string;
  tip: string;
}

export interface GlossaryTerm {
  term: string;
  category: 'GDP & Output' | 'Inflation & CPI' | 'Labor & Jobs' | 'Policy Tools';
  definition: string;
  example: string;
}

export interface TutorialStep {
  title: string;
  body: string;
  highlight: 'dials' | 'policy' | 'cpi' | 'labor';
  actionHint: string;
}

export interface HistoryPoint {
  quarter: number;
  realGdp: number;
  nominalGdp: number;
  cpi: number;
  unemployment: number;
}

export interface MacroMetrics {
  nominalGdp: number;
  realGdp: number;
  cpi: number;
  trueCpi: number;
  unemployment: number;
  frictionalRate: number;
  structuralRate: number;
  cyclicalRate: number;
  productionCapacity: number; // % real capacity growth
  enterpriseZones: number;
  gdpStatus: DialStatus;
  cpiStatus: DialStatus;
  unempStatus: DialStatus;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  highScore: number;
  lives: number; // Bureau Trust (0..5)
  maxLives: number;
  quarter: number;
  maxQuarters: number;
  metrics: MacroMetrics;
  policy: PolicyState;
  player: {
    x: number;
    y: number;
    score: number;
    trust: number;
    casesSolved: number;
    enterpriseZones: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  advanceQuarter(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
