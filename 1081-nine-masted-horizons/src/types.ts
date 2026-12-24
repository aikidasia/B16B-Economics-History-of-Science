export type PortId =
  | 'liujiagang'
  | 'champa'
  | 'java'
  | 'malacca'
  | 'ceylon'
  | 'calicut'
  | 'hormuz'
  | 'aden'
  | 'mogadishu'
  | 'malindi';

export type TributeId = 'giraffe' | 'spices' | 'pearls' | 'sapphire';

export type ConceptKey =
  | 'tribute'
  | 'monsoon'
  | 'rebellion'
  | 'budget'
  | 'taxation'
  | 'frontier_crisis';

export interface PortDef {
  id: PortId;
  name: string;
  region: string;
  /** Normalized map coordinates (0..1) on the 2048x1024 Indian Ocean chart */
  x: number;
  y: number;
  unlockVoyage: number;
  tributeId?: TributeId;
  prestigeReward: number;
  silverReward: number;
  cargoCost: number;
  historicalNote: string;
}

export interface SeaLane {
  from: PortId;
  to: PortId;
  /** Optional control point (normalized 0..1) for smooth water-only curve */
  ctrlX?: number;
  ctrlY?: number;
}

export interface TributeDef {
  id: TributeId;
  name: string;
  originPort: PortId;
  frameIndex: number; // 0..3 in tributes_sheet_4x1.png
  prestigeBonus: number;
  happinessBonus: number;
  description: string;
}

export interface VoyageDef {
  number: number; // 1..7
  years: string;
  title: string;
  targetPorts: PortId[];
  briefing: string;
  monsoonLanes: [PortId, PortId][];
  rebellionPort?: PortId;
  frontierDrain: number;
  silverGrant: number;
}

export interface GlossaryEntry {
  term: string;
  simpleDefinition: string;
  historicalContext: string;
}

export interface TutorialStep {
  title: string;
  body: string;
  highlightId?: string;
}

export interface GameState {
  screen: 'title' | 'playing' | 'victory' | 'gameover';
  voyage: number; // 1..7
  currentPort: PortId;
  sailing: boolean;
  silver: number;
  prestige: number;
  happiness: number; // 0..100
  frontier: number; // 0..100
  cargo: number;
  maxCargo: number;
  hull: number; // 0..100
  diplomacyBonus: number;
  visitedThisVoyage: PortId[];
  tradedThisVoyage: PortId[];
  collectedTributes: TributeId[];
  activeRebellions: PortId[];
  activeMonsoons: string[]; // lane keys "a|b" sorted
  seenConcepts: ConceptKey[];
  tutorialActive: boolean;
  tutorialStep: number;
  score: number;
  bestScore: number;
  gameOverReason: string;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    voyage: number;
    silver: number;
    prestige: number;
    happiness: number;
    frontier: number;
    hull: number;
    cargo: number;
    currentPort: PortId;
    sailing: boolean;
    player: { x: number; y: number; port: PortId };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  sailTo(portId: PortId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
