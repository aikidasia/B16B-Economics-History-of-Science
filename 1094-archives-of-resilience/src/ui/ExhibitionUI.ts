import {
  HISTORICAL_NODES,
  ROUTE_CONNECTIONS,
  TUTORIAL_STEPS,
  VOCAB_GLOSSARY,
  WIZARD_GUIDES,
  getNodeById,
} from '../data/archivesData';
import type { MuseumAudio } from '../systems/audio';
import type { ExhibitionStore } from '../systems/state';
import type {
  EraId,
  GameStateSnapshot,
  HistoricalNode,
  NodeId,
  PuzzleQuestion,
  WizardId,
} from '../types';

export class ExhibitionUI {
  private store: ExhibitionStore;
  private audio: MuseumAudio;

  // Root overlays
  private uiOverlay: HTMLElement;
  private titleOverlay: HTMLElement;
  private btnStart: HTMLButtonElement;
  private btnReset: HTMLButtonElement;
  private hudRankLabel: HTMLElement;
  private hudProgressText: HTMLElement;
  private hudProgressFill: HTMLElement;
  private btnFolio: HTMLButtonElement;
  private btnGlossary: HTMLButtonElement;
  private btnGuide: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private previewBanner: HTMLElement;
  private previewEra: HTMLElement;
  private previewName: HTMLElement;
  private previewHint: HTMLElement;

  private tutorialDock: HTMLElement;
  private tutorialStepTag: HTMLElement;
  private tutorialTitle: HTMLElement;
  private tutorialBody: HTMLElement;
  private btnTutorialNext: HTMLButtonElement;
  private btnTutorialSkip: HTMLButtonElement;

  private timelineBtns: HTMLButtonElement[];

  // Modals
  private invModal: HTMLElement;
  private invMedallion: HTMLImageElement;
  private invEyebrow: HTMLElement;
  private invTitle: HTMLElement;
  private invBody: HTMLElement;
  private btnInvClose: HTMLButtonElement;

  private wizModal: HTMLElement;
  private wizEyebrow: HTMLElement;
  private wizTitle: HTMLElement;
  private wizBody: HTMLElement;
  private btnWizClose: HTMLButtonElement;

  private folioModal: HTMLElement;
  private folioEyebrow: HTMLElement;
  private folioTitle: HTMLElement;
  private folioBody: HTMLElement;
  private btnFolioClose: HTMLButtonElement;

  private activePuzzleSolved = new Set<string>();
  private activeQuestionIndex = 0;
  private currentInvestigationId: NodeId | null = null;
  private queuedWizard: WizardId | null = null;

  constructor(store: ExhibitionStore, audio: MuseumAudio) {
    this.store = store;
    this.audio = audio;

    this.uiOverlay = this.el('ui-overlay');
    this.titleOverlay = this.el('title-overlay');
    this.btnStart = this.el('btn-start-exhibition') as HTMLButtonElement;
    this.btnReset = this.el('btn-reset-archive') as HTMLButtonElement;
    this.hudRankLabel = this.el('hud-rank-label');
    this.hudProgressText = this.el('hud-progress-text');
    this.hudProgressFill = this.el('hud-progress-fill');
    this.btnFolio = this.el('btn-folio') as HTMLButtonElement;
    this.btnGlossary = this.el('btn-glossary') as HTMLButtonElement;
    this.btnGuide = this.el('btn-guide') as HTMLButtonElement;
    this.btnMute = this.el('btn-mute') as HTMLButtonElement;

    this.previewBanner = this.el('node-preview-banner');
    this.previewEra = this.el('preview-era');
    this.previewName = this.el('preview-name');
    this.previewHint = this.el('preview-hint');

    this.tutorialDock = this.el('tutorial-dock');
    this.tutorialStepTag = this.el('tutorial-step-tag');
    this.tutorialTitle = this.el('tutorial-title');
    this.tutorialBody = this.el('tutorial-body');
    this.btnTutorialNext = this.el('btn-tutorial-next') as HTMLButtonElement;
    this.btnTutorialSkip = this.el('btn-tutorial-skip') as HTMLButtonElement;

    this.timelineBtns = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.era-btn')
    );

    this.invModal = this.el('investigation-modal');
    this.invMedallion = this.el('inv-medallion') as HTMLImageElement;
    this.invEyebrow = this.el('inv-eyebrow');
    this.invTitle = this.el('inv-title');
    this.invBody = this.el('inv-body');
    this.btnInvClose = this.el('btn-inv-close') as HTMLButtonElement;

    this.wizModal = this.el('wizard-modal');
    this.wizEyebrow = this.el('wiz-eyebrow');
    this.wizTitle = this.el('wiz-title');
    this.wizBody = this.el('wiz-body');
    this.btnWizClose = this.el('btn-wiz-close') as HTMLButtonElement;

    this.folioModal = this.el('folio-modal');
    this.folioEyebrow = this.el('folio-eyebrow');
    this.folioTitle = this.el('folio-title');
    this.folioBody = this.el('folio-body');
    this.btnFolioClose = this.el('btn-folio-close') as HTMLButtonElement;

    this.bindEvents();
    this.renderState(this.store.getSnapshot());
  }

  private el(id: string): HTMLElement {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing required element #${id}`);
    return node;
  }

  private bindEvents(): void {
    // Prevent HUD/tutorial taps from bubbling into the Phaser map underneath
    for (const el of [this.tutorialDock, this.uiOverlay]) {
      el.addEventListener('pointerdown', (e) => {
        if ((e.target as HTMLElement)?.closest('.interactive')) {
          e.stopPropagation();
        }
      });
      el.addEventListener('pointerup', (e) => {
        if ((e.target as HTMLElement)?.closest('.interactive')) {
          e.stopPropagation();
        }
      });
    }

    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.store.startExhibition();
    });

    this.btnReset.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      void this.store.resetArchive();
    });

    this.btnFolio.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playParchment();
      this.openFolioModal('folio');
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playParchment();
      this.openFolioModal('glossary');
    });

    this.btnGuide.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.store.replayTutorial();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncMuteButton();
    });

    this.btnTutorialNext.addEventListener('click', (e) => {
      e.stopPropagation();
      this.audio.playClick();
      this.store.advanceTutorial();
    });

    this.btnTutorialSkip.addEventListener('click', (e) => {
      e.stopPropagation();
      this.audio.playClick();
      this.store.completeTutorial();
    });

    for (const btn of this.timelineBtns) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const era = (btn.dataset.era ?? 'all') as EraId;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.store.setActiveEra(era);
      });
    }

    this.btnInvClose.addEventListener('click', () => {
      this.audio.playClick();
      this.closeInvestigation();
    });

    this.btnWizClose.addEventListener('click', () => {
      this.audio.playClick();
      this.closeWizard();
    });

    this.btnFolioClose.addEventListener('click', () => {
      this.audio.playClick();
      this.closeFolioModal();
    });

    this.store.on('change', (snap) => this.renderState(snap));
    this.store.on('openInvestigation', (nodeId) =>
      this.openInvestigationModal(nodeId)
    );
    this.store.on('openWizard', (wizardId) => {
      if (!this.wizModal.classList.contains('hidden')) {
        this.queuedWizard = wizardId;
      } else {
        this.openWizardModal(wizardId);
      }
    });
  }

  private syncMuteButton(): void {
    const muted = this.audio.isMuted();
    this.btnMute.textContent = muted ? 'Muted' : 'Sound On';
  }

  private renderState(snap: GameStateSnapshot): void {
    // Hide persistent map HUD while Title Screen or a full modal is open
    const hideHud = snap.screen === 'title' || snap.modalOpen !== 'none';
    this.uiOverlay.classList.toggle('hidden', hideHud);

    // Title screen visibility
    if (snap.screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      const hasProgress = this.store.getHasExistingProgress();
      this.btnStart.textContent = hasProgress
        ? 'Continue Exhibition'
        : 'Enter Exhibition';
      this.btnReset.classList.toggle('hidden', !hasProgress);
    } else {
      this.titleOverlay.classList.add('hidden');
    }

    // HUD progress
    this.hudRankLabel.textContent = snap.player.rank;
    this.hudProgressText.textContent = `${snap.preservedCount} / ${snap.totalNodes} Preserved`;
    const pct = Math.round((snap.preservedCount / snap.totalNodes) * 100);
    this.hudProgressFill.style.width = `${pct}%`;
    this.btnFolio.textContent = `Folio (${snap.preservedCount})`;
    this.syncMuteButton();

    // Crisis Timeline era buttons
    for (const btn of this.timelineBtns) {
      btn.classList.toggle('active', btn.dataset.era === snap.activeEra);
    }

    // Onboarding Tutorial Dock
    if (
      snap.screen === 'playing' &&
      snap.tutorialActive &&
      snap.modalOpen === 'none'
    ) {
      const step = TUTORIAL_STEPS[snap.tutorialStep] ?? TUTORIAL_STEPS[0];
      this.tutorialDock.classList.remove('hidden');
      this.tutorialStepTag.textContent = `CURATOR ORIENTATION · ${snap.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
      this.tutorialTitle.textContent = step.title;
      this.tutorialBody.textContent = step.body;
      this.btnTutorialNext.textContent =
        snap.tutorialStep + 1 >= TUTORIAL_STEPS.length
          ? 'Begin Investigation'
          : 'Next';
    } else {
      this.tutorialDock.classList.add('hidden');
    }

    // Contextual Node Preview Banner on hover
    if (
      snap.screen === 'playing' &&
      snap.hoveredNode &&
      snap.modalOpen === 'none'
    ) {
      const node = getNodeById(snap.hoveredNode);
      const unlocked = this.store.isUnlocked(node.id);
      const completed = this.store.isCompleted(node.id);
      const routes = ROUTE_CONNECTIONS.filter(
        (r) => r.from === node.id || r.to === node.id
      ).length;

      this.previewEra.textContent = `${node.eraLabel} · ${node.years}`;
      this.previewName.textContent = node.title;
      if (completed) {
        this.previewHint.textContent = `Preserved in Folio (${node.catalogNumber}) · ${routes} illuminated connections · Click to revisit`;
      } else if (unlocked) {
        this.previewHint.textContent = `Unlocked Primary Source · ${routes} connected routes glowing · Click to investigate`;
      } else {
        this.previewHint.textContent =
          'Locked Archive · Investigate earlier connected nodes to unlock this record';
      }
      this.previewBanner.classList.remove('hidden');
    } else {
      this.previewBanner.classList.add('hidden');
    }
  }

  private renderFormattedText(raw: string): string {
    return raw.replace(
      /\[\[([a-z0-9_]+)\|([^\]]+)\]\]/gi,
      (_match, termId: string, label: string) =>
        `<button type="button" class="vocab-term" data-vocab="${termId}">${label}</button>`
    );
  }

  private openInvestigationModal(nodeId: NodeId): void {
    const node = getNodeById(nodeId);
    this.currentInvestigationId = nodeId;
    this.activePuzzleSolved = new Set<string>();
    this.activeQuestionIndex = 0;

    if (this.store.isCompleted(nodeId)) {
      for (const q of node.questions) {
        this.activePuzzleSolved.add(q.id);
      }
    }

    this.invMedallion.src = node.spritePath;
    this.invMedallion.alt = node.title;
    this.invEyebrow.textContent = `${node.eraLabel} · ${node.years} · ${node.region} · ${node.catalogNumber}`;
    this.invTitle.textContent = node.title;

    this.renderInvestigationBody(node);
    this.invModal.classList.remove('hidden');
  }

  private renderInvestigationBody(node: HistoricalNode): void {
    const isCompleted = this.store.isCompleted(node.id);
    const contextHtml = node.contextParagraphs
      .map((p) => `<p class="context-text">${this.renderFormattedText(p)}</p>`)
      .join('');

    const hydroSvg =
      node.puzzleType === 'hydrological'
        ? this.buildHydrologicalDiagramSvg()
        : '';

    const allSolved = this.activePuzzleSolved.size >= node.questions.length;
    const clampedIdx = Math.min(
      this.activeQuestionIndex,
      Math.max(0, node.questions.length - 1)
    );
    const activeQ = node.questions[clampedIdx];
    const activeQuestionHtml =
      !allSolved && activeQ ? this.buildQuestionHtml(activeQ) : '';

    this.invBody.innerHTML = `
      <div>
        <blockquote class="source-quote">
          ${node.primarySourceQuote}
          <span class="source-citation">— ${node.primarySourceCitation}</span>
        </blockquote>
        ${contextHtml}
        <div id="inv-vocab-box"></div>
      </div>

      <div class="task-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
          <h3 class="task-heading" style="margin:0;">${node.puzzleTitle}</h3>
          <span style="font-size:12px;font-weight:700;color:var(--indigo-mid);white-space:nowrap;">
            ${Math.min(this.activePuzzleSolved.size, node.questions.length)} / ${node.questions.length} Solved
          </span>
        </div>
        <p class="task-instructions">${node.puzzleInstructions}</p>
        ${hydroSvg}
        <div id="inv-questions-list">${activeQuestionHtml}</div>
        <div id="inv-task-feedback">
          ${
            isCompleted || allSolved
              ? `<div class="feedback-banner success">
                  ✓ Preserved in Curator's Folio (${node.catalogNumber})! ${node.preservationNote}
                </div>`
              : `<div class="feedback-banner info">
                  Check ${clampedIdx + 1} of ${node.questions.length} · Select the best archival answer above.
                </div>`
          }
        </div>
        ${
          isCompleted || allSolved
            ? `<div style="margin-top:12px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-compact" id="btn-inv-return-map">Return to Map</button>
              </div>`
            : ''
        }
      </div>
    `;

    // Bind clickable vocabulary terms
    this.invBody
      .querySelectorAll<HTMLButtonElement>('[data-vocab]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const vocabId = btn.dataset.vocab;
          if (!vocabId || !VOCAB_GLOSSARY[vocabId]) return;
          this.audio.playClick();
          this.showInlineVocab(vocabId);
        });
      });

    // Bind puzzle choices
    this.invBody
      .querySelectorAll<HTMLButtonElement>('[data-q-id]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const qId = btn.dataset.qId!;
          const choiceId = btn.dataset.choiceId!;
          this.handlePuzzleChoice(node, qId, choiceId, btn);
        });
      });

    const returnBtn = this.invBody.querySelector<HTMLButtonElement>(
      '#btn-inv-return-map'
    );
    if (returnBtn) {
      returnBtn.addEventListener('click', () => {
        this.audio.playClick();
        this.closeInvestigation();
      });
    }
  }

  private showInlineVocab(vocabId: string): void {
    const term = VOCAB_GLOSSARY[vocabId];
    const box = this.invBody.querySelector('#inv-vocab-box');
    if (!term || !box) return;
    box.innerHTML = `
      <div class="vocab-card">
        <div class="vocab-card-title">
          <span>Vocabulary · ${term.term}</span>
        </div>
        <div>${term.definition}</div>
        <div style="margin-top:5px;font-size:13px;color:var(--indigo-mid);">
          <strong>Real-World Connection:</strong> ${term.realWorldLink}
        </div>
      </div>
    `;
  }

  private buildQuestionHtml(q: PuzzleQuestion): string {
    const solved = this.activePuzzleSolved.has(q.id);
    const visualHtml = q.visualType ? this.buildVisualCueHtml(q) : '';

    const choicesHtml = q.choices
      .map((c) => {
        const isCorrect = solved && c.id === q.correctChoiceId;
        return `<button type="button" class="choice-btn ${isCorrect ? 'correct' : ''}" data-q-id="${q.id}" data-choice-id="${c.id}" ${solved ? 'disabled' : ''}>${c.label}</button>`;
      })
      .join('');

    return `
      <div class="puzzle-item ${solved ? 'solved' : ''}">
        ${visualHtml}
        <div class="puzzle-prompt">${q.prompt}</div>
        <div class="choice-row">${choicesHtml}</div>
        ${
          solved
            ? `<div style="margin-top:6px;font-size:13px;color:var(--success-green);font-weight:700;">${q.explanation}</div>`
            : ''
        }
      </div>
    `;
  }

  private buildHydrologicalDiagramSvg(): string {
    const s1 = this.activePuzzleSolved.has('cr_q1');
    const s2 = this.activePuzzleSolved.has('cr_q2');
    const s3 = this.activePuzzleSolved.has('cr_q3');
    const s4 = this.activePuzzleSolved.has('cr_q4');

    return `
      <div class="hydro-diagram" aria-label="Tidal Rice Hydrology Diagram">
        <svg viewBox="0 0 460 120" style="display:block;width:100%;height:auto;">
          <!-- River water -->
          <rect x="0" y="42" width="118" height="78" fill="${s2 ? '#3b6ea5' : '#587899'}" />
          <text x="58" y="68" text-anchor="middle" fill="#fdf6e6" font-size="11" font-weight="bold">Tidal River</text>
          <text x="58" y="84" text-anchor="middle" fill="#dce9f7" font-size="9.5">Freshwater on Top</text>
          <rect x="0" y="96" width="118" height="24" fill="#1e3552" />
          <text x="58" y="112" text-anchor="middle" fill="#b8cbe0" font-size="9">Heavier Saltwater</text>

          <!-- Clay Embankment (Dike) -->
          <polygon points="112,120 130,30 166,30 184,120" fill="${s1 ? '#8b5e34' : '#a8947a'}" stroke="#4d341c" stroke-width="2" />
          <text x="148" y="22" text-anchor="middle" fill="#241c15" font-size="10" font-weight="bold">1. Clay Dike</text>

          <!-- Wooden Hollow-Log Trunk Gate -->
          <rect x="116" y="64" width="66" height="16" fill="${s2 ? '#d4a64a' : '#73624d'}" stroke="#2b1e10" stroke-width="1.5" />
          <text x="148" y="96" text-anchor="middle" fill="#fdf6e6" font-size="9" font-weight="bold">2. Trunk Gate</text>

          <!-- Rice Field Paddy -->
          <rect x="184" y="76" width="186" height="44" fill="#6b563c" />
          <rect x="184" y="60" width="186" height="18" fill="${s3 ? '#4c86b8' : '#b8c4cf'}" opacity="${s3 ? '0.88' : '0.45'}" />
          <text x="277" y="49" text-anchor="middle" fill="#2d5a43" font-size="10.5" font-weight="bold">3. Irrigated Rice Field</text>
          <!-- Rice stalks -->
          <g stroke="${s3 ? '#3b7345' : '#858068'}" stroke-width="2">
            <line x1="210" y1="76" x2="210" y2="54" />
            <line x1="235" y1="76" x2="235" y2="52" />
            <line x1="260" y1="76" x2="260" y2="55" />
            <line x1="285" y1="76" x2="285" y2="52" />
            <line x1="310" y1="76" x2="310" y2="54" />
            <line x1="335" y1="76" x2="335" y2="53" />
          </g>

          <!-- Drainage Canal -->
          <rect x="370" y="62" width="90" height="58" fill="${s4 ? '#3c6e9c' : '#8c8376'}" />
          <text x="415" y="54" text-anchor="middle" fill="#241c15" font-size="10" font-weight="bold">4. Drain Canal</text>
          <text x="415" y="92" text-anchor="middle" fill="#fdf6e6" font-size="9.5">${s4 ? 'Low Tide Outflow →' : 'Awaiting Calibration'}</text>
        </svg>
      </div>
    `;
  }

  private buildVisualCueHtml(q: PuzzleQuestion): string {
    if (q.visualType === 'ledger_entry') {
      return `
        <div style="background:#efe3c6;border:1px dashed var(--brass-dark);border-radius:5px;padding:6px 10px;margin-bottom:7px;font-family:Georgia,serif;font-size:12.5px;color:#2b2116;">
          <strong>Archival Ledger Extract:</strong> ${q.visualCaption ?? ''}
        </div>
      `;
    }

    let svgInner = '';
    if (q.visualType === 'textile_star') {
      svgInner = `
        <rect width="54" height="54" fill="#f7edd6" />
        <polygon points="27,4 32,21 50,27 32,33 27,50 22,33 4,27 22,21" fill="#1f3352" />
        <polygon points="27,12 31,23 42,27 31,31 27,42 23,31 12,27 23,23" fill="#d4a64a" />
      `;
    } else if (q.visualType === 'textile_cabin') {
      svgInner = `
        <rect width="54" height="54" fill="#1f3352" />
        <rect x="6" y="6" width="42" height="42" fill="#e8d4ac" />
        <rect x="12" y="12" width="30" height="30" fill="#2f4b75" />
        <rect x="18" y="18" width="18" height="18" fill="#d4a64a" />
      `;
    } else if (q.visualType === 'textile_crossroads') {
      svgInner = `
        <rect width="54" height="54" fill="#f7edd6" />
        <polygon points="27,4 38,27 27,50 16,27" fill="#1f3352" />
        <polygon points="4,27 27,16 50,27 27,38" fill="#2f4b75" />
        <circle cx="27" cy="27" r="6" fill="#d4a64a" />
      `;
    }

    return `
      <div class="textile-row">
        <svg class="textile-swatch" viewBox="0 0 54 54">${svgInner}</svg>
        <div style="font-size:12.5px;color:var(--ink-muted);line-height:1.35;">
          <strong>Archival Textile Swatch:</strong><br/>${q.visualCaption ?? ''}
        </div>
      </div>
    `;
  }

  private handlePuzzleChoice(
    node: HistoricalNode,
    qId: string,
    choiceId: string,
    clickedBtn: HTMLButtonElement
  ): void {
    const q = node.questions.find((item) => item.id === qId);
    if (!q || this.activePuzzleSolved.has(qId)) return;

    if (choiceId === q.correctChoiceId) {
      this.activePuzzleSolved.add(qId);
      const isNowComplete = this.activePuzzleSolved.size >= node.questions.length;

      if (isNowComplete) {
        this.audio.playChime();
        this.store.completeNode(node.id);
      } else {
        this.audio.playClick();
        const nextIdx = node.questions.findIndex(
          (item) => !this.activePuzzleSolved.has(item.id)
        );
        if (nextIdx >= 0) {
          this.activeQuestionIndex = nextIdx;
        }
      }

      this.renderInvestigationBody(node);
    } else {
      this.audio.playRetry();
      clickedBtn.classList.add('wrong');
      const feedback = this.invBody.querySelector('#inv-task-feedback');
      if (feedback) {
        feedback.innerHTML = `
          <div class="feedback-banner warn">
            Not quite—recheck the primary source quote and context on the left, then try another option.
          </div>
        `;
      }
    }
  }

  private closeInvestigation(): void {
    this.invModal.classList.add('hidden');
    this.currentInvestigationId = null;
    if (this.wizModal.classList.contains('hidden')) {
      this.store.setModalOpen('none');
    }
  }

  private openWizardModal(wizardId: WizardId): void {
    const guide = WIZARD_GUIDES[wizardId];
    this.wizEyebrow.textContent = guide.eyebrow;
    this.wizTitle.textContent = guide.title;
    this.wizBody.innerHTML = `
      <div>
        <p class="context-text" style="margin-bottom:10px;">${guide.intro}</p>
        <ul class="wizard-steps">
          ${guide.steps.map((s) => `<li>${s}</li>`).join('')}
        </ul>
        <div class="vocab-card" style="margin-bottom:14px;">
          <strong>${guide.realWorldNote}</strong>
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button type="button" class="btn btn-primary btn-compact" id="btn-wiz-continue">Got It, Curator</button>
        </div>
      </div>
    `;

    this.wizBody
      .querySelector('#btn-wiz-continue')
      ?.addEventListener('click', () => {
        this.audio.playClick();
        this.closeWizard();
      });

    this.wizModal.classList.remove('hidden');
  }

  private closeWizard(): void {
    this.wizModal.classList.add('hidden');
    if (this.queuedWizard) {
      const next = this.queuedWizard;
      this.queuedWizard = null;
      this.openWizardModal(next);
      return;
    }
    if (this.invModal.classList.contains('hidden')) {
      this.store.setModalOpen('none');
    }
  }

  private openFolioModal(mode: 'folio' | 'glossary'): void {
    this.store.setModalOpen(mode);

    if (mode === 'folio') {
      const save = this.store.getSave();
      const allDone = save.completedNodes.length >= HISTORICAL_NODES.length;
      this.folioEyebrow.textContent = `Public-History Exhibition Catalog · ${save.completedNodes.length} of ${HISTORICAL_NODES.length} Preserved`;
      this.folioTitle.textContent = "Curator's Folio";

      const completionBanner = allDone
        ? `<div class="completion-banner">
            <div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:var(--brass-bright);font-weight:700;">Exhibition Complete · Master Curator</div>
            <h3 style="margin:4px 0 6px;font-size:21px;">Archives of Resilience Preserved</h3>
            <p style="margin:0;font-size:14.5px;line-height:1.45;">
              You have cataloged all six primary source archives—connecting West African hydrological rice science, Middle Passage solidarity, Gullah Geechee living craft, self-liberated Maroon communities, and coded freedom networks.
            </p>
          </div>`
        : '';

      const cardsHtml = HISTORICAL_NODES.map((node) => {
        const preserved = this.store.isCompleted(node.id);
        const unlocked = this.store.isUnlocked(node.id);
        return `
          <div class="folio-card ${preserved ? '' : 'locked'}">
            <div class="folio-card-head">
              <img src="${node.spritePath}" alt="${node.title}" />
              <div>
                <div class="catalog-tag">${node.catalogNumber} · ${node.years}</div>
                <div style="font-weight:700;font-size:15px;color:var(--indigo-deep);line-height:1.2;">${node.title}</div>
              </div>
            </div>
            <div style="font-size:13.5px;line-height:1.42;color:var(--ink-primary);">
              ${
                preserved
                  ? node.preservationNote
                  : unlocked
                    ? 'Ready for primary-source investigation on the Crisis Timeline Map.'
                    : 'Locked — investigate earlier connected archives to unlock.'
              }
            </div>
            ${
              preserved
                ? `<div style="font-size:12.5px;color:var(--indigo-mid);border-top:1px solid rgba(125,91,31,0.28);padding-top:6px;">
                    <strong>Curator Skill:</strong> ${node.realWorldConnection}
                  </div>`
                : ''
            }
          </div>
        `;
      }).join('');

      this.folioBody.innerHTML = `${completionBanner}<div class="folio-grid">${cardsHtml}</div>`;
    } else {
      this.folioEyebrow.textContent = 'Accessible K–12 Vocabulary Reference';
      this.folioTitle.textContent = 'Exhibition Glossary';

      const termsHtml = Object.values(VOCAB_GLOSSARY)
        .map(
          (term) => `
          <div class="folio-card">
            <div style="font-weight:700;font-size:16px;color:var(--indigo-deep);">${term.term}</div>
            <div style="font-size:14px;line-height:1.45;">${term.definition}</div>
            <div style="font-size:12.5px;color:var(--indigo-mid);border-top:1px solid rgba(125,91,31,0.25);padding-top:5px;">
              <strong>Real-World Link:</strong> ${term.realWorldLink}
            </div>
          </div>
        `
        )
        .join('');

      this.folioBody.innerHTML = `<div class="folio-grid">${termsHtml}</div>`;
    }

    this.folioModal.classList.remove('hidden');
  }

  private closeFolioModal(): void {
    this.folioModal.classList.add('hidden');
    this.store.setModalOpen('none');
  }
}
