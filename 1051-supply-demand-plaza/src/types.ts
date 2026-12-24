export type GoodId = 'strawberries' | 'cinema' | 'insulin' | 'housing';
export type PolicyMode = 'free' | 'ceiling' | 'floor';
export type ShockId = 'normal' | 'rainstorm' | 'craze' | 'harvest';
export type ImbalanceType = 'balanced' | 'shortage' | 'surplus';
export type ScreenState = 'title' | 'playing' | 'report';

export interface GoodShockEffect {
  supplyShift: number; // + shifts supply right (more supply), - shifts left
  demandShift: number; // + shifts demand right (more demand), - shifts left
  note: string;
}

export interface GoodConfig {
  id: GoodId;
  name: string;
  shortName: string;
  icon: string;
  elasticity: 'elastic' | 'inelastic';
  elasticityLabel: string;
  stallTexture: string;
  unitLabel: string;
  perishable: 'rot' | 'clearance';
  // Linear curves:
  // Supply: P = aS + bS * Q
  // Demand: P = aD - bD * Q
  aS: number;
  bS: number;
  aD: number;
  bD: number;
  maxPrice: number;
  maxQty: number;
  priceStep: number;
  pricePrefix: string;
  realWorldNote: string;
  shocks: Record<ShockId, GoodShockEffect>;
}

export interface MarketMetrics {
  good: GoodConfig;
  shock: ShockId;
  policy: PolicyMode;
  // Shifted curve intercepts
  aS: number;
  bS: number;
  aD: number;
  bD: number;
  // Baseline equilibrium (without shock) for ghost curves
  baseEqPrice: number;
  baseEqQty: number;
  // Current equilibrium
  eqPrice: number;
  eqQty: number;
  // Active market price
  activePrice: number;
  isBinding: boolean;
  // Quantities at active price
  qtySupplied: number;
  qtyDemanded: number;
  qtyTraded: number;
  imbalanceType: ImbalanceType;
  imbalanceAmount: number;
  // Deadweight loss triangle vertices in (Q, P)
  dwlTriangle: { q1: number; pHigh: number; pLow: number; qEq: number; pEq: number } | null;
  dwlDollars: number;
  efficiencyPct: number;
  consumerSatisfactionPct: number;
}

export interface DayReport {
  day: number;
  goodName: string;
  policyLabel: string;
  shockLabel: string;
  qtyTraded: number;
  imbalanceType: ImbalanceType;
  imbalanceAmount: number;
  resolutionType: 'balanced' | 'shortage' | 'rot' | 'clearance';
  clearanceDiscountPct: number;
  satisfactionPct: number;
  efficiencyPct: number;
  dwlDollars: number;
  scoreDelta: number;
  headline: string;
  subtext: string;
  takeaway: string;
}

export interface GameHandleState {
  screen: ScreenState;
  score: number;
  day: number;
  goodId: GoodId;
  policy: PolicyMode;
  controlledPrice: number;
  shock: ShockId;
  imbalanceType: ImbalanceType;
  imbalanceAmount: number;
  efficiencyPct: number;
  dwlDollars: number;
  tutorialActive: boolean;
  tutorialStep: number;
  muted: boolean;
  lives: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectGood(id: GoodId): void;
  setPolicy(mode: PolicyMode, price?: number): void;
  setShock(shock: ShockId): void;
  runDay(): void;
  dismissTutorial(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
