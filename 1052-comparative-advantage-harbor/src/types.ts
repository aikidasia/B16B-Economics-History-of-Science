export type GoodType = 'laptops' | 'coffee';
export type Specialization = 'solo' | 'laptops' | 'coffee';
export type ScreenState = 'title' | 'playing' | 'quarter_clear' | 'victory' | 'gameover';

export interface IslandConfig {
  id: 'A' | 'B';
  name: string;
  subtitle: string;
  maxLaptops: number;
  maxCoffee: number;
  soloLaptops: number;
  soloCoffee: number;
  /** Fraction of capacity devoted to specialized good (e.g. 0.7 for large island so both goods stay > solo, 1.0 for small island) */
  specFocus: number;
  accentColor: string;
}

export interface TariffEvent {
  /** Elapsed quarter seconds when tariff strikes */
  triggerTime: number;
  /** Tariff wedge in Coffee per 1 Laptop traded */
  tariffCoffeePerLaptop: number;
  title: string;
  headline: string;
  explanation: string;
}

export interface QuarterConfig {
  number: number;
  name: string;
  subtitle: string;
  goalShipments: number;
  tradeVolumeLaptops: number;
  islandA: IslandConfig;
  islandB: IslandConfig;
  initialRate: number;
  initialTariff: number;
  tariffEvents: TariffEvent[];
  conceptId?: string;
}

export interface IslandTradeResult {
  producedLaptops: number;
  producedCoffee: number;
  consumedLaptops: number;
  consumedCoffee: number;
  soloLaptops: number;
  soloCoffee: number;
  gainLaptops: number;
  gainCoffee: number;
  /** Value in terms of Coffee-equivalents along the PPF slope; > maxCoffee means strictly outside PPF! */
  ppfExpansionPct: number;
  isGaining: boolean;
  /** Opportunity cost of 1 Laptop in Coffee */
  ocLaptopInCoffee: number;
  /** Opportunity cost of 1 Coffee in Laptops */
  ocCoffeeInLaptops: number;
}

export type TradeStatus =
  | 'win_win'
  | 'no_specialization'
  | 'same_specialization'
  | 'wrong_specialization'
  | 'unfair_to_a'
  | 'unfair_to_b'
  | 'tariff_blocked';

export interface TradeEvaluation {
  status: TradeStatus;
  canShip: boolean;
  statusLabel: string;
  statusHint: string;
  rate: number;
  tariff: number;
  /** Effective coffee Island A receives per laptop */
  effectiveRateA: number;
  /** Effective coffee Island B pays per laptop */
  effectiveRateB: number;
  /** Mutually beneficial slider range [minRate, maxRate] accounting for tariff */
  winMin: number;
  winMax: number;
  /** True if tariff is so large that no win-win rate exists (unlikely in normal play, handled gracefully) */
  tariffImpossible: boolean;
  islandA: IslandTradeResult;
  islandB: IslandTradeResult;
  totalBonusGoods: number;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  badge: string;
  simpleDef: string;
  harborExample: string;
  realWorldLink: string;
}

export interface ConceptPopup {
  id: string;
  title: string;
  badge: string;
  body: string;
  tip: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  body: string;
  actionHint: string;
  highlightTarget?: 'harbor' | 'ppf' | 'spec' | 'rate';
  checkComplete?: () => boolean;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  highestQuarter: number;
  tutorialCompleted: boolean;
  seenConcepts: string[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    quarter: number;
    shipments: number;
    goalShipments: number;
    tariff: number;
    rate: number;
    specA: Specialization;
    specB: Specialization;
    tradeStatus: TradeStatus;
    canShip: boolean;
    tutorialStep: number;
    activeModal: string | null;
    lives: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setSpec(island: 'A' | 'B', spec: Specialization): void;
  setRate(rate: number): void;
  dismissModal(): void;
  skipTutorial(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
