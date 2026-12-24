export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export type TerrainType = 'land' | 'water' | 'coal_deposit';

export type BuildingType =
  | 'none'
  | 'coal_mine'
  | 'textile_mill'
  | 'town_district'
  | 'clinic'
  | 'outfall';

export type ToolId =
  | 'coal_mine'
  | 'textile_mill'
  | 'rail'
  | 'sewer'
  | 'clinic'
  | 'pan'
  | 'bulldoze';

export type ReformId =
  | 'public_health_act'
  | 'child_schooling'
  | 'clean_air_act'
  | 'labor_protections';

export type OutbreakStatus = 'healthy' | 'warning' | 'cholera';

export interface TileData {
  x: number;
  y: number;
  terrain: TerrainType;
  building: BuildingType;
  hasRail: boolean;
  hasSewer: boolean;
  districtId?: string;
  millActive?: boolean;
  mineConnected?: boolean;
  sewerDrained?: boolean;
}

export interface DistrictData {
  id: string;
  name: string;
  x: number;
  y: number;
  population: number;
  hygiene: number; // 0..100
  sewerConnected: boolean;
  clinicCount: number;
  railConnected: boolean;
  status: OutbreakStatus;
  outbreakRisk: number; // 0..100
  cureProgress: number; // 0..100
}

export interface ReformDef {
  id: ReformId;
  name: string;
  cost: number;
  description: string;
  effectSummary: string;
  historicalNote: string;
}

export interface EducationPopup {
  id: string;
  kicker: string;
  title: string;
  body: string;
  term: string;
  definition: string;
  history: string;
}

export interface TutorialStep {
  index: number;
  tag: string;
  title: string;
  body: string;
  recommendedTool: ToolId;
  targetTiles: Array<{ x: number; y: number }>;
}

export interface RailPath {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  points: Array<{ x: number; y: number }>;
}

export interface SimEvent {
  type:
    | 'profit'
    | 'coal'
    | 'outbreak_warning'
    | 'outbreak_start'
    | 'outbreak_cured'
    | 'reform_enacted'
    | 'edu_popup'
    | 'victory'
    | 'gameover';
  x?: number;
  y?: number;
  amount?: number;
  text?: string;
  popupId?: string;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  funds: number;
  coal: number;
  industrialOutput: number;
  livingStandards: number;
  publicHealth: number;
  airQuality: number;
  sunlightFactor: number;
  enactedReforms: ReformId[];
  activeOutbreaks: number;
  tutorialStep: number;
  tutorialComplete: boolean;
  paused: boolean;
  player: {
    tool: ToolId;
    sewerOverlay: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  setTool(tool: ToolId): void;
  placeAt(x: number, y: number, tool?: ToolId): boolean;
  enactReform(id: ReformId): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
