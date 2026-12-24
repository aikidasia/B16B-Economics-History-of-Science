export type TaxPolicy = 'zabt_fair' | 'moderate' | 'tax_farming';

export type EmpireTradition = 'ottoman' | 'safavid' | 'mughal';

export type ScreenMode = 'title' | 'playing' | 'victory' | 'gameover';

export type ConceptId =
  | 'zabt'
  | 'tax_farming'
  | 'guilds'
  | 'sulh_i_kul'
  | 'caravan_detour'
  | 'musketeers'
  | 'wonders';

export interface Province {
  id: string;
  name: string;
  regionLabel: string;
  tradition: EmpireTradition;
  spriteKey: string;
  /** Normalized map coordinates [0..1] on the 2048x1024 map */
  nx: number;
  ny: number;
  communities: string;
  taxPolicy: TaxPolicy;
  guildLevel: number; // 1..4
  courtLevel: number; // 1..4 (Inclusive Civic Courts / Sulh-i Kul)
  prosperity: number; // 0..100
  unrest: number; // 0..100
  revoltActive: boolean;
  wonderBuilt: string | null;
}

export interface TradeRoute {
  id: string;
  name: string;
  fromId: string;
  toId: string;
  /** Midpoint control for lowland road (normalized) */
  lowlandCtrl: { nx: number; ny: number };
  /** Midpoint control for mountain pass detour (normalized) */
  mountainCtrl: { nx: number; ny: number };
  useMountainPass: boolean;
  lowlandBlockaded: boolean;
  escortAssigned: boolean;
  baseValue: number;
  banditRisk: number; // 0..1 when on mountain pass without escort
  activeRaidTimer: number; // >0 when a raid is visually happening on this route
}

export interface CaravanEntity {
  id: number;
  routeId: string;
  progress: number; // 0..1
  direction: 1 | -1;
  speed: number; // progress per second
  cargoGold: number;
  underAttack: boolean;
}

export interface EscortEntity {
  routeId: string;
  progress: number;
  direction: 1 | -1;
  firingTimer: number;
}

export interface WonderDef {
  id: string;
  name: string;
  tradition: EmpireTradition;
  provinceId: string;
  spriteKey: string;
  cost: number;
  built: boolean;
  level: number; // 0 = unbuilt, 1 = built, 2 = grand upgrade
  summary: string;
  effectText: string;
}

export interface ConceptEntry {
  id: ConceptId;
  tag: string;
  title: string;
  plainExplanation: string;
  realWorldLink: string;
}

export interface TutorialStep {
  id: string;
  badge: string;
  text: string;
}

export interface SimMetrics {
  gold: number;
  stability: number;
  tradeVitality: number;
  publicTrust: number;
  year: number;
  seasonIndex: number; // 0..3
  seasonProgress: number; // 0..1
  score: number;
  caravansDelivered: number;
  raidsRepelled: number;
  wondersBuilt: number;
}

export interface SavePayload {
  schemaVersion: number;
  metrics: SimMetrics;
  provinces: Array<{
    id: string;
    taxPolicy: TaxPolicy;
    guildLevel: number;
    courtLevel: number;
    prosperity: number;
    unrest: number;
    revoltActive: boolean;
    wonderBuilt: string | null;
  }>;
  routes: Array<{
    id: string;
    useMountainPass: boolean;
    escortAssigned: boolean;
    lowlandBlockaded: boolean;
  }>;
  wonders: Array<{ id: string; built: boolean; level: number }>;
  seenConcepts: ConceptId[];
  tutorialDone: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    gold: number;
    stability: number;
    tradeVitality: number;
    publicTrust: number;
    wondersBuilt: number;
    selectedProvinceId: string | null;
    selectedRouteId: string | null;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectProvince(id: string): void;
  selectRoute(id: string): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
