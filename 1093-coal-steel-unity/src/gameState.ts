import EventEmitter from 'eventemitter3';
import { CAMPAIGN_CHAPTERS } from './data/campaignData';
import type {
  ChapterStep,
  CompromiseScenario,
  ConceptWizard,
  NationId,
  ScreenMode,
  SignedRoute,
  TreatyChapter,
} from './types';

export interface GameStateEvents {
  change: () => void;
  conceptOpen: (concept: ConceptWizard) => void;
  compromiseOpen: (scenario: CompromiseScenario) => void;
  stampStart: (chapter: TreatyChapter) => void;
  treatySigned: (chapter: TreatyChapter) => void;
  toast: (message: string) => void;
}

export class GameState extends EventEmitter<GameStateEvents> {
  screen: ScreenMode = 'title';
  chapterIndex = 0;
  step: ChapterStep = 'select_nations';

  peaceStability = 18;
  diplomaticPoints = 3;
  score = 0;

  unlockedNations = new Set<NationId>(['france', 'germany']);
  linkedNations = new Set<NationId>();
  selectedPillarId: string | null = null;
  signedRoutes: SignedRoute[] = [];
  signedChapters = new Set<number>();

  // Compromise Table state
  compromiseOpenFlag = false;
  compromiseSlider = 50;
  usedCompromiseTools = new Set<string>();
  compromiseResolved = false;

  // Concept Wizard tracking
  seenConcepts = new Set<string>();
  activeConcept: ConceptWizard | null = null;

  // Stamping animation timer
  private stampTimer = 0;

  get currentChapter(): TreatyChapter {
    return CAMPAIGN_CHAPTERS[Math.min(this.chapterIndex, CAMPAIGN_CHAPTERS.length - 1)];
  }

  get year(): number {
    return this.currentChapter.year;
  }

  get isFrancoGermanRivalryActive(): boolean {
    return !this.signedChapters.has(1); // Resolved once 1951 Coal & Steel is signed
  }

  reset(startPlaying = false): void {
    this.screen = startPlaying ? 'playing' : 'title';
    this.chapterIndex = 0;
    this.step = 'select_nations';
    this.peaceStability = 18;
    this.diplomaticPoints = 3;
    this.score = 0;
    this.unlockedNations = new Set<NationId>(['france', 'germany']);
    this.linkedNations = new Set<NationId>();
    this.selectedPillarId = null;
    this.signedRoutes = [];
    this.signedChapters = new Set<number>();
    this.compromiseOpenFlag = false;
    this.compromiseSlider = 50;
    this.usedCompromiseTools = new Set<string>();
    this.compromiseResolved = false;
    this.seenConcepts = new Set<string>();
    this.activeConcept = null;
    this.stampTimer = 0;
    this.emit('change');
    if (startPlaying) {
      this.triggerChapterConcept();
    }
  }

  startGame(): void {
    if (this.screen === 'playing') return;
    this.reset(true);
  }

  triggerChapterConcept(force = false): void {
    const concept = this.currentChapter.concept;
    if (!force && this.seenConcepts.has(concept.id)) return;
    this.seenConcepts.add(concept.id);
    this.activeConcept = concept;
    this.emit('conceptOpen', concept);
    this.emit('change');
  }

  closeConcept(): void {
    this.activeConcept = null;
    this.emit('change');
  }

  toggleNationLink(id: NationId): boolean {
    if (this.screen !== 'playing' || this.step === 'stamping') return false;
    if (!this.unlockedNations.has(id)) {
      this.emit('toast', 'Sign earlier treaties to unlock this partner nation!');
      return false;
    }

    const chapter = this.currentChapter;
    if (!chapter.requiredNations.includes(id)) {
      this.emit('toast', 'Look for the pulsing gold nations needed for this treaty.');
      return false;
    }

    if (this.linkedNations.has(id)) {
      return false;
    }

    this.linkedNations.add(id);
    this.score += 50;

    const allLinked = chapter.requiredNations.every((req) => this.linkedNations.has(req));
    if (allLinked && this.step === 'select_nations') {
      this.step = 'choose_pillar';
      this.emit('toast', 'All partner nations linked! Now choose a treaty plan.');
    }

    this.emit('change');
    return true;
  }

  selectPillar(pillarId: string): boolean {
    if (this.screen !== 'playing' || this.step === 'stamping') return false;
    const chapter = this.currentChapter;
    const pillar = chapter.pillars.find((p) => p.id === pillarId);
    if (!pillar) return false;

    const allLinked = chapter.requiredNations.every((req) => this.linkedNations.has(req));
    if (!allLinked) {
      this.emit('toast', 'First tap all glowing gold nations on the map!');
      return false;
    }

    this.selectedPillarId = pillarId;
    this.score += 75;

    if (chapter.compromise && !this.compromiseResolved) {
      this.step = 'compromise';
      this.compromiseSlider = 50;
      this.usedCompromiseTools = new Set<string>();
      this.openCompromiseTable();
    } else {
      this.step = 'ready_to_stamp';
    }

    this.emit('change');
    return true;
  }

  openCompromiseTable(): void {
    const scenario = this.currentChapter.compromise;
    if (!scenario) return;
    this.compromiseOpenFlag = true;
    this.emit('compromiseOpen', scenario);
    this.emit('change');
  }

  closeCompromiseTable(): void {
    this.compromiseOpenFlag = false;
    this.emit('change');
  }

  setCompromiseSlider(value: number): void {
    this.compromiseSlider = Math.max(0, Math.min(100, Math.round(value)));
    this.emit('change');
  }

  getCompromiseScores(): { scoreA: number; scoreB: number; canAgree: boolean } {
    const scenario = this.currentChapter.compromise;
    if (!scenario) return { scoreA: 100, scoreB: 100, canAgree: true };

    const delta = (this.compromiseSlider - 50) / 50; // -1..+1
    let scoreA = scenario.baseA - delta * scenario.sliderSensitivity;
    let scoreB = scenario.baseB + delta * scenario.sliderSensitivity;

    for (const tool of scenario.tools) {
      if (this.usedCompromiseTools.has(tool.id)) {
        scoreA += tool.boostA;
        scoreB += tool.boostB;
      }
    }

    scoreA = Math.max(0, Math.min(100, Math.round(scoreA)));
    scoreB = Math.max(0, Math.min(100, Math.round(scoreB)));
    return {
      scoreA,
      scoreB,
      canAgree: scoreA >= 75 && scoreB >= 75,
    };
  }

  applyCompromiseTool(toolId: string): boolean {
    const scenario = this.currentChapter.compromise;
    if (!scenario) return false;
    const tool = scenario.tools.find((t) => t.id === toolId);
    if (!tool || this.usedCompromiseTools.has(toolId)) return false;
    if (this.diplomaticPoints < tool.costDp) {
      this.emit('toast', 'Not enough Diplomatic Points for that option.');
      return false;
    }

    this.diplomaticPoints -= tool.costDp;
    this.usedCompromiseTools.add(toolId);
    this.score += 100;
    this.emit('change');
    return true;
  }

  confirmCompromise(): boolean {
    const { canAgree } = this.getCompromiseScores();
    if (!canAgree) return false;
    this.compromiseResolved = true;
    this.compromiseOpenFlag = false;
    this.step = 'ready_to_stamp';
    this.score += 150;
    this.emit('toast', 'Compromise reached! Ready to stamp the wax seal!');
    this.emit('change');
    return true;
  }

  beginStampTreaty(): boolean {
    if (this.screen !== 'playing' || this.step !== 'ready_to_stamp') return false;
    this.step = 'stamping';
    this.stampTimer = 1.45;
    this.emit('stampStart', this.currentChapter);
    this.emit('change');
    return true;
  }

  stepSimulation(dtSeconds: number): void {
    if (this.step === 'stamping' && this.stampTimer > 0) {
      this.stampTimer -= dtSeconds;
      if (this.stampTimer <= 0) {
        this.completeTreatySigning();
      }
    }
  }

  completeTreatySigning(): void {
    if (this.step !== 'stamping') return;
    const chapter = this.currentChapter;
    const pillar = chapter.pillars.find((p) => p.id === this.selectedPillarId) ?? chapter.pillars[0];

    this.signedChapters.add(chapter.index);

    // Add glowing routes connecting the required nations
    const req = chapter.requiredNations;
    for (let i = 0; i < req.length - 1; i++) {
      this.signedRoutes.push({
        from: req[i],
        to: req[i + 1],
        color: chapter.routeColor,
        chapterIndex: chapter.index,
        iconKey: pillar.iconKey,
      });
    }
    if (req.length >= 3) {
      this.signedRoutes.push({
        from: req[req.length - 1],
        to: req[0],
        color: chapter.routeColor,
        chapterIndex: chapter.index,
        iconKey: pillar.iconKey,
      });
    }

    // Unlock neighboring countries
    for (const nationId of chapter.unlocksOnSign) {
      this.unlockedNations.add(nationId);
    }

    // Award Diplomatic Points, Peace Stability, and Score
    this.diplomaticPoints += chapter.rewardDp + pillar.bonusDp;
    this.peaceStability = Math.min(100, this.peaceStability + Math.round((chapter.rewardPeace + pillar.bonusPeace) * 0.55));
    this.score += 300 + pillar.bonusPeace * 10;

    this.emit('treatySigned', chapter);
    this.emit('toast', chapter.signedMessage);

    // Advance to next chapter or Victory
    if (this.chapterIndex + 1 >= CAMPAIGN_CHAPTERS.length) {
      this.peaceStability = 100;
      this.screen = 'gameover';
      this.step = 'ready_to_stamp';
      this.emit('change');
    } else {
      this.chapterIndex += 1;
      this.step = 'select_nations';
      this.linkedNations = new Set<NationId>();
      this.selectedPillarId = null;
      this.compromiseResolved = false;
      this.usedCompromiseTools = new Set<string>();
      this.compromiseSlider = 50;
      this.emit('change');
      this.triggerChapterConcept();
    }
  }
}

export const gameState = new GameState();
