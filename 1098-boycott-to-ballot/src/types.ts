export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';
export type PhaseId = 1 | 2 | 3;

export type ConceptId =
  | 'carpool_grid'
  | 'gas_rationing'
  | 'community_meetings'
  | 'nonviolent_discipline'
  | 'coalition_building'
  | 'legal_precedent';

export interface ConceptNote {
  id: ConceptId;
  term: string;
  eraTag: string;
  plainDefinition: string;
  whyItMattered: string;
  realWorldTool: string;
}

export interface HubConfig {
  id: string;
  name: string;
  neighborhood: string;
  /** Normalized map position (0..1) */
  nx: number;
  ny: number;
  isMeetingHall?: boolean;
}

export interface BoycottDayConfig {
  dayNumber: number;
  dateLabel: string;
  headline: string;
  eventSummary: string;
  /** Commuters needing rides at each hub ID */
  demands: Record<string, number>;
  /** Extra gas cost or bonus event modifier */
  gasBonus: number;
  conceptTrigger?: ConceptId;
}

export interface SitInChoice {
  id: string;
  title: string;
  description: string;
  toolTag: string;
  supportDelta: number;
  coalitionDelta: number;
  disciplineDelta: number;
  feedbackTitle: string;
  feedbackBody: string;
  isOptimal: boolean;
}

export interface SitInStageConfig {
  id: string;
  stepNumber: number;
  yearLabel: string;
  title: string;
  location: string;
  briefing: string;
  checklist: string[];
  choices: SitInChoice[];
  conceptTrigger?: ConceptId;
}

export interface LegalPrecedentItem {
  id: string;
  year: string;
  title: string;
  summary: string;
}

export interface ClauseItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
}

export interface LegislationItem {
  id: string;
  year: string;
  title: string;
  summary: string;
}

export interface LegalChainSolution {
  id: string;
  precedentId: string;
  clauseId: string;
  legislationId: string;
  explanation: string;
}

export interface ActiveCarAnimation {
  hubId: string;
  progress: number;
  direction: 1 | -1;
  speed: number;
  laneOffset: number;
}

export interface FloatingNotice {
  id: number;
  text: string;
  nx: number;
  ny: number;
  color: string;
  age: number;
  duration: number;
}

export interface SavedProgress {
  schemaVersion: number;
  phase: PhaseId;
  dayIndex: number;
  gas: number;
  morale: number;
  totalDrivers: number;
  publicSupport: number;
  moralCoalition: number;
  disciplineScore: number;
  score: number;
  sitInIndex: number;
  linkedChainIds: string[];
  seenConcepts: ConceptId[];
  tutorialDone: boolean;
  daysCoveredTotal: number;
  daysMissedStreak: number;
}

export interface GameRuntimeState {
  screen: ScreenState;
  phase: PhaseId;
  score: number;
  lives: number;
  gas: number;
  morale: number;
  totalDrivers: number;
  dayIndex: number;
  sitInIndex: number;
  linkedCount: number;
  publicSupport: number;
  moralCoalition: number;
  tutorialStep: number;
  modalOpen: boolean;
  player: {
    phase: PhaseId;
    driversAssigned: number;
    meetingScheduled: boolean;
  };
}

export interface GameHandle {
  state: GameRuntimeState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
