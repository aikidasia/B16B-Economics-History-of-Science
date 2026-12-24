export type ScreenState = 'title' | 'tutorial' | 'playing' | 'mission_complete' | 'gameover';

export type StationId = 'optics' | 'astrolabe' | 'algebra';

export interface OpticsMissionConfig {
  dualLamp: boolean;
  targetAperture: number; // 0.15..1.0 (ideal ~0.32..0.42)
  targetScreenDist: number; // 0.25..0.95
  targetLampY: number; // -1..1
  targetMagnification: number; // e.g. 1.0 or 1.5
  tolerance: number;
  prompt: string;
}

export interface StarTarget {
  name: string;
  constellation: string;
  x: number; // normalized -0.75..0.75 inside chart circle
  y: number;
  magnitude: number;
  fact: string;
}

export interface AstrolabeMissionConfig {
  cityLatitude: number; // e.g. 33 for Baghdad, 30 for Cairo
  targetAltitudeDeg: number; // 15..55
  targetReteDeg: number; // 0..360
  constellationName: string;
  stars: StarTarget[];
  prompt: string;
}

export interface AlgebraMissionConfig {
  b: number; // even positive integer: x^2 + b*x = c
  c: number; // right-hand side
  solutionX: number; // positive root
  cornerChoices: number[]; // e.g. [4, 9, 16]
  rootChoices: number[]; // e.g. [2, 3, 5]
  unitLabel: string; // e.g. "mm degree notch spacing"
  prompt: string;
}

export interface MissionConfig {
  id: number;
  city: string;
  title: string;
  eraNote: string;
  sundownSeconds: number;
  optics: OpticsMissionConfig;
  astrolabe: AstrolabeMissionConfig;
  algebra: AlgebraMissionConfig;
}

export interface ConceptCard {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  plainEnglish: string;
  realWorld: string;
  steps: string[];
}

export interface GlossaryEntry {
  term: string;
  station: string;
  definition: string;
}

export interface SaveData {
  schemaVersion: number;
  completedMissions: number[];
  highScore: number;
  seenConcepts: string[];
  tutorialDone: boolean;
}

export interface LoadedAssets {
  observatoryBg: HTMLImageElement | null;
  mentorPortrait: HTMLImageElement | null;
  oilLamp: HTMLImageElement | null;
  astrolabeMater: HTMLImageElement | null;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    missionIndex: number;
    station: StationId;
    score: number;
    lives: number;
    sundownRemaining: number;
    isNight: boolean;
    completedStations: Record<StationId, boolean>;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(index?: number): void;
  selectStation(station: StationId): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
