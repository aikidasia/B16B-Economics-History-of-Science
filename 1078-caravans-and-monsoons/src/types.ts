export type ScreenState = 'title' | 'playing' | 'gameover';
export type MonsoonPhase = 'SW_SUMMER' | 'NE_WINTER';
export type RouteKind = 'overland' | 'maritime';
export type VehicleKind = 'caravan' | 'dhow';
export type CargoCategory = 'luxury' | 'bulk';

export type HubId =
  | 'kilwa'
  | 'aden'
  | 'merv'
  | 'samarkand'
  | 'dunhuang'
  | 'changan'
  | 'calicut'
  | 'malacca'
  | 'guangzhou';

export type CargoId = 'silk' | 'glassware' | 'spices' | 'porcelain' | 'timber' | 'rice';
export type IdeaId = 'papermaking' | 'numerals' | 'compass' | 'culinary';
export type ConceptId = 'monsoon_shift' | 'caravanserai_spread' | 'disruption_intro' | 'bulk_vs_luxury';

export interface HubDef {
  id: HubId;
  name: string;
  region: string;
  hubType: 'oasis' | 'port' | 'crossroads';
  nx: number; // normalized 0..1 on 2048x1024 map
  ny: number;
  description: string;
  produces: CargoId[];
  demands: CargoId[];
  originIdea?: IdeaId;
}

export interface RouteDef {
  id: string;
  from: HubId;
  to: HubId;
  kind: RouteKind;
  /** Waypoints from `from` to `to` in normalized [nx, ny] coordinates */
  waypoints: [number, number][];
  /** Base travel time in seconds at 1x speed */
  baseTime: number;
  /** For maritime routes: which monsoon pushes FROM `from` TO `to` */
  favorableMonsoonForward?: MonsoonPhase;
}

export interface CargoDef {
  id: CargoId;
  name: string;
  category: CargoCategory;
  baseValue: number;
  costPerUnit: number;
  icon: string;
  bestVehicle: VehicleKind | 'both';
  plainDesc: string;
}

export interface IdeaDef {
  id: IdeaId;
  name: string;
  originHub: HubId;
  spreadTargets: HubId[];
  bonusLabel: string;
  historyNote: string;
  icon: string;
}

export interface Expedition {
  id: number;
  vehicle: VehicleKind;
  routeId: string;
  from: HubId;
  to: HubId;
  reverse: boolean;
  cargoId: CargoId;
  units: number;
  progress: number; // 0..1
  baseTime: number;
  delayTimer: number;
  haltedByDisruption: boolean;
  disruptionChecked: boolean;
  carryingIdea: IdeaId | null;
}

export interface DisruptionEvent {
  expeditionId: number;
  title: string;
  description: string;
  vehicle: VehicleKind;
  delaySeconds: number;
  dropFraction: number;
}

export interface ConceptPopup {
  id: ConceptId;
  badge: string;
  title: string;
  body: string;
  tip: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface DeliveryResult {
  expeditionId: number;
  hubId: HubId;
  cargoId: CargoId;
  vehicle: VehicleKind;
  goldEarned: number;
  knowledgeEarned: number;
  ideaUnlocked: IdeaId | null;
}

export interface GameSnapshot {
  screen: ScreenState;
  score: number;
  gold: number;
  goldGoal: number;
  knowledge: number;
  knowledgeGoal: number;
  season: number;
  maxSeasons: number;
  seasonProgress: number;
  monsoon: MonsoonPhase;
  speed: number;
  expeditionsCount: number;
  unlockedIdeas: IdeaId[];
  selectedHubId: HubId | null;
  tutorialStep: number;
  endlessMode: boolean;
  won: boolean;
  totalDeliveries: number;
  lives: number;
  player: { hub: HubId | null; gold: number; knowledge: number };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectHub(hubId: HubId | null): void;
  dispatchExpedition(from: HubId, to: HubId, vehicle: VehicleKind, cargoId: CargoId): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
