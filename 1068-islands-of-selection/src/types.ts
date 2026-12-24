export type ScreenMode = 'title' | 'playing' | 'gameover';
export type ExpeditionId = 'galapagos' | 'malay';
export type SeasonId = 'wet' | 'drought' | 'post_drought';
export type BeakCategory = 'shallow' | 'medium' | 'deep';
export type FaunaRealm = 'asian' | 'australian';

export interface FinchData {
  id: string;
  name: string;
  beakDepthMm: number; // 7.2 .. 13.4 mm
  category: BeakCategory;
  measured: boolean;
  generation: number;
  struggling: boolean;
  x: number;
  y: number;
}

export interface SeedBushData {
  id: string;
  type: 'soft' | 'hard';
  label: string;
  hardnessN: number; // Newtons of force needed to crack
  inspected: boolean;
  withered: boolean;
  x: number;
  y: number;
}

export interface MalaySpeciesData {
  id: string;
  name: string;
  islandName: string;
  spriteKey: string;
  realm: FaunaRealm;
  clue: string;
  fact: string;
  observed: boolean;
  classifiedCorrectly: boolean;
  x: number;
  y: number;
}

export interface ConceptEntry {
  id: string;
  title: string;
  shortDef: string;
  explanation: string;
  realWorldTool: string;
}

export interface GenerationStats {
  generation: number;
  season: SeasonId;
  measuredDepths: number[];
  meanBeakDepth: number;
}

export interface SaveState {
  schemaVersion: number;
  expedition: ExpeditionId;
  season: SeasonId;
  generation: number;
  score: number;
  highScore: number;
  unlockedConcepts: string[];
  generationHistory: GenerationStats[];
  galapagosCompleted: boolean;
  malayCompleted: boolean;
  wallaceLinePlotted: boolean;
  observedSpeciesIds: string[];
  tutorialStep: number;
  tutorialHidden: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    expedition: ExpeditionId;
    season: SeasonId;
    generation: number;
    score: number;
    lives: number;
    player: { x: number; y: number };
    measuredCount: number;
    observedFaunaCount: number;
    wallaceLinePlotted: boolean;
    activeModal: string | null;
    tutorialStep: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startExpedition(expedition?: ExpeditionId): void;
  advanceSeason(): void;
  openJournal(): void;
  closeModal(): void;
  completeWallaceLine(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
