export type ScreenId = 'title' | 'tutorial' | 'playing' | 'level_select' | 'victory';

export type CharacterId = 'maya' | 'leo' | 'zoe';

/** 0 = worried/stressed/tense, 1 = thoughtful/listening, 2 = confident/smiling */
export type ExpressionIndex = 0 | 1 | 2;

export type ChoiceTone = 'balanced' | 'harsh' | 'vague';

export type ConceptId = 'fulcrum_intro' | 'sbi_model' | 'open_ended' | 'mediation';

export interface GlossaryEntry {
  id: string;
  term: string;
  shortTag: string;
  definition: string;
  example: string;
}

export interface ConceptPopupData {
  id: ConceptId;
  badge: string;
  title: string;
  summary: string;
  bullets: Array<{ label: string; text: string }>;
  buttonLabel: string;
}

export interface WorkflowCardItem {
  label: string;
  status: string;
  tone: 'neutral' | 'warn' | 'good';
}

export interface WorkflowWidgetData {
  toolType: 'standup_board' | 'doc_comment' | 'team_retro';
  title: string;
  subtitle: string;
  items: WorkflowCardItem[];
}

export interface DialogueOption {
  id: string;
  text: string;
  tone: ChoiceTone;
  styleLabel: string;
  safetyDelta: number;
  qualityDelta: number;
  teammateReply: string;
  teammateExpression: ExpressionIndex;
  secondaryExpression?: ExpressionIndex;
  coachTip: string;
  sbiSnippet?: { part: 'S' | 'B' | 'I' | 'Q'; text: string };
  workflowPatch?: WorkflowCardItem[];
}

export interface RoundData {
  id: string;
  stepBadge: string;
  promptTitle: string;
  vagueDraftLabel: string;
  vagueDraftText: string;
  speaker: CharacterId;
  speakerName: string;
  speakerRole: string;
  speakerLine: string;
  initialExpression: ExpressionIndex;
  secondarySpeaker?: {
    id: CharacterId;
    name: string;
    role: string;
    initialExpression: ExpressionIndex;
    line?: string;
  };
  options: DialogueOption[];
}

export interface LevelData {
  id: number;
  code: string;
  title: string;
  setting: string;
  skillFocus: string;
  conceptPopupId: ConceptId;
  startSafety: number;
  startQuality: number;
  workflow: WorkflowWidgetData;
  rounds: RoundData[];
  trophyTitle: string;
  trophyTakeaway: string;
}

export interface TutorialTryCard {
  id: string;
  label: string;
  quote: string;
  tone: ChoiceTone;
  safety: number;
  quality: number;
  mayaExpression: ExpressionIndex;
  resultTitle: string;
  resultText: string;
}

export interface SaveData {
  schemaVersion: number;
  tutorialDone: boolean;
  unlockedLevels: number[];
  completedLevels: number[];
  seenConcepts: ConceptId[];
  bestScore: number;
  trophiesEarned: number[];
}

export interface SbiBuilderPart {
  part: 'S' | 'B' | 'I' | 'Q';
  text: string;
}

export interface ActiveRoundFeedback {
  option: DialogueOption;
  canRetry: boolean;
}

export interface MilestoneBannerData {
  levelId: number;
  trophyTitle: string;
  subtitle: string;
  takeaway: string;
  safety: number;
  quality: number;
  score: number;
  isGrandVictory: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenId;
  score: number;
  levelId: number;
  roundIndex: number;
  safety: number;
  quality: number;
  tutorialStep: number;
  tutorialDone: boolean;
  unlockedLevels: number[];
  completedLevels: number[];
  trophiesEarned: number[];
  activeConcept: ConceptId | null;
  showingMilestone: boolean;
  glossaryOpen: boolean;
  muted: boolean;
  paused: boolean;
  lives: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startTutorial(): void;
  startLevel(levelId: number): void;
  dismissConcept(): void;
  selectOption(index: number): void;
  advanceRound(): void;
  retryRound(): void;
  dismissMilestone(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
