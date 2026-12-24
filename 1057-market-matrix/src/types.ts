export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export type SectorId = 1 | 2 | 3 | 4;

export interface MarketSlice {
  name: string;
  share: number; // 0-100
  color: string;
  aggregateCount?: number; // When a slice groups N small firms (e.g. "16 Other Stalls")
}

export interface MatrixCellData {
  id: string; // '0-0' | '0-1' | '1-0' | '1-1'
  row: 0 | 1;
  col: 0 | 1;
  payoffA: number;
  payoffB: number;
  labelA: string;
  labelB: string;
  note: string;
  isNash: boolean;
  isMystery?: boolean;
  surplusDelta: number;
  rdDelta: number;
  advisorHint: string;
}

export interface MysteryOption {
  label: string;
  payoffA: number;
  payoffB: number;
  correct: boolean;
  feedback: string;
}

export interface MergerCase {
  id: string;
  title: string;
  firms: string;
  summary: string;
  beforeSlices: MarketSlice[];
  afterSlices: MarketSlice[];
  checklist: {
    id: string;
    label: string;
    finding: string;
    isRisk: boolean;
  }[];
  correctDecision: 'block' | 'approve';
  passFeedback: string;
  failFeedback: string;
  surplusGain: number;
  rdGain: number;
}

export interface SectorConfig {
  id: SectorId;
  shortName: string;
  title: string;
  subtitle: string;
  conceptId: string;
  firmAName: string;
  firmBName: string;
  rowHeaders: [string, string];
  rowSubs: [string, string];
  colHeaders: [string, string];
  colSubs: [string, string];
  cells: MatrixCellData[];
  mysteryPrompt?: string;
  mysteryOptions?: MysteryOption[];
  targetSurplus: number;
  targetRd: number;
  baseSurplus: number;
  baseRd: number;
  baseSlices: MarketSlice[];
  rewardFunds: number;
  rewardScore: number;
}

export interface ConceptEntry {
  id: string;
  title: string;
  kicker: string;
  plainDefinition: string;
  realWorldExample: string;
}

export interface TutorialStep {
  kicker: string;
  title: string;
  body: string;
  tip: string;
}

export interface SectorRuntimeState {
  mysterySolved: boolean;
  nashFound: boolean;
  selectedCellId: string | null;
  // Sector 1 specific
  farmerTestPrice: number; // $3 to $6
  // Sector 2 specific
  cartelTested: boolean;
  fairRulingIssued: boolean;
  // Sector 3 specific
  waterPriceCap: number; // $2.0 to $9.0
  pipeUpgradeGrant: boolean;
  // Sector 4 specific
  mergerIndex: number;
  checkedIds: string[];
  resolvedMergers: string[];
}

export interface PersistedSave {
  schemaVersion: number;
  currentSector: SectorId;
  unlockedSectors: SectorId[];
  clearedSectors: SectorId[];
  funds: number;
  score: number;
  seenConcepts: string[];
  tutorialDone: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  funds: number;
  currentSector: SectorId;
  unlockedSectors: SectorId[];
  clearedSectors: SectorId[];
  surplus: number;
  rd: number;
  targetSurplus: number;
  targetRd: number;
  marketFreezeRemaining: number;
  tutorialStep: number | null;
  activeConceptId: string | null;
  player: {
    sector: SectorId;
    funds: number;
    clearedCount: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(): void;
  selectSector(id: SectorId): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
