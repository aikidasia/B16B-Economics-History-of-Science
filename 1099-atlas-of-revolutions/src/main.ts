import { createAudio } from '@pillowfort/web-kit/audio';
import {
  deleteState,
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { AtlasCanvasRenderer, type LinkChain, type LinkNodePoint } from './canvasVfx';
import { ERAS, MATRIX_ROWS, TUTORIAL_STEPS, VOCABULARY } from './data';
import type {
  EraId,
  EvidenceCard,
  MatrixRowDef,
  PolicyOption,
  ResearchBuff,
  RowId,
  SavedAtlasState,
} from './types';

const SAVE_KEY = 'atlas_revolutions_save_v1';

const DEFAULT_SAVE: SavedAtlasState = {
  schemaVersion: 1,
  activeRowIndex: 0,
  lockedRows: [],
  selectedByRow: {},
  buffs: [],
  meters: { literacy: 40, labor: 45, trust: 45 },
  score: 0,
  frictionCount: 0,
  tutorialDone: false,
  seenWizards: [],
  highScore: 0,
};

function clampMeter(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderRichText(text: string): string {
  const escaped = escapeHtml(text);
  return escaped.replace(/\{([^}]+)\}/g, (_match, rawTerm: string) => {
    const key = rawTerm.toLowerCase();
    if (!VOCABULARY[key]) return rawTerm;
    return `<span class="vocab-term" tabindex="0" role="button" data-vocab="${escapeHtml(key)}">${escapeHtml(rawTerm)}</span>`;
  });
}

class AtlasOfRevolutionsGame {
  private renderer: AtlasCanvasRenderer;
  private audio = createAudio({
    bgmVolume: 0.36,
    sfxVolume: 0.72,
    muteStorageKey: 'atlas_revolutions_mute',
  });
  private audioLoaded = false;
  private audioUnlocked = false;

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private state: SavedAtlasState = structuredClone(DEFAULT_SAVE);
  private mobileFocusedEra: EraId = 'print';
  private focusedEraIndex = 0;
  private tutorialStepIndex = -1;
  private hintedCardIds = new Set<string>();
  private hintUsedRows = new Set<RowId>();
  private frictionCardIds = new Set<string>();
  private paused = false;
  private rafId = 0;
  private lastTs = 0;
  private toastTimer: number | null = null;
  private unsubscribeAutoSave: (() => void) | null = null;

  // DOM refs
  private uiRoot = document.getElementById('ui-root') as HTMLElement;
  private titleScreen = document.getElementById('title-screen') as HTMLElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnContinue = document.getElementById('btn-continue') as HTMLButtonElement;
  private tutorialBanner = document.getElementById('tutorial-banner') as HTMLElement;
  private tutorialKicker = document.getElementById('tutorial-kicker') as HTMLElement;
  private tutorialText = document.getElementById('tutorial-text') as HTMLElement;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private hudRowPill = document.getElementById('hud-row-pill') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;
  private valLiteracy = document.getElementById('val-literacy') as HTMLElement;
  private barLiteracy = document.getElementById('bar-literacy') as HTMLElement;
  private valLabor = document.getElementById('val-labor') as HTMLElement;
  private barLabor = document.getElementById('bar-labor') as HTMLElement;
  private valTrust = document.getElementById('val-trust') as HTMLElement;
  private barTrust = document.getElementById('bar-trust') as HTMLElement;
  private thesisTag = document.getElementById('thesis-tag') as HTMLElement;
  private thesisPrompt = document.getElementById('thesis-prompt') as HTMLElement;
  private buffPills = document.getElementById('buff-pills') as HTMLElement;
  private btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
  private btnVerify = document.getElementById('btn-verify') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnTutorial = document.getElementById('btn-tutorial') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private mobileEraTabs = document.getElementById('mobile-era-tabs') as HTMLElement;
  private matrixScroll = document.getElementById('matrix-scroll') as HTMLElement;
  private matrixGrid = document.getElementById('matrix-grid') as HTMLElement;

  private modalBackdrop = document.getElementById('modal-backdrop') as HTMLElement;
  private modalCard = document.getElementById('modal-card') as HTMLElement;
  private modalKicker = document.getElementById('modal-kicker') as HTMLElement;
  private modalTitle = document.getElementById('modal-title') as HTMLElement;
  private modalBody = document.getElementById('modal-body') as HTMLElement;
  private modalExtra = document.getElementById('modal-extra') as HTMLElement;
  private modalFooter = document.getElementById('modal-footer') as HTMLElement;

  private vocabPopover = document.getElementById('vocab-popover') as HTMLElement;
  private vocabPopWord = document.getElementById('vocab-pop-word') as HTMLElement;
  private vocabPopDef = document.getElementById('vocab-pop-def') as HTMLElement;
  private vocabPopExample = document.getElementById('vocab-pop-example') as HTMLElement;
  private vocabPopClose = document.getElementById('vocab-pop-close') as HTMLButtonElement;
  private toastBanner = document.getElementById('toast-banner') as HTMLElement;

  constructor() {
    const bgCanvas = document.getElementById('atlas-canvas') as HTMLCanvasElement;
    const vfxCanvas = document.getElementById('vfx-canvas') as HTMLCanvasElement;
    this.renderer = new AtlasCanvasRenderer(bgCanvas, vfxCanvas);

    this.bindEvents();
    this.registerWindowHandle();
    this.initAsync();
    this.startLoop();
  }

  private async initAsync(): Promise<void> {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors in headless environments
    }

    const loaded = await loadState<Partial<SavedAtlasState>>(SAVE_KEY, {});
    if (loaded && typeof loaded === 'object' && Array.isArray(loaded.lockedRows)) {
      this.state = {
        ...structuredClone(DEFAULT_SAVE),
        ...loaded,
        meters: {
          literacy: clampMeter(loaded.meters?.literacy ?? DEFAULT_SAVE.meters.literacy),
          labor: clampMeter(loaded.meters?.labor ?? DEFAULT_SAVE.meters.labor),
          trust: clampMeter(loaded.meters?.trust ?? DEFAULT_SAVE.meters.trust),
        },
        activeRowIndex: Math.max(
          0,
          Math.min(MATRIX_ROWS.length - 1, Number(loaded.activeRowIndex) || 0)
        ),
        score: Number.isFinite(loaded.score) ? Number(loaded.score) : 0,
        highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0,
      };
      if (this.state.lockedRows.length > 0 && this.state.lockedRows.length < MATRIX_ROWS.length) {
        this.btnContinue.style.display = 'inline-flex';
      }
    }

    this.updateMuteLabel();
    this.renderAll();

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({ [SAVE_KEY]: this.state }),
      { intervalMs: 12000 }
    );
  }

  private async ensureAudioReady(): Promise<void> {
    if (!this.audioUnlocked) {
      this.audioUnlocked = true;
      try {
        await this.audio.unlock();
      } catch {
        // Ignore unlock errors on restricted devices
      }
    }
    if (!this.audioLoaded) {
      this.audioLoaded = true;
      await this.audio.load({
        bgm: 'assets/audio/atlas_ambient.mp3',
        select: 'assets/audio/sfx_select.wav',
        harmony: 'assets/audio/sfx_link_harmony.wav',
        friction: 'assets/audio/sfx_friction.wav',
        stabilize: 'assets/audio/sfx_stabilize.wav',
        page: 'assets/audio/sfx_page.wav',
        victory: 'assets/audio/sfx_victory.wav',
      });
      if (!this.audio.isMuted()) {
        this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
  }

  private playSfx(key: string): void {
    if (!this.audioLoaded || this.audio.isMuted()) return;
    this.audio.playSfx(key, { minGapMs: 50 });
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.renderer.resize();
      this.recomputeChains();
    });

    this.matrixScroll.addEventListener('scroll', () => {
      this.recomputeChains();
      this.hideVocabPopover();
    });

    this.btnStart.addEventListener('click', () => {
      void this.startNewGame();
    });

    this.btnContinue.addEventListener('click', () => {
      void this.continueGame();
    });

    this.btnVerify.addEventListener('click', () => {
      void this.ensureAudioReady();
      this.verifyActiveRow();
    });

    this.btnHint.addEventListener('click', () => {
      void this.ensureAudioReady();
      this.usePatternCompass();
    });

    this.btnGlossary.addEventListener('click', () => {
      void this.ensureAudioReady();
      this.playSfx('page');
      this.openGlossaryModal();
    });

    this.btnTutorial.addEventListener('click', () => {
      void this.ensureAudioReady();
      this.playSfx('page');
      this.openTutorialStep(0);
    });

    this.btnMute.addEventListener('click', () => {
      void this.ensureAudioReady().then(() => {
        this.audio.toggleMute();
        if (!this.audio.isMuted()) {
          this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 300 });
        }
        this.updateMuteLabel();
      });
    });

    this.btnTutSkip.addEventListener('click', () => {
      void this.ensureAudioReady();
      this.playSfx('select');
      this.closeTutorialBanner();
    });

    this.btnTutNext.addEventListener('click', () => {
      void this.ensureAudioReady();
      this.playSfx('select');
      if (this.tutorialStepIndex >= TUTORIAL_STEPS.length - 1) {
        this.closeTutorialBanner();
        this.showToast('Select 1 card in each of the 4 era columns!');
      } else {
        this.openTutorialStep(this.tutorialStepIndex + 1);
      }
    });

    this.vocabPopClose.addEventListener('click', () => this.hideVocabPopover());

    // Delegated click handler for inline vocabulary terms
    document.addEventListener('click', (ev) => {
      const target = ev.target as HTMLElement | null;
      if (!target) return;
      const vocabEl = target.closest('.vocab-term') as HTMLElement | null;
      if (vocabEl) {
        ev.stopPropagation();
        void this.ensureAudioReady();
        this.playSfx('page');
        const key = vocabEl.dataset.vocab;
        if (key) this.showVocabPopover(key, vocabEl);
        return;
      }
      if (!target.closest('#vocab-popover')) {
        this.hideVocabPopover();
      }
    });

    // Keyboard shortcuts (Arrows/WASD select across eras & cards; Space/Enter activates; Escape closes popover)
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        if (!this.vocabPopover.classList.contains('hidden')) {
          this.hideVocabPopover();
        }
        return;
      }
      if (this.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        void this.startNewGame();
        return;
      }
      if (this.screen !== 'playing' || !this.modalBackdrop.classList.contains('hidden')) {
        return;
      }

      const row = this.getActiveRow();
      if (this.isRowLocked(row.id)) return;

      if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
        ev.preventDefault();
        this.focusedEraIndex = (this.focusedEraIndex + 1) % ERAS.length;
        this.mobileFocusedEra = ERAS[this.focusedEraIndex].id;
        const cards = row.cardsByEra[this.mobileFocusedEra];
        if (!this.state.selectedByRow[row.id]?.[this.mobileFocusedEra] && cards[0]) {
          this.selectCard(row.id, this.mobileFocusedEra, cards[0].id);
        } else {
          this.renderAll();
        }
      } else if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
        ev.preventDefault();
        this.focusedEraIndex = (this.focusedEraIndex + ERAS.length - 1) % ERAS.length;
        this.mobileFocusedEra = ERAS[this.focusedEraIndex].id;
        const cards = row.cardsByEra[this.mobileFocusedEra];
        if (!this.state.selectedByRow[row.id]?.[this.mobileFocusedEra] && cards[0]) {
          this.selectCard(row.id, this.mobileFocusedEra, cards[0].id);
        } else {
          this.renderAll();
        }
      } else if (
        ev.key === 'ArrowUp' ||
        ev.key === 'ArrowDown' ||
        ev.key === 'w' ||
        ev.key === 'W' ||
        ev.key === 's' ||
        ev.key === 'S' ||
        ev.key === ' '
      ) {
        ev.preventDefault();
        const eraId = ERAS[this.focusedEraIndex].id;
        const cards = row.cardsByEra[eraId];
        const currentId = this.state.selectedByRow[row.id]?.[eraId];
        const idx = cards.findIndex((c) => c.id === currentId);
        const nextCard = cards[(idx + 1) % cards.length];
        if (nextCard) {
          this.selectCard(row.id, eraId, nextCard.id);
        }
      } else if (ev.key === 'Enter') {
        const picks = this.state.selectedByRow[row.id] || {};
        if (ERAS.every((e) => Boolean(picks[e.id]))) {
          ev.preventDefault();
          this.verifyActiveRow();
        }
      }
    });

    window.addEventListener('beforeunload', () => {
      if (this.unsubscribeAutoSave) this.unsubscribeAutoSave();
    });
  }

  private async startNewGame(): Promise<void> {
    await this.ensureAudioReady();
    this.playSfx('select');
    const preservedHigh = Math.max(this.state.highScore, this.state.score);
    this.state = {
      ...structuredClone(DEFAULT_SAVE),
      highScore: preservedHigh,
    };
    this.hintedCardIds.clear();
    this.hintUsedRows.clear();
    this.frictionCardIds.clear();
    this.mobileFocusedEra = 'print';
    this.focusedEraIndex = 0;
    await deleteState(SAVE_KEY);

    this.screen = 'playing';
    this.titleScreen.classList.add('hidden');
    this.uiRoot.classList.remove('ui-hidden');
    this.renderAll();

    // Launch non-overlapping interactive introductory tutorial dock
    this.openTutorialStep(0);
  }

  private async continueGame(): Promise<void> {
    await this.ensureAudioReady();
    this.playSfx('select');
    this.screen = 'playing';
    this.titleScreen.classList.add('hidden');
    this.uiRoot.classList.remove('ui-hidden');
    this.renderAll();
    this.showToast('Welcome back, Macro-Historian!');
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Muted' : 'Sound On';
  }

  private getActiveRow(): MatrixRowDef {
    return MATRIX_ROWS[Math.min(this.state.activeRowIndex, MATRIX_ROWS.length - 1)];
  }

  private isRowLocked(rowId: RowId): boolean {
    return this.state.lockedRows.includes(rowId);
  }

  private renderAll(): void {
    this.renderHud();
    this.renderThesisBar();
    this.renderMobileEraTabs();
    this.renderMatrix();
    this.syncWindowGameState();
    requestAnimationFrame(() => this.recomputeChains());
  }

  private renderHud(): void {
    const lockedCount = this.state.lockedRows.length;
    const displayRow = Math.min(lockedCount + 1, MATRIX_ROWS.length);
    this.hudRowPill.textContent =
      lockedCount >= MATRIX_ROWS.length
        ? 'Atlas Complete'
        : `Row ${displayRow} / ${MATRIX_ROWS.length}`;

    this.hudScore.textContent = `Insight: ${this.state.score}`;

    this.valLiteracy.textContent = `${this.state.meters.literacy}%`;
    this.barLiteracy.style.width = `${this.state.meters.literacy}%`;
    this.valLabor.textContent = `${this.state.meters.labor}%`;
    this.barLabor.style.width = `${this.state.meters.labor}%`;
    this.valTrust.textContent = `${this.state.meters.trust}%`;
    this.barTrust.style.width = `${this.state.meters.trust}%`;
  }

  private renderThesisBar(): void {
    const row = this.getActiveRow();
    const allLocked = this.state.lockedRows.length >= MATRIX_ROWS.length;

    if (allLocked) {
      this.thesisTag.textContent = 'Atlas Synthesis Complete';
      this.thesisPrompt.innerHTML =
        'All four comparative revolutions are linked in glowing harmony! Review your matrix or start a fresh investigation.';
      this.btnVerify.textContent = 'View Atlas Report';
      this.btnVerify.disabled = false;
      this.btnVerify.onclick = () => this.openVictoryModal();
      this.btnHint.style.display = 'none';
    } else {
      this.thesisTag.textContent = `Comparative Lens ${row.index + 1} — ${row.title}`;
      this.thesisPrompt.innerHTML = renderRichText(row.thesisPrompt);

      const picks = this.state.selectedByRow[row.id] || {};
      const pickCount = ERAS.filter((e) => Boolean(picks[e.id])).length;
      this.btnVerify.textContent =
        pickCount === 4 ? 'Lock Pattern Link (4/4)' : `Lock Pattern (${pickCount}/4)`;
      this.btnVerify.disabled = pickCount < 4;
      this.btnVerify.onclick = null; // Handled by main listener

      const hasCompass = this.state.buffs.includes('pattern_compass');
      if (hasCompass && !this.hintUsedRows.has(row.id)) {
        this.btnHint.style.display = 'inline-flex';
      } else {
        this.btnHint.style.display = 'none';
      }
    }

    // Active permanent research buffs
    this.buffPills.innerHTML = '';
    for (const r of MATRIX_ROWS) {
      if (this.state.buffs.includes(r.rewardBuff.id)) {
        const pill = document.createElement('span');
        pill.className = 'buff-pill';
        pill.textContent = `★ ${r.rewardBuff.name}`;
        pill.title = r.rewardBuff.shortDesc;
        this.buffPills.appendChild(pill);
      }
    }
  }

  private renderMobileEraTabs(): void {
    const row = this.getActiveRow();
    const picks = this.state.selectedByRow[row.id] || {};
    this.mobileEraTabs.innerHTML = '';

    for (const era of ERAS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'era-tab-btn';
      if (this.mobileFocusedEra === era.id) btn.classList.add('active');
      if (picks[era.id] || this.isRowLocked(row.id)) btn.classList.add('has-pick');
      btn.textContent = era.shortName;
      btn.addEventListener('click', () => {
        void this.ensureAudioReady();
        this.playSfx('select');
        this.mobileFocusedEra = era.id;
        this.renderAll();
      });
      this.mobileEraTabs.appendChild(btn);
    }
  }

  private renderMatrix(): void {
    this.matrixGrid.innerHTML = '';

    // Top-left corner
    const corner = document.createElement('div');
    corner.className = 'matrix-corner';
    corner.innerHTML = '<span>Comparative<br/>Lens</span>';
    this.matrixGrid.appendChild(corner);

    // 4 Era Column Headers
    for (const era of ERAS) {
      const hdr = document.createElement('div');
      hdr.className = 'era-header';
      hdr.dataset.era = era.id;
      if (this.mobileFocusedEra === era.id) hdr.classList.add('mobile-focused');
      hdr.innerHTML = `
        <img src="${era.icon}" alt="${escapeHtml(era.name)}" />
        <div class="era-header-info">
          <div class="era-header-name">${escapeHtml(era.name)}</div>
          <div class="era-header-span">${escapeHtml(era.span)}</div>
        </div>
      `;
      this.matrixGrid.appendChild(hdr);
    }

    const hasForesight = this.state.buffs.includes('civic_foresight');

    // 4 Comparative Rows
    for (const row of MATRIX_ROWS) {
      const locked = this.isRowLocked(row.id);
      const isActive = !locked && row.index === this.state.activeRowIndex;
      const isUpcoming = !locked && row.index > this.state.activeRowIndex;

      // Row Label Cell
      const rowLabel = document.createElement('div');
      rowLabel.className = 'row-label';
      if (isActive) rowLabel.classList.add('is-active');
      if (locked) rowLabel.classList.add('is-locked');
      rowLabel.innerHTML = `
        <div>
          <div class="row-num">Row ${row.index + 1}</div>
          <div class="row-name">${escapeHtml(row.title)}</div>
        </div>
        <div class="row-status">${
          locked ? '★ Locked' : isActive ? '● Active' : 'Upcoming'
        }</div>
      `;
      this.matrixGrid.appendChild(rowLabel);

      // 4 Era Cells for this row
      for (const era of ERAS) {
        const cell = document.createElement('div');
        cell.className = 'matrix-cell';
        cell.dataset.row = row.id;
        cell.dataset.era = era.id;
        if (this.mobileFocusedEra === era.id) cell.classList.add('mobile-focused');
        if (isActive) cell.classList.add('is-active-row');
        if (locked) cell.classList.add('is-locked-row');

        const cards = row.cardsByEra[era.id];
        if (locked) {
          const matchedCard = cards.find((c) => c.isMatch) || cards[0];
          const el = this.createCardElement(row, matchedCard, true, false, hasForesight);
          cell.appendChild(el);
        } else if (isActive) {
          const pickedId = this.state.selectedByRow[row.id]?.[era.id];
          for (const card of cards) {
            const selected = pickedId === card.id;
            const el = this.createCardElement(row, card, false, selected, hasForesight);
            cell.appendChild(el);
          }
        } else if (isUpcoming) {
          const placeholder = document.createElement('div');
          placeholder.className = 'upcoming-card';
          placeholder.textContent = `Unlocks after Row ${row.index}`;
          cell.appendChild(placeholder);
        }

        this.matrixGrid.appendChild(cell);
      }
    }
  }

  private createCardElement(
    row: MatrixRowDef,
    card: EvidenceCard,
    isLocked: boolean,
    isSelected: boolean,
    showImpactPreview: boolean
  ): HTMLElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'evidence-card';
    btn.dataset.cardId = card.id;
    btn.dataset.rowId = row.id;
    btn.dataset.eraId = card.eraId;

    if (isLocked) btn.classList.add('locked-card');
    if (isSelected) btn.classList.add('selected');
    if (this.hintedCardIds.has(card.id)) btn.classList.add('hinted');
    if (this.frictionCardIds.has(card.id)) btn.classList.add('friction');

    const badgeText = isLocked
      ? 'Linked'
      : isSelected
        ? 'Selected'
        : this.hintedCardIds.has(card.id)
          ? 'Compass Clue'
          : '';

    btn.innerHTML = `
      <div class="card-title">
        <span>${escapeHtml(card.title)}</span>
        ${badgeText ? `<span class="card-badge">${badgeText}</span>` : ''}
      </div>
      <div class="card-desc">${renderRichText(card.description)}</div>
      ${
        showImpactPreview && !isLocked
          ? `<div class="card-preview-impact">Impact: ${escapeHtml(card.impactHint)}</div>`
          : ''
      }
    `;

    if (!isLocked) {
      btn.addEventListener('click', (ev) => {
        const target = ev.target as HTMLElement | null;
        if (target?.closest('.vocab-term')) return;
        void this.ensureAudioReady();
        this.selectCard(row.id, card.eraId, card.id);
      });
    }

    return btn;
  }

  private selectCard(rowId: RowId, eraId: EraId, cardId: string): void {
    this.playSfx('select');
    this.frictionCardIds.clear();
    if (!this.state.selectedByRow[rowId]) {
      this.state.selectedByRow[rowId] = {};
    }
    this.state.selectedByRow[rowId]![eraId] = cardId;
    this.renderAll();

    // On portrait mobile, gently guide to next unselected era
    if (window.innerWidth <= 700) {
      const picks = this.state.selectedByRow[rowId] || {};
      const nextEra = ERAS.find((e) => !picks[e.id]);
      if (nextEra) {
        this.mobileFocusedEra = nextEra.id;
        this.renderAll();
      }
    }
  }

  private usePatternCompass(): void {
    const row = this.getActiveRow();
    if (this.hintUsedRows.has(row.id)) return;
    const picks = this.state.selectedByRow[row.id] || {};
    // Find an era that isn't already picking its matching card
    for (const era of ERAS) {
      const matchCard = row.cardsByEra[era.id].find((c) => c.isMatch);
      if (matchCard && picks[era.id] !== matchCard.id) {
        this.hintUsedRows.add(row.id);
        this.hintedCardIds.add(matchCard.id);
        this.selectCard(row.id, era.id, matchCard.id);
        this.playSfx('stabilize');
        this.showToast(`Pattern Compass spotlighted: "${matchCard.title}"`);
        return;
      }
    }
    this.showToast('All four selected cards already align—click Lock Pattern Link!');
  }

  private verifyActiveRow(): void {
    const row = this.getActiveRow();
    const picks = this.state.selectedByRow[row.id] || {};
    const selectedCards: EvidenceCard[] = [];

    for (const era of ERAS) {
      const id = picks[era.id];
      const found = row.cardsByEra[era.id].find((c) => c.id === id);
      if (!found) return;
      selectedCards.push(found);
    }

    const mismatched = selectedCards.filter((c) => !c.isMatch);
    if (mismatched.length === 0) {
      this.handleRowHarmony(row);
    } else {
      this.handleRowFriction(row, mismatched);
    }
  }

  private handleRowHarmony(row: MatrixRowDef): void {
    this.playSfx('harmony');
    if (!this.state.lockedRows.includes(row.id)) {
      this.state.lockedRows.push(row.id);
    }

    const insightMult = this.state.buffs.includes('archival_lens') ? 1.25 : 1.0;
    const meterMult = this.state.buffs.includes('civic_foresight') ? 1.5 : 1.0;

    const earnedInsight = Math.round(200 * insightMult);
    this.state.score += earnedInsight;
    this.state.highScore = Math.max(this.state.highScore, this.state.score);

    this.state.meters.literacy = clampMeter(this.state.meters.literacy + 6 * meterMult);
    this.state.meters.labor = clampMeter(this.state.meters.labor + 5 * meterMult);
    this.state.meters.trust = clampMeter(this.state.meters.trust + 6 * meterMult);

    this.renderAll();

    // Burst golden sparks across the 4 locked nodes
    const pts = this.getRowAnchorPoints(row.id);
    this.renderer.spawnHarmonyBurst(pts);
    this.showToast(`Pattern Locked! +${earnedInsight} Insight`);

    void saveState(SAVE_KEY, this.state);

    // Open Institutional Stabilization Policy modal (with automatic wizard intro if first time)
    setTimeout(() => {
      this.openStabilizationModal(row);
    }, 450);
  }

  private handleRowFriction(row: MatrixRowDef, mismatched: EvidenceCard[]): void {
    this.playSfx('friction');
    this.state.frictionCount += 1;
    const trustPenalty = this.state.buffs.includes('pattern_compass') ? 3 : 6;
    this.state.meters.trust = clampMeter(this.state.meters.trust - trustPenalty);

    this.frictionCardIds.clear();
    for (const m of mismatched) {
      this.frictionCardIds.add(m.id);
    }
    this.renderAll();

    const pts = this.getRowAnchorPoints(row.id);
    this.renderer.spawnFrictionBurst(pts);
    this.recomputeChains(true);

    // Focus the first mismatched card in a Public Debate event
    const leadMismatch = mismatched[0];
    setTimeout(() => {
      this.openDebateModal(leadMismatch, mismatched.length);
    }, 320);
  }

  private openDebateModal(card: EvidenceCard, totalMismatches: number): void {
    const firstTime = !this.state.seenWizards.includes('debate_intro');
    if (firstTime) {
      this.state.seenWizards.push('debate_intro');
    }

    this.modalCard.classList.add('debate-card');
    this.modalKicker.textContent = firstTime
      ? 'New System: Historical Friction & Public Debate'
      : 'Historical Friction — Public Debate';
    this.modalTitle.textContent = `Conflict in "${card.title}"`;

    const introNote = firstTime
      ? '<p style="margin-bottom:8px; color:#ffe28a;"><strong>How Friction Works:</strong> Linking a conflicting policy or mismatched driver sparks a real-world historical debate. Resolve the tension below to restore Civic Trust and get a clue!</p>'
      : '';

    this.modalBody.innerHTML = `${introNote}<p>${escapeHtml(
      card.mismatchReason || 'This historical card conflicts with the recurring cross-era pattern.'
    )}</p>${
      totalMismatches > 1
        ? `<p style="margin-top:6px; font-size:13px; color:#ffb9ad;">Note: ${totalMismatches} columns currently conflict with the pattern.</p>`
        : ''
    }`;

    const voicesHtml =
      card.debateSpeakerA && card.debateSpeakerB
        ? `
      <div class="debate-voices">
        <div class="voice-box">
          <div class="voice-speaker">${escapeHtml(card.debateSpeakerA.role)}</div>
          <div class="voice-quote">“${escapeHtml(card.debateSpeakerA.quote)}”</div>
        </div>
        <div class="voice-box">
          <div class="voice-speaker">${escapeHtml(card.debateSpeakerB.role)}</div>
          <div class="voice-quote">“${escapeHtml(card.debateSpeakerB.quote)}”</div>
        </div>
      </div>`
        : '';

    this.modalExtra.innerHTML = `${voicesHtml}<div class="policy-choices" id="debate-choices"></div>`;
    const choicesBox = this.modalExtra.querySelector('#debate-choices') as HTMLElement;

    const resolutions = card.debateResolutions || [
      {
        title: 'Re-examine the Historical Pattern',
        description: 'Step back and compare how all four eras solved the same core challenge.',
        clue: 'Try selecting the alternate card in this era column.',
        trustDelta: 3,
      },
    ];

    for (const res of resolutions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'policy-btn';
      btn.innerHTML = `
        <div class="policy-btn-title">${escapeHtml(res.title)}</div>
        <div class="policy-btn-desc">${escapeHtml(res.description)}</div>
        <div class="policy-btn-meta">Restores +${res.trustDelta}% Civic Trust & reveals clue</div>
      `;
      btn.addEventListener('click', () => {
        this.playSfx('select');
        this.state.meters.trust = clampMeter(this.state.meters.trust + res.trustDelta);
        this.closeModal();
        this.renderAll();
        this.showToast(`Clue: ${res.clue}`);
      });
      choicesBox.appendChild(btn);
    }

    this.modalFooter.innerHTML = '';
    this.openModal();
  }

  private openStabilizationModal(row: MatrixRowDef): void {
    const firstTime = !this.state.seenWizards.includes('policy_intro');
    if (firstTime) {
      this.state.seenWizards.push('policy_intro');
    }

    this.modalCard.classList.remove('debate-card');
    this.modalKicker.textContent = firstTime
      ? 'New System: Civic Policy Workbench & Research Buffs'
      : `Row ${row.index + 1} Locked — Institutional Stabilization`;
    this.modalTitle.textContent = row.stabilizationTitle;

    const wizardTip = firstTime
      ? '<p style="margin-bottom:8px; color:#ffe28a;"><strong>Real-World Connection:</strong> After uncovering a pattern, macro-historians test how civic policies stabilize disrupted communities. Your choice updates Literacy, Labor Stability, and Civic Trust—and unlocks a permanent Research Buff!</p>'
      : '';

    this.modalBody.innerHTML = `
      ${wizardTip}
      <p style="margin-bottom:8px;">${renderRichText(row.harmonySummary)}</p>
      <p>${renderRichText(row.stabilizationPrompt)}</p>
    `;

    this.modalExtra.innerHTML = '<div class="policy-choices" id="policy-choices"></div>';
    const box = this.modalExtra.querySelector('#policy-choices') as HTMLElement;

    for (const pol of row.policies) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'policy-btn';
      const fmt = (n: number, label: string) =>
        `${n >= 0 ? '+' : ''}${n}% ${label}`;
      btn.innerHTML = `
        <div class="policy-btn-title">${escapeHtml(pol.title)}</div>
        <div class="policy-btn-desc">${renderRichText(pol.description)}</div>
        <div class="policy-btn-desc" style="margin-top:4px; color:#c8d8e8; font-size:12.5px;">${escapeHtml(pol.realWorldLink)}</div>
        <div class="policy-btn-meta">${fmt(pol.literacyDelta, 'Literacy')} · ${fmt(pol.laborDelta, 'Labor')} · ${fmt(pol.trustDelta, 'Civic Trust')} · +${pol.insightBonus} Insight</div>
      `;
      btn.addEventListener('click', () => {
        this.applyPolicy(row, pol);
      });
      box.appendChild(btn);
    }

    this.modalFooter.innerHTML = '';
    this.openModal();
  }

  private applyPolicy(row: MatrixRowDef, pol: PolicyOption): void {
    this.playSfx('stabilize');
    const meterMult = this.state.buffs.includes('civic_foresight') ? 1.5 : 1.0;

    this.state.meters.literacy = clampMeter(
      this.state.meters.literacy + pol.literacyDelta * meterMult
    );
    this.state.meters.labor = clampMeter(
      this.state.meters.labor + pol.laborDelta * meterMult
    );
    this.state.meters.trust = clampMeter(
      this.state.meters.trust + pol.trustDelta * meterMult
    );
    this.state.score += pol.insightBonus;
    this.state.highScore = Math.max(this.state.highScore, this.state.score);

    const newBuff: ResearchBuff = row.rewardBuff;
    const isNewBuff = !this.state.buffs.includes(newBuff.id);
    if (isNewBuff) {
      this.state.buffs.push(newBuff.id);
    }

    if (this.state.activeRowIndex < MATRIX_ROWS.length - 1) {
      this.state.activeRowIndex += 1;
    }

    void saveState(SAVE_KEY, this.state);
    this.closeModal();
    this.renderAll();

    if (this.state.lockedRows.length >= MATRIX_ROWS.length) {
      this.screen = 'gameover';
      this.playSfx('victory');
      this.syncWindowGameState();
      setTimeout(() => this.openVictoryModal(), 360);
    } else if (isNewBuff) {
      this.openBuffWizardModal(newBuff);
    }
  }

  private openBuffWizardModal(buff: ResearchBuff): void {
    this.modalCard.classList.remove('debate-card');
    this.modalKicker.textContent = 'Permanent Research Buff Unlocked';
    this.modalTitle.textContent = `★ ${buff.name}`;
    this.modalBody.innerHTML = `<p>${escapeHtml(buff.wizardExplanation)}</p>`;
    this.modalExtra.innerHTML = '';
    this.modalFooter.innerHTML = '';

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'btn-primary';
    okBtn.textContent = `Continue to Row ${this.state.activeRowIndex + 1}`;
    okBtn.addEventListener('click', () => {
      this.playSfx('select');
      this.closeModal();
    });
    this.modalFooter.appendChild(okBtn);
    this.openModal();
  }

  private openTutorialStep(stepIndex: number): void {
    const step = TUTORIAL_STEPS[stepIndex];
    if (!step) return;

    this.tutorialStepIndex = stepIndex;
    this.tutorialKicker.textContent = `${step.kicker} — ${step.title}`;
    this.tutorialText.innerHTML = renderRichText(step.body);
    const isLast = stepIndex >= TUTORIAL_STEPS.length - 1;
    this.btnTutNext.textContent = isLast ? 'Got It!' : 'Next Tip';
    this.tutorialBanner.classList.remove('hidden');
    requestAnimationFrame(() => this.recomputeChains());
  }

  private closeTutorialBanner(): void {
    this.tutorialStepIndex = -1;
    this.state.tutorialDone = true;
    this.tutorialBanner.classList.add('hidden');
    void saveState(SAVE_KEY, this.state);
    requestAnimationFrame(() => this.recomputeChains());
  }

  private openGlossaryModal(): void {
    this.modalCard.classList.remove('debate-card');
    this.modalKicker.textContent = 'Accessible K–12 Vocabulary Reference';
    this.modalTitle.textContent = 'Macro-History Glossary';
    this.modalBody.innerHTML =
      '<p>Plain-English definitions of key historical and civic concepts used across all four revolutions.</p>';

    const items = Object.values(VOCABULARY)
      .map(
        (v) => `
      <div class="glossary-item">
        <h4>${escapeHtml(v.term)}</h4>
        <p>${escapeHtml(v.plainDefinition)}</p>
        <p style="margin-top:4px; color:#9ed9c5; font-size:12px;">${escapeHtml(v.realWorldExample)}</p>
      </div>`
      )
      .join('');

    this.modalExtra.innerHTML = `<div class="glossary-grid">${items}</div>`;
    this.modalFooter.innerHTML = '';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-primary';
    closeBtn.textContent = 'Return to Atlas';
    closeBtn.addEventListener('click', () => {
      this.playSfx('select');
      this.closeModal();
    });
    this.modalFooter.appendChild(closeBtn);
    this.openModal();
  }

  private openVictoryModal(): void {
    const avgMeter = Math.round(
      (this.state.meters.literacy + this.state.meters.labor + this.state.meters.trust) / 3
    );
    const rank =
      avgMeter >= 82
        ? 'Grand Macro-Historian'
        : avgMeter >= 68
          ? 'Senior Comparative Scholar'
          : 'Civic Cartographer';

    this.modalCard.classList.remove('debate-card');
    this.modalKicker.textContent = 'Comparative Atlas Completed';
    this.modalTitle.textContent = `Rank: ${rank}`;
    this.modalBody.innerHTML = `
      <p style="margin-bottom:10px;">
        You linked all four recurring patterns across the <strong>Printing Press</strong>,
        <strong>Scientific Revolution</strong>, <strong>Industrial Steam Age</strong>, and
        <strong>Modern Digital Era</strong>!
      </p>
      <p>
        <strong>Core Lesson:</strong> Every technological leap lowers costs and accelerates diffusion,
        creating both new opportunities and real backlash. Lasting progress happens when communities
        build fair civic institutions—libraries, peer review, public schools, labor laws, and digital rights.
      </p>
    `;

    this.modalExtra.innerHTML = `
      <div class="debate-voices">
        <div class="voice-box">
          <div class="voice-speaker">Final Insight Score</div>
          <div class="voice-quote" style="font-style:normal; font-size:20px; font-weight:700; color:#ffe28a;">${this.state.score} pts</div>
        </div>
        <div class="voice-box">
          <div class="voice-speaker">Civic Impact Summary</div>
          <div class="voice-quote" style="font-style:normal;">
            Literacy: ${this.state.meters.literacy}% · Labor: ${this.state.meters.labor}% · Trust: ${this.state.meters.trust}%
          </div>
        </div>
      </div>
    `;

    this.modalFooter.innerHTML = '';

    const reviewBtn = document.createElement('button');
    reviewBtn.type = 'button';
    reviewBtn.className = 'btn-secondary';
    reviewBtn.textContent = 'Inspect Completed Atlas';
    reviewBtn.addEventListener('click', () => {
      this.playSfx('select');
      this.closeModal();
    });
    this.modalFooter.appendChild(reviewBtn);

    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'btn-primary';
    replayBtn.textContent = 'New Investigation';
    replayBtn.addEventListener('click', () => {
      void this.startNewGame();
    });
    this.modalFooter.appendChild(replayBtn);

    this.openModal();
  }

  private openModal(): void {
    this.hideVocabPopover();
    this.uiRoot.classList.add('ui-hidden');
    this.renderer.setChains([]);
    this.modalBackdrop.classList.remove('hidden');
  }

  private closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
    if (this.screen !== 'title') {
      this.uiRoot.classList.remove('ui-hidden');
      requestAnimationFrame(() => this.recomputeChains());
    }
  }

  private showVocabPopover(termKey: string, anchorEl: HTMLElement): void {
    const entry = VOCABULARY[termKey];
    if (!entry) return;

    this.vocabPopWord.textContent = entry.term;
    this.vocabPopDef.textContent = entry.plainDefinition;
    this.vocabPopExample.textContent = entry.realWorldExample;
    this.vocabPopover.classList.remove('hidden');

    const rect = anchorEl.getBoundingClientRect();
    const popW = Math.min(340, window.innerWidth * 0.9);
    const popH = this.vocabPopover.offsetHeight || 150;
    const left = Math.max(
      12,
      Math.min(window.innerWidth - popW - 12, rect.left + rect.width * 0.5 - popW * 0.5)
    );
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow > popH + 16
        ? rect.bottom + 8
        : Math.max(12, rect.top - popH - 8);

    this.vocabPopover.style.left = `${left}px`;
    this.vocabPopover.style.top = `${top}px`;
  }

  private hideVocabPopover(): void {
    this.vocabPopover.classList.add('hidden');
  }

  private showToast(msg: string): void {
    this.toastBanner.textContent = msg;
    this.toastBanner.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('visible');
    }, 3400);
  }

  private getRowAnchorPoints(rowId: RowId): LinkNodePoint[] {
    const pts: LinkNodePoint[] = [];
    const scrollRect = this.matrixScroll.getBoundingClientRect();
    const isLocked = this.isRowLocked(rowId);

    for (const era of ERAS) {
      let cardEl: HTMLElement | null = null;
      if (isLocked) {
        cardEl = this.matrixGrid.querySelector(
          `.evidence-card.locked-card[data-row-id="${rowId}"][data-era-id="${era.id}"]`
        );
      } else {
        const pickedId = this.state.selectedByRow[rowId]?.[era.id];
        if (pickedId) {
          cardEl = this.matrixGrid.querySelector(
            `.evidence-card[data-card-id="${pickedId}"]`
          );
        }
      }
      if (!cardEl) continue;
      const r = cardEl.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      // Only draw lines for cards currently visible inside the scroll area
      if (r.bottom < scrollRect.top || r.top > scrollRect.bottom) continue;
      pts.push({
        x: r.left + r.width * 0.5,
        y: r.top + r.height * 0.5,
        leftX: r.left + 2,
        rightX: r.right - 2,
        color: era.color,
      });
    }
    return pts;
  }

  private recomputeChains(isFriction = false): void {
    if (this.screen === 'title' || window.innerWidth <= 700) {
      this.renderer.setChains([]);
      return;
    }

    const chains: LinkChain[] = [];
    for (const row of MATRIX_ROWS) {
      const pts = this.getRowAnchorPoints(row.id);
      if (pts.length < 2) continue;
      const locked = this.isRowLocked(row.id);
      chains.push({
        points: pts,
        style: locked
          ? 'locked'
          : isFriction && row.index === this.state.activeRowIndex
            ? 'friction'
            : 'preview',
      });
    }
    this.renderer.setChains(chains);
  }

  private startLoop(): void {
    this.lastTs = performance.now();
    const tick = (now: number) => {
      const dt = (now - this.lastTs) / 1000;
      this.lastTs = now;
      if (!this.paused) {
        this.renderer.step(dt);
        this.renderer.render();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private getActiveSelectionCount(): number {
    const row = this.getActiveRow();
    const picks = this.state.selectedByRow[row.id] || {};
    return ERAS.filter((e) => Boolean(picks[e.id])).length;
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: this.state.score,
        lives: 3,
        player: {
          activeRowIndex: this.state.activeRowIndex,
          lockedCount: this.state.lockedRows.length,
          selectedCount: this.getActiveSelectionCount(),
          focusedEra: ERAS[this.focusedEraIndex].id,
          meters: { ...this.state.meters },
          buffs: [...this.state.buffs],
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.renderer.step(dt);
        }
        this.renderer.render();
      },
      pause: () => {
        this.paused = true;
        this.renderer.setPaused(true);
      },
      resume: () => {
        this.paused = false;
        this.renderer.setPaused(false);
      },
    };
  }

  private syncWindowGameState(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.state.score;
    window.game.state.player = {
      activeRowIndex: this.state.activeRowIndex,
      lockedCount: this.state.lockedRows.length,
      selectedCount: this.getActiveSelectionCount(),
      focusedEra: ERAS[this.focusedEraIndex].id,
      meters: { ...this.state.meters },
      buffs: [...this.state.buffs],
    };
  }
}

new AtlasOfRevolutionsGame();
