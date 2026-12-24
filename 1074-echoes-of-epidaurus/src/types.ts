export type ScreenMode = 'title' | 'playing' | 'gameover';

export type TutorialStep = 1 | 2 | 3 | 'done';

export interface AcousticParams {
  /** Seating slope angle in degrees (14 - 38; Epidaurus ideal ~26-28) */
  slopeDeg: number;
  /** Limestone step riser height in cm (22 - 58; ideal ~36-42) */
  stepHeightCm: number;
  /** Row-to-row horizontal spacing in cm (58 - 106; ideal ~76-86) */
  rowSpacingCm: number;
}

export interface AcousticResult {
  clarityPct: number;
  rumbleFilterPct: number;
  vocalProjectionPct: number;
  echoDissonance: number; // 0 (clean) to 1 (severe red-spike echoes)
  spectatorsHearing: number;
  tierHearing: boolean[]; // 12 cross-section tiers
  isSuccess: boolean;
  diagnosis: string;
}

export interface ConceptCard {
  id: string;
  tag: string;
  title: string;
  pronunciation: string;
  maskIndex: number; // 0..3
  summary: string;
  realWorldTitle: string;
  realWorldBody: string;
}

export interface DialogueChoice {
  id: string;
  label: string;
  line: string;
  isCanonical: boolean;
  feedback: string;
}

export interface ActConfig {
  index: number; // 0, 1, 2
  shortLabel: string;
  title: string;
  greekTerm: string;
  conceptId: string;
  maskIndex: number;
  minClarityPct: number;
  crowdRumbleLevel: number; // 0.35 - 0.95
  targetParams: AcousticParams;
  initialParams: AcousticParams;
  acousticBrief: string;
  chorusPrompt: string;
  choices: DialogueChoice[];
  successBanner: string;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  tutorialStep: TutorialStep;
  firstRowPlaced: boolean;
  actIndex: number;
  actsCompleted: number;
  params: AcousticParams;
  lastResult: AcousticResult | null;
  activeConceptId: string | null;
  player: {
    role: string;
    clarityPct: number;
    spectatorsHearing: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  placeFirstRow(): void;
  setAcoustics(partial: Partial<AcousticParams>): void;
  testWhisper(): AcousticResult;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
