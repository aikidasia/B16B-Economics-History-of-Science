export type TownId = 'mainz' | 'strasbourg' | 'nuremberg' | 'antwerp' | 'paris' | 'venice';

export type BookTypeId = 'bible' | 'treatise' | 'pamphlet';

export type RunSizeId = 'small' | 'medium' | 'mass';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type SupplyEventKind = 'ink_shortage' | 'paper_strike';

export interface TownConfig {
  id: TownId;
  name: string;
  region: string;
  nx: number; // normalized X on 2048x1024 map
  ny: number; // normalized Y on 2048x1024 map
  specialty: string;
  basePaperPrice: number; // Florins per 10 paper
  baseInkPrice: number; // Florins per 10 ink
  shopCost: number; // Florins to establish a print shop
  demands: BookTypeId[];
  payoutMultiplier: number;
}

export interface BookTypeConfig {
  id: BookTypeId;
  name: string;
  shortName: string;
  icon: string;
  basePricePerBatch: number;
  literacyWeight: number;
  accuracyWeight: number;
  description: string;
}

export interface RunSizeConfig {
  id: RunSizeId;
  name: string;
  copies: number;
  paperCost: number;
  inkCost: number;
  alloyUpkeepFlorins: number;
  durationSec: number;
  impactMultiplier: number; // Exponential literacy/accuracy scaling
  revenueMultiplier: number;
}

export interface ActivePrintJob {
  townId: TownId;
  bookType: BookTypeId;
  runSize: RunSizeId;
  progress: number; // 0 to 1
  durationSec: number;
  needsProofread: boolean;
  proofreadBonus: number; // 1.0 normal, 1.25 if proofread accurately
}

export interface ReadyStock {
  id: string;
  townId: TownId;
  bookType: BookTypeId;
  runSize: RunSizeId;
  copies: number;
  qualityBonus: number;
}

export interface TownOrder {
  id: string;
  townId: TownId;
  bookType: BookTypeId;
  urgent: boolean;
  bonusFlorins: number;
  timeRemainingSec: number;
  maxTimeSec: number;
}

export interface ActiveCaravan {
  id: string;
  kind: 'books' | 'supply';
  fromTown: TownId;
  toTown: TownId;
  progress: number; // 0 to 1
  durationSec: number;
  bookType?: BookTypeId;
  runSize?: RunSizeId;
  copies?: number;
  qualityBonus?: number;
  orderId?: string;
  supplyKind?: 'paper' | 'ink';
  supplyAmount?: number;
}

export interface SupplyEvent {
  id: string;
  kind: SupplyEventKind;
  affectedTown: TownId;
  title: string;
  description: string;
  timeRemainingSec: number;
}

export interface ApprenticeState {
  status: 'working' | 'needs_break' | 'resting';
  workTimerSec: number;
  restTimerSec: number;
  speedMultiplier: number;
}

export interface ProofreadPuzzle {
  id: string;
  regionLabel: string;
  originalSentence: string;
  question: string;
  options: { text: string; correct: boolean; explanation: string }[];
}

export interface ConceptEntry {
  id: string;
  badge: string;
  title: string;
  body: string;
  history: string;
}

export interface CrestConfig {
  id: 'mark1' | 'mark2' | 'royal';
  name: string;
  icon: string;
  requirementText: string;
  priceBonusPct: number;
}

export interface FloatingToast {
  townId: TownId;
  text: string;
  color: string;
}

export interface GameSnapshot {
  screen: ScreenMode;
  score: number;
  florins: number;
  paper: number;
  ink: number;
  literacy: number;
  accuracy: number;
  year: number;
  booksPrinted: number;
  ordersCompleted: number;
  selectedTown: TownId | null;
  ownedShops: TownId[];
  unlockedCrests: string[];
  tutorialStep: number; // 0-3 active, 4 = done
  activeEvent: SupplyEvent | null;
  apprentice: ApprenticeState;
  victoryReached: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectTown(id: TownId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
