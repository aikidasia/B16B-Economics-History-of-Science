export type EraId = 'all' | 'era1' | 'era2' | 'era3';

export type NodeId =
  | 'west_africa_rice'
  | 'middle_passage'
  | 'carolina_rice'
  | 'gullah_geechee'
  | 'maroon_communities'
  | 'underground_ledger';

export type PuzzleType =
  | 'field_notes'
  | 'witness_ledger'
  | 'hydrological'
  | 'cultural_match'
  | 'sanctuary_survey'
  | 'textile_ledger';

export type WizardId = 'hydrological' | 'textile_ledger' | 'curator_folio';

export interface VocabTerm {
  id: string;
  term: string;
  definition: string;
  realWorldLink: string;
}

export interface PuzzleQuestion {
  id: string;
  prompt: string;
  visualType?: 'textile_star' | 'textile_crossroads' | 'textile_cabin' | 'ledger_entry';
  visualCaption?: string;
  choices: { id: string; label: string }[];
  correctChoiceId: string;
  explanation: string;
}

export interface HistoricalNode {
  id: NodeId;
  title: string;
  shortTitle: string;
  era: Exclude<EraId, 'all'>;
  eraLabel: string;
  years: string;
  region: string;
  spriteKey: string;
  spritePath: string;
  /** Normalized map coordinates [0..1] on archival_map.png */
  nx: number;
  ny: number;
  catalogNumber: string;
  primarySourceQuote: string;
  primarySourceCitation: string;
  contextParagraphs: string[];
  featuredVocabIds: string[];
  puzzleType: PuzzleType;
  puzzleTitle: string;
  puzzleInstructions: string;
  questions: PuzzleQuestion[];
  unlocks: NodeId[];
  preservationNote: string;
  realWorldConnection: string;
}

export interface RouteConnection {
  from: NodeId;
  to: NodeId;
  label: string;
  curveOffset: number;
}

export interface TutorialStep {
  title: string;
  body: string;
  focusNodeId?: NodeId;
}

export interface WizardGuide {
  id: WizardId;
  eyebrow: string;
  title: string;
  intro: string;
  steps: string[];
  realWorldNote: string;
}

export interface CuratorSaveData {
  schemaVersion: number;
  unlockedNodes: NodeId[];
  completedNodes: NodeId[];
  tutorialCompleted: boolean;
  seenWizards: WizardId[];
  preservationScore: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  preservedCount: number;
  totalNodes: number;
  activeEra: EraId;
  selectedNode: NodeId | null;
  hoveredNode: NodeId | null;
  tutorialActive: boolean;
  tutorialStep: number;
  modalOpen: 'none' | 'investigation' | 'wizard' | 'folio' | 'glossary';
  player: {
    rank: string;
    unlockedCount: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  openNode(id: NodeId): void;
  completeNodeForTest?(id: NodeId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
