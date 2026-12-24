export type Hemisphere = 'west' | 'east';

export type RegionId =
  | 'north_america'
  | 'mesoamerica'
  | 'andes'
  | 'europe'
  | 'west_africa'
  | 'south_se_asia'
  | 'east_asia';

export type ItemId =
  | 'potatoes'
  | 'maize'
  | 'tomatoes'
  | 'chili_peppers'
  | 'cassava'
  | 'cacao'
  | 'silver'
  | 'horses'
  | 'cattle'
  | 'wheat'
  | 'sugar';

export type ItemCategory = 'crop' | 'livestock' | 'resource';

export type ConceptId =
  | 'caloric_surplus'
  | 'culinary_remix'
  | 'demographic_collapse'
  | 'monoculture_bottleneck'
  | 'ecological_recovery'
  | 'global_silver_web';

export interface Vec2 {
  x: number;
  y: number;
}

export interface RegionConfig {
  id: RegionId;
  name: string;
  shortName: string;
  hemisphere: Hemisphere;
  /** Normalized coordinates (0..1) inside its hemisphere circle */
  anchor: Vec2;
  /** Base botanical color (hex) when healthy */
  baseColor: string;
  /** Accent border color */
  borderColor: string;
  /** Starting population in millions (circa 1492) */
  initialPopM: number;
  /** Starting caloric index (100 = baseline subsistence) */
  initialCalories: number;
  /** Native items available from the start */
  nativeItems: ItemId[];
  /** Unlocked at game start? */
  initiallyUnlocked: boolean;
  /** Short K-12 geographic & ecological flavor */
  climateNote: string;
}

export interface RegionState {
  id: RegionId;
  unlocked: boolean;
  populationM: number;
  targetPopulationM: number;
  caloricIndex: number;
  /** 0 = lush & healthy, 1 = severely desaturated (deficit/bottleneck/epidemic) */
  stress: number;
  stressReason: string | null;
  items: ItemId[];
  /** Counts of transfers received by item for monoculture detection */
  receivedCounts: Partial<Record<ItemId, number>>;
  /** Whether epidemic shock has occurred here */
  epidemicTriggered: boolean;
  /** Recovery progress when recovering from stress (0..1) */
  recoveryBoost: number;
}

export interface ItemConfig {
  id: ItemId;
  name: string;
  origin: Hemisphere;
  originLabel: 'New World' | 'Old World';
  category: ItemCategory;
  color: string;
  accentColor: string;
  caloricValue: number;
  ecologicalLoad: number;
  shortTag: string;
  description: string;
}

export interface TradeRoute {
  id: string;
  from: RegionId;
  to: RegionId;
  item: ItemId;
  establishedYear: number;
  /** Visual pulse timer (0..1) */
  pulse: number;
}

export interface ActiveShipment {
  id: string;
  from: RegionId;
  to: RegionId;
  item: ItemId;
  progress: number; // 0..1
  duration: number; // seconds
}

export interface FloatingCallout {
  id: string;
  regionId: RegionId;
  text: string;
  color: string;
  age: number;
  maxAge: number;
}

export interface CulinaryRemix {
  id: string;
  item: ItemId;
  targetRegion: RegionId;
  title: string;
  dishExample: string;
  fact: string;
}

export interface MissionStep {
  from?: RegionId;
  to: RegionId;
  item: ItemId;
  label: string;
}

export interface MissionConfig {
  id: string;
  number: number;
  title: string;
  eraLabel: string;
  summary: string;
  objectiveHint: string;
  requirements: MissionStep[];
  unlocksRegions: RegionId[];
  rewardScore: number;
}

export interface ConceptCard {
  id: ConceptId;
  badge: string;
  title: string;
  plainDefinition: string;
  historicalImpact: string;
  realWorldConnection: string;
  tone: 'discovery' | 'warning' | 'solemn' | 'triumph';
}

export interface GlossaryEntry {
  term: string;
  category: 'Core Concept' | 'Ecology & Farming' | 'History & Trade';
  definition: string;
  example: string;
}

export type ScreenMode = 'title' | 'playing' | 'victory';

export interface TutorialState {
  active: boolean;
  step: 0 | 1 | 2 | 3; // 0: select Andes, 1: pick Potatoes, 2: click Europe, 3: watch & learn
  completed: boolean;
}

export interface SimSnapshot {
  screen: ScreenMode;
  year: number;
  score: number;
  paused: boolean;
  speed: 1 | 2;
  globalPopulationM: number;
  globalCaloricIndex: number;
  activeMissionIndex: number;
  completedMissions: string[];
  discoveredRemixes: string[];
  seenConcepts: ConceptId[];
  pendingConcept: ConceptCard | null;
  latestRemix: CulinaryRemix | null;
  selectedSource: RegionId | null;
  selectedItem: ItemId | null;
  hoveredRegion: RegionId | null;
  tutorial: TutorialState;
  regions: Record<RegionId, RegionState>;
  routes: TradeRoute[];
  shipments: ActiveShipment[];
  callouts: FloatingCallout[];
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    year: number;
    globalPopulationM: number;
    globalCaloricIndex: number;
    missionIndex: number;
    completedMissions: number;
    routesCount: number;
    tutorialStep: number;
    tutorialActive: boolean;
    player: { x: number; y: number; selectedRegion: string | null };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  transfer(from: RegionId, to: RegionId, item: ItemId): boolean;
  dismissModal(): void;
  skipTutorial(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
