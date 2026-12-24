export type NodeId =
  | 'taghaza'
  | 'oasis_west'
  | 'timbuktu'
  | 'bure'
  | 'oasis_east'
  | 'cairo';

export type CargoType = 'none' | 'salt' | 'gold';

export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export interface MapNode {
  id: NodeId;
  name: string;
  shortName: string;
  role: string;
  spriteKey: string;
  /** Normalized map position (0..1) inside the desert playfield */
  nx: number;
  ny: number;
  baseScale: number;
  neighbors: NodeId[];
}

export interface RouteEdge {
  id: string;
  from: NodeId;
  to: NodeId;
  distance: number; // nominal travel seconds at 1.0x speed
  waterCost: number;
}

export interface Caravan {
  id: number;
  name: string;
  currentNode: NodeId;
  targetNode: NodeId | null;
  progress: number; // 0..1 along current edge
  cargoType: CargoType;
  cargoAmount: number;
  water: number; // 0..100
  maxWater: number;
  autoLoop: boolean;
  shieldedTimer: number; // seconds remaining of water-shielded storm protection
  facingLeft: boolean;
  /** World normalized coords updated every tick */
  nx: number;
  ny: number;
}

export interface Sandstorm {
  id: number;
  edgeId: string;
  from: NodeId;
  to: NodeId;
  timeRemaining: number;
  duration: number;
  shielded: boolean;
}

export interface LedgerEntry {
  year: string;
  label: string;
  category: 'income' | 'expense' | 'cairo' | 'scholarship';
  goldDelta: number;
  note: string;
}

export interface StarChartTier {
  level: number;
  name: string;
  cost: number;
  speedBonus: number; // e.g., 0.25 means +25%
  scholarshipReward: number;
  description: string;
  historicalNote: string;
}

export interface EduTopic {
  id: string;
  badge: string;
  title: string;
  body: string;
  term: string;
  definition: string;
}

export interface FloatingToast {
  id: number;
  nx: number;
  ny: number;
  text: string;
  color: string;
}

export interface GameSnapshot {
  screen: GameScreen;
  score: number;
  goalScore: number;
  gold: number;
  waterReserves: number;
  cairoGoldVault: number;
  cairoInflation: number; // 0..100
  cairoPriceIndex: number; // 1.00 .. 3.50
  year: number;
  maxYear: number;
  starChartLevel: number;
  librariesFunded: number;
  caravanSpeedMultiplier: number;
  selectedCaravanId: number;
  paused: boolean;
  tutorialStep: number; // 0..3, -1 when done
  activeStormCount: number;
  totalIncome: number;
  totalExpenses: number;
  caravans: Array<{
    id: number;
    name: string;
    currentNode: NodeId;
    targetNode: NodeId | null;
    cargoType: CargoType;
    cargoAmount: number;
    water: number;
    autoLoop: boolean;
  }>;
  lives: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  routeCaravan(caravanId: number, target: NodeId): boolean;
  shieldSandstorm(): boolean;
  fundLibrary(): boolean;
  upgradeStarChart(): boolean;
  disburseCairo(amount: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
