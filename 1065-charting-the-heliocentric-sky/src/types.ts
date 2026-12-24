export type ScreenState = 'title' | 'playing' | 'gameover';

export type ChapterId = 'epicycles' | 'kepler' | 'jupiter' | 'venus';

export type OrbitModelMode = 'ptolemaic' | 'heliocentric';

export type VenusPhaseId = 'crescent' | 'quarter' | 'gibbous' | 'full';

export interface JupiterSketchEntry {
  night: number;
  positions: Array<{ name: string; xNorm: number; eclipsed: boolean; color: string }>;
  eclipseDetected: boolean;
}

export interface ChapterProgress {
  // Chapter I: Epicycles & Tycho's Star Tables
  comparedModels: boolean;
  loggedTychoError: boolean;
  // Chapter II: Kepler's Ellipses & T^2 = a^3
  matchedMarsEllipse: boolean;
  solvedKeplerLaw: boolean;
  // Chapter III: Galileo's Telescope & Jupiter's Moons
  jupiterSketches: JupiterSketchEntry[];
  loggedJupiterEclipse: boolean;
  // Chapter IV: Phases of Venus
  loggedVenusPhases: VenusPhaseId[];
  comparedVenusModels: boolean;
}

export interface ObservatorySaveData {
  schemaVersion: number;
  activeChapter: ChapterId;
  unlockedChapters: ChapterId[];
  completedChapters: ChapterId[];
  seenWizards: ChapterId[];
  tutorialDone: boolean;
  score: number;
  progress: ChapterProgress;
}

export interface SimulationState {
  screen: ScreenState;
  chapter: ChapterId;
  simTimeDays: number;
  paused: boolean;
  speedMultiplier: number;
  // Chapter I controls
  modelMode: OrbitModelMode;
  showTrails: boolean;
  selectedTychoRow: number;
  // Chapter II controls
  marsEccentricity: number; // 0.00 (circle) to 0.25 (target ~0.093)
  keplerSemiMajorAU: number; // 0.4 to 5.2 AU
  showEqualAreas: boolean;
  // Chapter III controls
  jupiterTimeDays: number;
  // Chapter IV controls
  venusModelMode: OrbitModelMode;
  venusOrbitDays: number;
  // Progression
  score: number;
  unlockedChapters: ChapterId[];
  completedChapters: ChapterId[];
  progress: ChapterProgress;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    chapter: ChapterId;
    simTimeDays: number;
    completedChapters: ChapterId[];
    player: { toolkit: string; score: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setChapter(chapter: ChapterId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
