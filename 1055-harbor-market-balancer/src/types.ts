export type PollutionMode = 'tax' | 'cap';
export type CurveTab = 'smoke' | 'lighthouse' | 'clinic';
export type GameScreen = 'title' | 'playing' | 'round_clear' | 'victory';

export interface PolicyState {
  pollutionMode: PollutionMode;
  pigouvianTax: number;     // $0 - $50 per unit of smoke
  emissionCapPct: number;   // 20 - 100 (% of unregulated baseline)
  lighthouseFunding: number;// 0 - 120 (% of optimal public good funding)
  clinicRebate: number;     // $0 - $45 cash rebate per clinic visit
}

export interface RoundConfig {
  id: number;
  tag: string;
  title: string;
  subtitle: string;
  targetWelfare: number;      // 0..100
  holdDurationSec: number;
  unlockLighthouse: boolean;
  unlockClinic: boolean;
  unlockCapTrade: boolean;
  // Economic parameters that escalate across rounds
  externalDamagePerUnit: number; // Optimal Pigouvian tax
  baselineDemand: number;        // Factory demand intercept
  lighthouseOptimalCost: number; // Dollars needed for 100% beacon
  clinicExternalBenefit: number; // Optimal cash rebate
  shipTrafficRate: number;       // Ships per minute visual & economic weight
  introConceptIds: string[];
  clearSummary: string;
  clearTakeaway: string;
}

export interface ConceptCard {
  id: string;
  kicker: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface TutorialStep {
  id: number;
  tag: string;
  text: string;
  highlightElementId?: string;
}

export interface FactoryMetrics {
  name: string;
  abatementCostFactor: number; // Lower = cheaper to clean up
  emissions: number;           // 0..1 normalized
  permitsTraded: number;       // >0 bought, <0 sold
}

export interface EconomicsSnapshot {
  welfareScore: number;        // 0..100
  airQuality: number;          // 0..100
  harborSafety: number;        // 0..100
  communityHealth: number;     // 0..100
  pollutionDwl: number;        // 0..1 normalized deadweight loss
  lighthouseDwl: number;       // 0..1
  clinicDwl: number;           // 0..1
  balanceTilt: number;         // -1 (under-provision) to +1 (over-production/pollution)
  isBalanced: boolean;
  taxRevenue: number;
  lighthouseCost: number;
  clinicCost: number;
  budgetNet: number;
  permitPrice: number;
  effectiveCarbonPrice: number;
  factories: FactoryMetrics[];
  // Normalized curve coordinates (0..1) for glowing chart rendering
  smokeQPriv: number;
  smokeQCur: number;
  smokeQSoc: number;
  clinicQPriv: number;
  clinicQCur: number;
  clinicQSoc: number;
  lighthouseCur: number;
  lighthouseOpt: number;
}

export interface SaveData {
  highestRoundUnlocked: number;
  bestWelfareByRound: Record<number, number>;
  seenConcepts: string[];
  tutorialDone: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    roundIndex: number;
    welfare: number;
    airQuality: number;
    harborSafety: number;
    communityHealth: number;
    holdTimer: number;
    policy: PolicyState;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setPolicy(partial: Partial<PolicyState>): void;
  startRound(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
