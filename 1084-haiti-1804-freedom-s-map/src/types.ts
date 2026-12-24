export type RegionId =
  | 'northern_plain'
  | 'central_mountains'
  | 'inland_valleys'
  | 'southern_coast'
  | 'port_cities';

export type FactionId = 'france' | 'spain' | 'britain' | 'independent';

export type DiplomaticStance = 'allied' | 'neutral' | 'hostile' | 'embargo';

export type ActionId =
  | 'upgrade_fortress'
  | 'cultivate_valley'
  | 'diversify_crops'
  | 'diplomatic_envoy'
  | 'defend_port'
  | 'rally_morale';

export interface Resources {
  supplies: number;
  morale: number;
  diplomacy: number;
  defense: number;
  sovereignty: number;
}

export interface RegionConfig {
  id: RegionId;
  name: string;
  subtitle: string;
  description: string;
  mapU: number; // Normalized X (0..1) on 2048x1024 map
  mapV: number; // Normalized Y (0..1) on 2048x1024 map
  primaryType: 'fortress' | 'valley' | 'port' | 'plain' | 'coast';
  availableActions: ActionId[];
  stormExposure: number; // 0 (low) to 1 (high)
}

export interface RegionState {
  id: RegionId;
  fortressLevel: number; // 0..3
  farmLevel: number; // 0..2
  cropsDiversified: boolean;
  portDefended: boolean;
  stormDamaged: boolean;
  control: FactionId;
}

export interface RegionActionDef {
  id: ActionId;
  label: string;
  shortBenefit: string;
  apCost: number;
  suppliesCost: number;
  diplomacyCost?: number;
}

export interface EventChoice {
  id: string;
  title: string;
  description: string;
  effectSummary: string;
  apply: (state: GameState) => string;
}

export interface HistoricalEvent {
  id: string;
  phaseIndex: number;
  yearLabel: string;
  title: string;
  story: string;
  vocabTerm?: string;
  vocabDef?: string;
  choices: EventChoice[];
}

export interface SystemGuide {
  id: 'diplomacy' | 'storms' | 'fortifications' | 'embargo';
  kicker: string;
  title: string;
  intro: string;
  steps: string[];
  realWorldLink: string;
}

export interface PhaseConfig {
  index: number;
  yearLabel: string;
  shortYear: string;
  title: string;
  objective: string;
  summary: string;
  systemGuideId?: SystemGuide['id'];
  hasStormRisk: boolean;
  hasInvasionRisk: boolean;
  invasionStrength: number;
  embargoActive: boolean;
}

export interface TutorialStep {
  id: number;
  title: string;
  body: string;
  vocabTerm: string;
  vocabDef: string;
  highlightRegion?: RegionId;
  highlightAction?: ActionId;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
  realWorld: string;
}

export interface ChronicleDecision {
  year: string;
  eventTitle: string;
  choiceTitle: string;
}

export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export interface GameState {
  screen: GameScreen;
  phaseIndex: number;
  ap: number;
  maxAp: number;
  resources: Resources;
  regions: Record<RegionId, RegionState>;
  diplomacy: Record<FactionId, DiplomaticStance>;
  selectedRegion: RegionId;
  tutorialActive: boolean;
  tutorialStep: number;
  seenGuides: Record<string, boolean>;
  phaseEventResolved: boolean;
  decisions: ChronicleDecision[];
  score: number;
  lossReason: string;
  stormsSurvived: number;
  invasionsRepelled: number;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    player: {
      phaseIndex: number;
      year: string;
      ap: number;
      selectedRegion: RegionId;
      supplies: number;
      morale: number;
      diplomacy: number;
      defense: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectRegion(id: RegionId): void;
  performAction(actionId: ActionId): boolean;
  advanceTimeline(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
