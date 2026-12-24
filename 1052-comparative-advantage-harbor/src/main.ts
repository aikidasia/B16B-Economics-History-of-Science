import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { HarborAudio } from './audioManager';
import {
  CONCEPT_POPUPS,
  evaluateTrade,
  GLOSSARY_TERMS,
  QUARTERS,
} from './econ';
import { HarborCanvas } from './harborCanvas';
import { drawPPFChart } from './ppfChart';
import type {
  ConceptPopup,
  QuarterConfig,
  SaveData,
  ScreenState,
  Specialization,
  TradeEvaluation,
  TutorialStep,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  highestQuarter: 1,
  tutorialCompleted: false,
  seenConcepts: [],
};

class ComparativeAdvantageGame {
  private harbor: HarborCanvas;
  private audio: HarborAudio;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);

  private screen: ScreenState = 'title';
  private paused = false;
  private quarterIndex = 0;
  private quarterElapsed = 0;
  private triggeredTariffs = new Set<number>();

  private specA: Specialization = 'solo';
  private specB: Specialization = 'solo';
  private rate = 1.5;
  private tariff = 0;

  private shipments = 0;
  private score = 0;
  private pulsePhase = 0;
  private toastTimer = 0;

  private tutorialActive = false;
  private tutorialStepIndex = 0;
  private activeModal: 'concept' | 'glossary' | 'summary' | null = null;
  private evaluation: TradeEvaluation;

  private lastTimestamp = 0;
  private rafId = 0;
  private unsubscribeAutoSave: (() => void) | null = null;

  // DOM refs
  private elTitleOverlay!: HTMLElement;
  private elTitleBest!: HTMLElement;
  private elUiLayer!: HTMLElement;
  private elTopHud!: HTMLElement;
  private elControlDeck!: HTMLElement;
  private elHudQuarter!: HTMLElement;
  private elHudProgressFill!: HTMLElement;
  private elHudShipments!: HTMLElement;
  private elHudScore!: HTMLElement;
  private elHudTariffPill!: HTMLElement;
  private elHudTariffText!: HTMLElement;
  private elBtnMute!: HTMLButtonElement;

  private elPpfA!: HTMLCanvasElement;
  private elPpfB!: HTMLCanvasElement;
  private elOcA!: HTMLElement;
  private elOcB!: HTMLElement;
  private elConsA!: HTMLElement;
  private elConsB!: HTMLElement;
  private elGainA!: HTMLElement;
  private elGainB!: HTMLElement;

  private elRateSlider!: HTMLInputElement;
  private elRateValue!: HTMLElement;
  private elEffectivePay!: HTMLElement;
  private elCorridorWin!: HTMLElement;
  private elCorridorTariff!: HTMLElement;
  private elCorridorMarker!: HTMLElement;
  private elWinRangeLabel!: HTMLElement;
  private elStatusBanner!: HTMLElement;
  private elStatusTitle!: HTMLElement;
  private elStatusHint!: HTMLElement;

  private elTutorialBar!: HTMLElement;
  private elTutStepTag!: HTMLElement;
  private elTutTitle!: HTMLElement;
  private elTutBody!: HTMLElement;
  private elBtnTutNext!: HTMLButtonElement;

  private elTariffToast!: HTMLElement;
  private elConceptModal!: HTMLElement;
  private elGlossaryModal!: HTMLElement;
  private elSummaryModal!: HTMLElement;

  private tutorialSteps: TutorialStep[] = [];

  constructor() {
    const canvas = document.getElementById('harbor-canvas') as HTMLCanvasElement;
    this.harbor = new HarborCanvas(canvas);
    this.audio = new HarborAudio();
    this.evaluation = evaluateTrade(QUARTERS[0], 'solo', 'solo', 1.5, 0);

    this.bindDom();
    this.buildTutorialSteps();
    this.populateGlossary();
    this.bindEvents();
    this.registerWindowHandle();

    this.harbor.onShipmentDelivered = () => this.handleShipmentDelivered();

    void this.boot();
  }

  private async boot(): Promise<void> {
    this.audio.init().catch(() => {});
    try {
      const raw = await loadState<Partial<SaveData>>('harbor_progress', DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.saveData = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
          highestQuarter: Number.isFinite(raw.highestQuarter) ? Number(raw.highestQuarter) : 1,
          seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
        };
      }
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }

    if (this.saveData.highScore > 0) {
      this.elTitleBest.textContent = `Best Prosperity: ${this.saveData.highScore} · Reached Quarter ${this.saveData.highestQuarter}`;
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        harbor_progress: {
          ...this.saveData,
          highScore: Math.max(this.saveData.highScore, this.score),
        },
      }),
      { intervalMs: 12000 }
    );

    try {
      await document.fonts.ready;
    } catch {
      // proceed with fallback fonts if needed
    }

    this.handleResize();
    this.updateUI();
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private bindDom(): void {
    this.elTitleOverlay = document.getElementById('title-overlay')!;
    this.elTitleBest = document.getElementById('title-best')!;
    this.elUiLayer = document.getElementById('ui-layer')!;
    this.elTopHud = document.getElementById('top-hud')!;
    this.elControlDeck = document.getElementById('control-deck')!;
    this.elHudQuarter = document.getElementById('hud-quarter')!;
    this.elHudProgressFill = document.getElementById('hud-progress-fill')!;
    this.elHudShipments = document.getElementById('hud-shipments')!;
    this.elHudScore = document.getElementById('hud-score')!;
    this.elHudTariffPill = document.getElementById('hud-tariff-pill')!;
    this.elHudTariffText = document.getElementById('hud-tariff-text')!;
    this.elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.elPpfA = document.getElementById('ppf-canvas-a') as HTMLCanvasElement;
    this.elPpfB = document.getElementById('ppf-canvas-b') as HTMLCanvasElement;
    this.elOcA = document.getElementById('oc-badge-a')!;
    this.elOcB = document.getElementById('oc-badge-b')!;
    this.elConsA = document.getElementById('cons-a')!;
    this.elConsB = document.getElementById('cons-b')!;
    this.elGainA = document.getElementById('gain-a')!;
    this.elGainB = document.getElementById('gain-b')!;

    this.elRateSlider = document.getElementById('rate-slider') as HTMLInputElement;
    this.elRateValue = document.getElementById('rate-value')!;
    this.elEffectivePay = document.getElementById('effective-pay-badge')!;
    this.elCorridorWin = document.getElementById('corridor-win')!;
    this.elCorridorTariff = document.getElementById('corridor-tariff')!;
    this.elCorridorMarker = document.getElementById('corridor-marker')!;
    this.elWinRangeLabel = document.getElementById('win-range-label')!;
    this.elStatusBanner = document.getElementById('status-banner')!;
    this.elStatusTitle = document.getElementById('status-title')!;
    this.elStatusHint = document.getElementById('status-hint')!;

    this.elTutorialBar = document.getElementById('tutorial-bar')!;
    this.elTutStepTag = document.getElementById('tut-step-tag')!;
    this.elTutTitle = document.getElementById('tut-title')!;
    this.elTutBody = document.getElementById('tut-body')!;
    this.elBtnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;

    this.elTariffToast = document.getElementById('tariff-toast')!;
    this.elConceptModal = document.getElementById('concept-modal')!;
    this.elGlossaryModal = document.getElementById('glossary-modal')!;
    this.elSummaryModal = document.getElementById('summary-modal')!;
  }

  private buildTutorialSteps(): void {
    this.tutorialSteps = [
      {
        id: 'meet_islands',
        title: 'Absolute Advantage Isn’t Everything!',
        body: 'Techhaven can make MORE Laptops (40 vs 10) AND MORE Coffee (40 vs 20) than Beanbay. Yet BOTH islands can end up richer if they specialize and trade!',
        actionHint: 'Next →',
        highlightTarget: 'harbor',
      },
      {
        id: 'opportunity_cost',
        title: 'Compare Opportunity Costs',
        body: 'Look at the twin PPF charts: on Techhaven, 1 💻 costs 1.00 ☕. On Beanbay, 1 💻 costs 2.00 ☕! Techhaven makes Laptops at a LOWER opportunity cost (Comparative Advantage).',
        actionHint: 'Next →',
        highlightTarget: 'ppf',
      },
      {
        id: 'specialize',
        title: 'Specialize Both Islands!',
        body: 'Click "💻 Laptops" on Techhaven and "☕ Coffee" on Beanbay so each island focuses on its Comparative Advantage.',
        actionHint: 'Waiting...',
        highlightTarget: 'spec',
        checkComplete: () => this.specA === 'laptops' && this.specB === 'coffee',
      },
      {
        id: 'terms_of_trade',
        title: 'Set Win-Win Terms of Trade!',
        body: 'Keep the exchange rate inside the green zone (between 1.00 and 2.00 ☕ per Laptop). Watch the gold star climb OUTSIDE both PPF curves as cargo ships sail!',
        actionHint: 'Start Trading!',
        highlightTarget: 'rate',
        checkComplete: () => this.evaluation.canShip,
      },
    ];
  }

  private populateGlossary(): void {
    const list = document.getElementById('glossary-list')!;
    list.innerHTML = '';
    for (const item of GLOSSARY_TERMS) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `
        <div class="glossary-item-head">
          <span class="glossary-term">${item.term}</span>
          <span class="glossary-tag">${item.badge}</span>
        </div>
        <p class="glossary-def">${item.simpleDef}</p>
        <p class="glossary-ex"><strong>In the Harbor:</strong> ${item.harborExample}</p>
        <p class="glossary-ex" style="margin-top:3px;"><strong>Real Life:</strong> ${item.realWorldLink}</p>
      `;
      list.appendChild(div);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.handleResize());
    window.addEventListener('beforeunload', () => this.unsubscribeAutoSave?.());

    document.getElementById('btn-start')!.addEventListener('click', () => {
      this.startGame();
    });

    // Specialization buttons
    document.querySelectorAll<HTMLButtonElement>('.spec-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.closest('.spec-group') as HTMLElement | null;
        const island = group?.dataset.island as 'A' | 'B' | undefined;
        const spec = btn.dataset.spec as Specialization | undefined;
        if (island && spec) {
          this.audio.play('click');
          this.setSpec(island, spec);
        }
      });
    });

    // Terms of Trade slider
    this.elRateSlider.addEventListener('input', () => {
      this.setRate(parseFloat(this.elRateSlider.value));
    });

    // Glossary & Mute
    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.audio.play('click');
      this.openModal('glossary');
    });
    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
    });

    this.elBtnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.elBtnMute.textContent = muted ? '🔇 Muted' : '🔊 Sound';
    });

    // Concept modal OK
    document.getElementById('btn-concept-ok')!.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
    });

    // Summary Next Quarter / Play Again
    document.getElementById('btn-summary-next')!.addEventListener('click', () => {
      this.audio.play('click');
      if (this.screen === 'victory') {
        this.quarterIndex = 0;
        this.score = 0;
        this.screen = 'playing';
        this.closeModal();
        this.loadQuarter(0, false);
      } else {
        this.closeModal();
        this.screen = 'playing';
        this.loadQuarter(this.quarterIndex + 1, false);
      }
    });

    // Tutorial Next / Skip
    this.elBtnTutNext.addEventListener('click', () => {
      this.audio.play('click');
      this.advanceTutorial();
    });
    document.getElementById('btn-tut-skip')!.addEventListener('click', () => {
      this.audio.play('click');
      this.skipTutorial();
    });

    // Mobile portrait tab switcher
    const tabTrade = document.getElementById('tab-trade')!;
    const tabPpf = document.getElementById('tab-ppf')!;
    tabTrade.addEventListener('click', () => {
      this.audio.play('click');
      this.elControlDeck.dataset.mobTab = 'trade';
      tabTrade.classList.add('active');
      tabPpf.classList.remove('active');
      this.handleResize();
    });
    tabPpf.addEventListener('click', () => {
      this.audio.play('click');
      this.elControlDeck.dataset.mobTab = 'ppf';
      tabPpf.classList.add('active');
      tabTrade.classList.remove('active');
      this.handleResize();
      this.renderPPFs();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.activeModal) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (this.activeModal === 'summary') {
            document.getElementById('btn-summary-next')!.click();
          } else {
            this.closeModal();
          }
        }
        return;
      }
      if (this.screen === 'playing') {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          this.setRate(Math.max(0.5, Number((this.rate - 0.05).toFixed(2))));
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          this.setRate(Math.min(3.0, Number((this.rate + 0.05).toFixed(2))));
        }
      }
    });
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('horn', { volume: 0.55 });
    this.elTitleOverlay.classList.add('hidden');
    this.elUiLayer.style.display = 'flex';
    this.screen = 'playing';
    this.score = 0;
    this.loadQuarter(0, !this.saveData.tutorialCompleted);
    this.handleResize();
  }

  private getCurrentQuarter(): QuarterConfig {
    return QUARTERS[Math.min(this.quarterIndex, QUARTERS.length - 1)];
  }

  private loadQuarter(index: number, runTutorial: boolean): void {
    this.quarterIndex = Math.max(0, Math.min(index, QUARTERS.length - 1));
    const q = this.getCurrentQuarter();
    this.quarterElapsed = 0;
    this.triggeredTariffs.clear();
    this.shipments = 0;
    this.tariff = q.initialTariff;
    this.rate = q.initialRate;

    // In Quarter 1 start at solo so player actively sets specialization;
    // in Quarters 2+ keep optimal specialization active so player immediately sees ships & tariff shocks!
    if (this.quarterIndex === 0) {
      this.specA = 'solo';
      this.specB = 'solo';
    } else {
      this.specA = 'laptops';
      this.specB = 'coffee';
    }

    this.elRateSlider.value = String(this.rate);
    this.recalculateTrade(false);
    this.harbor.seedInitialShips();

    if (runTutorial && this.quarterIndex === 0) {
      this.tutorialActive = true;
      this.tutorialStepIndex = 0;
      this.renderTutorial();
    } else {
      this.tutorialActive = false;
      this.elTutorialBar.classList.remove('visible');
      this.clearTutorialHighlights();
      if (q.conceptId && !this.saveData.seenConcepts.includes(q.conceptId)) {
        this.showConcept(q.conceptId);
      }
    }

    this.updateUI();
  }

  public setSpec(island: 'A' | 'B', spec: Specialization): void {
    const wasShipping = this.evaluation.canShip;
    if (island === 'A') this.specA = spec;
    else this.specB = spec;

    this.recalculateTrade(wasShipping);
    this.checkTutorialAutoAdvance();
    this.updateUI();
  }

  public setRate(nextRate: number): void {
    const wasShipping = this.evaluation.canShip;
    this.rate = Math.max(0.5, Math.min(3.0, Number(nextRate.toFixed(2))));
    this.elRateSlider.value = String(this.rate);

    this.recalculateTrade(wasShipping);
    this.checkTutorialAutoAdvance();
    this.updateUI();
  }

  private recalculateTrade(wasShipping: boolean): void {
    const q = this.getCurrentQuarter();
    this.evaluation = evaluateTrade(q, this.specA, this.specB, this.rate, this.tariff);

    if (this.evaluation.canShip && !wasShipping) {
      this.harbor.clearTariffStamps();
      if (this.screen === 'playing') {
        this.audio.play('horn', { volume: 0.45 });
      }
    } else if (!this.evaluation.canShip && this.evaluation.status === 'tariff_blocked' && wasShipping) {
      this.harbor.triggerTariffStamp('TARIFF HIT!');
      if (this.screen === 'playing') {
        this.audio.play('stamp', { volume: 0.8 });
      }
    }
  }

  private handleShipmentDelivered(): void {
    if (this.screen !== 'playing' || this.activeModal) return;

    this.shipments += 1;
    const bonus = Math.max(10, Math.round(this.evaluation.totalBonusGoods * 8));
    this.score += bonus;
    this.audio.play('trade', { volume: 0.65, jitter: 0.04 });

    const q = this.getCurrentQuarter();
    if (this.shipments >= q.goalShipments) {
      this.completeQuarter();
    }
    this.updateUI();
  }

  private completeQuarter(): void {
    const q = this.getCurrentQuarter();
    this.audio.play('victory', { volume: 0.72 });

    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    this.saveData.highestQuarter = Math.max(
      this.saveData.highestQuarter,
      Math.min(QUARTERS.length, q.number + 1)
    );
    void saveState('harbor_progress', this.saveData);

    const isFinal = this.quarterIndex >= QUARTERS.length - 1;
    this.screen = isFinal ? 'victory' : 'quarter_clear';

    const badge = document.getElementById('summary-badge')!;
    const title = document.getElementById('summary-title')!;
    const body = document.getElementById('summary-body')!;
    const btnNext = document.getElementById('btn-summary-next')!;
    const gainA = document.getElementById('sum-gain-a')!;
    const gainB = document.getElementById('sum-gain-b')!;

    gainA.textContent = `+${Math.max(0, this.evaluation.islandA.ppfExpansionPct).toFixed(1)}%`;
    gainB.textContent = `+${Math.max(0, this.evaluation.islandB.ppfExpansionPct).toFixed(1)}%`;

    if (isFinal) {
      badge.textContent = 'Master Trade Economist!';
      title.textContent = 'All 5 Quarters Complete!';
      body.textContent = `Incredible work! You guided Techhaven and Beanbay through shifting production frontiers and heavy tariff storms, earning ${this.score} Prosperity Points while keeping both islands beyond their solo ceilings!`;
      btnNext.textContent = 'Play Again';
    } else {
      badge.textContent = `Quarter ${q.number} Complete!`;
      title.textContent = 'Win-Win Prosperity Reached!';
      body.textContent = `Both islands consumed strictly OUTSIDE their solo PPF curves! Up next: ${QUARTERS[this.quarterIndex + 1].name} — ${QUARTERS[this.quarterIndex + 1].subtitle}.`;
      btnNext.textContent = `Start Quarter ${q.number + 1} →`;
    }

    this.openModal('summary');
  }

  private showConcept(conceptId: string): void {
    const data: ConceptPopup | undefined = CONCEPT_POPUPS[conceptId];
    if (!data) return;

    if (!this.saveData.seenConcepts.includes(conceptId)) {
      this.saveData.seenConcepts.push(conceptId);
      void saveState('harbor_progress', this.saveData);
    }

    document.getElementById('concept-badge')!.textContent = data.badge;
    document.getElementById('concept-title')!.textContent = data.title;
    document.getElementById('concept-body')!.textContent = data.body;
    document.getElementById('concept-tip')!.textContent = `💡 Economist Tip: ${data.tip}`;
    this.openModal('concept');
  }

  private openModal(which: 'concept' | 'glossary' | 'summary'): void {
    this.activeModal = which;
    this.elConceptModal.classList.toggle('visible', which === 'concept');
    this.elGlossaryModal.classList.toggle('visible', which === 'glossary');
    this.elSummaryModal.classList.toggle('visible', which === 'summary');
  }

  public closeModal(): void {
    this.activeModal = null;
    this.elConceptModal.classList.remove('visible');
    this.elGlossaryModal.classList.remove('visible');
    this.elSummaryModal.classList.remove('visible');
  }

  private renderTutorial(): void {
    if (!this.tutorialActive) {
      this.elTutorialBar.classList.remove('visible');
      this.clearTutorialHighlights();
      return;
    }
    const step = this.tutorialSteps[this.tutorialStepIndex];
    if (!step) {
      this.skipTutorial();
      return;
    }
    this.elTutorialBar.classList.add('visible');
    this.elTutStepTag.textContent = `Interactive Guide · Step ${this.tutorialStepIndex + 1} of ${this.tutorialSteps.length}`;
    this.elTutTitle.textContent = step.title;
    this.elTutBody.textContent = step.body;

    const ready = !step.checkComplete || step.checkComplete();
    this.elBtnTutNext.disabled = !ready;
    this.elBtnTutNext.style.opacity = ready ? '1' : '0.55';
    this.elBtnTutNext.textContent = ready
      ? this.tutorialStepIndex === this.tutorialSteps.length - 1
        ? 'Got It!'
        : 'Next →'
      : 'Try It Below ↓';

    this.clearTutorialHighlights();
    if (step.highlightTarget === 'ppf' || step.highlightTarget === 'spec') {
      document.getElementById('card-island-a')!.classList.add('tut-highlight');
      document.getElementById('card-island-b')!.classList.add('tut-highlight');
    } else if (step.highlightTarget === 'rate') {
      document.getElementById('card-trade-center')!.classList.add('tut-highlight');
    }
  }

  private clearTutorialHighlights(): void {
    document.getElementById('card-island-a')?.classList.remove('tut-highlight');
    document.getElementById('card-island-b')?.classList.remove('tut-highlight');
    document.getElementById('card-trade-center')?.classList.remove('tut-highlight');
  }

  private checkTutorialAutoAdvance(): void {
    if (!this.tutorialActive) return;
    const step = this.tutorialSteps[this.tutorialStepIndex];
    if (step?.checkComplete && step.checkComplete()) {
      if (this.tutorialStepIndex === 2) {
        // Automatically move to step 4 once both islands are specialized
        this.tutorialStepIndex = 3;
      }
      this.renderTutorial();
    }
  }

  private advanceTutorial(): void {
    if (!this.tutorialActive) return;
    const step = this.tutorialSteps[this.tutorialStepIndex];
    if (step?.checkComplete && !step.checkComplete()) return;

    this.tutorialStepIndex += 1;
    if (this.tutorialStepIndex >= this.tutorialSteps.length) {
      this.skipTutorial();
    } else {
      this.renderTutorial();
    }
  }

  public skipTutorial(): void {
    this.tutorialActive = false;
    this.saveData.tutorialCompleted = true;
    void saveState('harbor_progress', this.saveData);
    this.elTutorialBar.classList.remove('visible');
    this.clearTutorialHighlights();
  }

  private updateUI(): void {
    const q = this.getCurrentQuarter();
    const ev = this.evaluation;

    // Top HUD
    this.elHudQuarter.textContent = `Q${q.number}: ${q.name.replace(/^Quarter \d+:\s*/, '')}`;
    this.elHudShipments.textContent = `${this.shipments} / ${q.goalShipments}`;
    this.elHudProgressFill.style.width = `${Math.min(100, (this.shipments / q.goalShipments) * 100)}%`;
    this.elHudScore.textContent = String(this.score);

    this.elHudTariffText.textContent =
      this.tariff > 0 ? `Tariff: +${this.tariff.toFixed(2)} ☕/💻` : 'Tariff: 0.00 ☕ (Free Trade)';
    this.elHudTariffPill.classList.toggle('clear', this.tariff <= 0.001);

    // Opportunity cost badges
    this.elOcA.textContent = `1 💻 = ${ev.islandA.ocLaptopInCoffee.toFixed(2)} ☕`;
    this.elOcB.textContent = `1 💻 = ${ev.islandB.ocLaptopInCoffee.toFixed(2)} ☕`;

    // Active specialization button styling
    document.querySelectorAll<HTMLButtonElement>('.spec-group[data-island="A"] .spec-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.spec === this.specA);
    });
    document.querySelectorAll<HTMLButtonElement>('.spec-group[data-island="B"] .spec-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.spec === this.specB);
    });

    // Consumption & Gain meters
    this.elConsA.textContent = `${ev.islandA.consumedLaptops}💻 · ${ev.islandA.consumedCoffee}☕`;
    this.elConsB.textContent = `${ev.islandB.consumedLaptops}💻 · ${ev.islandB.consumedCoffee}☕`;

    if (ev.islandA.isGaining) {
      this.elGainA.textContent = `+${ev.islandA.ppfExpansionPct}% PPF!`;
      this.elGainA.className = 'gain-tag';
    } else {
      this.elGainA.textContent = 'Solo Limit';
      this.elGainA.className = 'gain-tag neutral';
    }

    if (ev.islandB.isGaining) {
      this.elGainB.textContent = `+${ev.islandB.ppfExpansionPct}% PPF!`;
      this.elGainB.className = 'gain-tag';
    } else {
      this.elGainB.textContent = 'Solo Limit';
      this.elGainB.className = 'gain-tag neutral';
    }

    // Center Terms of Trade readout & Win-Win Corridor bar
    this.elRateValue.textContent = this.rate.toFixed(2);
    this.elEffectivePay.textContent =
      this.tariff > 0
        ? `Beanbay pays ${ev.effectiveRateB.toFixed(2)} ☕ (incl. tariff)`
        : `Beanbay pays ${ev.effectiveRateB.toFixed(2)} ☕`;

    const minS = 0.5;
    const maxS = 3.0;
    const toPct = (v: number) => Math.max(0, Math.min(100, ((v - minS) / (maxS - minS)) * 100));

    const ocA = ev.islandA.ocLaptopInCoffee;
    const ocB = ev.islandB.ocLaptopInCoffee;
    const effectiveMax = Math.max(ocA, ocB - this.tariff);

    this.elCorridorWin.style.left = `${toPct(ocA)}%`;
    this.elCorridorWin.style.width = `${Math.max(0, toPct(effectiveMax) - toPct(ocA))}%`;

    if (this.tariff > 0) {
      this.elCorridorTariff.style.left = `${toPct(effectiveMax)}%`;
      this.elCorridorTariff.style.width = `${Math.max(0, toPct(ocB) - toPct(effectiveMax))}%`;
    } else {
      this.elCorridorTariff.style.width = '0%';
    }

    this.elCorridorMarker.style.left = `${toPct(this.rate)}%`;
    this.elWinRangeLabel.textContent = `Win-Win: ${ocA.toFixed(2)} – ${effectiveMax.toFixed(2)} ☕`;

    // Status Banner
    this.elStatusTitle.textContent = ev.statusLabel;
    this.elStatusHint.textContent = ev.statusHint;
    this.elStatusBanner.className = 'status-banner';
    if (ev.status === 'tariff_blocked' || ev.status === 'wrong_specialization') {
      this.elStatusBanner.classList.add('danger');
    } else if (!ev.canShip) {
      this.elStatusBanner.classList.add('warn');
    }

    this.renderPPFs();
  }

  private renderPPFs(): void {
    const q = this.getCurrentQuarter();
    drawPPFChart(this.elPpfA, q.islandA, this.evaluation.islandA, this.evaluation.canShip, this.pulsePhase);
    drawPPFChart(this.elPpfB, q.islandB, this.evaluation.islandB, this.evaluation.canShip, this.pulsePhase);
  }

  private handleResize(): void {
    this.harbor.resize();
    const topH = this.elTopHud ? this.elTopHud.getBoundingClientRect().height + 16 : 64;
    const deckH =
      this.screen === 'title'
        ? 40
        : this.elControlDeck
        ? this.elControlDeck.getBoundingClientRect().height + 24
        : 220;
    this.harbor.setInsets(topH, deckH);
    this.renderPPFs();
  }

  private stepSimulation(dt: number): void {
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.pulsePhase += clampedDt;

    if (this.toastTimer > 0) {
      this.toastTimer -= clampedDt;
      if (this.toastTimer <= 0) {
        this.elTariffToast.classList.remove('visible');
      }
    }

    const q = this.getCurrentQuarter();

    // Advance quarter timer and check Tariff Spike events while playing without modal
    if (this.screen === 'playing' && !this.paused && !this.activeModal) {
      this.quarterElapsed += clampedDt;

      for (let i = 0; i < q.tariffEvents.length; i++) {
        const ev = q.tariffEvents[i];
        if (!this.triggeredTariffs.has(i) && this.quarterElapsed >= ev.triggerTime) {
          this.triggeredTariffs.add(i);
          this.triggerTariffSpike(ev.tariffCoffeePerLaptop, ev.title, ev.headline, ev.explanation);
        }
      }
    }

    const isTitleDemo = this.screen === 'title';
    if (!this.paused && !this.activeModal) {
      this.harbor.update(clampedDt, isTitleDemo, isTitleDemo ? null : this.evaluation);
    }

    this.harbor.render(q, isTitleDemo ? null : this.evaluation, isTitleDemo);
    if (!isTitleDemo) {
      this.renderPPFs();
    }
  }

  private triggerTariffSpike(
    newTariff: number,
    title: string,
    headline: string,
    explanation: string
  ): void {
    this.tariff = newTariff;
    this.recalculateTrade(true);

    this.audio.play('alert', { volume: 0.7 });
    this.audio.play('stamp', { volume: 0.85 });

    // Slap official red rubber stamp onto ships!
    this.harbor.triggerTariffStamp(
      this.evaluation.canShip ? 'TARIFF ALERT!' : 'TARIFF HIT!'
    );

    // Show bold toast banner
    this.elTariffToast.textContent = `⚠️ ${title} — ${headline}`;
    this.elTariffToast.classList.add('visible');
    this.toastTimer = 4.5;

    // On the very first tariff spike ever, show an approachable explanation dialogue
    if (!this.saveData.seenConcepts.includes('first_tariff_hit')) {
      this.saveData.seenConcepts.push('first_tariff_hit');
      void saveState('harbor_progress', this.saveData);
      document.getElementById('concept-badge')!.textContent = 'Tariff Spike!';
      document.getElementById('concept-title')!.textContent = title;
      document.getElementById('concept-body')!.textContent = `${headline} ${explanation}`;
      document.getElementById('concept-tip')!.textContent =
        '💡 Slide the Terms of Trade bar into the green zone to clear the red TARIFF HIT stamp and get cargo ships moving again!';
      this.openModal('concept');
    }

    this.updateUI();
  }

  private loop(ts: number): void {
    const dt = (ts - this.lastTimestamp) / 1000;
    this.lastTimestamp = ts;
    this.stepSimulation(dt);
    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        const q = self.getCurrentQuarter();
        return {
          screen: self.screen,
          score: self.score,
          quarter: q.number,
          shipments: self.shipments,
          goalShipments: q.goalShipments,
          tariff: self.tariff,
          rate: self.rate,
          specA: self.specA,
          specB: self.specB,
          tradeStatus: self.evaluation.status,
          canShip: self.evaluation.canShip,
          tutorialStep: self.tutorialActive ? self.tutorialStepIndex : -1,
          activeModal: self.activeModal,
          lives: 3,
          player: { x: Math.round(self.rate * 100), y: self.shipments },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame() {
        self.startGame();
      },
      setSpec(island: 'A' | 'B', spec: Specialization) {
        self.setSpec(island, spec);
      },
      setRate(rate: number) {
        self.setRate(rate);
      },
      dismissModal() {
        self.closeModal();
      },
      skipTutorial() {
        self.skipTutorial();
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new ComparativeAdvantageGame();
});
