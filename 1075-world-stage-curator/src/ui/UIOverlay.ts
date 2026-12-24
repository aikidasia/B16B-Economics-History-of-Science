import { soundController } from '../audio/soundController';
import {
  ACTS,
  PROP_ELEMENTS,
  TRADITION_ORDER,
  TRADITIONS,
  TUTORIAL_STEPS,
} from '../data/theaterData';
import { gameEvents } from '../events';
import { getSaveData, markTutorialCompleted } from '../storage';
import type { HudSnapshot, PopupDialogueData, TraditionId } from '../types';

export interface UIActions {
  startAct: (actNumber: number) => void;
  pauseForModal: (reason: string) => void;
  resumeFromModal: (reason: string) => void;
  toggleUserPause: () => void;
  returnToTitle: () => void;
  startGuidedPractice: () => void;
}

export class UIOverlay {
  private actions: UIActions;
  private hudBar: HTMLElement;
  private titleScreen: HTMLElement;
  private btnStart: HTMLButtonElement;
  private btnContinue: HTMLButtonElement;
  private btnTitleGlossary: HTMLButtonElement;
  private titleControlsNote: HTMLElement;

  private hudActLabel: HTMLElement;
  private hudGoalValue: HTMLElement;
  private hudTimerValue: HTMLElement;
  private hudTimerFill: HTMLElement;
  private hudApprovalValue: HTMLElement;
  private hudApprovalFill: HTMLElement;
  private hudScoreValue: HTMLElement;

  private btnGlossary: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private muteIcon: HTMLElement;
  private btnPause: HTMLButtonElement;
  private pauseIcon: HTMLElement;

  private vipBanner: HTMLElement;
  private vipBannerText: HTMLElement;
  private hintBanner: HTMLElement;
  private hintTimer: number | null = null;

  private modalBackdrop: HTMLElement;
  private modalCard: HTMLElement;

  private glossaryTab: TraditionId = 'wayang';
  private activeModalReason: string | null = null;
  private lastScreen: HudSnapshot['screen'] = 'title';
  private sceneReady = false;
  private pendingStartAct: number | null = null;

  constructor(actions: UIActions) {
    this.actions = actions;

    this.hudBar = document.getElementById('hud-bar')!;
    this.titleScreen = document.getElementById('title-screen')!;
    this.btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
    this.btnContinue = document.getElementById('btn-continue-game') as HTMLButtonElement;
    this.btnTitleGlossary = document.getElementById('btn-title-glossary') as HTMLButtonElement;
    this.titleControlsNote = document.getElementById('title-controls-note')!;

    this.hudActLabel = document.getElementById('hud-act-label')!;
    this.hudGoalValue = document.getElementById('hud-goal-value')!;
    this.hudTimerValue = document.getElementById('hud-timer-value')!;
    this.hudTimerFill = document.getElementById('hud-timer-fill')!;
    this.hudApprovalValue = document.getElementById('hud-approval-value')!;
    this.hudApprovalFill = document.getElementById('hud-approval-fill')!;
    this.hudScoreValue = document.getElementById('hud-score-value')!;

    this.btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.muteIcon = document.getElementById('mute-icon')!;
    this.btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
    this.pauseIcon = document.getElementById('pause-icon')!;

    this.vipBanner = document.getElementById('vip-banner')!;
    this.vipBannerText = document.getElementById('vip-banner-text')!;
    this.hintBanner = document.getElementById('hint-banner')!;

    this.modalBackdrop = document.getElementById('modal-backdrop')!;
    this.modalCard = document.getElementById('modal-card')!;

    this.updatePointerCopy();
    this.refreshTitleButtons();
    this.syncMuteIcon();
    this.bindDomEvents();
    this.bindGameEvents();
  }

  private updatePointerCopy(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isTouch) {
      this.titleControlsNote.textContent =
        'Drag props into booths, or tap a prop and tap its matching booth';
    } else {
      this.titleControlsNote.textContent =
        'Drag props into booths, click prop + booth, or press keys 1–4';
    }
  }

  public refreshTitleButtons(): void {
    const save = getSaveData();
    if (save.unlockedAct > 1) {
      this.btnContinue.classList.remove('hidden');
      const act = ACTS[save.unlockedAct - 1] ?? ACTS[0];
      this.btnContinue.textContent = `Continue ${act.roman}`;
    } else {
      this.btnContinue.classList.add('hidden');
    }
  }

  private bindDomEvents(): void {
    const triggerStart = (actNum: number) => {
      soundController.unlockAndLoad();
      soundController.playClick();
      this.titleScreen.classList.add('hidden');
      if (this.sceneReady) {
        this.actions.startAct(actNum);
      } else {
        this.pendingStartAct = actNum;
      }
    };

    this.btnStart.addEventListener('click', () => triggerStart(1));
    this.btnContinue.addEventListener('click', () => {
      const save = getSaveData();
      triggerStart(save.unlockedAct);
    });

    this.btnTitleGlossary.addEventListener('click', () => {
      soundController.unlockAndLoad();
      soundController.playClick();
      this.openGlossary();
    });

    this.btnGlossary.addEventListener('click', () => {
      soundController.playClick();
      this.openGlossary();
    });

    this.btnMute.addEventListener('click', () => {
      soundController.toggleMute();
      this.syncMuteIcon();
    });

    this.btnPause.addEventListener('click', () => {
      soundController.playClick();
      if (this.activeModalReason === 'pause') {
        this.closeModal();
      } else if (!this.activeModalReason) {
        this.openPauseModal();
      }
    });
  }

  private bindGameEvents(): void {
    gameEvents.on('scene:ready', () => {
      this.sceneReady = true;
      if (this.pendingStartAct !== null) {
        const act = this.pendingStartAct;
        this.pendingStartAct = null;
        this.actions.startAct(act);
      }
    });

    gameEvents.on('hud:update', (snap) => this.renderHud(snap));
    gameEvents.on('hint:show', ({ text, kind }) => this.showHint(text, kind));
    gameEvents.on('popup:show', (data) => this.showConceptPopup(data));
    gameEvents.on('tutorial:start', () => this.showTutorialStep(0));
    gameEvents.on('act:complete', (payload) => this.showActCompleteModal(payload));
    gameEvents.on('game:over', (payload) => this.showGameOverModal(payload));
  }

  private syncMuteIcon(): void {
    this.muteIcon.textContent = soundController.isMuted() ? '🔇' : '🔊';
  }

  private renderHud(snap: HudSnapshot): void {
    this.lastScreen = snap.screen;

    if (snap.screen === 'title') {
      this.hudBar.classList.add('hidden');
      this.vipBanner.classList.add('hidden');
      this.hintBanner.classList.add('hidden');
      this.titleScreen.classList.remove('hidden');
      this.refreshTitleButtons();
      return;
    }

    this.titleScreen.classList.add('hidden');
    this.hudBar.classList.remove('hidden');

    this.hudActLabel.textContent = `${snap.actRoman}`;
    this.hudGoalValue.textContent = `${snap.matches} / ${snap.targetMatches}`;

    const secs = Math.max(0, Math.ceil(snap.timeRemaining));
    this.hudTimerValue.textContent = `${secs}s`;
    const timePct = Math.max(0, Math.min(100, (snap.timeRemaining / Math.max(1, snap.durationSeconds)) * 100));
    this.hudTimerFill.style.width = `${timePct}%`;
    this.hudTimerFill.style.background =
      timePct > 35 ? '#f5c969' : timePct > 18 ? '#e69d35' : '#d94c52';

    const app = Math.max(0, Math.round(snap.approval));
    this.hudApprovalValue.textContent = `${app}%`;
    this.hudApprovalFill.style.width = `${app}%`;
    this.hudApprovalFill.style.background =
      app >= 60 ? '#38a86b' : app >= 30 ? '#e69d35' : '#d94c52';

    this.hudScoreValue.textContent =
      snap.streak >= 3 ? `${snap.score} (🔥${snap.streak})` : `${snap.score}`;

    if (snap.vipActive) {
      this.vipBanner.classList.remove('hidden');
      this.vipBannerText.textContent = `VIP Scholar Watching (${Math.ceil(snap.vipTimeRemaining)}s) — Match Rare Golden Props for Bonus!`;
    } else {
      this.vipBanner.classList.add('hidden');
    }

    this.pauseIcon.textContent = snap.screen === 'paused' ? '▶' : '⏸';
  }

  public showHint(text: string, kind: 'ok' | 'err' | 'info'): void {
    this.hintBanner.textContent = text;
    this.hintBanner.classList.remove('hidden', 'hint-ok', 'hint-err');
    if (kind === 'ok') this.hintBanner.classList.add('hint-ok');
    if (kind === 'err') this.hintBanner.classList.add('hint-err');

    if (this.hintTimer !== null) {
      window.clearTimeout(this.hintTimer);
    }
    this.hintTimer = window.setTimeout(() => {
      this.hintBanner.classList.add('hidden');
      this.hintTimer = null;
    }, kind === 'err' ? 4600 : 2800);
  }

  private openModal(reason: string, html: string, wide = false): void {
    this.activeModalReason = reason;
    if (this.lastScreen === 'playing') {
      this.actions.pauseForModal(reason);
    }
    this.modalCard.className = wide ? 'parchment-modal glossary-modal' : 'parchment-modal';
    this.modalCard.innerHTML = html;
    this.modalBackdrop.classList.remove('hidden');
  }

  public closeModal(): void {
    const prev = this.activeModalReason;
    this.activeModalReason = null;
    this.modalBackdrop.classList.add('hidden');
    this.modalCard.innerHTML = '';
    if (prev) {
      this.actions.resumeFromModal(prev);
    }
  }

  public showTutorialStep(stepIndex: number): void {
    const step = TUTORIAL_STEPS[stepIndex];
    if (!step) {
      markTutorialCompleted();
      this.closeModal();
      this.actions.startGuidedPractice();
      return;
    }

    const isLast = stepIndex === TUTORIAL_STEPS.length - 1;
    const badgeHtml = step.imageSrc
      ? `<img src="${step.imageSrc}" alt="" />`
      : `<span>${step.icon}</span>`;

    this.openModal(
      'tutorial',
      `
      <div class="modal-header">
        <div class="modal-badge">${badgeHtml}</div>
        <div>
          <div class="modal-eyebrow">${step.eyebrow}</div>
          <h2 class="modal-title">${step.title}</h2>
        </div>
      </div>
      <div class="modal-body">${step.body}</div>
      <div class="vocab-box">
        <strong>Key Term — ${step.vocabTerm}:</strong> ${step.vocabDef}
      </div>
      <div class="modal-footer">
        <span class="step-dots">Step ${stepIndex + 1} of ${TUTORIAL_STEPS.length}</span>
        <button class="secondary-cta" id="tut-skip" type="button">Skip Guide</button>
        <button class="primary-cta" id="tut-next" type="button">${isLast ? 'Try First Match!' : 'Next →'}</button>
      </div>
      `,
    );

    document.getElementById('tut-skip')?.addEventListener('click', () => {
      soundController.playClick();
      markTutorialCompleted();
      this.closeModal();
    });
    document.getElementById('tut-next')?.addEventListener('click', () => {
      soundController.playClick();
      if (isLast) {
        markTutorialCompleted();
        this.closeModal();
        this.actions.startGuidedPractice();
      } else {
        this.showTutorialStep(stepIndex + 1);
      }
    });
  }

  public showConceptPopup(data: PopupDialogueData): void {
    const badgeHtml = data.imageSrc
      ? `<img src="${data.imageSrc}" alt="" />`
      : `<span>${data.icon ?? '🎭'}</span>`;

    const vocabHtml =
      data.vocabTerm && data.vocabDef
        ? `<div class="vocab-box"><strong>Vocabulary — ${data.vocabTerm}:</strong> ${data.vocabDef}</div>`
        : '';

    this.openModal(
      `popup:${data.id}`,
      `
      <div class="modal-header">
        <div class="modal-badge">${badgeHtml}</div>
        <div>
          <div class="modal-eyebrow">${data.eyebrow}</div>
          <h2 class="modal-title">${data.title}</h2>
        </div>
      </div>
      <div class="modal-body">${data.body}</div>
      ${vocabHtml}
      <div class="modal-footer">
        <button class="primary-cta" id="popup-ok" type="button">${data.ctaLabel ?? 'Got It! Continue'}</button>
      </div>
      `,
    );

    document.getElementById('popup-ok')?.addEventListener('click', () => {
      soundController.playClick();
      this.closeModal();
      data.onClose?.();
    });
  }

  public openGlossary(initialTab?: TraditionId): void {
    if (initialTab) this.glossaryTab = initialTab;
    this.renderGlossaryModal();
  }

  private renderGlossaryModal(): void {
    const trad = TRADITIONS[this.glossaryTab];
    const items = PROP_ELEMENTS.filter((p) => p.tradition === this.glossaryTab);

    const tabsHtml = TRADITION_ORDER.map((id) => {
      const t = TRADITIONS[id];
      const active = id === this.glossaryTab ? 'active' : '';
      return `<button class="glossary-tab ${active}" data-tab="${id}" type="button">${t.icon} ${t.shortName}</button>`;
    }).join('');

    const cardsHtml = items
      .map(
        (item) => `
      <div class="glossary-item">
        <h4>${item.name}${item.rareCapable ? ' 👑' : ''}</h4>
        <div>${item.plainDefinition}</div>
        <div class="glossary-workflow"><strong>Real-World Stagecraft:</strong> ${item.realWorldWorkflow}</div>
      </div>
      `,
      )
      .join('');

    this.openModal(
      'glossary',
      `
      <div class="modal-header">
        <div class="modal-badge">📖</div>
        <div>
          <div class="modal-eyebrow">Curator's Program &amp; Field Guide</div>
          <h2 class="modal-title">${trad.name} (${trad.region})</h2>
        </div>
      </div>
      <div class="glossary-tabs">${tabsHtml}</div>
      <div class="vocab-box" style="margin-bottom:10px;">
        <strong>Tradition Overview:</strong> ${trad.summary}<br/>
        <strong>Festival Crew Role:</strong> ${trad.realWorldRole}
      </div>
      <div class="glossary-list">${cardsHtml}</div>
      <div class="modal-footer">
        <button class="primary-cta" id="glossary-close" type="button">Back to Stage</button>
      </div>
      `,
      true,
    );

    this.modalCard.querySelectorAll<HTMLButtonElement>('.glossary-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundController.playClick();
        const tab = btn.dataset.tab as TraditionId;
        if (tab) {
          this.glossaryTab = tab;
          this.renderGlossaryModal();
        }
      });
    });

    document.getElementById('glossary-close')?.addEventListener('click', () => {
      soundController.playClick();
      this.closeModal();
    });
  }

  private openPauseModal(): void {
    this.openModal(
      'pause',
      `
      <div class="modal-header">
        <div class="modal-badge">⏸</div>
        <div>
          <div class="modal-eyebrow">Intermission</div>
          <h2 class="modal-title">Stage Paused</h2>
        </div>
      </div>
      <div class="modal-body">
        Take a breather backstage! You can review the Curator’s Program &amp; Glossary anytime without losing Curtain Time.
      </div>
      <div class="modal-footer">
        <button class="secondary-cta" id="pause-title" type="button">Title Screen</button>
        <button class="secondary-cta" id="pause-glossary" type="button">📖 Glossary</button>
        <button class="primary-cta" id="pause-resume" type="button">Resume Show</button>
      </div>
      `,
    );

    document.getElementById('pause-resume')?.addEventListener('click', () => {
      soundController.playClick();
      this.closeModal();
    });
    document.getElementById('pause-glossary')?.addEventListener('click', () => {
      soundController.playClick();
      this.openGlossary();
    });
    document.getElementById('pause-title')?.addEventListener('click', () => {
      soundController.playClick();
      this.closeModal();
      this.actions.returnToTitle();
    });
  }

  private showActCompleteModal(payload: {
    actNumber: number;
    isFinalAct: boolean;
    score: number;
    matches: number;
    mistakes: number;
    rareMatches: number;
    approval: number;
    realWorldFocus: string;
  }): void {
    const act = ACTS[payload.actNumber - 1] ?? ACTS[0];
    const totalAttempts = Math.max(1, payload.matches + payload.mistakes);
    const accuracy = Math.round((payload.matches / totalAttempts) * 100);
    const rank =
      accuracy >= 92 ? 'Master Curator' : accuracy >= 78 ? 'Lead Stage Manager' : 'Festival Apprentice';

    const nextActNum = payload.actNumber + 1;
    const primaryText = payload.isFinalAct ? 'Play Encore Again' : `Start Act ${ACTS[nextActNum - 1]?.roman ?? nextActNum}`;

    this.openModal(
      'summary',
      `
      <div class="modal-header">
        <div class="modal-badge">${payload.isFinalAct ? '🏆' : '🌟'}</div>
        <div>
          <div class="modal-eyebrow">${payload.isFinalAct ? 'Standing Ovation!' : `${act.roman} Complete`}</div>
          <h2 class="modal-title">${payload.isFinalAct ? 'World Festival Triumph!' : act.title}</h2>
        </div>
      </div>
      <div class="modal-body">
        Bravo! You earned the curator rank of <strong>${rank}</strong> with ${Math.round(payload.approval)}% Audience Approval.
      </div>
      <div class="summary-stats">
        <div class="stat-card"><span class="stat-num">${payload.score}</span><span class="stat-lbl">Score</span></div>
        <div class="stat-card"><span class="stat-num">${accuracy}%</span><span class="stat-lbl">Accuracy</span></div>
        <div class="stat-card"><span class="stat-num">${payload.rareMatches}</span><span class="stat-lbl">Rare VIP Gems</span></div>
      </div>
      <div class="vocab-box">
        <strong>Real-World Stagecraft Connection:</strong> ${payload.realWorldFocus}
      </div>
      <div class="modal-footer">
        <button class="secondary-cta" id="sum-glossary" type="button">📖 Glossary</button>
        <button class="primary-cta" id="sum-next" type="button">${primaryText}</button>
      </div>
      `,
    );

    document.getElementById('sum-glossary')?.addEventListener('click', () => {
      soundController.playClick();
      this.openGlossary();
    });
    document.getElementById('sum-next')?.addEventListener('click', () => {
      soundController.playClick();
      this.activeModalReason = null;
      this.modalBackdrop.classList.add('hidden');
      this.actions.startAct(payload.isFinalAct ? 1 : nextActNum);
    });
  }

  private showGameOverModal(payload: {
    reason: 'approval' | 'time';
    actNumber: number;
    score: number;
    matches: number;
    targetMatches: number;
    mistakes: number;
  }): void {
    const act = ACTS[payload.actNumber - 1] ?? ACTS[0];
    const headline =
      payload.reason === 'approval' ? 'The Audience Grew Restless!' : 'The Curtain Fell!';
    const desc =
      payload.reason === 'approval'
        ? 'Audience Approval reached 0%. Check the Curator’s Program & Glossary to brush up on each tradition’s signature props, then try this act again!'
        : `Time ran out with ${payload.matches} of ${payload.targetMatches} props staged. You’re so close—give ${act.roman} another run!`;

    this.openModal(
      'gameover',
      `
      <div class="modal-header">
        <div class="modal-badge">🎭</div>
        <div>
          <div class="modal-eyebrow">Curtain Call — ${act.roman}</div>
          <h2 class="modal-title">${headline}</h2>
        </div>
      </div>
      <div class="modal-body">${desc}</div>
      <div class="summary-stats">
        <div class="stat-card"><span class="stat-num">${payload.score}</span><span class="stat-lbl">Score</span></div>
        <div class="stat-card"><span class="stat-num">${payload.matches}/${payload.targetMatches}</span><span class="stat-lbl">Matched</span></div>
        <div class="stat-card"><span class="stat-num">${payload.mistakes}</span><span class="stat-lbl">Mistakes</span></div>
      </div>
      <div class="modal-footer">
        <button class="secondary-cta" id="go-glossary" type="button">📖 Review Glossary</button>
        <button class="primary-cta" id="go-retry" type="button">Retry ${act.roman}</button>
      </div>
      `,
    );

    document.getElementById('go-glossary')?.addEventListener('click', () => {
      soundController.playClick();
      this.openGlossary();
    });
    document.getElementById('go-retry')?.addEventListener('click', () => {
      soundController.playClick();
      this.activeModalReason = null;
      this.modalBackdrop.classList.add('hidden');
      this.actions.startAct(payload.actNumber);
    });
  }
}
