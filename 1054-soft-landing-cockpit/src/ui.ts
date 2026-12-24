import { COMPROMISE_DEALS, GLOSSARY_ENTRIES, TUTORIAL_STEPS } from './data';
import { evaluateFinalOutcome, getBalanceStatusLabel } from './simulation';
import { EconomyState, ShockEvent } from './types';

export interface UICallbacks {
  onStart: () => void;
  onAdvanceQuarter: () => void;
  onLeverChange: (kind: 'tax' | 'spending' | 'rate', value: number) => void;
  onCompromiseSelect: (dealId: string) => void;
  onToggleMute: () => void;
  onPlayAgain: () => void;
  onTutorialDone: () => void;
  onTutorialStepChange: (step: number) => void;
}

export class CockpitUI {
  private callbacks: UICallbacks;

  private hudLayer = document.getElementById('hud-layer') as HTMLElement;
  private warningFrame = document.getElementById('warning-frame') as HTMLElement;
  private stageSpacer = document.getElementById('stage-spacer') as HTMLElement;

  // Title
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private titleBestScore = document.getElementById('title-best-score') as HTMLElement;

  // Top HUD
  private hudQuarter = document.getElementById('hud-quarter') as HTMLElement;
  private cardInflation = document.getElementById('card-inflation') as HTMLElement;
  private cardUnemployment = document.getElementById('card-unemployment') as HTMLElement;
  private cardSatisfaction = document.getElementById('card-satisfaction') as HTMLElement;
  private cardDebt = document.getElementById('card-debt') as HTMLElement;

  private valInflation = document.getElementById('val-inflation') as HTMLElement;
  private deltaInflation = document.getElementById('delta-inflation') as HTMLElement;
  private barInflation = document.getElementById('bar-inflation') as HTMLElement;

  private valUnemployment = document.getElementById('val-unemployment') as HTMLElement;
  private deltaUnemployment = document.getElementById('delta-unemployment') as HTMLElement;
  private barUnemployment = document.getElementById('bar-unemployment') as HTMLElement;

  private valSatisfaction = document.getElementById('val-satisfaction') as HTMLElement;
  private deltaSatisfaction = document.getElementById('delta-satisfaction') as HTMLElement;
  private barSatisfaction = document.getElementById('bar-satisfaction') as HTMLElement;

  private valDebt = document.getElementById('val-debt') as HTMLElement;
  private deltaDebt = document.getElementById('delta-debt') as HTMLElement;
  private barDebt = document.getElementById('bar-debt') as HTMLElement;

  private muteGlyph = document.getElementById('mute-glyph') as HTMLElement;
  private muteLabel = document.getElementById('mute-label') as HTMLElement;

  // Ticker
  private tickerBadge = document.getElementById('ticker-badge') as HTMLElement;
  private tickerText = document.getElementById('ticker-text') as HTMLElement;

  // Levers
  private sliderTax = document.getElementById('slider-tax') as HTMLInputElement;
  private readoutTax = document.getElementById('readout-tax') as HTMLElement;
  private sliderSpending = document.getElementById('slider-spending') as HTMLInputElement;
  private readoutSpending = document.getElementById('readout-spending') as HTMLElement;
  private fiscalPipeline = document.getElementById('fiscal-pipeline') as HTMLElement;

  private sliderRate = document.getElementById('slider-rate') as HTMLInputElement;
  private readoutRate = document.getElementById('readout-rate') as HTMLElement;
  private monetaryStance = document.getElementById('monetary-stance') as HTMLElement;

  private btnAdvanceSub = document.getElementById('btn-advance-sub') as HTMLElement;
  private balanceStatusText = document.getElementById('balance-status-text') as HTMLElement;

  // Freezes
  private freezeFiscal = document.getElementById('freeze-fiscal') as HTMLElement;
  private freezeFiscalQ = document.getElementById('freeze-fiscal-q') as HTMLElement;
  private freezeMonetary = document.getElementById('freeze-monetary') as HTMLElement;
  private freezeMonetaryQ = document.getElementById('freeze-monetary-q') as HTMLElement;

  // Tutorial
  private tutorialCard = document.getElementById('tutorial-backdrop') as HTMLElement;
  private tutPortrait = document.getElementById('tut-portrait') as HTMLImageElement;
  private tutStepBadge = document.getElementById('tut-step-badge') as HTMLElement;
  private tutTitle = document.getElementById('tut-title') as HTMLElement;
  private tutBody = document.getElementById('tut-body') as HTMLElement;
  private tutTip = document.getElementById('tut-tip') as HTMLElement;
  private btnTutPrev = document.getElementById('btn-tut-prev') as HTMLButtonElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;

  // Concept Wizard Modal
  private conceptModal = document.getElementById('concept-modal') as HTMLElement;
  private conceptPortrait = document.getElementById('concept-portrait') as HTMLImageElement;
  private conceptKicker = document.getElementById('concept-kicker') as HTMLElement;
  private conceptTitle = document.getElementById('concept-title') as HTMLElement;
  private conceptBody = document.getElementById('concept-body') as HTMLElement;
  private conceptTermTitle = document.getElementById('concept-term-title') as HTMLElement;
  private conceptTermDef = document.getElementById('concept-term-def') as HTMLElement;
  private conceptAdvice = document.getElementById('concept-advice') as HTMLElement;

  // Compromise Modal
  private compromiseModal = document.getElementById('compromise-modal') as HTMLElement;
  private dealList = document.getElementById('deal-list') as HTMLElement;

  // Glossary Modal
  private glossaryModal = document.getElementById('glossary-modal') as HTMLElement;
  private glossaryList = document.getElementById('glossary-list') as HTMLElement;

  // Game Over Modal
  private gameoverModal = document.getElementById('gameover-modal') as HTMLElement;
  private goOutcome = document.getElementById('go-outcome') as HTMLElement;
  private goGrade = document.getElementById('go-grade') as HTMLElement;
  private goScore = document.getElementById('go-score') as HTMLElement;
  private goSummary = document.getElementById('go-summary') as HTMLElement;
  private goStatsGrid = document.getElementById('go-stats-grid') as HTMLElement;
  private goSparkline = document.getElementById('go-sparkline') as unknown as SVGSVGElement;
  private goLessons = document.getElementById('go-lessons') as HTMLElement;

  private highlightedEl: Element | null = null;
  private currentState: EconomyState | null = null;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.bindEvents();
    this.renderGlossaryList();
  }

  private bindEvents(): void {
    document.getElementById('btn-start')?.addEventListener('click', () => this.callbacks.onStart());
    document.getElementById('btn-advance')?.addEventListener('click', () => this.callbacks.onAdvanceQuarter());
    document.getElementById('btn-mute')?.addEventListener('click', () => this.callbacks.onToggleMute());
    document.getElementById('btn-play-again')?.addEventListener('click', () => this.callbacks.onPlayAgain());

    // Tax slider & steppers
    this.sliderTax.addEventListener('input', () => {
      this.callbacks.onLeverChange('tax', Number(this.sliderTax.value));
    });
    document.getElementById('btn-tax-down')?.addEventListener('click', () => {
      this.callbacks.onLeverChange('tax', Math.max(15, Number(this.sliderTax.value) - 1));
    });
    document.getElementById('btn-tax-up')?.addEventListener('click', () => {
      this.callbacks.onLeverChange('tax', Math.min(45, Number(this.sliderTax.value) + 1));
    });

    // Infrastructure spending slider & steppers
    this.sliderSpending.addEventListener('input', () => {
      this.callbacks.onLeverChange('spending', Number(this.sliderSpending.value));
    });
    document.getElementById('btn-spend-down')?.addEventListener('click', () => {
      this.callbacks.onLeverChange('spending', Math.max(100, Number(this.sliderSpending.value) - 10));
    });
    document.getElementById('btn-spend-up')?.addEventListener('click', () => {
      this.callbacks.onLeverChange('spending', Math.min(400, Number(this.sliderSpending.value) + 10));
    });

    // Interest rate slider & steppers
    this.sliderRate.addEventListener('input', () => {
      this.callbacks.onLeverChange('rate', Number(this.sliderRate.value));
    });
    document.getElementById('btn-rate-down')?.addEventListener('click', () => {
      const next = Math.max(0.5, Math.round((Number(this.sliderRate.value) - 0.5) * 4) / 4);
      this.callbacks.onLeverChange('rate', next);
    });
    document.getElementById('btn-rate-up')?.addEventListener('click', () => {
      const next = Math.min(10.0, Math.round((Number(this.sliderRate.value) + 0.5) * 4) / 4);
      this.callbacks.onLeverChange('rate', next);
    });

    // Glossary triggers
    document.getElementById('btn-glossary')?.addEventListener('click', () => this.openGlossary());
    document.getElementById('btn-glossary-close')?.addEventListener('click', () => {
      this.glossaryModal.classList.add('hidden');
    });
    document.querySelectorAll('[data-glossary]').forEach((el) => {
      el.addEventListener('click', () => {
        const termId = el.getAttribute('data-glossary') ?? undefined;
        this.openGlossary(termId);
      });
    });

    // Tutorial navigation
    document.getElementById('btn-tut-skip')?.addEventListener('click', () => {
      this.clearHighlight();
      this.callbacks.onTutorialDone();
    });
    this.btnTutPrev.addEventListener('click', () => {
      if (!this.currentState) return;
      this.callbacks.onTutorialStepChange(Math.max(0, this.currentState.tutorialStep - 1));
    });
    this.btnTutNext.addEventListener('click', () => {
      if (!this.currentState) return;
      if (this.currentState.tutorialStep >= TUTORIAL_STEPS.length - 1) {
        this.clearHighlight();
        this.callbacks.onTutorialDone();
      } else {
        this.callbacks.onTutorialStepChange(this.currentState.tutorialStep + 1);
      }
    });

    // Concept Modal close
    document.getElementById('btn-concept-close')?.addEventListener('click', () => {
      this.conceptModal.classList.add('hidden');
    });

    // Compromise Modal open / close
    document.getElementById('btn-compromise-fiscal')?.addEventListener('click', () => this.openCompromiseModal());
    document.getElementById('btn-compromise-monetary')?.addEventListener('click', () => this.openCompromiseModal());
    document.getElementById('btn-compromise-cancel')?.addEventListener('click', () => {
      this.compromiseModal.classList.add('hidden');
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.glossaryModal.classList.add('hidden');
        this.compromiseModal.classList.add('hidden');
        this.conceptModal.classList.add('hidden');
      } else if (e.key === 'm' || e.key === 'M') {
        this.callbacks.onToggleMute();
      } else if ((e.key === 'Enter' || e.key === ' ') && this.currentState?.screen === 'playing') {
        const anyModalOpen =
          !this.conceptModal.classList.contains('hidden') ||
          !this.compromiseModal.classList.contains('hidden') ||
          !this.glossaryModal.classList.contains('hidden') ||
          !this.tutorialCard.classList.contains('hidden');
        if (!anyModalOpen && document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          this.callbacks.onAdvanceQuarter();
        }
      }
    });
  }

  getStageRect(): { top: number; bottom: number; left: number; right: number } {
    if (this.hudLayer.classList.contains('hidden')) {
      return { top: 40, bottom: window.innerHeight - 40, left: 20, right: window.innerWidth - 20 };
    }
    const r = this.stageSpacer.getBoundingClientRect();
    if (r.height < 60) {
      return { top: 90, bottom: window.innerHeight - 160, left: 16, right: window.innerWidth - 16 };
    }
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
  }

  updateMuteButton(muted: boolean): void {
    this.muteGlyph.textContent = muted ? '✕' : '♪';
    this.muteLabel.textContent = muted ? 'Muted' : 'Audio';
  }

  sync(state: EconomyState): void {
    this.currentState = state;

    // Screen visibility
    const isTitle = state.screen === 'title';
    const isPlaying = state.screen === 'playing';
    const isOver = state.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudLayer.classList.toggle('hidden', isTitle);
    this.gameoverModal.classList.toggle('hidden', !isOver);

    if (isTitle) {
      this.titleBestScore.textContent = state.bestScore > 0 ? `Best Stewardship Score: ${state.bestScore} / 100` : '';
      this.warningFrame.classList.remove('active');
      this.tutorialCard.classList.add('hidden');
      this.clearHighlight();
      return;
    }

    // Pulsing warning border when Inflation >= 3.5% or active freeze
    const inflationAlert = state.inflation >= 3.5;
    this.warningFrame.classList.toggle('active', isPlaying && inflationAlert);
    this.cardInflation.classList.toggle('alert-pulse', inflationAlert);

    // Quarter indicator
    this.hudQuarter.textContent = `Q${state.quarter} / ${state.maxQuarters}`;
    this.btnAdvanceSub.textContent =
      state.quarter < state.maxQuarters ? `Simulate Q${state.quarter} → Q${state.quarter + 1}` : 'Final Review';

    // Metric 1: Inflation
    this.valInflation.textContent = `${state.inflation.toFixed(1)}%`;
    const infDiff = state.inflation - state.prevInflation;
    this.deltaInflation.textContent = state.quarter === 1 ? 'SPIKE' : `${infDiff >= 0 ? '+' : ''}${infDiff.toFixed(1)}%`;
    this.deltaInflation.className = `metric-delta ${state.inflation >= 3.5 ? 'bad' : state.inflation <= 2.8 && state.inflation >= 1.3 ? 'good' : 'warn'}`;
    this.barInflation.style.width = `${Math.min(100, Math.max(4, (state.inflation / 8) * 100))}%`;
    this.barInflation.style.backgroundColor = state.inflation >= 3.5 ? '#df4d4d' : state.inflation <= 2.8 && state.inflation >= 1.3 ? '#2ea375' : '#e29632';

    // Metric 2: Unemployment
    this.valUnemployment.textContent = `${state.unemployment.toFixed(1)}%`;
    const unDiff = state.unemployment - state.prevUnemployment;
    this.deltaUnemployment.textContent = `${unDiff >= 0 ? '+' : ''}${unDiff.toFixed(1)}%`;
    this.deltaUnemployment.className = `metric-delta ${state.unemployment > 5.8 ? 'bad' : state.unemployment <= 5.2 && state.unemployment >= 3.5 ? 'good' : 'warn'}`;
    this.barUnemployment.style.width = `${Math.min(100, Math.max(6, (state.unemployment / 10) * 100))}%`;
    this.barUnemployment.style.backgroundColor = state.unemployment > 5.8 ? '#df4d4d' : state.unemployment <= 5.2 ? '#57b8d4' : '#e29632';
    this.cardUnemployment.classList.toggle('status-good', state.unemployment >= 3.5 && state.unemployment <= 5.2);
    this.cardUnemployment.classList.toggle('status-warn', state.unemployment > 5.5);

    // Metric 3: Public Satisfaction
    this.valSatisfaction.textContent = `${state.satisfaction}%`;
    const satDiff = state.satisfaction - state.prevSatisfaction;
    this.deltaSatisfaction.textContent = `${satDiff >= 0 ? '+' : ''}${satDiff}%`;
    this.deltaSatisfaction.className = `metric-delta ${state.satisfaction < 48 ? 'bad' : state.satisfaction >= 65 ? 'good' : 'warn'}`;
    this.barSatisfaction.style.width = `${state.satisfaction}%`;
    this.barSatisfaction.style.backgroundColor = state.satisfaction < 48 ? '#df4d4d' : state.satisfaction >= 65 ? '#2ea375' : '#e29632';
    this.cardSatisfaction.classList.toggle('alert-pulse', state.satisfaction < 46);

    // Metric 4: National Debt
    this.valDebt.textContent = `${state.debtGdp.toFixed(1)}%`;
    const debtDiff = state.debtGdp - state.prevDebtGdp;
    this.deltaDebt.textContent = `${debtDiff >= 0 ? '+' : ''}${debtDiff.toFixed(1)}%`;
    this.deltaDebt.className = `metric-delta ${state.debtGdp > 85 ? 'bad' : state.debtGdp <= 72 ? 'good' : 'warn'}`;
    this.barDebt.style.width = `${Math.min(100, Math.max(10, (state.debtGdp / 120) * 100))}%`;
    this.barDebt.style.backgroundColor = state.debtGdp > 85 ? '#df4d4d' : '#d4a64a';

    // Ticker
    this.tickerBadge.textContent = state.activeTickerBadge;
    this.tickerBadge.className = `ticker-badge ${state.activeTickerSeverity}`;
    this.tickerText.textContent = state.activeTickerText;

    // Policy Levers
    this.sliderTax.value = String(state.taxRate);
    this.readoutTax.textContent = `${state.taxRate}%`;

    this.sliderSpending.value = String(state.infraSpending);
    this.readoutSpending.textContent = `$${state.infraSpending}B`;

    const lagVal = state.pendingFiscalImpulse;
    this.fiscalPipeline.textContent =
      Math.abs(lagVal) < 0.04
        ? 'Lag Queue: Neutral'
        : lagVal > 0
          ? `Lag Queue: +Stimulus`
          : `Lag Queue: −Cooling`;

    this.sliderRate.value = String(state.interestRate);
    this.readoutRate.textContent = `${state.interestRate.toFixed(2)}%`;
    this.monetaryStance.textContent =
      state.interestRate > 3.75
        ? 'Tightening (Cooling)'
        : state.interestRate < 2.5
          ? 'Stimulating (Easy)'
          : 'Neutral Stance';

    // Balance Status Pill
    const status = getBalanceStatusLabel(state);
    this.balanceStatusText.textContent = status.label;
    this.balanceStatusText.style.color =
      status.tone === 'good' ? '#8df0c4' : status.tone === 'bad' ? '#ff9c9c' : '#ffd38c';

    // Cabinet Shuffle Freezes
    this.freezeFiscal.classList.toggle('hidden', state.frozenLever !== 'fiscal');
    this.freezeFiscalQ.textContent = String(state.freezeQuartersLeft);
    this.freezeMonetary.classList.toggle('hidden', state.frozenLever !== 'monetary');
    this.freezeMonetaryQ.textContent = String(state.freezeQuartersLeft);

    // Tutorial Card
    this.syncTutorial(state);

    // Final Evaluation Modal
    if (isOver) {
      this.renderGameOver(state);
    }
  }

  private syncTutorial(state: EconomyState): void {
    if (!state.tutorialActive || state.screen !== 'playing') {
      this.tutorialCard.classList.add('hidden');
      this.clearHighlight();
      return;
    }

    const step = TUTORIAL_STEPS[state.tutorialStep];
    if (!step) {
      this.tutorialCard.classList.add('hidden');
      this.clearHighlight();
      return;
    }

    this.tutorialCard.classList.remove('hidden');
    this.tutPortrait.src =
      step.advisor === 'central_bank'
        ? 'assets/sprites/advisor_central_bank.png'
        : 'assets/sprites/advisor_treasury.png';
    this.tutPortrait.classList.toggle('is-treasury', step.advisor === 'treasury');
    this.tutStepBadge.textContent = `TUTORIAL ${state.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
    this.tutTitle.textContent = step.title;
    this.tutBody.textContent = step.body;
    this.tutTip.textContent = step.tip;

    this.btnTutPrev.classList.toggle('hidden', state.tutorialStep === 0);
    this.btnTutNext.textContent =
      state.tutorialStep >= TUTORIAL_STEPS.length - 1 ? 'Start Steering!' : 'Next Step';

    this.clearHighlight();
    if (step.highlightSelector) {
      const target = document.querySelector(step.highlightSelector);
      if (target) {
        target.classList.add('tut-highlight');
        this.highlightedEl = target;
      }
    }
  }

  private clearHighlight(): void {
    if (this.highlightedEl) {
      this.highlightedEl.classList.remove('tut-highlight');
      this.highlightedEl = null;
    }
  }

  showShockConcept(shock: ShockEvent): void {
    this.conceptPortrait.src =
      shock.advisor === 'central_bank'
        ? 'assets/sprites/advisor_central_bank.png'
        : 'assets/sprites/advisor_treasury.png';
    this.conceptPortrait.classList.toggle('is-treasury', shock.advisor === 'treasury');
    this.conceptKicker.textContent = `ECONOMIC BRIEFING • QUARTER ${shock.quarter}`;
    this.conceptTitle.textContent = shock.title;
    this.conceptBody.textContent = shock.briefing;
    this.conceptTermTitle.textContent = `Key Concept: ${shock.termTitle}`;
    this.conceptTermDef.textContent = shock.termDef;
    this.conceptAdvice.textContent = `Advisor Tip: ${shock.advice}`;
    this.conceptModal.classList.remove('hidden');
  }

  showShuffleConcept(target: 'fiscal' | 'monetary'): void {
    this.conceptPortrait.src =
      target === 'monetary'
        ? 'assets/sprites/advisor_central_bank.png'
        : 'assets/sprites/advisor_treasury.png';
    this.conceptPortrait.classList.toggle('is-treasury', target === 'fiscal');
    this.conceptKicker.textContent = 'CABINET SHUFFLE ALERT';
    this.conceptTitle.textContent =
      target === 'fiscal' ? 'Parliament Budget Deadlock!' : 'Central Bank Board Review!';
    this.conceptBody.textContent =
      'Low public satisfaction or prolonged high inflation has shaken confidence in leadership! One of your policy levers is temporarily frozen for 2 quarters.';
    this.conceptTermTitle.textContent = 'Key Concept: Policy Independence & Compromise';
    this.conceptTermDef.textContent =
      'In real life, when economic pain drags on, lawmakers and central bankers face intense political pressure. You can either manage with your remaining lever for 2 quarters, or click "Negotiate Compromise" to strike a bipartisan deal with a clear trade-off.';
    this.conceptAdvice.textContent =
      'Advisor Tip: Click "Negotiate Compromise" on the locked panel if you need that lever immediately!';
    this.conceptModal.classList.remove('hidden');
  }

  private openCompromiseModal(): void {
    this.dealList.innerHTML = '';
    for (const deal of COMPROMISE_DEALS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'deal-btn';
      btn.innerHTML = `
        <div class="deal-name">${deal.title}</div>
        <div class="deal-desc">${deal.description}</div>
        <div class="deal-tradeoff">${deal.tradeoffLabel}</div>
      `;
      btn.addEventListener('click', () => {
        this.compromiseModal.classList.add('hidden');
        this.callbacks.onCompromiseSelect(deal.id);
      });
      this.dealList.appendChild(btn);
    }
    this.compromiseModal.classList.remove('hidden');
  }

  private renderGlossaryList(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of GLOSSARY_ENTRIES) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.dataset.termId = entry.id;
      div.innerHTML = `
        <div class="glossary-term">${entry.term}</div>
        <p class="glossary-def">${entry.definition}</p>
        <p class="glossary-example">Real-world example: ${entry.example}</p>
      `;
      this.glossaryList.appendChild(div);
    }
  }

  openGlossary(focusTermId?: string): void {
    this.glossaryModal.classList.remove('hidden');
    let focusedEl: HTMLElement | null = null;
    this.glossaryList.querySelectorAll('.glossary-item').forEach((node) => {
      const el = node as HTMLElement;
      const match = focusTermId && el.dataset.termId === focusTermId;
      el.classList.toggle('focused', Boolean(match));
      if (match) focusedEl = el;
    });
    if (focusedEl) {
      (focusedEl as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  private renderGameOver(state: EconomyState): void {
    const evalRes = evaluateFinalOutcome(state);
    this.goOutcome.textContent = evalRes.outcomeTitle;
    this.goGrade.textContent = evalRes.grade;
    this.goScore.textContent = `${evalRes.score} / 100`;
    this.goSummary.textContent = evalRes.summary;
    this.goLessons.textContent = evalRes.coordinationLesson;

    this.goStatsGrid.innerHTML = `
      <div class="go-stat"><span class="go-stat-lbl">Final Inflation</span><span class="go-stat-val">${state.inflation.toFixed(1)}%</span></div>
      <div class="go-stat"><span class="go-stat-lbl">Final Unemp.</span><span class="go-stat-val">${state.unemployment.toFixed(1)}%</span></div>
      <div class="go-stat"><span class="go-stat-lbl">Satisfaction</span><span class="go-stat-val">${state.satisfaction}%</span></div>
      <div class="go-stat"><span class="go-stat-lbl">National Debt</span><span class="go-stat-val">${state.debtGdp.toFixed(1)}%</span></div>
    `;

    this.renderSparkline(state);
  }

  private renderSparkline(state: EconomyState): void {
    const w = 560;
    const h = 120;
    const padX = 24;
    const padY = 14;
    const maxVal = 10;
    const n = Math.max(2, state.history.length);

    const xOf = (idx: number) => padX + (idx / (n - 1)) * (w - padX * 2);
    const yOf = (val: number) => h - padY - (Math.min(maxVal, Math.max(0, val)) / maxVal) * (h - padY * 2);

    const infPts = state.history.map((s, i) => `${xOf(i).toFixed(1)},${yOf(s.inflation).toFixed(1)}`).join(' ');
    const unPts = state.history.map((s, i) => `${xOf(i).toFixed(1)},${yOf(s.unemployment).toFixed(1)}`).join(' ');

    const targetInfY = yOf(2.0);
    const targetUnY = yOf(4.5);

    this.goSparkline.innerHTML = `
      <line x1="${padX}" y1="${targetInfY}" x2="${w - padX}" y2="${targetInfY}" stroke="rgba(226,150,50,0.35)" stroke-dasharray="4 4" />
      <line x1="${padX}" y1="${targetUnY}" x2="${w - padX}" y2="${targetUnY}" stroke="rgba(87,184,212,0.35)" stroke-dasharray="4 4" />
      <polyline fill="none" stroke="#e29632" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${infPts}" />
      <polyline fill="none" stroke="#57b8d4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${unPts}" />
      <text x="${w - padX}" y="${targetInfY - 4}" fill="#e29632" font-size="10" font-family="SpaceMono" text-anchor="end">2% Inf Target</text>
      <text x="${w - padX}" y="${targetUnY - 4}" fill="#57b8d4" font-size="10" font-family="SpaceMono" text-anchor="end">4.5% Unemp Target</text>
    `;
  }
}
