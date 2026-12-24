export type GameScreen = 'title' | 'playing' | 'gameover';
export type DashboardTab = 'exchange' | 'tulips' | 'concepts';
export type RouteId = 'spice' | 'grain' | 'silk';
export type TulipId = 'semper' | 'viceroy' | 'admiral';

export interface EraInfo {
  turn: number;
  year: number;
  season: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
  headline: string;
  eraNote: string;
  tulipMultiplier: number;
  isCrash?: boolean;
  isFinal?: boolean;
}

export interface PolderTile {
  id: number;
  row: number;
  col: number;
  level: 0 | 1 | 2; // 0 = flooded marsh, 1 = windmill pump, 2 = twin-pump polder
  acres: number;
  incomePerSeason: number;
}

export interface VoyageOffer {
  id: string;
  routeId: RouteId;
  shipName: string;
  routeName: string;
  totalCost: number;
  expectedReturnMult: number; // e.g. 1.75 means 75% profit on average
  stormChance: number; // 0..1
  durationSeasons: number;
  riskLabel: 'Low' | 'Medium' | 'High';
  purchasedPct: number; // 0, 25, 50, 75, 100
}

export interface ActiveVoyage {
  id: string;
  routeId: RouteId;
  shipName: string;
  routeName: string;
  invested: number;
  sharePct: number;
  expectedReturnMult: number;
  stormChance: number;
  seasonsLeft: number;
  totalSeasons: number;
  stormResolved: boolean;
  jettisoned: boolean;
  inStorm: boolean;
}

export interface StormDecision {
  voyageId: string;
  shipName: string;
  routeName: string;
  invested: number;
  sharePct: number;
  jettisonPayout: number;
  braveSuccessPayout: number;
  braveLossChance: number;
}

export interface TulipState {
  id: TulipId;
  name: string;
  subtitle: string;
  fundamentalValue: number;
  price: number;
  owned: number;
  avgCost: number;
  priceHistory: number[];
  fundamentalHistory: number[];
}

export interface ConceptEntry {
  id: string;
  term: string;
  shortDef: string;
  realWorld: string;
  unlocked: boolean;
}

export interface TutorialStepInfo {
  step: number; // 1..4, 0 = completed/skipped
  title: string;
  text: string;
  hint: string;
}

export interface GameSnapshot {
  screen: GameScreen;
  turn: number;
  year: number;
  season: string;
  headline: string;
  treasury: number;
  netWorth: number;
  score: number;
  polderAcres: number;
  polderIncome: number;
  diversificationScore: number;
  riskLabel: 'Concentrated' | 'Balanced' | 'Diversified';
  activeTab: DashboardTab;
  tutorialStep: number;
  polders: PolderTile[];
  voyageOffers: VoyageOffer[];
  activeVoyages: ActiveVoyage[];
  pendingStorm: StormDecision | null;
  tulips: TulipState[];
  bubbleRatio: number;
  bubblePopped: boolean;
  peakTulipProfit: number;
  crashLoss: number;
  totalDividendsEarned: number;
  totalPolderEarned: number;
  concepts: ConceptEntry[];
  lastSeasonMessage: string;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: {
      treasury: number;
      netWorth: number;
      polderAcres: number;
      turn: number;
      year: number;
      tutorialStep: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  advanceSeason(): void;
  buyShare(offerId: string, pct: number): boolean;
  buildOrUpgradePolder(tileId: number): boolean;
  buyTulip(id: TulipId): boolean;
  sellTulip(id: TulipId, all?: boolean): boolean;
  resolveStorm(action: 'jettison' | 'brave'): void;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
