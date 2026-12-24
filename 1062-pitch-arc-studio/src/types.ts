export type GamePhase =
  | 'title'
  | 'tutorial'
  | 'phase1_beats'
  | 'phase2_slides'
  | 'phase3_qa'
  | 'phase4_results';

export type BeatRole = 'hook' | 'problem' | 'tension' | 'solution' | 'proof' | 'ask';

export interface PitchBeat {
  id: string;
  role: BeatRole;
  title: string;
  durationSec: number;
  summary: string;
  idealIndex: number; // 0..5
}

export interface SlideChunk {
  id: string;
  text: string;
  isCore: boolean; // True = essential single insight; False = clutter/filler/jargon
  reason: string;
}

export interface VisualOption {
  id: 'paragraph' | 'table' | 'callout';
  label: string;
  subtitle: string;
  clarityBonus: number; // 0..40
  previewStat: string;
  previewDetail: string;
}

export interface SlideExercise {
  id: string;
  slideNumber: number;
  kicker: string;
  headline: string;
  chunks: SlideChunk[];
  visuals: VisualOption[];
  targetMaxWords: number;
}

export type ResponseStyle = 'grounded' | 'defensive' | 'datadump';

export interface QAResponse {
  id: string;
  style: ResponseStyle;
  text: string;
  poisePoints: number; // 0..100
  credibilityPoints: number; // 0..100
  askPoints: number; // 0..100
  audienceReaction: string;
  coachNote: string;
}

export interface QAQuestion {
  id: string;
  panelistIndex: 0 | 1 | 2;
  panelistName: string;
  panelistRole: string;
  topicTag: string;
  question: string;
  responses: QAResponse[];
}

export interface ConceptGuide {
  id: string;
  kicker: string;
  title: string;
  body: string;
  vocabTerm: string;
  vocabDefinition: string;
}

export interface Scenario {
  id: string;
  name: string;
  shortTag: string;
  hookMetric: string;
  askSummary: string;
  description: string;
  beats: PitchBeat[];
  initialOrder: string[]; // Jumbled "Data Dump" starting order
  slides: SlideExercise[];
  questions: QAQuestion[];
}

export interface CurvePoint {
  beatId: string;
  title: string;
  timeSec: number;
  engagement: number; // 0..100
  status: 'good' | 'warn' | 'dip';
  tag: string;
}

export interface CurveEvaluation {
  points: CurvePoint[];
  totalDurationSec: number;
  storyArcScore: number;
  askPlacementScore: number;
  hasDataDumpDip: boolean;
  headlineFeedback: string;
}

export interface SlideEvaluation {
  wordCount: number;
  clutterRemovedPct: number;
  coreKeptPct: number;
  missingCore: boolean;
  clarityScore: number; // 0..100
  feedback: string;
}

export interface RadarScores {
  storyArc: number;
  visualClarity: number;
  metricCredibility: number;
  poiseHonesty: number;
  clearAsk: number;
  overall: number;
  grade: 'S' | 'A' | 'B' | 'C';
  gradeLabel: string;
  lowestAxisLabel: string;
  coachingTip: string;
}

export interface SavedProgress {
  bestScores: Record<string, number>;
  completedScenarios: string[];
  tutorialSeen: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    phase: GamePhase;
    scenarioId: string;
    score: number;
    lives: number;
    player: {
      storyArc: number;
      visualClarity: number;
      qaIndex: number;
      slideIndex: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  jumpToPhase?(phase: GamePhase): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
