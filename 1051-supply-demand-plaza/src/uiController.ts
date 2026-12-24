import type { MarketAudio } from './audio';
import {
  buildDayReport,
  computeMarketMetrics,
  formatPrice,
  GOOD_ORDER,
  GOODS,
  SHOCK_LABELS,
} from './econ';
import { CONCEPT_CARDS, GLOSSARY_ITEMS, TUTORIAL_STEPS } from './education';
import { GraphView } from './graphView';
import type { PlazaScene } from './plazaScene';
import type {
  GoodId,
  ImbalanceType,
  MarketMetrics,
  PolicyMode,
  ScreenState,
  ShockId,
} from './types';

export class UIController {
  private audio: MarketAudio;
  private plaza: PlazaScene;
  private graph: GraphView;

  public screen: ScreenState = 'title';
  public score = 0;
  public day = 1;
  public goodId: GoodId = 'strawberries';
  public policy: PolicyMode = 'free';
  public controlledPrice = 8;
  public shock: ShockId = 'normal';
  public metrics: MarketMetrics;

  public tutorialActive = false;
  public tutorialStep = 0;
  private seenConcepts = new Set<string>();
  private prevImbalance: ImbalanceType = 'balanced';
  private hasShownTutorialOnce = false;

  // DOM refs
  private elTitleOverlay: HTMLElement;
  private elStartBtn: HTMLButtonElement;
  private elGoodsBar: HTMLElement;
  private elAlertBanner: HTMLElement;
  private elAlertText: HTMLElement;
  private elKpiEq: HTMLElement;
  private elKpiEff: HTMLElement;
  private elKpiDwl: HTMLElement;
  private elDragHint: HTMLElement;
  private elPolicyBtns: NodeListOf<HTMLButtonElement>;
  private elPriceSlider: HTMLInputElement;
  private elPriceTitle: HTMLElement;
  private elPriceReadout: HTMLElement;
  private elPriceNote: HTMLElement;
  private elShockBtns: NodeListOf<HTMLButtonElement>;
  private elRunDayBtn: HTMLButtonElement;

  private elDayNum: HTMLElement;
  private elScoreNum: HTMLElement;
  private elWeatherIcon: HTMLElement;
  private elWeatherLabel: HTMLElement;
  private elPlazaStallName: HTMLElement;
  private elPlazaElasticity: HTMLElement;
  private elPlazaTraded: HTMLElement;
  private elPlazaImbalance: HTMLElement;
  private elMuteBtn: HTMLButtonElement;

  private elConceptToast: HTMLElement;
  private elConceptBadge: HTMLElement;
  private elConceptTitle: HTMLElement;
  private elConceptBody: HTMLElement;

  private elTutOverlay: HTMLElement;
  private elTutSpot: HTMLElement;
  private elTutBanner: HTMLElement;
  private elTutPill: HTMLElement;
  private elTutTitle: HTMLElement;
  private elTutBody: HTMLElement;
  private elTutPrev: HTMLButtonElement;
  private elTutNext: HTMLButtonElement;

  private elReportModal: HTMLElement;
  private elGlossaryModal: HTMLElement;

  constructor(audio: MarketAudio, plaza: PlazaScene) {
    this.audio = audio;
    this.plaza = plaza;

    const svgEl = document.getElementById('econ-graph') as unknown as SVGSVGElement;
    this.graph = new GraphView(svgEl, (newPrice) => {
      if (this.policy === 'free') return;
      this.controlledPrice = newPrice;
      const g = GOODS[this.goodId];
      this.audio.playSliderTick((newPrice - g.priceStep) / g.maxPrice);
      this.refresh();
    });

    this.elTitleOverlay = document.getElementById('title-overlay')!;
    this.elStartBtn = document.getElementById('btn-start-game') as HTMLButtonElement;
    this.elGoodsBar = document.getElementById('goods-selector')!;
    this.elAlertBanner = document.getElementById('alert-banner')!;
    this.elAlertText = document.getElementById('alert-text')!;
    this.elKpiEq = document.getElementById('kpi-eq-price')!;
    this.elKpiEff = document.getElementById('kpi-efficiency')!;
    this.elKpiDwl = document.getElementById('kpi-dwl')!;
    this.elDragHint = document.getElementById('graph-drag-hint')!;
    this.elPolicyBtns = document.querySelectorAll('#policy-modes .seg-btn');
    this.elPriceSlider = document.getElementById('price-slider') as HTMLInputElement;
    this.elPriceTitle = document.getElementById('price-slider-title')!;
    this.elPriceReadout = document.getElementById('price-readout')!;
    this.elPriceNote = document.getElementById('price-binding-note')!;
    this.elShockBtns = document.querySelectorAll('#shock-buttons .shock-btn');
    this.elRunDayBtn = document.getElementById('btn-run-day') as HTMLButtonElement;

    this.elDayNum = document.getElementById('day-number')!;
    this.elScoreNum = document.getElementById('score-number')!;
    this.elWeatherIcon = document.getElementById('weather-icon')!;
    this.elWeatherLabel = document.getElementById('weather-label')!;
    this.elPlazaStallName = document.getElementById('plaza-stall-name')!;
    this.elPlazaElasticity = document.getElementById('plaza-elasticity-badge')!;
    this.elPlazaTraded = document.getElementById('plaza-traded-count')!;
    this.elPlazaImbalance = document.getElementById('plaza-imbalance-chip')!;
    this.elMuteBtn = document.getElementById('btn-mute') as HTMLButtonElement;

    this.elConceptToast = document.getElementById('concept-toast')!;
    this.elConceptBadge = document.getElementById('concept-badge')!;
    this.elConceptTitle = document.getElementById('concept-title')!;
    this.elConceptBody = document.getElementById('concept-body')!;

    this.elTutOverlay = document.getElementById('tutorial-overlay')!;
    this.elTutSpot = document.getElementById('tutorial-spotlight')!;
    this.elTutBanner = document.getElementById('tutorial-banner')!;
    this.elTutPill = document.getElementById('tut-step-pill')!;
    this.elTutTitle = document.getElementById('tut-title')!;
    this.elTutBody = document.getElementById('tut-body')!;
    this.elTutPrev = document.getElementById('btn-tut-prev') as HTMLButtonElement;
    this.elTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;

    this.elReportModal = document.getElementById('day-report-modal')!;
    this.elGlossaryModal = document.getElementById('glossary-modal')!;

    this.metrics = computeMarketMetrics(this.goodId, this.shock, this.policy, this.controlledPrice);

    this.buildGoodsTabs();
    this.buildGlossary();
    this.bindEvents();
    this.updateMuteIcon();
    this.refresh(false);
  }

  public enableStartButton(): void {
    this.elStartBtn.disabled = false;
    this.elStartBtn.textContent = 'Open the Market Plaza!';
  }

  private buildGoodsTabs(): void {
    this.elGoodsBar.innerHTML = '';
    for (const id of GOOD_ORDER) {
      const g = GOODS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `good-tab ${id === this.goodId ? 'active' : ''}`;
      btn.dataset.good = id;
      btn.innerHTML = `
        <span class="good-tab-top"><span>${g.icon}</span><span>${g.shortName}</span></span>
        <span class="good-tab-sub ${g.elasticity}">${g.elasticity}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.initOnGesture();
        this.audio.playUiClick();
        this.selectGood(id);
      });
      this.elGoodsBar.appendChild(btn);
    }
  }

  private buildGlossary(): void {
    const list = document.getElementById('glossary-list')!;
    list.innerHTML = '';
    for (const item of GLOSSARY_ITEMS) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `<h4>${item.term}</h4><p>${item.def}</p>`;
      list.appendChild(div);
    }
  }

  private bindEvents(): void {
    // Start Game CTA
    const handleStart = () => {
      if (this.elStartBtn.disabled || this.screen !== 'title') return;
      this.audio.initOnGesture();
      this.audio.playCashRegister();
      this.screen = 'playing';
      document.body.classList.remove('screen-title');
      this.elTitleOverlay.classList.add('hidden');
      this.refresh(true);
      if (!this.hasShownTutorialOnce) {
        this.hasShownTutorialOnce = true;
        this.startTutorial();
      }
    };
    this.elStartBtn.addEventListener('click', handleStart);
    this.elTitleOverlay.addEventListener('click', (e) => {
      if (e.target === this.elTitleOverlay) handleStart();
    });

    // Policy Mode buttons
    this.elPolicyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.initOnGesture();
        this.audio.playUiClick();
        const mode = btn.dataset.mode as PolicyMode;
        this.setPolicy(mode);
      });
    });

    // Price slider
    this.elPriceSlider.addEventListener('input', () => {
      this.audio.initOnGesture();
      const val = Number(this.elPriceSlider.value);
      this.controlledPrice = val;
      const g = GOODS[this.goodId];
      this.audio.playSliderTick((val - g.priceStep) / g.maxPrice);
      this.refresh(true);
    });

    // Market Shock buttons
    this.elShockBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.initOnGesture();
        const shock = btn.dataset.shock as ShockId;
        this.setShock(shock);
      });
    });

    // Run Market Day
    this.elRunDayBtn.addEventListener('click', () => {
      this.audio.initOnGesture();
      this.runDay();
    });

    // Next Day button inside report modal
    document.getElementById('btn-next-day')!.addEventListener('click', () => {
      this.audio.playUiClick();
      this.elReportModal.classList.add('hidden');
      this.screen = 'playing';
      this.day += 1;
      // Introduce a gentle dynamic weather cycle every couple of days
      const cycle: ShockId[] = ['normal', 'rainstorm', 'craze', 'harvest'];
      const nextShock = cycle[(this.day - 1) % cycle.length];
      this.shock = nextShock;
      this.refresh(true);
    });

    // Mute, Tutorial, Glossary buttons
    this.elMuteBtn.addEventListener('click', () => {
      this.audio.initOnGesture();
      this.audio.toggleMute();
      this.updateMuteIcon();
    });

    document.getElementById('btn-tutorial')!.addEventListener('click', () => {
      this.audio.initOnGesture();
      this.audio.playTutorialChime();
      this.startTutorial();
    });

    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.audio.initOnGesture();
      this.audio.playUiClick();
      this.elGlossaryModal.classList.remove('hidden');
    });

    document.getElementById('btn-close-glossary')!.addEventListener('click', () => {
      this.audio.playUiClick();
      this.elGlossaryModal.classList.add('hidden');
    });

    this.elGlossaryModal.addEventListener('click', (e) => {
      if (e.target === this.elGlossaryModal) this.elGlossaryModal.classList.add('hidden');
    });

    // Concept toast dismiss
    document.getElementById('btn-close-concept')!.addEventListener('click', () => {
      this.audio.playUiClick();
      this.elConceptToast.classList.add('hidden');
    });

    // Tutorial navigation
    document.getElementById('btn-tut-skip')!.addEventListener('click', () => {
      this.audio.playUiClick();
      this.dismissTutorial();
    });

    this.elTutPrev.addEventListener('click', () => {
      this.audio.playUiClick();
      if (this.tutorialStep > 0) {
        this.tutorialStep -= 1;
        this.renderTutorialStep();
      }
    });

    this.elTutNext.addEventListener('click', () => {
      this.audio.playTutorialChime();
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep += 1;
        this.renderTutorialStep();
      } else {
        this.dismissTutorial();
      }
    });

    // Re-position tutorial spotlight on window resize
    window.addEventListener('resize', () => {
      if (this.tutorialActive) this.renderTutorialStep();
    });
  }

  private updateMuteIcon(): void {
    this.elMuteBtn.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  public selectGood(id: GoodId): void {
    const prevElasticity = GOODS[this.goodId].elasticity;
    this.goodId = id;
    const g = GOODS[id];
    // Reset policy price cleanly near the new good's equilibrium
    const baseMetrics = computeMarketMetrics(id, this.shock, 'free', 0);
    if (this.policy === 'ceiling') {
      this.controlledPrice = Math.max(
        g.priceStep,
        Math.round((baseMetrics.eqPrice * 0.72) / g.priceStep) * g.priceStep,
      );
    } else if (this.policy === 'floor') {
      this.controlledPrice = Math.min(
        g.maxPrice - g.priceStep,
        Math.round((baseMetrics.eqPrice * 1.28) / g.priceStep) * g.priceStep,
      );
    } else {
      this.controlledPrice = baseMetrics.eqPrice;
    }

    this.refresh(true);

    if (prevElasticity !== g.elasticity && this.screen === 'playing' && !this.tutorialActive) {
      this.maybeShowConcept('elasticity');
    }
  }

  public setPolicy(mode: PolicyMode, explicitPrice?: number): void {
    this.policy = mode;
    const g = GOODS[this.goodId];
    const eqP = computeMarketMetrics(this.goodId, this.shock, 'free', 0).eqPrice;
    if (explicitPrice !== undefined) {
      this.controlledPrice = explicitPrice;
    } else if (mode === 'ceiling') {
      this.controlledPrice = Math.max(
        g.priceStep,
        Math.round((eqP * 0.7) / g.priceStep) * g.priceStep,
      );
    } else if (mode === 'floor') {
      this.controlledPrice = Math.min(
        g.maxPrice - g.priceStep,
        Math.round((eqP * 1.3) / g.priceStep) * g.priceStep,
      );
    } else {
      this.controlledPrice = eqP;
    }
    this.refresh(true);
  }

  public setShock(shock: ShockId): void {
    const prevShock = this.shock;
    this.shock = shock;
    this.audio.playCurveShift(shock === 'craze' || shock === 'harvest');
    this.refresh(true);
    if (shock !== 'normal' && prevShock !== shock && this.screen === 'playing' && !this.tutorialActive) {
      this.maybeShowConcept('shock');
    }
  }

  public runDay(): void {
    if (this.screen !== 'playing') return;
    if (this.tutorialActive) this.dismissTutorial();

    const report = buildDayReport(this.day, this.metrics);
    this.score += report.scoreDelta;

    // Trigger Plaza end-of-day rot or clearance animation & sound
    this.plaza.triggerDayEndVisual(report.resolutionType);
    if (report.resolutionType === 'rot') {
      this.audio.playRotSplat();
    } else if (report.resolutionType === 'clearance') {
      this.audio.playClearanceBell();
    } else if (report.resolutionType === 'shortage') {
      this.audio.playWarningChime('shortage');
    } else {
      this.audio.playCashRegister();
    }

    // Populate report modal
    document.getElementById('report-day-badge')!.textContent = `DAY ${report.day} COMPLETE • ${report.goodName.toUpperCase()}`;
    document.getElementById('report-headline')!.textContent = report.headline;
    document.getElementById('report-sub')!.textContent = report.subtext;
    document.getElementById('rep-satisfaction')!.textContent = `${report.satisfactionPct}%`;
    document.getElementById('rep-efficiency')!.textContent = `${report.efficiencyPct}%`;
    document.getElementById('rep-imbalance')!.textContent =
      report.imbalanceType === 'balanced'
        ? 'Balanced'
        : report.imbalanceType === 'shortage'
          ? `-${report.imbalanceAmount} short`
          : `+${report.imbalanceAmount} extra`;
    document.getElementById('rep-points')!.textContent = `+${report.scoreDelta}`;
    document.getElementById('report-takeaway')!.innerHTML = `<strong>Real-World Takeaway:</strong> ${report.takeaway}`;

    this.elScoreNum.textContent = String(this.score);
    this.screen = 'report';
    this.elReportModal.classList.remove('hidden');
  }

  public startTutorial(): void {
    this.tutorialActive = true;
    this.tutorialStep = 0;
    this.elConceptToast.classList.add('hidden');
    this.elTutBanner.classList.remove('hidden');
    this.elTutOverlay.classList.remove('hidden');
    // Wait one layout frame so grid settles after showing docked tutorial banner
    requestAnimationFrame(() => this.renderTutorialStep());
  }

  public dismissTutorial(): void {
    this.tutorialActive = false;
    this.elTutBanner.classList.add('hidden');
    this.elTutOverlay.classList.add('hidden');
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialStep];
    this.elTutPill.textContent = `Step ${this.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
    this.elTutTitle.textContent = step.title;
    this.elTutBody.textContent = step.body;
    this.elTutPrev.style.display = this.tutorialStep === 0 ? 'none' : 'inline-flex';
    this.elTutNext.textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Done!' : 'Next →';

    const target = document.querySelector(step.targetSelector);
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let rect = { left: vw * 0.25, top: vh * 0.25, width: vw * 0.5, height: vh * 0.3 };
    if (target) {
      const r = target.getBoundingClientRect();
      if (r.width > 4 && r.height > 4) {
        const pad = 6;
        rect = {
          left: Math.max(4, r.left - pad),
          top: Math.max(4, r.top - pad),
          width: Math.min(vw - 8, r.width + pad * 2),
          height: Math.min(vh - 8, r.height + pad * 2),
        };
      }
    }

    this.elTutSpot.style.left = `${rect.left}px`;
    this.elTutSpot.style.top = `${rect.top}px`;
    this.elTutSpot.style.width = `${rect.width}px`;
    this.elTutSpot.style.height = `${rect.height}px`;
  }

  private maybeShowConcept(key: string): void {
    if (this.seenConcepts.has(key) || this.tutorialActive || this.screen !== 'playing') return;
    const card = CONCEPT_CARDS[key];
    if (!card) return;
    this.seenConcepts.add(key);
    this.elConceptBadge.textContent = card.badge;
    this.elConceptTitle.textContent = card.title;
    this.elConceptBody.textContent = card.body;
    this.elConceptToast.classList.remove('hidden');
  }

  public refresh(withAudioFeedback = false): void {
    const g = GOODS[this.goodId];
    this.metrics = computeMarketMetrics(this.goodId, this.shock, this.policy, this.controlledPrice);
    const m = this.metrics;

    // Update goods active tab
    this.elGoodsBar.querySelectorAll('.good-tab').forEach((btn) => {
      btn.classList.toggle('active', (btn as HTMLElement).dataset.good === this.goodId);
    });

    // Update Policy segmented buttons
    this.elPolicyBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === this.policy);
    });

    // Update Shock buttons
    this.elShockBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.shock === this.shock);
    });

    // Update Slider range & state
    this.elPriceSlider.min = String(g.priceStep);
    this.elPriceSlider.max = String(g.maxPrice - g.priceStep);
    this.elPriceSlider.step = String(g.priceStep);
    const sliderVal = this.policy === 'free' ? m.eqPrice : this.controlledPrice;
    this.elPriceSlider.value = String(sliderVal);
    this.elPriceSlider.disabled = this.policy === 'free';

    this.elPriceTitle.textContent =
      this.policy === 'free'
        ? 'Equilibrium Market Price'
        : this.policy === 'ceiling'
          ? 'Price Ceiling (Max Allowed)'
          : 'Price Floor (Min Allowed)';
    this.elPriceReadout.textContent = formatPrice(sliderVal, g);

    if (this.policy === 'free') {
      this.elPriceNote.textContent = g.shocks[this.shock].note;
      this.elDragHint.textContent = 'Equilibrium clears the market automatically';
    } else if (m.isBinding) {
      this.elPriceNote.textContent =
        this.policy === 'ceiling'
          ? `Binding ceiling below P* (${formatPrice(m.eqPrice, g)}) — sellers bring only ${Math.round(m.qtySupplied)} while ${Math.round(m.qtyDemanded)} buyers want to buy!`
          : `Binding floor above P* (${formatPrice(m.eqPrice, g)}) — sellers bring ${Math.round(m.qtySupplied)} while only ${Math.round(m.qtyDemanded)} buyers will pay!`;
      this.elDragHint.textContent = 'Drag the dashed price line or slider!';
    } else {
      this.elPriceNote.textContent = `Non-binding! Market still settles at Equilibrium P* (${formatPrice(m.eqPrice, g)}).`;
      this.elDragHint.textContent = 'Move the line across E to make it binding';
    }

    // Update KPI chips
    this.elKpiEq.textContent = formatPrice(m.eqPrice, g);
    this.elKpiEff.textContent = `${m.efficiencyPct}%`;
    this.elKpiDwl.textContent = `$${Math.round(m.dwlDollars).toLocaleString('en-US')}`;

    // Update Graphical Alert Banner
    this.elAlertBanner.className = `alert-banner ${m.imbalanceType}`;
    if (m.imbalanceType === 'shortage') {
      this.elAlertText.textContent = `SHORTAGE! ${m.imbalanceAmount} ${g.unitLabel} short — lines stretching out the door!`;
    } else if (m.imbalanceType === 'surplus') {
      const risk = g.perishable === 'rot' ? 'risk of rotting crates!' : 'clearance discounts needed!';
      this.elAlertText.textContent = `SURPLUS! ${m.imbalanceAmount} unsold ${g.unitLabel} piling up — ${risk}`;
    } else {
      this.elAlertText.textContent = `Balanced at Equilibrium! ${Math.round(m.qtyTraded)} ${g.unitLabel} traded at ${formatPrice(m.activePrice, g)}.`;
    }

    // Update Plaza HUD pills
    this.elDayNum.textContent = String(this.day);
    this.elScoreNum.textContent = String(this.score);
    this.elWeatherIcon.textContent = SHOCK_LABELS[this.shock].icon;
    this.elWeatherLabel.textContent = SHOCK_LABELS[this.shock].name;
    this.elPlazaStallName.textContent = `${g.icon} ${g.name}`;
    this.elPlazaElasticity.textContent = g.elasticityLabel;
    this.elPlazaElasticity.className = `elasticity-badge ${g.elasticity}`;
    this.elPlazaTraded.textContent = String(Math.round(m.qtyTraded));

    this.elPlazaImbalance.className = `count-chip ${m.imbalanceType}`;
    this.elPlazaImbalance.textContent =
      m.imbalanceType === 'shortage'
        ? `⚠️ Queue: -${m.imbalanceAmount}`
        : m.imbalanceType === 'surplus'
          ? `📦 Extra: +${m.imbalanceAmount}`
          : '⚖️ Balanced';

    // Render SVG Graph & update Phaser Plaza
    this.graph.render(m);
    this.plaza.applyMetrics(m, withAudioFeedback);

    // Trigger warning chime & contextual concept tips when imbalance state changes
    if (withAudioFeedback && m.imbalanceType !== this.prevImbalance) {
      if (m.imbalanceType === 'shortage') {
        this.audio.playWarningChime('shortage');
        this.maybeShowConcept('ceiling_shortage');
      } else if (m.imbalanceType === 'surplus') {
        this.audio.playWarningChime('surplus');
        this.maybeShowConcept('floor_surplus');
      }
    }
    if (withAudioFeedback && m.dwlDollars > 0 && this.seenConcepts.size > 0 && !this.seenConcepts.has('dwl')) {
      // Show DWL tip the second time they create a binding restriction
      if (
        (m.imbalanceType === 'shortage' && this.seenConcepts.has('ceiling_shortage')) ||
        (m.imbalanceType === 'surplus' && this.seenConcepts.has('floor_surplus'))
      ) {
        this.maybeShowConcept('dwl');
      }
    }

    this.prevImbalance = m.imbalanceType;
  }
}
