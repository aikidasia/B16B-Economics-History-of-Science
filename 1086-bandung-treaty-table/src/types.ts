export type ScreenMode = 'title' | 'playing' | 'gameover';

export type BuildingType = 'university' | 'clinic' | 'archive' | 'rail_hub';

export type RouteStatus = 'colonial_export' | 'unbuilt' | 'domestic';

export type ActionCardId =
  | 'domestic_rail'
  | 'build_university'
  | 'build_clinic'
  | 'fund_archive'
  | 'civic_bonds'
  | 'bilateral_barter'
  | 'regional_arbitration';

export type ConceptId =
  | 'export_economy'
  | 'public_institutions'
  | 'civic_service_bonds'
  | 'regional_arbitration'
  | 'bilateral_barter'
  | 'national_archives'
  | 'bandung_summit'
  | 'cold_war_pressures';

export interface Province {
  id: string;
  name: string;
  subtitle: string;
  nx: number;
  ny: number;
  buildings: BuildingType[];
  hasBorderDispute: boolean;
}

export interface RailRoute {
  id: string;
  from: string;
  to: string;
  label: string;
  status: RouteStatus;
}

export interface NeighborNation {
  id: string;
  name: string;
  region: string;
  nx: number;
  ny: number;
  exportGood: string;
  offers: BarterOffer[];
}

export interface BarterOffer {
  id: string;
  title: string;
  description: string;
  diplomacyCost: number;
  effects: Partial<ResourceDelta>;
  impactSummary: string;
}

export interface ResourceDelta {
  treasury: number;
  diplomacy: number;
  skilledCorps: number;
  education: number;
  health: number;
  culture: number;
  sovereignty: number;
}

export interface ActionCardDef {
  id: ActionCardId;
  title: string;
  shortEffect: string;
  costLabel: string;
  treasuryCost: number;
  diplomacyCost: number;
  needsMapTarget: 'route' | 'province' | 'none';
  conceptId?: ConceptId;
}

export interface ConceptEntry {
  id: ConceptId;
  title: string;
  plainDefinition: string;
  realWorldHistory: string;
  tableTip: string;
}

export interface EventChoice {
  id: string;
  title: string;
  description: string;
  impactLabel: string;
  treasuryCost?: number;
  diplomacyCost?: number;
  effects: Partial<ResourceDelta>;
  activateCivicBonds?: number;
  resolveBorderDispute?: boolean;
  toastText: string;
}

export interface DiplomaticEvent {
  id: string;
  year: number;
  isBandungSummit?: boolean;
  eyebrow: string;
  title: string;
  body: string;
  conceptId?: ConceptId;
  choices: EventChoice[];
}

export interface TutorialStep {
  index: number;
  tag: string;
  instruction: string;
  highlightCardId?: ActionCardId;
}

export interface ActiveModal {
  kind: 'concept' | 'event' | 'barter' | 'arbitration' | 'glossary';
  conceptId?: ConceptId;
  event?: DiplomaticEvent;
  neighborId?: string;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  turn: number;
  maxTurns: number;
  year: number;
  eraLabel: string;
  treasury: number;
  diplomacy: number;
  skilledCorps: number;
  civicBondsTurns: number;
  education: number;
  health: number;
  culture: number;
  sovereignty: number;
  score: number;
  actionsTakenThisTurn: number;
  selectedCardId: ActionCardId | null;
  selectedProvinceId: string | null;
  provinces: Province[];
  routes: RailRoute[];
  seenConcepts: ConceptId[];
  tutorialActive: boolean;
  tutorialStep: number;
  activeModal: ActiveModal | null;
  toast: string | null;
  outcome: 'none' | 'renaissance' | 'independent' | 'dependency';
  outcomeSummary: string;
  barterUsedThisTurn: boolean;
  isBandungYear: boolean;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    year: number;
    turn: number;
    treasury: number;
    diplomacy: number;
    education: number;
    health: number;
    culture: number;
    sovereignty: number;
    tutorialActive: boolean;
    activeModalKind: string | null;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  advanceTurn(): void;
  dismissModal(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
