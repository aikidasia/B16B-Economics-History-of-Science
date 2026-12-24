export type GamePhase = 'title' | 'map' | 'flask' | 'microscope' | 'victory';

export type MapSubStep = 'pinning' | 'sampling' | 'handle' | 'complete';
export type FlaskSubStep = 'ready' | 'boiled' | 'waited' | 'snapped';
export type MicroscopeSubStep = 'culture' | 'focus' | 'match' | 'complete';

export interface GlossaryEntry {
  term: string;
  plain: string;
  example: string;
}

export interface CaseReport {
  id: string;
  number: number;
  title: string;
  address: string;
  clue: string;
  nx: number; // Normalized map X (0..1)
  ny: number; // Normalized map Y (0..1)
  cases: number; // 0 for the Brewery control clue
  isControl?: boolean;
  pinned: boolean;
}

export interface WaterPumpData {
  id: string;
  name: string;
  nx: number;
  ny: number;
  contaminated: boolean;
  sampled: boolean;
  handleRemoved: boolean;
}

export interface MicrobeOption {
  id: string;
  name: string;
  shapeLabel: string;
  description: string;
  isCholera: boolean;
}

export interface MentorMessage {
  id: string;
  title: string;
  bodyHtml: string;
  tipHtml: string;
  buttonLabel: string;
  onDismiss?: () => void;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  phase: GamePhase;
  score: number;
  lives: number;
  mapSubStep: MapSubStep;
  pinnedCount: number;
  totalCases: number;
  sampledPumps: number;
  handleRemoved: boolean;
  flaskSubStep: FlaskSubStep;
  microscopeSubStep: MicroscopeSubStep;
  focusValue: number;
  inFocus: boolean;
  postulatesCompleted: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  jumpToPhase(phase: GamePhase): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
