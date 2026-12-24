import { CHAPTERS } from '../data/chapters';
import {
  GLOSSARY_ENTRIES,
  PRIMARY_QUOTES,
} from '../data/historicalContent';
import {
  GameStateSnapshot,
  PrimaryQuote,
  SystemExplanation,
} from '../types';

export interface OverlayCallbacks {
  onStartGame: (chapterId: number) => void;
  onUseLantern: () => void;
  onUseMap: () => void;
  onUsePass: () => void;
  onToggleMute: () => boolean;
  onSkipTutorial: () => void;
  onModalPauseChange: (paused: boolean) => void;
  onNextChapter: () => void;
  onRetryChapter: () => void;
  onReturnToTitle: () => void;
  getCollectedQuoteIds: () => string[];
  getUnlockedChapter: () => number;
}

export class OverlayManager {
  private cb: OverlayCallbacks;
  private isTouch = false;
  private selectedChapter = 1;
  private activeModal: 'none' | 'explain' | 'quote' | 'archive' | 'result' = 'none';
  private archiveTab: 'quotes' | 'glossary' = 'quotes';
  private toastTimer: number | null = null;
  private explainResolve: (() => void) | null = null;
  private quoteResolve: (() => void) | null = null;

  // DOM elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialStepTag = document.getElementById('tutorial-step-tag')!;
  private tutorialText = document.getElementById('tutorial-text')!;
  private statusToast = document.getElementById('status-toast')!;
  private heartbeatVignette = document.getElementById('heartbeat-vignette')!;

  private hudChapter = document.getElementById('hud-chapter')!;
  private hudResolve = document.getElementById('hud-resolve')!;
  private hudObjective = document.getElementById('hud-objective')!;
  private hudQuotes = document.getElementById('hud-quotes')!;
  private stealthBadge = document.getElementById('stealth-badge')!;
  private scoreBadge = document.getElementById('score-badge')!;

  private kitLanternBtn = document.getElementById('kit-lantern') as HTMLButtonElement;
  private kitMapBtn = document.getElementById('kit-map') as HTMLButtonElement;
  private kitPassBtn = document.getElementById('kit-pass') as HTMLButtonElement;
  private kitLanternSub = document.getElementById('kit-lantern-sub')!;
  private kitMapSub = document.getElementById('kit-map-sub')!;
  private kitPassSub = document.getElementById('kit-pass-sub')!;

  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnArchive = document.getElementById('btn-archive') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnTitleArchive = document.getElementById('btn-title-archive') as HTMLButtonElement;
  private btnSkipTutorial = document.getElementById('btn-skip-tutorial') as HTMLButtonElement;
  private chapterPills = document.getElementById('chapter-pills')!;
  private titleHint = document.getElementById('title-hint')!;

  private explainModal = document.getElementById('explain-modal')!;
  private explainTag = document.getElementById('explain-tag')!;
  private explainTitle = document.getElementById('explain-title')!;
  private explainBody = document.getElementById('explain-body')!;
  private explainHistory = document.getElementById('explain-history')!;
  private btnExplainOk = document.getElementById('btn-explain-ok') as HTMLButtonElement;

  private quoteModal = document.getElementById('quote-modal')!;
  private quoteTag = document.getElementById('quote-tag')!;
  private quoteTitle = document.getElementById('quote-title')!;
  private quoteText = document.getElementById('quote-text')!;
  private quoteSource = document.getElementById('quote-source')!;
  private quoteMeaning = document.getElementById('quote-meaning')!;
  private quoteWorkflow = document.getElementById('quote-workflow')!;
  private btnQuoteOk = document.getElementById('btn-quote-ok') as HTMLButtonElement;

  private archiveModal = document.getElementById('archive-modal')!;
  private tabQuotes = document.getElementById('tab-quotes') as HTMLButtonElement;
  private tabGlossary = document.getElementById('tab-glossary') as HTMLButtonElement;
  private archiveList = document.getElementById('archive-list')!;
  private btnArchiveClose = document.getElementById('btn-archive-close') as HTMLButtonElement;

  private resultModal = document.getElementById('result-modal')!;
  private resultTag = document.getElementById('result-tag')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultSummary = document.getElementById('result-summary')!;
  private resultReflection = document.getElementById('result-reflection')!;
  private resultReflectionBox = document.getElementById('result-reflection-box')!;
  private btnResultMenu = document.getElementById('btn-result-menu') as HTMLButtonElement;
  private btnResultNext = document.getElementById('btn-result-next') as HTMLButtonElement;

  private resultMode: 'chapter_win' | 'campaign_win' | 'loss' = 'chapter_win';

  constructor(callbacks: OverlayCallbacks) {
    this.cb = callbacks;
    this.isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.updateDeviceHints();
    this.bindEvents();
    this.renderChapterPills();
  }

  private updateDeviceHints(): void {
    this.titleHint.textContent = this.isTouch
      ? 'Tap or drag on the map to move · Tap Logistics Kit buttons below'
      : 'WASD / Arrows or Click to move · Keys 1–3 for Logistics Kit · H for Archive';
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.cb.onStartGame(this.selectedChapter);
    });
    this.btnTitleArchive.addEventListener('click', () => {
      this.openArchive();
    });
    this.btnArchive.addEventListener('click', () => {
      this.openArchive();
    });
    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.setMutedVisual(muted);
    });
    this.btnSkipTutorial.addEventListener('click', () => {
      this.cb.onSkipTutorial();
    });

    this.kitLanternBtn.addEventListener('click', () => this.cb.onUseLantern());
    this.kitMapBtn.addEventListener('click', () => this.cb.onUseMap());
    this.kitPassBtn.addEventListener('click', () => this.cb.onUsePass());

    this.btnExplainOk.addEventListener('click', () => this.closeExplain());
    this.btnQuoteOk.addEventListener('click', () => this.closeQuote());

    this.tabQuotes.addEventListener('click', () => {
      this.archiveTab = 'quotes';
      this.renderArchiveList();
    });
    this.tabGlossary.addEventListener('click', () => {
      this.archiveTab = 'glossary';
      this.renderArchiveList();
    });
    this.btnArchiveClose.addEventListener('click', () => this.closeArchive());

    this.btnResultMenu.addEventListener('click', () => {
      this.hideResult();
      this.cb.onReturnToTitle();
    });
    this.btnResultNext.addEventListener('click', () => {
      this.hideResult();
      if (this.resultMode === 'loss') {
        this.cb.onRetryChapter();
      } else if (this.resultMode === 'chapter_win') {
        this.cb.onNextChapter();
      } else {
        this.cb.onReturnToTitle();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (this.activeModal === 'explain' && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
        e.preventDefault();
        this.closeExplain();
      } else if (this.activeModal === 'quote' && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
        e.preventDefault();
        this.closeQuote();
      } else if (this.activeModal === 'archive' && e.key === 'Escape') {
        e.preventDefault();
        this.closeArchive();
      } else if (this.activeModal === 'none' && (e.key === 'h' || e.key === 'H')) {
        if (!this.hudTop.classList.contains('hidden')) {
          this.openArchive();
        }
      }
    });
  }

  setMutedVisual(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'Sound';
  }

  renderChapterPills(): void {
    const unlocked = this.cb.getUnlockedChapter();
    if (this.selectedChapter > unlocked) {
      this.selectedChapter = unlocked;
    }
    this.chapterPills.innerHTML = '';
    for (const ch of CHAPTERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chapter-pill' + (ch.id === this.selectedChapter ? ' active' : '');
      btn.disabled = ch.id > unlocked;
      btn.textContent = ch.id > unlocked ? `Ch ${ch.id} (Locked)` : `Ch ${ch.id}: ${ch.region.split('->')[0].trim()}`;
      btn.addEventListener('click', () => {
        this.selectedChapter = ch.id;
        this.renderChapterPills();
      });
      this.chapterPills.appendChild(btn);
    }
  }

  showTitle(): void {
    this.closeAllModals();
    this.renderChapterPills();
    this.titleOverlay.classList.remove('hidden');
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.tutorialBanner.classList.add('hidden');
    this.heartbeatVignette.style.opacity = '0';
  }

  showGameplay(chapterId: number, objective: string): void {
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
    this.hudChapter.textContent = `CH ${chapterId}`;
    this.hudObjective.textContent = objective;
  }

  setObjective(text: string): void {
    this.hudObjective.textContent = text;
  }

  updateHud(snap: GameStateSnapshot, nearPatrol: boolean, kitUnlocked: { lantern: boolean; map: boolean; pass: boolean }): void {
    // Resolve pips (3 max)
    this.hudResolve.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const pip = document.createElement('span');
      pip.className = 'flame-pip' + (i >= snap.lives ? ' spent' : '');
      this.hudResolve.appendChild(pip);
    }

    this.hudQuotes.textContent = `${snap.quotesCollected}/${snap.totalQuotes}`;
    this.scoreBadge.textContent = `PTS ${snap.score}`;

    // Stealth status badge
    this.stealthBadge.classList.remove('hidden-cover', 'alert-near');
    if (snap.passActiveLeft > 0) {
      this.stealthBadge.textContent = `PASS ${snap.passActiveLeft.toFixed(1)}s`;
      this.stealthBadge.classList.add('hidden-cover');
    } else if (snap.inCover) {
      this.stealthBadge.textContent = 'SHADOW COVER';
      this.stealthBadge.classList.add('hidden-cover');
    } else if (nearPatrol) {
      this.stealthBadge.textContent = 'PATROL NEAR';
      this.stealthBadge.classList.add('alert-near');
    } else {
      this.stealthBadge.textContent = 'OPEN TRAIL';
    }

    // Kit buttons
    this.kitLanternBtn.disabled = !kitUnlocked.lantern;
    this.kitLanternBtn.classList.toggle('active', snap.lanternBright);
    this.kitLanternSub.textContent = this.isTouch
      ? snap.lanternBright ? 'Bright' : 'Dim'
      : `[1] ${snap.lanternBright ? 'Bright' : 'Dim'}`;

    this.kitMapBtn.disabled = !kitUnlocked.map || (snap.mapsCount <= 0 && snap.mapRevealLeft <= 0);
    this.kitMapBtn.classList.toggle('active', snap.mapRevealLeft > 0);
    this.kitMapSub.textContent = snap.mapRevealLeft > 0
      ? `${snap.mapRevealLeft.toFixed(1)}s`
      : this.isTouch ? `×${snap.mapsCount}` : `[2] ×${snap.mapsCount}`;

    this.kitPassBtn.disabled = !kitUnlocked.pass || (snap.passesCount <= 0 && snap.passActiveLeft <= 0);
    this.kitPassBtn.classList.toggle('active', snap.passActiveLeft > 0);
    this.kitPassSub.textContent = snap.passActiveLeft > 0
      ? `${snap.passActiveLeft.toFixed(1)}s`
      : this.isTouch ? `×${snap.passesCount}` : `[3] ×${snap.passesCount}`;
  }

  pulseHeartbeat(intensity01: number): void {
    const peak = Math.min(0.85, 0.2 + intensity01 * 0.65);
    this.heartbeatVignette.style.opacity = String(peak);
    window.setTimeout(() => {
      this.heartbeatVignette.style.opacity = '0';
    }, 180);
  }

  showTutorialStep(stepIndex: number, totalSteps: number, title: string, instruction: string): void {
    this.tutorialBanner.classList.remove('hidden');
    this.tutorialStepTag.textContent = `Interactive Tutorial · Step ${stepIndex} of ${totalSteps} — ${title}`;
    this.tutorialText.textContent = instruction;
  }

  hideTutorial(): void {
    this.tutorialBanner.classList.add('hidden');
  }

  showToast(message: string, durationMs = 2400): void {
    this.statusToast.textContent = message;
    this.statusToast.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.statusToast.classList.remove('visible');
      this.toastTimer = null;
    }, durationMs);
  }

  showExplanation(exp: SystemExplanation): Promise<void> {
    return new Promise((resolve) => {
      this.explainResolve = resolve;
      this.activeModal = 'explain';
      this.explainTag.textContent = exp.tag;
      this.explainTitle.textContent = exp.title;
      this.explainBody.textContent = exp.body;
      this.explainHistory.textContent = exp.history;
      this.explainModal.classList.remove('hidden');
      this.cb.onModalPauseChange(true);
    });
  }

  private closeExplain(): void {
    if (this.activeModal !== 'explain') return;
    this.explainModal.classList.add('hidden');
    this.activeModal = 'none';
    this.cb.onModalPauseChange(false);
    const r = this.explainResolve;
    this.explainResolve = null;
    r?.();
  }

  showQuote(quote: PrimaryQuote): Promise<void> {
    return new Promise((resolve) => {
      this.quoteResolve = resolve;
      this.activeModal = 'quote';
      this.quoteTag.textContent = `Primary-Quote Card · ${quote.year}`;
      this.quoteTitle.textContent = quote.speaker;
      this.quoteText.textContent = `“${quote.quote}”`;
      this.quoteSource.textContent = `Source: ${quote.publication} (${quote.year})`;
      this.quoteMeaning.textContent = quote.meaning;
      this.quoteWorkflow.textContent = quote.workflow;
      this.quoteModal.classList.remove('hidden');
      this.cb.onModalPauseChange(true);
    });
  }

  private closeQuote(): void {
    if (this.activeModal !== 'quote') return;
    this.quoteModal.classList.add('hidden');
    this.activeModal = 'none';
    this.cb.onModalPauseChange(false);
    const r = this.quoteResolve;
    this.quoteResolve = null;
    r?.();
  }

  openArchive(): void {
    if (this.activeModal !== 'none') return;
    this.activeModal = 'archive';
    this.archiveModal.classList.remove('hidden');
    this.renderArchiveList();
    this.cb.onModalPauseChange(true);
  }

  private closeArchive(): void {
    if (this.activeModal !== 'archive') return;
    this.archiveModal.classList.add('hidden');
    this.activeModal = 'none';
    this.cb.onModalPauseChange(false);
  }

  private renderArchiveList(): void {
    this.tabQuotes.classList.toggle('btn-secondary', this.archiveTab !== 'quotes');
    this.tabGlossary.classList.toggle('btn-secondary', this.archiveTab !== 'glossary');
    this.archiveList.innerHTML = '';

    if (this.archiveTab === 'quotes') {
      const collected = new Set(this.cb.getCollectedQuoteIds());
      const allQuotes = Object.values(PRIMARY_QUOTES);
      for (const q of allQuotes) {
        const div = document.createElement('div');
        div.className = 'archive-item';
        if (collected.has(q.id)) {
          div.innerHTML = `
            <h4>${q.speaker} — ${q.publication} (${q.year})</h4>
            <p style="font-style:italic;margin-bottom:6px;">“${q.quote}”</p>
            <p>${q.meaning}</p>
          `;
        } else {
          div.innerHTML = `
            <h4 style="opacity:0.6;">Undiscovered Primary Source (${q.year})</h4>
            <p style="opacity:0.65;">Visit Safe-Houses and Abolitionist Print-Shops on the map to add this primary quote to your archive.</p>
          `;
        }
        this.archiveList.appendChild(div);
      }
    } else {
      for (const entry of GLOSSARY_ENTRIES) {
        const div = document.createElement('div');
        div.className = 'archive-item';
        div.innerHTML = `<h4>${entry.term}</h4><p>${entry.definition}</p>`;
        this.archiveList.appendChild(div);
      }
    }
  }

  showChapterResult(opts: {
    mode: 'chapter_win' | 'campaign_win' | 'loss';
    tag: string;
    title: string;
    summary: string;
    reflection: string;
  }): void {
    this.resultMode = opts.mode;
    this.activeModal = 'result';
    this.resultTag.textContent = opts.tag;
    this.resultTitle.textContent = opts.title;
    this.resultSummary.textContent = opts.summary;
    this.resultReflection.textContent = opts.reflection;
    this.resultReflectionBox.classList.toggle('hidden', !opts.reflection);
    this.btnResultNext.textContent =
      opts.mode === 'loss'
        ? 'Retry Chapter'
        : opts.mode === 'chapter_win'
          ? 'Next Chapter'
          : 'Finish & Return';
    this.resultModal.classList.remove('hidden');
    this.cb.onModalPauseChange(true);
  }

  private hideResult(): void {
    this.resultModal.classList.add('hidden');
    this.activeModal = 'none';
    this.cb.onModalPauseChange(false);
  }

  closeAllModals(): void {
    this.explainModal.classList.add('hidden');
    this.quoteModal.classList.add('hidden');
    this.archiveModal.classList.add('hidden');
    this.resultModal.classList.add('hidden');
    this.activeModal = 'none';
    this.explainResolve = null;
    this.quoteResolve = null;
  }

  isTouchDevice(): boolean {
    return this.isTouch;
  }
}
