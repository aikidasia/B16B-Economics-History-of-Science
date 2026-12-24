export type ChapterId = 'chapter1' | 'chapter2' | 'chapter3';
export type BadgeId = 'earth_measurer' | 'crown_detective' | 'master_librarian';
export type ScreenMode = 'title' | 'playing' | 'gameover';
export type LibraryWing = 'astronomy' | 'physics' | 'geography';

export interface GameSaveData {
  schemaVersion: number;
  tutorialSeen: boolean;
  currentChapter: ChapterId;
  badges: Record<BadgeId, boolean>;
  seenConcepts: string[];
  score: number;
}

export interface ConceptCard {
  id: string;
  tag: string;
  title: string;
  body: string[];
  vocabTerm: string;
  vocabDef: string;
  realWorld: string;
}

export interface TutorialStep {
  title: string;
  tag: string;
  body: string;
  tip: string;
}

export interface ScrollItem {
  id: string;
  title: string;
  excerpt: string;
  wing: LibraryWing;
  hint: string;
  learnedNote: string;
}

export interface BadgeInfo {
  id: BadgeId;
  name: string;
  icon: string;
  chapter: ChapterId;
  description: string;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    chapter: ChapterId;
    score: number;
    lives: number;
    badgesEarned: number;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  goToChapter(chapter: ChapterId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
