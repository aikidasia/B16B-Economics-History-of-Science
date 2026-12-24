import type { AudioManager } from '@pillowfort/web-kit/audio';
import {
  ACTIONS,
  CIVIC_EVENTS,
  CONCEPTS,
  PILLARS,
  POLICIES,
  TUTORIAL_STEPS,
} from '../data/civicData';
import type { CivicSimulation } from '../sim/CivicSimulation';
import type { CivicEventDef, PillarId, SimulationState } from '../types';

export class DashboardUI {
  private sim: CivicSimulation;
  private audio: AudioManager;
  private activeMobilePillar: PillarId = 'macro';
  private bannerTimeout: number | null = null;
  private hasSavedRun = false;

  // Cached DOM references
  private titleOverlay: HTMLElement;
  private hudLayer: HTMLElement;
  private btnStartNew: HTMLButtonElement;
  private btnContinueSave: HTMLButtonElement;

  private hudYearText: HTMLElement;
  private hudYearFill: HTMLElement;
  private valProsperity: HTMLElement;
  private valTrust: HTMLElement;
  private valInnovation: HTMLElement;
  private valEquity: HTMLElement;
  private valTreasury: HTMLElement;
  private deltaProsperity: HTMLElement;
  private deltaTrust: HTMLElement;
  private deltaInnovation: HTMLElement;
  private deltaEquity: HTMLElement;
  private deltaTreasury: HTMLElement;
  private valSynergy: HTMLElement;

  private btnPause: HTMLButtonElement;
  private btnSpeed1x: HTMLButtonElement;
  private btnSpeed2x: HTMLButtonElement;
  private btnNextYear: HTMLButtonElement;
  private btnGlossary: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private statusBanner: HTMLElement;
  private statusBannerText: HTMLElement;
  private mobileTabsEl: HTMLElement;
  private pillarsGridEl: HTMLElement;

  // Tutorial
  private tutorialCard: HTMLElement;
  private tutStepBadge: HTMLElement;
  private tutTitle: HTMLElement;
  private tutText: HTMLElement;
  private btnTutPrev: HTMLButtonElement;
  private btnTutNext: HTMLButtonElement;
  private btnTutSkip: HTMLButtonElement;

  // Modals
  private conceptModal: HTMLElement;
  private conceptTag: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptPlain: HTMLElement;
  private conceptRealworld: HTMLElement;
  private conceptIngame: HTMLElement;
  private btnConceptClose: HTMLButtonElement;

  private eventModal: HTMLElement;
  private eventTag: HTMLElement;
  private eventTitle: HTMLElement;
  private eventDesc: HTMLElement;
  private eventChoicesEl: HTMLElement;

  private glossaryModal: HTMLElement;
  private glossaryListEl: HTMLElement;
  private btnGlossaryClose: HTMLButtonElement;

  private reportModal: HTMLElement;
  private reportTag: HTMLElement;
  private reportTitle: HTMLElement;
  private reportGrade: HTMLElement;
  private reportSummary: HTMLElement;
  private reportGrid: HTMLElement;
  private btnRestartTerm: HTMLButtonElement;

  private onNewGameCallback: () => void;
  private onContinueCallback: () => void;

  constructor(
    sim: CivicSimulation,
    audio: AudioManager,
    callbacks: { onNewGame: () => void; onContinue: () => void }
  ) {
    this.sim = sim;
    this.audio = audio;
    this.onNewGameCallback = callbacks.onNewGame;
    this.onContinueCallback = callbacks.onContinue;

    const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

    this.titleOverlay = $('title-overlay');
    this.hudLayer = $('hud-layer');
    this.btnStartNew = $('btn-start-new');
    this.btnContinueSave = $('btn-continue-save');

    this.hudYearText = $('hud-year-text');
    this.hudYearFill = $('hud-year-fill');
    this.valProsperity = $('val-prosperity');
    this.valTrust = $('val-trust');
    this.valInnovation = $('val-innovation');
    this.valEquity = $('val-equity');
    this.valTreasury = $('val-treasury');
    this.deltaProsperity = $('delta-prosperity');
    this.deltaTrust = $('delta-trust');
    this.deltaInnovation = $('delta-innovation');
    this.deltaEquity = $('delta-equity');
    this.deltaTreasury = $('delta-treasury');
    this.valSynergy = $('val-synergy');

    this.btnPause = $('btn-pause');
    this.btnSpeed1x = $('btn-speed-1x');
    this.btnSpeed2x = $('btn-speed-2x');
    this.btnNextYear = $('btn-next-year');
    this.btnGlossary = $('btn-glossary');
    this.btnMute = $('btn-mute');

    this.statusBanner = $('status-banner');
    this.statusBannerText = $('status-banner-text');
    this.mobileTabsEl = $('mobile-pillar-tabs');
    this.pillarsGridEl = $('pillars-grid');

    this.tutorialCard = $('tutorial-card');
    this.tutStepBadge = $('tut-step-badge');
    this.tutTitle = $('tut-title');
    this.tutText = $('tut-text');
    this.btnTutPrev = $('btn-tut-prev');
    this.btnTutNext = $('btn-tut-next');
    this.btnTutSkip = $('btn-tut-skip');

    this.conceptModal = $('concept-modal');
    this.conceptTag = $('concept-tag');
    this.conceptTitle = $('concept-title');
    this.conceptPlain = $('concept-plain');
    this.conceptRealworld = $('concept-realworld');
    this.conceptIngame = $('concept-ingame');
    this.btnConceptClose = $('btn-concept-close');

    this.eventModal = $('event-modal');
    this.eventTag = $('event-tag');
    this.eventTitle = $('event-title');
    this.eventDesc = $('event-desc');
    this.eventChoicesEl = $('event-choices');

    this.glossaryModal = $('glossary-modal');
    this.glossaryListEl = $('glossary-list');
    this.btnGlossaryClose = $('btn-glossary-close');

    this.reportModal = $('report-modal');
    this.reportTag = $('report-tag');
    this.reportTitle = $('report-title');
    this.reportGrade = $('report-grade');
    this.reportSummary = $('report-summary');
    this.reportGrid = $('report-grid');
    this.btnRestartTerm = $('btn-restart-term');

    this.buildPillarPanels();
    this.bindEvents();
    this.bindSimulationEvents();
    this.render(this.sim.state);
  }

  public setHasSavedRun(hasSave: boolean): void {
    this.hasSavedRun = hasSave;
    this.btnContinueSave.style.display = this.hasSavedRun ? 'inline-block' : 'none';
  }

  public focusPillar(pillar: PillarId): void {
    this.activeMobilePillar = pillar;
    this.updateMobileTabs();
    const panel = this.pillarsGridEl.querySelector(`.pillar-panel[data-pillar="${pillar}"]`);
    if (panel) {
      panel.classList.add('tutorial-highlight');
      window.setTimeout(() => {
        if (this.sim.state.tutorialStep === -1) {
          panel.classList.remove('tutorial-highlight');
        }
      }, 650);
    }
    this.audio.playSfx('ui_click');
  }

  private buildPillarPanels(): void {
    this.mobileTabsEl.innerHTML = '';
    this.pillarsGridEl.innerHTML = '';

    for (const pillar of PILLARS) {
      // Mobile tab button
      const tab = document.createElement('button');
      tab.className = `pillar-tab-btn${pillar.id === this.activeMobilePillar ? ' active' : ''}`;
      tab.dataset.pillar = pillar.id;
      tab.style.borderColor = pillar.id === this.activeMobilePillar ? pillar.color : '';
      tab.innerHTML = `<span>${pillar.icon} ${pillar.shortTitle}</span><span id="tab-score-${pillar.id}" style="font-size:11px;color:${pillar.color};">55</span>`;
      tab.addEventListener('click', () => {
        this.activeMobilePillar = pillar.id;
        this.audio.playSfx('ui_click');
        this.updateMobileTabs();
      });
      this.mobileTabsEl.appendChild(tab);

      // Pillar Panel Card
      const panel = document.createElement('article');
      panel.className = `pillar-panel${pillar.id === this.activeMobilePillar ? ' mobile-active' : ''}`;
      panel.dataset.pillar = pillar.id;

      const policies = POLICIES.filter((p) => p.pillar === pillar.id);
      const action = ACTIONS.find((a) => a.pillar === pillar.id)!;

      panel.innerHTML = `
        <div class="pillar-header">
          <div class="pillar-title-group">
            <span class="pillar-icon">${pillar.icon}</span>
            <span class="pillar-title">${pillar.title}</span>
          </div>
          <span id="score-pillar-${pillar.id}" class="pillar-score-badge">55</span>
        </div>

        <div class="slider-row">
          <div class="slider-label-row">
            <span>Annual Budget</span>
            <span id="budget-val-${pillar.id}" class="slider-val">50%</span>
          </div>
          <input id="slider-${pillar.id}" class="civic-slider" type="range" min="10" max="100" step="5" value="50" aria-label="${pillar.title} budget" />
        </div>

        <div class="policies-list">
          ${policies
            .map(
              (pol) => `
            <div class="policy-row">
              <button class="policy-toggle" data-policy="${pol.id}">
                <span>${pol.shortLabel}</span>
                <span class="policy-cost">-$${pol.annualCost}M</span>
              </button>
              <button class="info-dot-btn" data-concept="${pol.conceptId}" title="Plain-language explanation" aria-label="Explain ${pol.name}">?</button>
            </div>
          `
            )
            .join('')}
        </div>

        <button class="action-btn" data-action="${action.id}" title="${action.description}">
          <span>${action.name}</span>
          <span id="action-meta-${action.id}" style="color: #ffd166;">-$${action.cost}M</span>
        </button>
      `;

      // Bind slider
      const slider = panel.querySelector(`#slider-${pillar.id}`) as HTMLInputElement;
      slider.addEventListener('input', () => {
        this.sim.setBudget(pillar.id, Number(slider.value));
      });
      slider.addEventListener('change', () => {
        this.audio.playSfx('ui_click');
      });

      // Bind policies
      panel.querySelectorAll<HTMLButtonElement>('.policy-toggle').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pid = btn.dataset.policy!;
          this.sim.togglePolicy(pid);
        });
      });

      // Bind concept info buttons
      panel.querySelectorAll<HTMLButtonElement>('.info-dot-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cid = btn.dataset.concept!;
          this.audio.playSfx('ui_click');
          this.showConceptModal(cid);
        });
      });

      // Bind instant action button
      const actBtn = panel.querySelector<HTMLButtonElement>('.action-btn')!;
      actBtn.addEventListener('click', () => {
        this.sim.triggerAction(action.id);
      });

      this.pillarsGridEl.appendChild(panel);
    }
  }

  private bindEvents(): void {
    this.btnStartNew.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('milestone_fanfare');
      this.onNewGameCallback();
    });

    this.btnContinueSave.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('policy_on');
      this.onContinueCallback();
    });

    this.btnPause.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.sim.setSpeed(0);
    });
    this.btnSpeed1x.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.sim.setSpeed(1);
    });
    this.btnSpeed2x.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.sim.setSpeed(2);
    });
    this.btnNextYear.addEventListener('click', () => {
      this.audio.playSfx('year_tick');
      if (this.sim.state.tutorialStep >= 0) {
        this.sim.setTutorialStep(-1);
      }
      this.sim.advanceYear();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.openGlossary();
    });
    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.glossaryModal.classList.add('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    // Metric pill clicks open their plain-language explanation
    document.querySelectorAll<HTMLElement>('.metric-pill, .synergy-chip').forEach((el) => {
      el.addEventListener('click', () => {
        const cid = el.dataset.concept;
        if (cid) {
          this.audio.playSfx('ui_click');
          this.showConceptModal(cid);
        }
      });
    });

    // Tutorial navigation
    this.btnTutPrev.addEventListener('click', () => {
      this.audio.playSfx('tutorial_step');
      const cur = this.sim.state.tutorialStep;
      if (cur > 0) this.sim.setTutorialStep(cur - 1);
    });
    this.btnTutNext.addEventListener('click', () => {
      this.audio.playSfx('tutorial_step');
      this.sim.setTutorialStep(this.sim.state.tutorialStep + 1);
    });
    this.btnTutSkip.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.sim.setTutorialStep(-1);
    });

    // Concept modal close
    this.btnConceptClose.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.conceptModal.classList.add('hidden');
    });

    // Restart from Report Card
    this.btnRestartTerm.addEventListener('click', () => {
      this.audio.playSfx('milestone_fanfare');
      this.reportModal.classList.add('hidden');
      this.onNewGameCallback();
    });
  }

  private bindSimulationEvents(): void {
    this.sim.on('stateChanged', (state) => this.render(state));

    this.sim.on('policyToggled', (_id, enabled) => {
      this.audio.playSfx(enabled ? 'policy_on' : 'policy_off');
    });

    this.sim.on('actionTriggered', () => {
      this.audio.playSfx('milestone_fanfare');
    });

    this.sim.on('yearAdvanced', () => {
      this.audio.playSfx('year_tick', { volume: 0.65 });
    });

    this.sim.on('conceptUnlocked', (conceptId) => {
      this.showConceptModal(conceptId);
    });

    this.sim.on('eventTriggered', (ev) => {
      this.audio.playSfx('event_alert');
      this.showEventModal(ev);
    });

    this.sim.on('milestoneAchieved', (ms) => {
      this.audio.playSfx('milestone_fanfare');
      this.showBanner(`★ ${ms.title}: ${ms.message}`);
    });

    this.sim.on('bannerMessage', (msg) => {
      this.showBanner(msg);
    });

    this.sim.on('gameEnded', (state) => {
      this.audio.playSfx('milestone_fanfare');
      this.showReportCard(state);
    });
  }

  private updateMobileTabs(): void {
    this.mobileTabsEl.querySelectorAll<HTMLButtonElement>('.pillar-tab-btn').forEach((btn) => {
      const pid = btn.dataset.pillar as PillarId;
      const p = PILLARS.find((x) => x.id === pid)!;
      const active = pid === this.activeMobilePillar;
      btn.classList.toggle('active', active);
      btn.style.borderColor = active ? p.color : '';
    });
    this.pillarsGridEl.querySelectorAll<HTMLElement>('.pillar-panel').forEach((panel) => {
      panel.classList.toggle('mobile-active', panel.dataset.pillar === this.activeMobilePillar);
    });
  }

  private showBanner(msg: string): void {
    this.statusBannerText.textContent = msg;
    this.statusBanner.classList.remove('hidden');
    if (this.bannerTimeout !== null) {
      window.clearTimeout(this.bannerTimeout);
    }
    this.bannerTimeout = window.setTimeout(() => {
      this.statusBanner.classList.add('hidden');
    }, 4500);
  }

  public showConceptModal(conceptId: string): void {
    const c = CONCEPTS[conceptId];
    if (!c) return;
    this.conceptTag.textContent = `Civic Academy • ${c.category}`;
    this.conceptTitle.textContent = c.term;
    this.conceptPlain.textContent = c.plainEnglish;
    this.conceptRealworld.textContent = c.realWorld;
    this.conceptIngame.textContent = c.inGame;
    this.conceptModal.classList.remove('hidden');
  }

  private showEventModal(ev: CivicEventDef): void {
    this.eventTag.textContent = `Year ${ev.year} • ${ev.category}`;
    this.eventTitle.textContent = ev.title;
    this.eventDesc.textContent = ev.description;
    this.eventChoicesEl.innerHTML = '';

    for (const choice of ev.choices) {
      const btn = document.createElement('button');
      btn.className = 'event-choice-btn';
      btn.innerHTML = `
        <div class="event-choice-title">${choice.title}</div>
        <div class="event-choice-desc">${choice.description}</div>
        <div class="event-choice-effects">${choice.effectsSummary}</div>
      `;
      btn.addEventListener('click', () => {
        this.audio.playSfx('policy_on');
        this.eventModal.classList.add('hidden');
        this.sim.resolveEvent(choice.id);
      });
      this.eventChoicesEl.appendChild(btn);
    }
    this.eventModal.classList.remove('hidden');
  }

  private openGlossary(): void {
    this.glossaryListEl.innerHTML = '';
    const unlocked = this.sim.state.unlockedConcepts;
    const allConcepts = Object.values(CONCEPTS);
    for (const c of allConcepts) {
      const isUnlocked = unlocked.includes(c.id);
      const item = document.createElement('div');
      item.className = 'glossary-item';
      item.style.opacity = isUnlocked ? '1' : '0.78';
      item.innerHTML = `
        <div class="glossary-term">${c.term} <span style="font-size:11px;color:#5eead4;margin-left:6px;">${c.category}</span></div>
        <div class="glossary-def">${c.plainEnglish}</div>
      `;
      this.glossaryListEl.appendChild(item);
    }
    this.glossaryModal.classList.remove('hidden');
  }

  private showReportCard(state: SimulationState): void {
    const avg = Math.round(this.sim.getAveragePillarScore());
    let grade = 'B';
    let legacyTitle = 'Resilient Knowledge City';
    let summary = '';

    if (state.endReason === 'trust_collapse') {
      this.reportTag.textContent = `Term Ended Early • Year ${state.year}`;
      grade = 'C';
      legacyTitle = 'Civic Trust Needs Rebuilding';
      summary =
        'Public Trust dropped to 0. Investing early in Media Literacy Labs, Open Town Halls, and Participatory Budgeting keeps neighborhoods united through tough years. Ready to try a new term?';
    } else if (state.endReason === 'insolvency') {
      this.reportTag.textContent = `Term Ended Early • Year ${state.year}`;
      grade = 'C';
      legacyTitle = 'City Treasury Recovery Needed';
      summary =
        'Extended deficits strained the City Treasury. Balancing annual budgets and growing Prosperity early ensures sustainable funding for all four pillars. Ready to try a new term?';
    } else {
      this.reportTag.textContent = '30-Year Civic Capstone Complete!';
      if (avg >= 82 && state.metrics.treasury >= 20) {
        grade = 'S';
        legacyTitle = 'Beacon of Civic Flourishing';
        summary =
          'Extraordinary leadership! You harmonized macroeconomics, high-trust civic dialogue, open research, and inclusive democracy to build a radiant 21st-century Knowledge City.';
      } else if (avg >= 70) {
        grade = 'A';
        legacyTitle = 'Thriving Knowledge Metropolis';
        summary =
          'Well done, Chief Civic Architect! Knowledge City flourished across 30 years with strong public goods, engaged residents, and resilient civic institutions.';
      } else if (avg >= 55) {
        grade = 'B';
        legacyTitle = 'Steady Civic Stewardship';
        summary =
          'Knowledge City navigated 30 years of real-world change and stayed on solid ground. Next term, aim for Four-Pillar Synergy to unlock a Golden Age!';
      } else {
        grade = 'C+';
        legacyTitle = 'Emerging Civic Foundation';
        summary =
          'You guided Knowledge City to Year 30! Experiment with balancing all four consoles together to grow both prosperity and public trust.';
      }
    }

    this.reportTitle.textContent = legacyTitle;
    this.reportGrade.textContent = grade;
    this.reportSummary.textContent = summary;
    this.reportGrid.innerHTML = `
      <div class="report-stat">
        <div class="report-stat-label">Prosperity</div>
        <div class="report-stat-val" style="color: var(--p-macro);">${Math.round(state.metrics.prosperity)} / 100</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">Public Trust</div>
        <div class="report-stat-val" style="color: var(--p-dialogue);">${Math.round(state.metrics.trust)} / 100</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">Innovation</div>
        <div class="report-stat-val" style="color: var(--p-research);">${Math.round(state.metrics.innovation)} / 100</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">Equity &amp; Inclusion</div>
        <div class="report-stat-val" style="color: var(--p-democracy);">${Math.round(state.metrics.equity)} / 100</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">Final Treasury</div>
        <div class="report-stat-val" style="color: var(--gold);">$${Math.round(state.metrics.treasury)}M</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">Capstone Score</div>
        <div class="report-stat-val">${state.score} (Best: ${state.highScore})</div>
      </div>
    `;

    this.reportModal.classList.remove('hidden');
  }

  private updateMuteButton(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Muted' : 'Sound';
    this.btnMute.classList.toggle('active', !this.audio.isMuted());
  }

  private formatDelta(el: HTMLElement, val: number, isMoney = false): void {
    const rounded = Math.round(val * 10) / 10;
    const sign = rounded > 0 ? '+' : '';
    el.textContent = isMoney ? `${sign}$${Math.round(rounded)}M` : `${sign}${rounded}`;
    el.className = `metric-delta ${rounded > 0.05 ? 'pos' : rounded < -0.05 ? 'neg' : 'flat'}`;
  }

  public render(state: SimulationState): void {
    // Screen visibility
    const onTitle = state.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !onTitle);
    this.hudLayer.classList.toggle('hidden', onTitle);
    this.updateMuteButton();

    if (onTitle) return;

    // Year & Progress
    this.hudYearText.textContent = `Year ${state.year} / ${state.maxYears}`;
    const pct = Math.min(100, ((state.year - 1 + state.yearProgress) / (state.maxYears - 1)) * 100);
    this.hudYearFill.style.width = `${Math.max(3, pct)}%`;

    // Global Metrics
    this.valProsperity.textContent = `${Math.round(state.metrics.prosperity)}`;
    this.valTrust.textContent = `${Math.round(state.metrics.trust)}`;
    this.valInnovation.textContent = `${Math.round(state.metrics.innovation)}`;
    this.valEquity.textContent = `${Math.round(state.metrics.equity)}`;
    this.valTreasury.textContent = `$${Math.round(state.metrics.treasury)}M`;
    this.valTreasury.style.color = state.metrics.treasury < 0 ? '#ff8080' : '#ffffff';

    this.formatDelta(this.deltaProsperity, state.deltas.prosperity);
    this.formatDelta(this.deltaTrust, state.deltas.trust);
    this.formatDelta(this.deltaInnovation, state.deltas.innovation);
    this.formatDelta(this.deltaEquity, state.deltas.equity);
    this.formatDelta(this.deltaTreasury, state.deltas.treasury, true);

    this.valSynergy.textContent = state.synergyLevel;

    // Speed buttons
    this.btnPause.classList.toggle('active', state.speed === 0);
    this.btnSpeed1x.classList.toggle('active', state.speed === 1);
    this.btnSpeed2x.classList.toggle('active', state.speed === 2);

    // Update each Pillar Panel
    for (const pillar of PILLARS) {
      const score = Math.round(this.sim.getPillarScore(pillar.id));
      const scoreEl = document.getElementById(`score-pillar-${pillar.id}`);
      if (scoreEl) scoreEl.textContent = `${score}`;
      const tabScoreEl = document.getElementById(`tab-score-${pillar.id}`);
      if (tabScoreEl) tabScoreEl.textContent = `${score}`;

      const budgetVal = state.budgets[pillar.id];
      const bEl = document.getElementById(`budget-val-${pillar.id}`);
      if (bEl) bEl.textContent = `${budgetVal}%`;
      const slider = document.getElementById(`slider-${pillar.id}`) as HTMLInputElement | null;
      if (slider && Number(slider.value) !== budgetVal) {
        slider.value = String(budgetVal);
      }

      const panel = this.pillarsGridEl.querySelector(`.pillar-panel[data-pillar="${pillar.id}"]`);
      if (panel) {
        panel.classList.toggle('illuminated', score >= 62);
      }
    }

    // Policy toggle states
    this.pillarsGridEl.querySelectorAll<HTMLButtonElement>('.policy-toggle').forEach((btn) => {
      const pid = btn.dataset.policy!;
      btn.classList.toggle('active', Boolean(state.activePolicies[pid]));
    });

    // Action button cooldowns
    for (const act of ACTIONS) {
      const btn = this.pillarsGridEl.querySelector<HTMLButtonElement>(`.action-btn[data-action="${act.id}"]`);
      const meta = document.getElementById(`action-meta-${act.id}`);
      const cd = state.actionCooldowns[act.id] ?? 0;
      if (btn && meta) {
        btn.disabled = cd > 0;
        meta.textContent = cd > 0 ? `${cd}y wait` : `-$${act.cost}M`;
      }
    }

    // Active Event sync (in case restored from save)
    if (state.activeEventId && this.eventModal.classList.contains('hidden')) {
      const ev = CIVIC_EVENTS.find((e) => e.id === state.activeEventId);
      if (ev) this.showEventModal(ev);
    }

    // Tutorial card rendering
    if (state.tutorialStep >= 0 && state.tutorialStep < TUTORIAL_STEPS.length) {
      const step = TUTORIAL_STEPS[state.tutorialStep];
      this.tutorialCard.classList.remove('hidden');
      this.tutStepBadge.textContent = `Step ${state.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutText.textContent = step.text;
      this.btnTutPrev.style.visibility = state.tutorialStep === 0 ? 'hidden' : 'visible';
      this.btnTutNext.textContent =
        state.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Governing!' : 'Next';

      this.pillarsGridEl.querySelectorAll<HTMLElement>('.pillar-panel').forEach((panel) => {
        panel.classList.toggle(
          'tutorial-highlight',
          Boolean(step.highlightPillar && panel.dataset.pillar === step.highlightPillar)
        );
      });
      if (step.highlightPillar) {
        this.activeMobilePillar = step.highlightPillar;
        this.updateMobileTabs();
      }
    } else {
      this.tutorialCard.classList.add('hidden');
      this.pillarsGridEl.querySelectorAll<HTMLElement>('.pillar-panel').forEach((panel) => {
        panel.classList.remove('tutorial-highlight');
      });
    }
  }
}
