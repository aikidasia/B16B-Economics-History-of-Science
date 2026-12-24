import EventEmitter from 'eventemitter3';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SCENARIOS } from '../data/scenarios';
import {
  ConceptPopup,
  DealEvaluation,
  GameSnapshot,
  PersistedProgress,
  ScenarioConfig,
  ScreenState,
} from '../types';

export interface TutorialStep {
  eyebrow: string;
  title: string;
  body: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    eyebrow: 'Quick Guide — Step 1 of 4',
    title: 'Welcome to the Win-Win Table!',
    body: 'Weak negotiators argue over one fixed price. Pros uncover what the other person truly cares about (their Interests) and build creative trades where BOTH sides come out ahead!',
  },
  {
    eyebrow: 'Quick Guide — Step 2 of 4',
    title: 'Step 1: Know Your BATNA (Safety Net)',
    body: 'Check your golden BATNA card on the left. BATNA stands for "Best Alternative to a Negotiated Agreement"—your backup plan if you walk away. Any deal you sign MUST beat your BATNA score!',
  },
  {
    eyebrow: 'Quick Guide — Step 3 of 4',
    title: 'Step 2: Ask Curiosity Questions',
    body: 'Tap the teal Diagnostic Curiosity Cards to ask open questions. They build Trust and reveal glowing Hidden Priority cards—unlocking creative new deal terms! Watch out: aggressive hardball haggling drops Trust.',
  },
  {
    eyebrow: 'Quick Guide — Step 4 of 4',
    title: 'Step 3: Find the ZOPA & Close the Deal',
    body: 'In the center ZOPA Deal Table, toggle unlocked terms to combine a Value Trade. When BOTH value bars pass their golden BATNA markers, you are inside the ZOPA (Zone of Possible Agreement). Hit "Propose Deal" to win!',
  },
];

const STORAGE_KEY = 'winwin_table_progress_v1';

export class NegotiationEngine extends EventEmitter {
  screen: ScreenState = 'title';
  selectedScenarioId: string = SCENARIOS[0].id;
  scenario: ScenarioConfig = SCENARIOS[0];

  turn = 1;
  trust = 50;
  score = 0;
  dialogue = '';
  askedQuestionIds: Set<string> = new Set();
  revealedPriorityIds: Set<string> = new Set();
  unlockedTermIds: Set<string> = new Set();
  selectedTermIds: Set<string> = new Set();
  lastEvaluation: DealEvaluation | null = null;

  tutorialActive = false;
  tutorialStepIndex = 0;

  seenConcepts: Set<string> = new Set();
  activePopup: ConceptPopup | null = null;

  progress: PersistedProgress = {
    completedScenarioIds: [],
    tutorialSeen: false,
    highScore: 0,
  };

  private simTime = 0;

  constructor() {
    super();
    this.loadScenarioState(SCENARIOS[0], false);
  }

  async hydrateProgress(): Promise<void> {
    try {
      const saved = await loadState<PersistedProgress>(STORAGE_KEY, {
        completedScenarioIds: [],
        tutorialSeen: false,
        highScore: 0,
      });
      if (saved && Array.isArray(saved.completedScenarioIds)) {
        this.progress = saved;
      }
    } catch {
      // Fallback to default progress
    }
    this.emit('state-changed');
  }

  private persistProgress(): void {
    saveState(STORAGE_KEY, this.progress).catch(() => {
      // Ignore storage errors
    });
  }

  isScenarioUnlocked(scenarioId: string): boolean {
    const idx = SCENARIOS.findIndex((s) => s.id === scenarioId);
    if (idx <= 0) return true;
    const prevId = SCENARIOS[idx - 1].id;
    return (
      this.progress.completedScenarioIds.includes(prevId) ||
      this.progress.completedScenarioIds.includes(scenarioId)
    );
  }

  selectTitleScenario(scenarioId: string): void {
    if (!this.isScenarioUnlocked(scenarioId)) return;
    this.selectedScenarioId = scenarioId;
    this.emit('state-changed');
  }

  startScenario(scenarioId?: string, showTutorialIfFirst = true): void {
    const targetId = scenarioId ?? this.selectedScenarioId;
    const found = SCENARIOS.find((s) => s.id === targetId) ?? SCENARIOS[0];
    this.selectedScenarioId = found.id;
    this.loadScenarioState(found, true);
    this.screen = 'playing';

    if (showTutorialIfFirst && !this.progress.tutorialSeen && found.index === 0) {
      this.tutorialActive = true;
      this.tutorialStepIndex = 0;
    } else {
      this.tutorialActive = false;
    }

    this.emit('scenario-started', found);
    this.emit('state-changed');
  }

  openTutorial(): void {
    this.tutorialActive = true;
    this.tutorialStepIndex = 0;
    this.emit('state-changed');
  }

  nextTutorialStep(): void {
    if (!this.tutorialActive) return;
    if (this.tutorialStepIndex + 1 < TUTORIAL_STEPS.length) {
      this.tutorialStepIndex += 1;
    } else {
      this.closeTutorial();
      return;
    }
    this.emit('state-changed');
  }

  closeTutorial(): void {
    this.tutorialActive = false;
    this.progress.tutorialSeen = true;
    this.persistProgress();
    this.emit('state-changed');
  }

  dismissPopup(): void {
    this.activePopup = null;
    this.emit('state-changed');
  }

  returnToTitle(): void {
    this.screen = 'title';
    this.tutorialActive = false;
    this.activePopup = null;
    this.lastEvaluation = null;
    this.emit('state-changed');
  }

  private loadScenarioState(sc: ScenarioConfig, resetScore: boolean): void {
    this.scenario = sc;
    this.turn = 1;
    this.trust = 50;
    if (resetScore) {
      this.score = 0;
    }
    this.dialogue = sc.openingDialogue;
    this.askedQuestionIds = new Set();
    this.revealedPriorityIds = new Set();
    this.unlockedTermIds = new Set(
      sc.terms.filter((t) => t.unlockedByDefault).map((t) => t.id)
    );
    this.selectedTermIds = new Set(
      sc.terms.filter((t) => t.unlockedByDefault).map((t) => t.id)
    );
    this.lastEvaluation = null;
    this.activePopup = null;
  }

  askQuestion(questionId: string): void {
    if (this.screen !== 'playing') return;
    const q = this.scenario.questions.find((item) => item.id === questionId);
    if (!q || this.askedQuestionIds.has(q.id)) return;
    if (this.turn > this.scenario.maxTurns) return;

    this.askedQuestionIds.add(q.id);
    this.turn = Math.min(this.scenario.maxTurns + 1, this.turn + 1);

    const prevTrust = this.trust;
    this.trust = Math.max(0, Math.min(100, this.trust + q.trustDelta));
    this.dialogue = q.reply;

    let unlockedPriority = false;
    if (q.unlocksPriorityId && !this.revealedPriorityIds.has(q.unlocksPriorityId)) {
      this.revealedPriorityIds.add(q.unlocksPriorityId);
      unlockedPriority = true;
    }

    if (q.unlocksTermId) {
      this.unlockedTermIds.add(q.unlocksTermId);
    }

    if (unlockedPriority) {
      this.emit('insight-unlocked', { priorityId: q.unlocksPriorityId, trust: this.trust });
      this.triggerConceptOnce(
        'first_priority',
        'Interest-Based Bargaining',
        'You Uncovered a Hidden Interest!',
        'Notice how asking a curious question revealed WHY they care—not just a price tag. That unlocked a new Deal Term on the center table that you can combine into a Win-Win trade!'
      );
    } else if (q.kind === 'haggle') {
      this.emit('trust-dropped', { delta: this.trust - prevTrust, trust: this.trust });
      this.triggerConceptOnce(
        'first_haggle',
        'Watch Your Trust Meter!',
        'Positional Haggling Shrinks Trust',
        'Demanding one fixed number ("take it or leave it") is called Positional Bargaining. It lowers Trust and hides creative options. Try Diagnostic Curiosity Questions instead to uncover shared value!'
      );
    } else {
      this.emit('trust-changed', { delta: this.trust - prevTrust, trust: this.trust });
    }

    this.emit('state-changed');
  }

  toggleTerm(termId: string): void {
    if (this.screen !== 'playing') return;
    if (!this.unlockedTermIds.has(termId)) return;

    if (this.selectedTermIds.has(termId)) {
      this.selectedTermIds.delete(termId);
    } else {
      this.selectedTermIds.add(termId);
    }

    const preview = this.getLiveDealMetrics();
    this.emit('deal-updated', preview);

    if (preview.inZopa) {
      this.triggerConceptOnce(
        'first_zopa',
        'Zone of Possible Agreement (ZOPA)',
        'You Found the Win-Win Zone!',
        'Both deal bars just passed their golden BATNA markers! That means this package beats BOTH your backup plan and your counterpart\'s backup plan. You can keep expanding the pie or click "Propose Deal" now!'
      );
    }

    this.emit('state-changed');
  }

  getLiveDealMetrics(): {
    playerValue: number;
    counterpartValue: number;
    beatsPlayer: boolean;
    beatsCounterpart: boolean;
    inZopa: boolean;
    trustBonus: number;
    pieScore: number;
  } {
    let playerValue = 0;
    let counterpartValue = 0;
    for (const term of this.scenario.terms) {
      if (this.selectedTermIds.has(term.id)) {
        playerValue += term.playerValue;
        counterpartValue += term.counterpartValue;
      }
    }

    // High trust adds a collaborative rapport bonus; very low trust creates friction
    let trustBonus = 0;
    if (this.trust >= 75) trustBonus = 6;
    else if (this.trust >= 60) trustBonus = 3;
    else if (this.trust < 35) trustBonus = -10;

    if (this.selectedTermIds.size > 0) {
      counterpartValue += trustBonus;
    }

    playerValue = Math.max(0, playerValue);
    counterpartValue = Math.max(0, counterpartValue);

    const beatsPlayer = playerValue > this.scenario.playerBatnaScore;
    const beatsCounterpart = counterpartValue > this.scenario.counterpartBatnaScore;
    const inZopa = beatsPlayer && beatsCounterpart;
    const pieScore = playerValue + counterpartValue;

    return {
      playerValue,
      counterpartValue,
      beatsPlayer,
      beatsCounterpart,
      inZopa,
      trustBonus,
      pieScore,
    };
  }

  proposeDeal(): DealEvaluation | null {
    if (this.screen !== 'playing') return null;
    const m = this.getLiveDealMetrics();
    const sc = this.scenario;

    let outcome: DealEvaluation['outcome'] = 'no-deal';
    let headline = 'No Deal Yet — Outside the ZOPA';
    let summary = '';
    let lesson = '';

    if (m.inZopa) {
      outcome = 'win-win';
      const surplus =
        m.playerValue - sc.playerBatnaScore + (m.counterpartValue - sc.counterpartBatnaScore);
      this.score = Math.round(m.pieScore + this.trust + surplus);
      headline = 'Win-Win Agreement Closed!';
      summary = `${sc.counterpartName} happily signs the agreement! Both of you beat your backup plans (BATNAs) and expanded the pie to ${m.pieScore} combined value.`;
      lesson = sc.winLesson;

      if (!this.progress.completedScenarioIds.includes(sc.id)) {
        this.progress.completedScenarioIds.push(sc.id);
      }
      if (this.score > this.progress.highScore) {
        this.progress.highScore = this.score;
      }
      this.persistProgress();
      this.screen = 'gameover';
      this.emit('deal-win', { score: this.score, pieScore: m.pieScore });
    } else if (m.beatsPlayer && !m.beatsCounterpart) {
      outcome = 'partial';
      headline = `${sc.counterpartName} Declined (Win-Lose Offer)`;
      summary = `This deal beats your BATNA (${m.playerValue} vs ${sc.playerBatnaScore}), but it falls short of ${sc.counterpartName}'s fallback plan. A durable deal must work for BOTH sides!`;
      lesson =
        'Tip: Ask more Curiosity Questions to uncover what matters most to your counterpart, then add a term that gives them big value at low cost to you.';
      this.emit('deal-rejected', { reason: 'counterpart' });
    } else if (!m.beatsPlayer && m.beatsCounterpart) {
      outcome = 'partial';
      headline = 'Wait—That Deal Hurts Your BATNA!';
      summary = `${sc.counterpartName} would love this deal, but ${m.playerValue} pts is worse than your own backup plan (${sc.playerBatnaScore} pts). Never sign a deal worse than your BATNA!`;
      lesson =
        'Tip: Pair what they want with a high-value term for you (like a long-term retainer, multi-year grant, or shared credit) so both sides win.';
      this.emit('deal-rejected', { reason: 'player' });
    } else {
      outcome = 'no-deal';
      headline = 'Deadlock — Below Both BATNAs';
      summary = `Right now this package doesn't beat either side's backup plan. That's what happens when negotiators stick to one small flat offer instead of expanding the pie.`;
      lesson =
        'Tip: Use your Diagnostic Curiosity Questions on the left to unlock creative Value Trade cards, then combine them in the center ZOPA table!';
      this.emit('deal-rejected', { reason: 'both' });
    }

    const evaluation: DealEvaluation = {
      outcome,
      playerValue: m.playerValue,
      playerBatna: sc.playerBatnaScore,
      beatsPlayerBatna: m.beatsPlayer,
      counterpartValue: m.counterpartValue,
      counterpartBatna: sc.counterpartBatnaScore,
      beatsCounterpartBatna: m.beatsCounterpart,
      pieScore: m.pieScore,
      trustBonus: m.trustBonus,
      headline,
      summary,
      lesson,
    };

    this.lastEvaluation = evaluation;
    this.emit('deal-evaluated', evaluation);
    this.emit('state-changed');
    return evaluation;
  }

  dismissResultToContinue(): void {
    this.lastEvaluation = null;
    if (this.screen === 'gameover') {
      this.screen = 'playing';
    }
    this.emit('state-changed');
  }

  getNextScenario(): ScenarioConfig | null {
    const nextIdx = this.scenario.index + 1;
    return nextIdx < SCENARIOS.length ? SCENARIOS[nextIdx] : null;
  }

  private triggerConceptOnce(id: string, eyebrow: string, title: string, body: string): void {
    if (this.seenConcepts.has(id)) return;
    this.seenConcepts.add(id);
    this.activePopup = { id, eyebrow, title, body };
  }

  sim(seconds: number): void {
    this.simTime += Math.max(0, seconds);
  }

  getSnapshot(): GameSnapshot {
    const m = this.getLiveDealMetrics();
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.max(0, this.scenario.maxTurns - this.turn + 1),
      scenarioId: this.scenario.id,
      turn: this.turn,
      maxTurns: this.scenario.maxTurns,
      trust: this.trust,
      revealedPriorities: this.revealedPriorityIds.size,
      totalPriorities: this.scenario.priorities.length,
      inZopa: m.inZopa,
      selectedTermIds: Array.from(this.selectedTermIds),
      player: {
        batna: this.scenario.playerBatnaScore,
        dealValue: m.playerValue,
        trust: this.trust,
      },
    };
  }
}
