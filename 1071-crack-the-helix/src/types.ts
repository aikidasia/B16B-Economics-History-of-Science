export type ScreenState = 'title' | 'playing' | 'gameover';
export type PhaseId = 1 | 2 | 3;
export type BaseType = 'A' | 'T' | 'C' | 'G';

export interface BaseMetadata {
  code: BaseType;
  name: string;
  family: 'Purine' | 'Pyrimidine';
  sizeHint: string;
  bonds: 2 | 3;
  complement: BaseType;
  color: string;
  glow: string;
}

export interface CalibrationState {
  angle: number;        // degrees 10..80, target 42
  frequency: number;    // keV 2.0..10.0, target 6.4
  hydration: number;    // % RH 40..95, target 78
  targetAngle: number;
  targetFrequency: number;
  targetHydration: number;
  signalLock: number;   // 0..1
  captured: boolean;
  captureFlash: number; // 0..1 decaying flash timer
  captureLockPct: number;
}

export interface RungSlot {
  index: number;
  templateBase: BaseType;
  pairedBase: BaseType | null;
  snapProgress: number; // 0..1 animation
  bonds: 2 | 3;
}

export interface ReboundEffect {
  rungIndex: number;
  attemptedBase: BaseType;
  timer: number;      // 0..1
  duration: number;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface ConceptCard {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  glossary: GlossaryTerm[];
  ctaLabel: string;
}

export interface TutorialStep {
  eyebrow: string;
  title: string;
  body: string;
  glossary: GlossaryTerm[];
}

export interface ContributorNote {
  id: string;
  year: string;
  name: string;
  role: string;
  summary: string;
  clue: string;
  unlockPhase: PhaseId;
}

export interface GameState {
  screen: ScreenState;
  phase: PhaseId;
  score: number;
  lives: number;
  player: {
    streak: number;
    attempts: number;
    correctPairs: number;
  };
  calibration: CalibrationState;
  rungs: RungSlot[];
  activeRungIndex: number;
  assembledCount: number;
  totalRungs: number;
  unlockedNotes: string[];
  reviewedNotes: string[];
  inspectingHelix: boolean;
  tutorialOpen: boolean;
  tutorialStep: number;
  conceptOpen: boolean;
  activeConceptId: string | null;
  archiveOpen: boolean;
  muted: boolean;
  paused: boolean;
  elapsed: number;
}

export interface GameHandle {
  state: GameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLab(): void;
  setCalibration(angle: number, frequency: number, hydration: number): void;
  capturePhoto51(): boolean;
  tryPairBase(base: BaseType): boolean;
  dismissModal(): void;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
