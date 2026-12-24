export type GameScreen = 'title' | 'playing' | 'gameover';
export type LabMode = 'cannon' | 'prism';
export type OrbitalState =
  | 'ready'
  | 'suborbital'
  | 'circular'
  | 'elliptical'
  | 'escape';

export type DiscoveryId =
  | 'suborbital'
  | 'circular'
  | 'elliptical'
  | 'escape'
  | 'prism';

export interface TrailPoint {
  x: number;
  y: number;
  speedKms: number;
  inWind: boolean;
}

export interface ProjectileData {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  launchSpeedKms: number;
  launchAngleDeg: number;
  trail: TrailPoint[];
  sweptAngleRad: number;
  lastAngleRad: number;
  orbitsCompleted: number;
  maxRadius: number;
  minRadius: number;
  active: boolean;
  crashed: boolean;
  escaped: boolean;
  classification: OrbitalState;
  classifiedLocked: boolean;
  inWindShear: boolean;
  windWarningTimer: number;
  age: number;
}

export interface TelemetrySnapshot {
  speedKms: number;
  altitudeKm: number;
  gravityG: number;
  orbitsCompleted: number;
  state: OrbitalState;
  inWindShear: boolean;
  activeProjectiles: number;
}

export interface PrismSnapshot {
  prism1AngleDeg: number;
  prism2AngleDeg: number;
  splitQuality: number;     // 0..1
  recombineQuality: number; // 0..1
  solved: boolean;
}

export interface DialoguePayload {
  tag: string;
  title: string;
  text: string;
  termLabel: string;
  termDefinition: string;
  unlockedJournalId?: DiscoveryId;
}

export interface JournalEntry {
  id: DiscoveryId;
  number: number;
  title: string;
  date: string;
  unlockHint: string;
  body: string;
  mathNote: string;
}

export interface GlossaryTerm {
  term: string;
  plainMeaning: string;
  example: string;
}

export interface TutorialStep {
  id: number;
  labMode: LabMode;
  highlightElementId: string;
  textDesktop: string;
  textTouch: string;
  goalDiscovery: DiscoveryId;
}

export interface SaveData {
  schemaVersion: number;
  score: number;
  discoveries: DiscoveryId[];
  tutorialSkipped: boolean;
  shotsFired: number;
  windEnabled: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    mode: LabMode;
    score: number;
    lives: number;
    discoveries: DiscoveryId[];
    velocityKms: number;
    angleDeg: number;
    windEnabled: boolean;
    orbitalState: OrbitalState;
    prismSolved: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  fireCannon(): void;
  setVelocity(kms: number): void;
  setMode(mode: LabMode): void;
  setPrismAngles(p1: number, p2: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
