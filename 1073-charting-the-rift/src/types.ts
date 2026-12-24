export type GameScreen = 'title' | 'playing' | 'gameover';

export type GamePhase = 'title' | 'tutorial' | 'clues' | 'sonar' | 'finale';

export type ClueCategory = 'fossil' | 'geology';

export interface ClueDefinition {
  id: string;
  name: string;
  shortLabel: string;
  category: ClueCategory;
  iconFrame: number; // 0..3 in clue_icons_4x1.png
  saAnchor: { nx: number; ny: number }; // normalized inside South America sprite (-0.5..0.5)
  afAnchor: { nx: number; ny: number }; // normalized inside Africa sprite (-0.5..0.5)
  color: number;
  fact: string;
}

export interface SkepticObjectionDef {
  id: string;
  claim: string;
  correction: string;
}

export interface SonarTransectDef {
  id: string;
  label: string;
  latitudeLabel: string;
  yFactor: number; // 0..1 vertical placement in Atlantic corridor
  depths: number[]; // normalized depth 0 (shallow ridge) .. 1 (deep abyssal plain / rift floor)
}

export interface ConceptCard {
  id: string;
  era: string;
  badge: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface TutorialStep {
  tag: string;
  text: string;
  buttonLabel: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: GamePhase;
  score: number;
  lives: number;
  cluesMatched: number;
  totalClues: number;
  objectionsCleared: number;
  sonarCompleted: number;
  totalSonar: number;
  tutorialStep: number;
  modalOpen: boolean;
  muted: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startExpedition(): void;
  triggerPhaseForTest(phase: GamePhase): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
