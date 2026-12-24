export type ScreenState = 'title' | 'playing' | 'performing' | 'review' | 'gameover';

export type Philosophy = 'stanislavski' | 'brecht';

export type SetMode = 'realism' | 'minimalist';

export type BlockingSpread = 'intimate' | 'balanced' | 'spread';

export type FacingMode = 'partner' | 'audience';

export type CameraPreset = 'director' | 'audience' | 'overhead';

export interface ActorState {
  id: 'maya' | 'leo' | 'jordan';
  name: string;
  role: string;
  active: boolean;
  x: number;
  z: number;
  facing: FacingMode;
}

export interface StageConfig {
  warmLight: number;       // 0..100
  coolLight: number;       // 0..100
  warmGel: string;         // hex color
  coolGel: string;         // hex color
  setMode: SetMode;
  visibleRig: boolean;
  projectedStats: boolean;
  blockingSpread: BlockingSpread;
  actors: ActorState[];
  selectedActorId: 'maya' | 'leo' | 'jordan';
}

export interface DialogueLine {
  actorId: 'maya' | 'leo' | 'jordan';
  text: string;
  gesture: 'talk' | 'point' | 'appeal';
}

export interface Scenario {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  targetPhilosophy: Philosophy;
  isDualAct?: boolean;
  dualActPhase?: 'A' | 'B';
  brief: string;
  realWorldSkill: string;
  realWorldNote: string;
  projectedStatHeadline: string;
  projectedStatSubline: string;
  easelPlacardText: string;
  activeActors: Array<'maya' | 'leo' | 'jordan'>;
  actorRoles: Record<'maya' | 'leo' | 'jordan', string>;
  realismScript: DialogueLine[];
  brechtScript: DialogueLine[];
  initialConfig: Partial<StageConfig>;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  shortTag: string;
  plainDefinition: string;
  realWorldLink: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  instruction: string;
  conceptId: string;
  highlightTarget: string;
}

export interface ReviewPost {
  handle: string;
  displayName: string;
  roleTag: string;
  avatarColor: string;
  avatarInitials: string;
  sentiment: 'positive' | 'mixed' | 'critical';
  text: string;
  likes: number;
  tag: string;
}

export interface EvaluationResult {
  totalScore: number;         // 0..100
  lightingScore: number;      // 0..100
  setScore: number;           // 0..100
  blockingScore: number;      // 0..100
  dominantStyle: Philosophy;
  matchedTarget: boolean;
  headline: string;
  summary: string;
  tips: string[];
  reviews: ReviewPost[];
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  scenarioIndex: number;
  scenarioCount: number;
  targetPhilosophy: Philosophy;
  tutorialStep: number;
  tutorialActive: boolean;
  dualActPhase: 'A' | 'B' | null;
  lastScore: number;
  completedScenarios: number;
  player: {
    warmLight: number;
    coolLight: number;
    setMode: SetMode;
    visibleRig: boolean;
    projectedStats: boolean;
    directAddressCount: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startStudio(): void;
  runScene(): void;
  applyPreset(style: Philosophy): void;
  nextScenario(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
