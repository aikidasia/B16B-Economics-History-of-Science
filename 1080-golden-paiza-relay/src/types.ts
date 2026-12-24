export type CityId =
  | 'budapest'
  | 'sarai'
  | 'tabriz'
  | 'samarkand'
  | 'karakorum'
  | 'khanbaliq'
  | 'gaegyeong';

export type RegionId = 'west' | 'central' | 'east';

export type PaizaTier = 'silver' | 'gold';

export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export interface Vec2 {
  x: number;
  y: number;
}

export interface City {
  id: CityId;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  region: RegionId;
  blurb: string;
}

export interface Corridor {
  id: string;
  from: CityId;
  to: CityId;
  ctrl: Vec2; // Quadratic Bezier control point
  lengthKm: number; // Scaled gameplay distance in km (120-200 km -> 2-4 stations at ~40 km)
  region: RegionId;
  name: string;
}

export interface YamStation {
  id: string;
  corridorId: string;
  t: number; // 0..1 along corridor Bezier
  x: number;
  y: number;
  warm: boolean; // Warm Hearth & Felt Yurt upgrade
  builtAtSec: number;
}

export interface DispatchRequest {
  id: string;
  title: string;
  cargo: string;
  from: CityId;
  to: CityId;
  deadlineWeeks: number;
  remainingWeeks: number;
  historicalWeeks: number;
  rewardSilver: number;
  rewardPrestige: number;
  isTutorial?: boolean;
}

export interface RouteLeg {
  corridorId: string;
  reversed: boolean;
  startT: number;
  endT: number;
  lengthKm: number;
  isOptimalSpacing: boolean;
  warmProtected: boolean;
  region: RegionId;
}

export interface ActiveRider {
  id: string;
  dispatchId: string;
  title: string;
  from: CityId;
  to: CityId;
  paiza: PaizaTier;
  legs: RouteLeg[];
  currentLegIndex: number;
  legProgress: number; // 0..1
  x: number;
  y: number;
  facingLeft: boolean;
  elapsedWeeks: number;
  deadlineWeeks: number;
  historicalWeeks: number;
  rewardSilver: number;
  rewardPrestige: number;
  speedMultiplier: number;
  inBlizzard: boolean;
  exhausted: boolean;
}

export interface BlizzardState {
  active: boolean;
  region: RegionId;
  regionLabel: string;
  remainingSec: number;
  durationSec: number;
  intensity: number; // 0..1 smooth fade
}

export interface MountBreed {
  id: 'steppe_charger' | 'tundra_pony' | 'fergana_swiftfoot';
  name: string;
  unlockDeliveries: number;
  bonusLabel: string;
  description: string;
  speedBonus: number;
  blizzardResist: number;
  optimalKmBonus: number;
}

export interface EduPopupData {
  id: string;
  kicker: string;
  title: string;
  body: string;
  vocabTerm: string;
  vocabDef: string;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface LifetimeRecords {
  highScore: number;
  bestAvgWeeks: number | null;
  totalDeliveries: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  silver: number;
  prestige: number;
  goldSeals: number;
  maxGoldSeals: number;
  goldUnlocked: boolean;
  deliveriesCompleted: number;
  targetDeliveries: number;
  missedDeliveries: number;
  maxMissedDeliveries: number;
  avgDeliveryWeeks: number | null;
  networkCoveragePct: number;
  totalTradeVolume: number;
  stationCount: number;
  warmStationCount: number;
  activeRiderCount: number;
  pendingDispatchCount: number;
  tutorialStep: number; // 0=inactive, 1=place station, 2=issue paiza, 3=watch delivery, 4=done
  blizzardActive: boolean;
  blizzardRegion: RegionId | null;
  unlockedMounts: string[];
  paused: boolean;
  speedMultiplier: number;
  endlessMode: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  placeStation(corridorId: string, t: number): boolean;
  upgradeStation(stationId: string): boolean;
  issueDispatch(dispatchId: string, paiza: PaizaTier): boolean;
  dismissPopup(): void;
  skipTutorial(): void;
  triggerBlizzard(region?: RegionId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
