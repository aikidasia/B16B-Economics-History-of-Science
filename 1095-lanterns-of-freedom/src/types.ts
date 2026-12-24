export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';

export interface Vec2 {
  x: number;
  y: number;
}

export interface PrimaryQuote {
  id: string;
  speaker: string;
  publication: string;
  year: string;
  quote: string;
  meaning: string;
  workflow: string;
}

export interface SystemExplanation {
  id: string;
  tag: string;
  title: string;
  body: string;
  history: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface CoverZoneDef {
  x: number;
  y: number;
  radius: number;
}

export interface RiverSegmentDef {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BridgeDef {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  requiresSignal?: boolean;
  requiresPass?: boolean;
  label: string;
}

export interface PatrolDef {
  id: string;
  waypoints: Vec2[];
  speed: number;
  visionRange: number;
  visionAngleDeg: number;
  pauseAtEndsSec?: number;
}

export interface NodeDef {
  id: string;
  type: 'safehouse' | 'printshop' | 'signal_post' | 'supply_cache' | 'goal';
  name: string;
  x: number;
  y: number;
  quoteId?: string;
  activatesBridgeId?: string;
  explanationId?: string;
  supplyGrant?: { maps?: number; passes?: number };
}

export interface ChapterDef {
  id: number;
  title: string;
  region: string;
  objective: string;
  reflection: string;
  worldWidth: number;
  worldHeight: number;
  startPos: Vec2;
  startingKit: {
    maps: number;
    passes: number;
    lanternUnlocked: boolean;
    mapUnlocked: boolean;
    passUnlocked: boolean;
  };
  introExplanationId?: string;
  rivers: RiverSegmentDef[];
  bridges: BridgeDef[];
  coverZones: CoverZoneDef[];
  patrols: PatrolDef[];
  nodes: NodeDef[];
  routeHints: Vec2[][];
}

export interface SaveData {
  schemaVersion: number;
  unlockedChapter: number;
  collectedQuoteIds: string[];
  seenExplanations: string[];
  highScore: number;
  tutorialCompleted: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  chapter: number;
  tutorialStep: number;
  quotesCollected: number;
  totalQuotes: number;
  inCover: boolean;
  lanternBright: boolean;
  mapRevealLeft: number;
  passActiveLeft: number;
  mapsCount: number;
  passesCount: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startChapter(chapterNum: number): void;
  skipTutorial(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
