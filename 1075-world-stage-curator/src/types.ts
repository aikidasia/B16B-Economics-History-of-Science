export type TraditionId = 'wayang' | 'noh' | 'natya' | 'commedia';

export interface TraditionDef {
  id: TraditionId;
  name: string;
  shortName: string;
  region: string;
  colorHex: string;
  colorInt: number;
  hotkey: number;
  boothKey: string;
  icon: string;
  summary: string;
  realWorldRole: string;
}

export interface PropElementDef {
  id: string;
  name: string;
  shortCue: string;
  tradition: TraditionId;
  sheetKey: string;
  frameIndex: number;
  rareCapable: boolean;
  plainDefinition: string;
  realWorldWorkflow: string;
  wrongMatchHint: string;
}

export interface ActConfig {
  actNumber: number;
  roman: string;
  title: string;
  subtitle: string;
  traditions: TraditionId[];
  targetMatches: number;
  durationSeconds: number;
  conveyorSpeed: number;
  spawnIntervalSec: number;
  maxOnBelt: number;
  vipIntervalSec: number;
  vipDurationSec: number;
  rareChance: number;
  realWorldFocus: string;
}

export interface TutorialStep {
  eyebrow: string;
  title: string;
  body: string;
  vocabTerm: string;
  vocabDef: string;
  icon: string;
  imageSrc?: string;
}

export interface PopupDialogueData {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  vocabTerm?: string;
  vocabDef?: string;
  icon?: string;
  imageSrc?: string;
  ctaLabel?: string;
  onClose?: () => void;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  unlockedAct: number;
  tutorialCompleted: boolean;
  seenPopups: string[];
  discoveredProps: string[];
}

export interface HudSnapshot {
  screen: 'title' | 'playing' | 'paused' | 'act_complete' | 'gameover' | 'victory';
  actNumber: number;
  actRoman: string;
  actTitle: string;
  score: number;
  highScore: number;
  matches: number;
  targetMatches: number;
  mistakes: number;
  streak: number;
  rareMatches: number;
  approval: number;
  timeRemaining: number;
  durationSeconds: number;
  vipActive: boolean;
  vipTimeRemaining: number;
  activeTraditions: TraditionId[];
  propsOnBelt: number;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    actNumber: number;
    approval: number;
    matches: number;
    targetMatches: number;
    timeRemaining: number;
    vipActive: boolean;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startAct(actNumber?: number): void;
  openGlossary(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
