export type GameScreen = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

export type ThinkerId =
  | 'locke'
  | 'montesquieu'
  | 'voltaire'
  | 'wollstonecraft'
  | 'smith'
  | 'diderot';

export interface EnlightenmentPair {
  id: ThinkerId;
  thinkerName: string;
  thinkerDates: string;
  thinkerShort: string;
  portraitFrame: number; // Frame index in portraits_sheet_4x2 (0,1,2,4,5,6)
  thinkerBio: string;
  reformTitle: string;
  reformShort: string;
  reformSummary: string;
  modernConnection: string;
  mismatchHint: string;
  sealFact: string;
}

export interface ActConfig {
  actNumber: number;
  year: string;
  venueName: string;
  pairIds: ThinkerId[];
  censorCount: number;
  censorSpeed: number; // px/sec in reference 1280 space
  suspicionPerSec: number; // base passive suspicion per second
  startingPort: number;
  introTitle: string;
  introBody: string;
  introCallout: string;
}

export interface TooltipInfo {
  title: string;
  tag: string;
  body: string;
  modern: string;
}

export interface ExplainModalPayload {
  kicker: string;
  title: string;
  body: string;
  callout: string;
  buttonLabel?: string;
  onConfirm?: () => void;
}

export interface HudSnapshot {
  screen: GameScreen;
  actNumber: number;
  year: string;
  venueName: string;
  sealedCount: number;
  totalPairs: number;
  score: number;
  highScore: number;
  suspicion: number; // 0..100
  portCount: number;
  portArmed: boolean;
  muted: boolean;
  streak: number;
  tutorialStep: number; // 0..4, 99 = done/skipped
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    act: number;
    sealed: number;
    totalPairs: number;
    suspicion: number;
    portCount: number;
    portArmed: boolean;
    tutorialStep: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  armPort(): void;
  pairById(thinkerId: ThinkerId): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
