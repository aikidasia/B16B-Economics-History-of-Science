import { ENLIGHTENMENT_PAIRS } from '../data/enlightenmentData';
import { ExplainModalPayload, HudSnapshot, ThinkerId, TooltipInfo } from '../types';

export interface HudCallbacks {
  onStartGame: () => void;
  onRestartGame: () => void;
  onTogglePort: () => void;
  onToggleMute: () => void;
  onSkipTutorial: () => void;
  onModalPauseChange: (paused: boolean) => void;
}

export class HudOverlay {
  private callbacks: HudCallbacks;
  private toastTimer: number | null = null;
  private activeExplainConfirm: (() => void) | null = null;
  private glossaryOpenedFromTitle = false;

  // Cached DOM nodes
  private hudBar = document.getElementById('hud-bar')!;
  private hudActLabel = document.getElementById('hud-act-label')!;
  private hudVenueName = document.getElementById('hud-venue-name')!;
  private hudPairs = document.getElementById('hud-pairs')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudSuspicionPct = document.getElementById('hud-suspicion-pct')!;
  private hudSuspicionFill = document.getElementById('hud-suspicion-fill') as HTMLDivElement;
  private hudPortCount = document.getElementById('hud-port-count')!;
  private btnPort = document.getElementById('btn-port') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialStepTag = document.getElementById('tutorial-step-tag')!;
  private tutorialText = document.getElementById('tutorial-text')!;
  private btnSkipTut = document.getElementById('btn-skip-tut') as HTMLButtonElement;

  private tooltipBar = document.getElementById('tooltip-bar')!;
  private tooltipTitle = document.getElementById('tooltip-title')!;
  private tooltipTag = document.getElementById('tooltip-tag')!;
  private tooltipBody = document.getElementById('tooltip-body')!;
  private tooltipModern = document.getElementById('tooltip-modern')!;

  private feedbackToast = document.getElementById('feedback-toast')!;

  private modalTitle = document.getElementById('modal-title')!;
  private titleBestScore = document.getElementById('title-best-score')!;
  private btnStartGame = document.getElementById('btn-start-game') as HTMLButtonElement;
  private btnTitleGlossary = document.getElementById('btn-title-glossary') as HTMLButtonElement;

  private modalExplain = document.getElementById('modal-explain')!;
  private explainKicker = document.getElementById('explain-kicker')!;
  private explainTitle = document.getElementById('explain-title')!;
  private explainBody = document.getElementById('explain-body')!;
  private explainCallout = document.getElementById('explain-callout')!;
  private btnExplainContinue = document.getElementById('btn-explain-continue') as HTMLButtonElement;

  private modalGlossary = document.getElementById('modal-glossary')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  private modalEnd = document.getElementById('modal-end')!;
  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endSummary = document.getElementById('end-summary')!;
  private endTakeaway = document.getElementById('end-takeaway')!;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.populateGlossary();
    this.bindEvents();
  }

  private populateGlossary(): void {
    const ids: ThinkerId[] = [
      'locke',
      'montesquieu',
      'voltaire',
      'wollstonecraft',
      'smith',
      'diderot'
    ];
    this.glossaryList.innerHTML = ids
      .map((id) => {
        const p = ENLIGHTENMENT_PAIRS[id];
        return `<div class="glossary-item">
          <b>${p.thinkerName}</b> (${p.thinkerDates})<br/>
          ${p.thinkerBio}<br/>
          <em>Reform:</em> ${p.reformTitle} — ${p.modernConnection}
        </div>`;
      })
      .join('');
  }

  private bindEvents(): void {
    this.btnStartGame.addEventListener('click', () => {
      this.modalTitle.classList.add('hidden');
      this.callbacks.onStartGame();
    });

    this.btnTitleGlossary.addEventListener('click', () => {
      this.glossaryOpenedFromTitle = true;
      this.modalTitle.classList.add('hidden');
      this.modalGlossary.classList.remove('hidden');
    });

    this.btnGlossary.addEventListener('click', () => {
      this.glossaryOpenedFromTitle = false;
      this.modalGlossary.classList.remove('hidden');
      this.callbacks.onModalPauseChange(true);
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.modalGlossary.classList.add('hidden');
      if (this.glossaryOpenedFromTitle) {
        this.modalTitle.classList.remove('hidden');
      } else {
        this.callbacks.onModalPauseChange(false);
      }
    });

    this.btnPort.addEventListener('click', () => {
      this.callbacks.onTogglePort();
    });

    this.btnMute.addEventListener('click', () => {
      this.callbacks.onToggleMute();
    });

    this.btnSkipTut.addEventListener('click', () => {
      this.callbacks.onSkipTutorial();
    });

    this.btnExplainContinue.addEventListener('click', () => {
      this.modalExplain.classList.add('hidden');
      this.callbacks.onModalPauseChange(false);
      const cb = this.activeExplainConfirm;
      this.activeExplainConfirm = null;
      if (cb) cb();
    });

    this.btnRestart.addEventListener('click', () => {
      this.modalEnd.classList.add('hidden');
      this.callbacks.onRestartGame();
    });
  }

  public setTitleHighScore(highScore: number): void {
    if (highScore > 0) {
      this.titleBestScore.textContent = `Highest Salon Prestige: ${highScore}`;
    } else {
      this.titleBestScore.textContent = '';
    }
  }

  public syncHud(snap: HudSnapshot): void {
    const showHud = snap.screen === 'playing' && !this.isModalOpen();
    this.hudBar.classList.toggle('hidden', !showHud);
    this.tooltipBar.classList.toggle('hidden', !showHud);

    if (snap.screen === 'title') {
      this.modalTitle.classList.remove('hidden');
      this.modalEnd.classList.add('hidden');
      this.modalExplain.classList.add('hidden');
      this.tutorialBanner.classList.add('hidden');
      return;
    }

    this.modalTitle.classList.add('hidden');

    const roman = snap.actNumber === 1 ? 'I' : snap.actNumber === 2 ? 'II' : 'III';
    this.hudActLabel.textContent = `Act ${roman} · ${snap.year}`;
    this.hudVenueName.textContent = snap.venueName;
    this.hudPairs.textContent = `${snap.sealedCount} / ${snap.totalPairs}`;
    this.hudScore.textContent = String(snap.score);

    const pct = Math.min(100, Math.max(0, Math.round(snap.suspicion)));
    this.hudSuspicionPct.textContent = `${pct}%`;
    this.hudSuspicionFill.style.width = `${pct}%`;

    this.hudPortCount.textContent = `×${snap.portCount}`;
    this.btnPort.disabled = snap.portCount <= 0;
    this.btnPort.classList.toggle('port-active', snap.portArmed);
    this.btnMute.textContent = snap.muted ? '✕' : '♪';

    this.updateTutorialBanner(snap.tutorialStep, showHud);
  }

  private updateTutorialBanner(step: number, visible: boolean): void {
    if (!visible || step >= 99 || step <= 0) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    this.tutorialBanner.classList.remove('hidden');
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (step === 1) {
      this.tutorialStepTag.textContent = 'Salon Guide · Step 1 of 4';
      this.tutorialText.textContent = isTouch
        ? 'Tap any Philosopher or Civic Reform card to read its plain-language definition below.'
        : 'Hover or click any Philosopher or Civic Reform card to read its plain-language definition below.';
    } else if (step === 2) {
      this.tutorialStepTag.textContent = 'Salon Guide · Step 2 of 4';
      this.tutorialText.textContent = isTouch
        ? 'Drag a Philosopher card onto its matching Civic Reform card (or tap one, then tap the other) to seal your first treaty!'
        : 'Drag a Philosopher card onto its matching Civic Reform card (or click one, then click the other) to seal it with wax!';
    } else if (step === 3) {
      this.tutorialStepTag.textContent = 'Salon Guide · Step 3 of 4';
      this.tutorialText.textContent =
        'A Royal Censor is patrolling! Tap "Serve Port" above, then tap the center table to lure the censor away.';
    } else {
      this.tutorialStepTag.textContent = 'Salon Guide · Step 4 of 4';
      this.tutorialText.textContent =
        'Splendid! Seal all remaining Enlightenment pairs before Censor Suspicion reaches 100%.';
    }
  }

  public setTooltip(info: TooltipInfo): void {
    this.tooltipTitle.textContent = info.title;
    this.tooltipTag.textContent = info.tag;
    this.tooltipBody.textContent = info.body;
    this.tooltipModern.textContent = info.modern;
  }

  public showToast(message: string, tone: 'neutral' | 'good' | 'warn' = 'neutral', durationMs = 2800): void {
    this.feedbackToast.textContent = message;
    this.feedbackToast.classList.remove('hidden', 'toast-good', 'toast-warn');
    if (tone === 'good') this.feedbackToast.classList.add('toast-good');
    if (tone === 'warn') this.feedbackToast.classList.add('toast-warn');

    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.feedbackToast.classList.add('hidden');
      this.toastTimer = null;
    }, durationMs);
  }

  public showExplainModal(payload: ExplainModalPayload): void {
    this.feedbackToast.classList.add('hidden');
    this.explainKicker.textContent = payload.kicker;
    this.explainTitle.textContent = payload.title;
    this.explainBody.textContent = payload.body;
    this.explainCallout.innerHTML = payload.callout;
    this.btnExplainContinue.textContent = payload.buttonLabel ?? 'Continue';
    this.activeExplainConfirm = payload.onConfirm ?? null;
    this.modalExplain.classList.remove('hidden');
    this.callbacks.onModalPauseChange(true);
  }

  public showEndModal(victory: boolean, score: number, highScore: number, totalSealed: number, actsCleared: number): void {
    this.feedbackToast.classList.add('hidden');
    this.modalExplain.classList.add('hidden');
    this.modalGlossary.classList.add('hidden');
    this.tutorialBanner.classList.add('hidden');

    if (victory) {
      this.endKicker.textContent = 'Grand Encyclopédie Published · Victory';
      this.endTitle.textContent = 'Age of Reason Achieved!';
      this.endSummary.textContent = `You sealed ${totalSealed} Enlightenment treaties across all 3 venues with a Prestige Score of ${score} (Best: ${highScore}).`;
      this.endTakeaway.innerHTML =
        '<strong>Historical Takeaway:</strong> From Parisian salons to London coffeehouses, open debate connected ideas like <em>natural rights</em>, <em>separation of powers</em>, <em>free speech</em>, <em>equal education for women</em>, <em>open markets</em>, and the <em>Encyclopédie</em> directly to modern democratic institutions.';
      this.btnRestart.textContent = 'Play Again';
    } else {
      this.endKicker.textContent = 'Royal Censors Shut Down the Debate';
      this.endTitle.textContent = 'The Salon Was Closed!';
      this.endSummary.textContent = `Censor Suspicion reached 100% after ${totalSealed} sealed treaties across ${actsCleared} completed act(s). Final Score: ${score} (Best: ${highScore}).`;
      this.endTakeaway.innerHTML =
        '<strong>Salon Strategy Tip:</strong> Hover or tap cards to check plain-language clues, seal pairs quickly so censors cannot lock them, and serve a <em>Glass of Port</em> whenever a Royal Censor approaches an unsealed card!';
      this.btnRestart.textContent = 'Try Again';
    }
    this.modalEnd.classList.remove('hidden');
  }

  public closeTransientModals(): boolean {
    if (!this.modalGlossary.classList.contains('hidden')) {
      this.btnGlossaryClose.click();
      return true;
    }
    return false;
  }

  public isModalOpen(): boolean {
    return (
      !this.modalTitle.classList.contains('hidden') ||
      !this.modalExplain.classList.contains('hidden') ||
      !this.modalGlossary.classList.contains('hidden') ||
      !this.modalEnd.classList.contains('hidden')
    );
  }
}
