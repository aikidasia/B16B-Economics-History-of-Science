export type ScreenState = 'title' | 'playing' | 'gameover';

export type TutorialStep =
  | 'select_corridor'
  | 'allocate_resources'
  | 'dispatch_turn'
  | 'done';

export type ExplanationId = 'mutual_aid' | 'city_branch' | 'harlem_showcase';

export interface CityNode {
  id: string;
  name: string;
  shortName: string;
  kind: 'origin' | 'destination';
  /** Normalized coordinates (0..1) on atlas_map.png */
  u: number;
  v: number;
  regionLabel: string;
  historicalNote: string;
  /** Destination-only fields */
  milestoneGoal?: number;
  baseTrainDemand?: number;
  baseInkDemand?: number;
  branchRewardText?: string;
  branchRewardType?: 'train' | 'ink' | 'both';
}

export interface RailCorridor {
  id: string;
  name: string;
  fromCityId: string;
  toCityId: string;
  /** Quadratic bezier control point offset in normalized map space */
  curveOffsetU: number;
  curveOffsetV: number;
  unlockBranchesRequired: number;
  unlockTurnFallback?: number;
  historicalSummary: string;
}

export interface CorridorProgress {
  corridorId: string;
  unlocked: boolean;
  progress: number;
  branchEstablished: boolean;
  allocatedTrains: number;
  allocatedInk: number;
  lastShortfallMutualAid: boolean;
}

export interface ShowcaseWork {
  id: string;
  title: string;
  creator: string;
  category: 'Literature' | 'Music' | 'Journalism' | 'Visual Art';
  spritePath: string;
  description: string;
  realWorldConnection: string;
  requiredBranches: number;
  inkCost: number;
  reachBonus: number;
  perkLabel: string;
  perkType: 'ink_cap' | 'train_cap' | 'reach_per_turn' | 'morale_boost';
}

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  realWorldContext: string;
}

export interface ExplanationContent {
  id: ExplanationId;
  title: string;
  bodyHtml: string;
}

export interface TurnCorridorOutcome {
  corridorId: string;
  cityName: string;
  trainsSent: number;
  inkSent: number;
  progressAdded: number;
  mutualAidHelped: boolean;
  mutualAidBonus: number;
  branchJustEstablished: boolean;
  reachEarned: number;
}

export interface TurnReport {
  turn: number;
  year: number;
  outcomes: TurnCorridorOutcome[];
  totalReachEarned: number;
  newlyUnlockedCorridors: string[];
  victoryReached: boolean;
}

export interface GameSnapshot {
  screen: ScreenState;
  turn: number;
  year: number;
  score: number;
  lives: number;
  trainCarsMax: number;
  inkMax: number;
  trainCarsAvailable: number;
  inkAvailable: number;
  branchesEstablished: number;
  totalBranches: number;
  curatedWorks: string[];
  selectedCorridorId: string | null;
  tutorialStep: TutorialStep;
  dispatching: boolean;
  corridors: Record<string, CorridorProgress>;
  player: {
    role: string;
    reach: number;
    branches: number;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(): void;
  selectCorridor(corridorId: string): void;
  dispatchTurn(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
