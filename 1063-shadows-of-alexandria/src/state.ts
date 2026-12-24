import EventEmitter from 'eventemitter3';
import { loadState, registerAutoSave, saveState, deleteState } from '@pillowfort/web-kit/platform';
import { BadgeId, ChapterId, GameSaveData, ScreenMode } from './types';

const SAVE_KEY = 'shadows_alexandria_save_v1';

export const DEFAULT_SAVE: GameSaveData = {
  schemaVersion: 1,
  tutorialSeen: false,
  currentChapter: 'chapter1',
  badges: {
    earth_measurer: false,
    crown_detective: false,
    master_librarian: false,
  },
  seenConcepts: [],
  score: 0,
};

function sanitizeSave(raw: unknown): GameSaveData {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_SAVE);
  const obj = raw as Partial<GameSaveData>;
  const validChapters: ChapterId[] = ['chapter1', 'chapter2', 'chapter3'];
  const currentChapter: ChapterId = validChapters.includes(obj.currentChapter as ChapterId)
    ? (obj.currentChapter as ChapterId)
    : 'chapter1';
  const badges = {
    earth_measurer: Boolean(obj.badges?.earth_measurer),
    crown_detective: Boolean(obj.badges?.crown_detective),
    master_librarian: Boolean(obj.badges?.master_librarian),
  };
  return {
    schemaVersion: 1,
    tutorialSeen: Boolean(obj.tutorialSeen),
    currentChapter,
    badges,
    seenConcepts: Array.isArray(obj.seenConcepts)
      ? obj.seenConcepts.filter((s): s is string => typeof s === 'string')
      : [],
    score: Number.isFinite(obj.score) ? Number(obj.score) : 0,
  };
}

class GameStateStore extends EventEmitter {
  public data: GameSaveData = structuredClone(DEFAULT_SAVE);
  public screen: ScreenMode = 'title';
  private unsubAutoSave: (() => void) | null = null;

  async hydrate(): Promise<void> {
    const raw = await loadState<GameSaveData>(SAVE_KEY, DEFAULT_SAVE);
    this.data = sanitizeSave(raw);
    this.unsubAutoSave = registerAutoSave(() => ({ [SAVE_KEY]: this.data }), { intervalMs: 12000 });
    this.emit('change', this.data);
  }

  setScreen(screen: ScreenMode): void {
    this.screen = screen;
    this.emit('screen', screen);
  }

  setChapter(chapter: ChapterId): void {
    this.data.currentChapter = chapter;
    void saveState(SAVE_KEY, this.data);
    this.emit('chapter', chapter);
    this.emit('change', this.data);
  }

  markTutorialSeen(): void {
    if (!this.data.tutorialSeen) {
      this.data.tutorialSeen = true;
      void saveState(SAVE_KEY, this.data);
      this.emit('change', this.data);
    }
  }

  hasSeenConcept(conceptId: string): boolean {
    return this.data.seenConcepts.includes(conceptId);
  }

  markConceptSeen(conceptId: string): void {
    if (!this.data.seenConcepts.includes(conceptId)) {
      this.data.seenConcepts.push(conceptId);
      void saveState(SAVE_KEY, this.data);
    }
  }

  awardBadge(badgeId: BadgeId, bonusScore = 100): boolean {
    const isNew = !this.data.badges[badgeId];
    if (isNew) {
      this.data.badges[badgeId] = true;
      this.data.score += bonusScore;
      void saveState(SAVE_KEY, this.data);
      this.emit('badge', badgeId);
      this.emit('change', this.data);
    }
    return isNew;
  }

  addScore(points: number): void {
    this.data.score += points;
    void saveState(SAVE_KEY, this.data);
    this.emit('change', this.data);
  }

  getBadgeCount(): number {
    return Object.values(this.data.badges).filter(Boolean).length;
  }

  async resetProgress(): Promise<void> {
    this.data = structuredClone(DEFAULT_SAVE);
    this.data.tutorialSeen = true;
    await deleteState(SAVE_KEY);
    await saveState(SAVE_KEY, this.data);
    this.emit('change', this.data);
  }

  dispose(): void {
    this.unsubAutoSave?.();
    this.unsubAutoSave = null;
  }
}

export const gameState = new GameStateStore();
