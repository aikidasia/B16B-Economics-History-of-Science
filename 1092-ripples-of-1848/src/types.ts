export type RegionId =
  | 'paris'
  | 'london'
  | 'frankfurt'
  | 'berlin'
  | 'vienna'
  | 'budapest'
  | 'italy'
  | 'stpetersburg';

export type Ideology = 'conservative' | 'liberal' | 'nationalist';

export type ToolId = 'press' | 'rally' | 'rail' | 'convention';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface Vec2 {
  x: number;
  y: number;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface RegionDef {
  id: RegionId;
  name: string;
  capital: string;
  isTargetCapital: boolean;
  polygons: Vec2[][];
  capitalPos: Vec2;
  labelPos: Vec2;
  neighbors: RegionId[];
  initial: {
    conservative: number;
    liberal: number;
    nationalist: number;
    freedom: number;
    economy: number;
  };
  summary: string;
  eraNote: string;
  keyTerms: string[];
}

export interface RegionState {
  id: RegionId;
  conservative: number;
  liberal: number;
  nationalist: number;
  dominant: Ideology;
  agitation: number;
  freedom: number;
  economy: number;
  reformLocked: boolean;
  crackdownTurns: number;
  crackdownCount: number;
  reformYears: number;
  railLinks: RegionId[];
  lastSurgeAt: number;
}

export interface RippleWave {
  id: number;
  x: number;
  y: number;
  ideology: Ideology;
  radius: number;
  maxRadius: number;
  alpha: number;
  inward?: boolean;
}

export interface RailPulse {
  from: RegionId;
  to: RegionId;
  progress: number;
  ideology: Ideology;
}

export interface EraDef {
  id: string;
  startYear: number;
  name: string;
  shortName: string;
  eyebrow: string;
  title: string;
  body: string;
  callout: string;
}

export interface PopupData {
  eyebrow: string;
  title: string;
  body: string;
  callout: string;
}

export interface GameSnapshot {
  screen: ScreenMode;
  year: number;
  eraName: string;
  playing: boolean;
  influence: number;
  maxInfluence: number;
  avgFreedom: number;
  avgEconomy: number;
  reformedTargetCount: number;
  targetCapitalTotal: number;
  reformGoalYears: number;
  reformGoalTarget: number;
  railCount: number;
  score: number;
  outcome: 'none' | 'victory' | 'defeat';
  outcomeTitle: string;
  outcomeReflection: string;
  selectedRegion: RegionId | null;
  tutorialStep: number; // 0 = click region, 1 = deploy tool, 2 = advance timeline, 3 = done
  unlockedTools: Record<ToolId, boolean>;
  activePopup: PopupData | null;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    year: number;
    lives: number;
    player: {
      influence: number;
      reformGoalYears: number;
      reformedTargetCount: number;
      avgFreedom: number;
      avgEconomy: number;
    };
    selectedRegion: RegionId | null;
    tutorialStep: number;
    outcome: 'none' | 'victory' | 'defeat';
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectRegion(id: RegionId | null): void;
  deployTool(regionId: RegionId, toolId: ToolId): boolean;
  stepYear(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
