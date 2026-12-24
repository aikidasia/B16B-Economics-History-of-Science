export type EraId = 'print' | 'science' | 'steam' | 'digital';

export type RowId =
  | 'causal_drivers'
  | 'speed_diffusion'
  | 'winners_losers'
  | 'institutional_reforms';

export interface EraDef {
  id: EraId;
  name: string;
  shortName: string;
  span: string;
  color: string;
  icon: string;
}

export interface EvidenceCard {
  id: string;
  eraId: EraId;
  title: string;
  description: string; // May contain {term} tokens for inline vocabulary
  isMatch: boolean;
  impactHint: string;
  mismatchReason?: string;
  debateSpeakerA?: { role: string; quote: string };
  debateSpeakerB?: { role: string; quote: string };
  debateResolutions?: {
    title: string;
    description: string;
    clue: string;
    trustDelta: number;
  }[];
}

export interface PolicyOption {
  id: string;
  title: string;
  description: string;
  realWorldLink: string;
  literacyDelta: number;
  laborDelta: number;
  trustDelta: number;
  insightBonus: number;
  isRecommended: boolean;
}

export interface ResearchBuff {
  id: 'archival_lens' | 'pattern_compass' | 'civic_foresight' | 'open_commons';
  name: string;
  shortDesc: string;
  wizardExplanation: string;
}

export interface MatrixRowDef {
  id: RowId;
  index: number;
  title: string;
  shortSubtitle: string;
  thesisPrompt: string;
  harmonySummary: string;
  cardsByEra: Record<EraId, EvidenceCard[]>;
  stabilizationTitle: string;
  stabilizationPrompt: string;
  policies: PolicyOption[];
  rewardBuff: ResearchBuff;
}

export interface VocabEntry {
  term: string;
  plainDefinition: string;
  realWorldExample: string;
}

export interface AtlasMeters {
  literacy: number;
  labor: number;
  trust: number;
}

export interface SavedAtlasState {
  schemaVersion: number;
  activeRowIndex: number;
  lockedRows: RowId[];
  selectedByRow: Partial<Record<RowId, Partial<Record<EraId, string>>>>;
  buffs: ResearchBuff['id'][];
  meters: AtlasMeters;
  score: number;
  frictionCount: number;
  tutorialDone: boolean;
  seenWizards: string[];
  highScore: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    player: {
      activeRowIndex: number;
      lockedCount: number;
      selectedCount: number;
      focusedEra: EraId;
      meters: AtlasMeters;
      buffs: string[];
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
