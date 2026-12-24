export type ToolId =
  | 'street'
  | 'house'
  | 'drain'
  | 'well'
  | 'great_bath'
  | 'inspect'
  | 'demolish';

export type TileKind =
  | 'empty'
  | 'river'
  | 'street'
  | 'house'
  | 'well'
  | 'great_bath'
  | 'market_stall'
  | 'central_square'
  | 'palm';

export type DrainFlowState = 'none' | 'flowing' | 'blocked' | 'backed_up';

export interface TileData {
  row: number;
  col: number;
  elevation: number; // 3 = High Plateau, 2 = Mid, 1 = Lower, 0 = Riverbank/River
  kind: TileKind;
  hasDrain: boolean;
  isOutlet: boolean; // Riverbank drainage discharge arch on row 9
  siltBlocked: boolean;
  drainState: DrainFlowState;
  flowTarget?: { row: number; col: number } | null;

  // Building-specific runtime state
  drained: boolean;
  hasCleanWater: boolean;
  wellContaminated: boolean;
  pollutionSource?: { row: number; col: number } | null;

  // Great Bath state
  bathQueue: number; // 0..6 citizens waiting
  bathClean: boolean;

  // Market Stall state
  stallNeedsCheck: boolean;
  stallVerified: boolean;
  stallChallengeTarget: number;
  stallGoodsName: string;
}

export type EduCardId =
  | 'elevation_drains'
  | 'silt_blockage'
  | 'well_contamination'
  | 'great_bath'
  | 'trade_weights'
  | 'district_celebration';

export interface EduCardDef {
  id: EduCardId;
  tag: string;
  title: string;
  body: string;
  realWorld: string;
}

export interface TutorialStepDef {
  stepIndex: number;
  totalSteps: number;
  title: string;
  body: string;
  requiredTool?: ToolId;
  highlightTile?: { row: number; col: number };
}

export interface DistrictMilestone {
  index: number;
  name: string;
  targetHouses: number;
  targetBaths: number;
  targetVerifiedStalls: number;
  rewardRep: number;
  rewardBricks: number;
}

export interface WeightChallenge {
  row: number;
  col: number;
  goodsName: string;
  targetUnits: number;
  currentUnits: number;
}

export interface CityStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  civicHealth: number;
  reputation: number;
  population: number;
  bricks: number;
  selectedTool: ToolId;
  showElevation: boolean;
  districtIndex: number;
  districtName: string;
  housesBuilt: number;
  drainedHouses: number;
  bathsBuilt: number;
  verifiedStalls: number;
  blockedDrains: number;
  contaminatedWells: number;
  celebrationTimer: number;
  tutorialActive: boolean;
  tutorialStep: number;
  score: number;
  lives: number;
  player: { row: number; col: number };
}

export interface GameHandle {
  state: CityStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  selectTool(tool: ToolId): void;
  clickTile(row: number, col: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
