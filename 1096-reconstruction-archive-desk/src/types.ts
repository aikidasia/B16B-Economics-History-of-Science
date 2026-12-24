export type AmendmentId = '13th' | '14th' | '15th';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface GlossaryTerm {
  id: string;
  term: string;
  shortDef: string;
  whyItMatters: string;
}

export interface EvidenceCard {
  id: string;
  eraIndex: number;
  docNumber: string;
  year: string;
  category: string;
  title: string;
  quote: string;
  summary: string;
  isForgery: boolean;
  /** Which amendment this authentic document belongs to (null if forgery) */
  correctAmendment: AmendmentId | null;
  /** School funding reward on correct authentication or forgery catch */
  fundingReward: number;
  /** Friendly explanation shown when solved */
  resolutionNote: string;
  /** Gentle hint shown if player picks the wrong stamp or folder */
  gentleHint: string;
  /** Glossary term IDs linked to this card; first unseen term auto-pops up */
  termIds: string[];
}

export interface EraInfo {
  index: number;
  title: string;
  years: string;
  introSummary: string;
  completionTakeaway: string;
}

export interface SchoolProject {
  id: string;
  name: string;
  locationYear: string;
  cost: number;
  shortDesc: string;
  milestoneTitle: string;
  milestoneStory: string;
  termId?: string;
}

export interface AmendmentFolderInfo {
  id: AmendmentId;
  shortLabel: string;
  title: string;
  ratifiedYear: string;
  plainSummary: string;
}

export interface SaveData {
  schemaVersion: number;
  cardIndex: number;
  funding: number;
  totalFundingEarned: number;
  integrity: number;
  score: number;
  authenticatedCount: number;
  forgeriesCaught: number;
  mistakes: number;
  tutorialDone: boolean;
  seenTerms: string[];
  fundedSchools: string[];
  filedByAmendment: Record<AmendmentId, number>;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  funding: number;
  integrity: number;
  eraIndex: number;
  cardIndex: number;
  totalCards: number;
  fundedSchoolsCount: number;
  tutorialStep: number;
  player: {
    selectedAmendment: AmendmentId | null;
    activeTab: 'folders' | 'schools';
    authenticatedCount: number;
    forgeriesCaught: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
