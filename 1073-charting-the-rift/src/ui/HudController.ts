import { CONCEPT_CARDS, CONCEPT_ORDER } from '../data/scienceData';
import { ConceptCard, GamePhase, GameStateSnapshot } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onMentorNext: () => void;
  onConceptClose: () => void;
  onToggleMute: () => boolean;
  onPlayAgain: () => void;
  onUiClick: () => void;
}

export class HudController {
  private callbacks: HudCallbacks;
  private titleScreen: HTMLElement;
  private btnStart: HTMLButtonElement;
  private titleHint: HTMLElement;

  private hudBar: HTMLElement;
  private hudPhase: HTMLElement;
  private hudProgress: HTMLElement;
  private hudScore: HTMLElement;
  private btnGlossary: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private objectiveBanner: HTMLElement;
  private objectiveText: HTMLElement;

  private mentorBar: HTMLElement;
  private mentorTag: HTMLElement;
  private mentorText: HTMLElement;
  private mentorActions: HTMLElement;
  private btnMentorNext: HTMLButtonElement;

  private conceptModal: HTMLElement;
  private conceptEra: HTMLElement;
  private conceptBadge: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptBody: HTMLElement;
  private conceptRealWorld: HTMLElement;
  private btnConceptClose: HTMLButtonElement;

  private glossaryModal: HTMLElement;
  private glossaryList: HTMLElement;
  private btnGlossaryClose: HTMLButtonElement;

  private newspaperModal: HTMLElement;
  private finalClues: HTMLElement;
  private finalObjections: HTMLElement;
  private finalSonar: HTMLElement;
  private finalScore: HTMLElement;
  private btnPlayAgain: HTMLButtonElement;

  private unlockedConcepts = new Set<string>();
  private isTouchDevice: boolean;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.isTouchDevice = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.titleScreen = this.el('title-screen');
    this.btnStart = this.el('btn-start') as HTMLButtonElement;
    this.titleHint = this.el('title-hint');

    this.hudBar = this.el('hud-bar');
    this.hudPhase = this.el('hud-phase');
    this.hudProgress = this.el('hud-progress');
    this.hudScore = this.el('hud-score');
    this.btnGlossary = this.el('btn-glossary') as HTMLButtonElement;
    this.btnMute = this.el('btn-mute') as HTMLButtonElement;

    this.objectiveBanner = this.el('objective-banner');
    this.objectiveText = this.el('objective-text');

    this.mentorBar = this.el('mentor-bar');
    this.mentorTag = this.el('mentor-tag');
    this.mentorText = this.el('mentor-text');
    this.mentorActions = this.el('mentor-actions');
    this.btnMentorNext = this.el('btn-mentor-next') as HTMLButtonElement;

    this.conceptModal = this.el('concept-modal');
    this.conceptEra = this.el('concept-era');
    this.conceptBadge = this.el('concept-badge');
    this.conceptTitle = this.el('concept-title');
    this.conceptBody = this.el('concept-body');
    this.conceptRealWorld = this.el('concept-realworld');
    this.btnConceptClose = this.el('btn-concept-close') as HTMLButtonElement;

    this.glossaryModal = this.el('glossary-modal');
    this.glossaryList = this.el('glossary-list');
    this.btnGlossaryClose = this.el('btn-glossary-close') as HTMLButtonElement;

    this.newspaperModal = this.el('newspaper-modal');
    this.finalClues = this.el('final-clues');
    this.finalObjections = this.el('final-objections');
    this.finalSonar = this.el('final-sonar');
    this.finalScore = this.el('final-score');
    this.btnPlayAgain = this.el('btn-play-again') as HTMLButtonElement;

    this.titleHint.textContent = this.isTouchDevice
      ? 'Touch & drag clues across the Atlantic chart'
      : 'Click & drag clues across the Atlantic chart';

    this.bindEvents();
  }

  private el(id: string): HTMLElement {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing DOM element #${id}`);
    return node;
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.disabled) return;
      this.callbacks.onUiClick();
      this.callbacks.onStart();
    });

    this.btnMentorNext.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onMentorNext();
    });

    this.btnConceptClose.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.hideConceptModal();
      this.callbacks.onConceptClose();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.renderGlossary();
      this.glossaryModal.classList.remove('hidden');
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.glossaryModal.classList.add('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMutedLabel(muted);
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.callbacks.onUiClick();
      this.callbacks.onPlayAgain();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        const muted = this.callbacks.onToggleMute();
        this.setMutedLabel(muted);
      } else if (e.key === 'Escape' && !this.glossaryModal.classList.contains('hidden')) {
        this.glossaryModal.classList.add('hidden');
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (!this.conceptModal.classList.contains('hidden')) {
          e.preventDefault();
          this.btnConceptClose.click();
        } else if (!this.mentorActions.classList.contains('hidden') && !this.mentorBar.classList.contains('hidden')) {
          e.preventDefault();
          this.btnMentorNext.click();
        }
      }
    });
  }

  public setReady(muted: boolean): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Expedition';
    this.setMutedLabel(muted);
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  public showTitle(): void {
    this.titleScreen.classList.remove('hidden');
    this.hudBar.classList.add('hidden');
    this.objectiveBanner.classList.add('hidden');
    this.mentorBar.classList.add('hidden');
    this.conceptModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.newspaperModal.classList.add('hidden');
  }

  public hideTitle(): void {
    this.titleScreen.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.mentorBar.classList.remove('hidden');
  }

  public resetUnlockedConcepts(): void {
    this.unlockedConcepts.clear();
  }

  public updateHud(state: GameStateSnapshot, objective: string): void {
    this.hudScore.textContent = `Score: ${state.score}`;

    if (state.phase === 'tutorial') {
      this.hudPhase.textContent = 'TUTORIAL · BRIEFING';
      this.hudProgress.textContent = `Step ${Math.min(state.tutorialStep + 1, 3)} / 3`;
      this.objectiveBanner.classList.add('hidden');
    } else if (state.phase === 'clues') {
      this.hudPhase.textContent = 'PHASE I · CLUES';
      this.hudProgress.textContent = `Clues: ${state.cluesMatched} / ${state.totalClues}`;
      this.objectiveBanner.classList.remove('hidden');
      this.objectiveText.textContent = objective;
    } else if (state.phase === 'sonar') {
      this.hudPhase.textContent = 'PHASE II · SONAR';
      this.hudProgress.textContent = `Profiles: ${state.sonarCompleted} / ${state.totalSonar}`;
      this.objectiveBanner.classList.remove('hidden');
      this.objectiveText.textContent = objective;
    } else if (state.phase === 'finale') {
      this.hudPhase.textContent = '1957 · VINDICATED';
      this.hudProgress.textContent = 'Rift Mapped!';
      this.objectiveBanner.classList.add('hidden');
    }
  }

  public setMentorMessage(tag: string, text: string, buttonLabel: string | null): void {
    this.mentorBar.classList.remove('hidden');
    this.mentorTag.textContent = tag;
    this.mentorText.textContent = text;
    if (buttonLabel) {
      this.mentorActions.classList.remove('hidden');
      this.btnMentorNext.textContent = buttonLabel;
    } else {
      this.mentorActions.classList.add('hidden');
    }
  }

  public showConceptModal(card: ConceptCard): void {
    this.unlockedConcepts.add(card.id);
    this.conceptEra.textContent = card.era;
    this.conceptBadge.textContent = card.badge;
    this.conceptTitle.textContent = card.title;
    this.conceptBody.textContent = card.body;
    this.conceptRealWorld.textContent = card.realWorld;
    this.conceptModal.classList.remove('hidden');
  }

  public hideConceptModal(): void {
    this.conceptModal.classList.add('hidden');
  }

  public isConceptModalOpen(): boolean {
    return !this.conceptModal.classList.contains('hidden');
  }

  public showNewspaperFinale(state: GameStateSnapshot): void {
    this.finalClues.textContent = `${state.cluesMatched} / ${state.totalClues}`;
    this.finalObjections.textContent = `${state.objectionsCleared}`;
    this.finalSonar.textContent = `${state.sonarCompleted} / ${state.totalSonar}`;
    this.finalScore.textContent = `${state.score}`;
    this.objectiveBanner.classList.add('hidden');
    this.mentorBar.classList.add('hidden');
    this.newspaperModal.classList.remove('hidden');
  }

  public hideNewspaperFinale(): void {
    this.newspaperModal.classList.add('hidden');
  }

  public getPhaseLabel(phase: GamePhase): string {
    return phase;
  }

  private renderGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const id of CONCEPT_ORDER) {
      const card = CONCEPT_CARDS[id];
      const unlocked = this.unlockedConcepts.has(id);
      const item = document.createElement('div');
      item.className = `glossary-item${unlocked ? '' : ' locked'}`;

      const title = document.createElement('div');
      title.className = 'glossary-item-title';
      title.textContent = unlocked ? `${card.title} (${card.era})` : '??? — Keep charting to unlock';

      const desc = document.createElement('div');
      desc.className = 'glossary-item-desc';
      desc.textContent = unlocked
        ? card.body
        : 'Continue matching continental clues and tracing sonar profiles to add this term to your field guide.';

      item.appendChild(title);
      item.appendChild(desc);
      this.glossaryList.appendChild(item);
    }
  }
}
