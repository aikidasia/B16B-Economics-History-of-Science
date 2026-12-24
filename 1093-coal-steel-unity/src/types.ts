export type NationId =
  | 'france'
  | 'germany'
  | 'belgium'
  | 'netherlands'
  | 'luxembourg'
  | 'italy'
  | 'uk_ireland'
  | 'iberia';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type ChapterStep =
  | 'select_nations'
  | 'choose_pillar'
  | 'compromise'
  | 'ready_to_stamp'
  | 'stamping';

export interface NationDef {
  id: NationId;
  name: string;
  shortName: string;
  /** Normalized map coordinates (0..1) on assets/backgrounds/diplomatic_table.png */
  u: number;
  v: number;
  industry: string;
  historyNote: string;
}

export interface TreatyPillar {
  id: string;
  title: string;
  subtitle: string;
  iconKey: 'icon_marshall_aid' | 'icon_coal_steel' | 'icon_customs_union' | 'icon_erasmus';
  iconPath: string;
  bonusDp: number;
  bonusPeace: number;
  impactNote: string;
}

export interface CompromiseTool {
  id: string;
  title: string;
  description: string;
  costDp: number;
  boostA: number;
  boostB: number;
}

export interface CompromiseScenario {
  title: string;
  description: string;
  sideAName: string;
  sideBName: string;
  sideAConcern: string;
  sideBConcern: string;
  /** Base satisfaction at slider = 50 before DP tools */
  baseA: number;
  baseB: number;
  /** How strongly slider shifts satisfaction away from 50 */
  sliderSensitivity: number;
  tools: CompromiseTool[];
}

export interface ConceptWizard {
  id: string;
  eyebrow: string;
  title: string;
  bodyHtml: string;
  realWorldHtml: string;
}

export interface TreatyChapter {
  index: number;
  year: number;
  title: string;
  shortLabel: string;
  advisorPrompt: string;
  requiredNations: NationId[];
  unlocksOnSign: NationId[];
  routeColor: number;
  routeStyle: 'aid' | 'steel' | 'customs' | 'erasmus' | 'unity';
  iconKey: 'icon_marshall_aid' | 'icon_coal_steel' | 'icon_customs_union' | 'icon_erasmus';
  pillars: TreatyPillar[];
  compromise: CompromiseScenario | null;
  concept: ConceptWizard;
  rewardDp: number;
  rewardPeace: number;
  signedMessage: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  everydayAnalogy: string;
}

export interface SignedRoute {
  from: NationId;
  to: NationId;
  color: number;
  chapterIndex: number;
  iconKey: 'icon_marshall_aid' | 'icon_coal_steel' | 'icon_customs_union' | 'icon_erasmus';
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    year: number;
    peaceStability: number;
    diplomaticPoints: number;
    chapterIndex: number;
    step: ChapterStep;
    unlockedCount: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  restart(): void;
  selectNation(id: NationId): void;
  choosePillar(pillarId: string): void;
  stampTreaty(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
