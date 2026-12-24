import { meijiAudio } from './audio';
import { CONCEPT_EXPLANATIONS, GLOSSARY, TUTORIAL_STEPS } from './data';
import {
  computeProjectedLedger,
  EMERGENCY_BOND_AMOUNT,
  FARM_SUBSIDY_COST,
  getTotalBudgetSpend,
  setBudgetAllocation,
} from './simulation';
import { BudgetKey, ConceptId, GameState, HistoricalEvent, SavedProfile } from './types';

interface UICallbacks {
  onStart: (withTutorial: boolean) => void;
  onEnactTurn: () => void;
  onRestart: () => void;
  onStateChanged: () => void;
}

const BUDGET_ITEMS: Array<{
  key: BudgetKey;
  title: string;
  desc: string;
  glossary: string;
}> = [
  {
    key: 'literacy',
    title: 'Universal Literacy & Academies',
    desc: 'Public schools & Western curricula; fast-tracks engineers and boosts all industry.',
    glossary: 'universal_literacy',
  },
  {
    key: 'rail',
    title: 'Rail & Telegraph Networks',
    desc: 'Connects prefectures, speeds grain delivery, and expands tax collection.',
    glossary: 'rail_telegraph',
  },
  {
    key: 'shipyards',
    title: 'Modern Shipyards & Heavy Industry',
    desc: 'Builds ironclad steamships and steelworks to protect National Sovereignty.',
    glossary: 'shipyards',
  },
  {
    key: 'silk',
    title: 'Export Silk Quality',
    desc: 'Mechanized filature mills & grading; earns vital foreign currency.',
    glossary: 'export_quality',
  },
];

export class MeijiUI {
  private callbacks: UICallbacks;
  private highlightedEl: Element | null = null;
  private activeModalKind: 'none' | 'concept' | 'event' | 'glossary' | 'report' = 'none';

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.bindStaticEvents();
  }

  private bindStaticEvents(): void {
    document.getElementById('btn-start-tutorial')?.addEventListener('click', () => {
      meijiAudio.unlockAndStartBgm();
      meijiAudio.playSfx('stamp');
      this.callbacks.onStart(true);
    });

    document.getElementById('btn-start-free')?.addEventListener('click', () => {
      meijiAudio.unlockAndStartBgm();
      meijiAudio.playSfx('stamp');
      this.callbacks.onStart(false);
    });

    document.getElementById('btn-enact')?.addEventListener('click', () => {
      meijiAudio.unlockAndStartBgm();
      this.callbacks.onEnactTurn();
    });

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      meijiAudio.unlockAndStartBgm();
      meijiAudio.playSfx('coin');
      this.openGlossary();
    });

    document.getElementById('btn-mute')?.addEventListener('click', () => {
      const muted = meijiAudio.toggleMute();
      const btn = document.getElementById('btn-mute');
      if (btn) btn.textContent = muted ? '♪ Off' : '♪ On';
    });

    document.getElementById('btn-restart')?.addEventListener('click', () => {
      meijiAudio.playSfx('coin');
      this.callbacks.onRestart();
    });

    // Mobile tab switcher
    document.querySelectorAll<HTMLButtonElement>('#mobile-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        meijiAudio.playSfx('coin', 1.08);
        const targetId = btn.dataset.tab;
        if (targetId) this.setMobileTab(targetId);
      });
    });

    // Metric pills & KPI chips open relevant glossary term
    document.querySelectorAll<HTMLElement>('[data-glossary]').forEach((el) => {
      el.addEventListener('click', () => {
        meijiAudio.unlockAndStartBgm();
        meijiAudio.playSfx('coin');
        const termId = el.dataset.glossary;
        this.openGlossary(termId);
      });
    });

    // Close modal on backdrop click (only for glossary/concept, not required event choice)
    document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget && (this.activeModalKind === 'glossary' || this.activeModalKind === 'concept')) {
        this.closeModal();
      }
    });
  }

  setMobileTab(panelId: string): void {
    document.querySelectorAll<HTMLButtonElement>('#mobile-tabs .tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === panelId);
    });
    document.querySelectorAll<HTMLElement>('#dashboard-deck .panel').forEach((p) => {
      p.classList.toggle('mobile-active', p.id === panelId);
    });
  }

  updateBestRecord(profile: SavedProfile): void {
    const el = document.getElementById('title-best-record');
    if (!el) return;
    if (profile.bestScore > 0) {
      el.textContent = `Best Modernization Record: ${profile.bestScore} pts (Grade ${profile.bestGrade}) • ${profile.runsCompleted} Era${profile.runsCompleted === 1 ? '' : 's'} Completed`;
    } else {
      el.textContent = 'K–12 Interactive History & Economics Simulation • Mouse & Touch Ready';
    }
  }

  render(state: GameState): void {
    // Title overlay visibility & full-bleed panorama mode
    document.body.classList.toggle('screen-title', state.screen === 'title');
    const titleEl = document.getElementById('title-overlay');
    if (titleEl) {
      titleEl.classList.toggle('hidden', state.screen !== 'title');
    }

    // Mute button icon sync
    const muteBtn = document.getElementById('btn-mute');
    if (muteBtn) muteBtn.textContent = meijiAudio.isMuted() ? '♪ Off' : '♪ On';

    // Top HUD
    const yearEl = document.getElementById('hud-year');
    const turnEl = document.getElementById('hud-turn');
    if (yearEl) yearEl.textContent = String(state.year);
    if (turnEl) turnEl.textContent = `Turn ${Math.min(state.turn, state.maxTurns)} / ${state.maxTurns}`;

    const valTreasury = document.getElementById('val-treasury');
    const valDebt = document.getElementById('val-debt');
    const valSov = document.getElementById('val-sovereignty');
    if (valTreasury) valTreasury.textContent = `${state.treasury < 0 ? '-' : ''}¥${Math.abs(state.treasury)}M`;
    if (valDebt) valDebt.textContent = `¥${state.debt}M`;
    if (valSov) valSov.textContent = `${state.sovereignty}%`;

    document.getElementById('kpi-treasury')?.classList.toggle('danger', state.treasury < 0);
    document.getElementById('kpi-debt')?.classList.toggle('danger', state.debt >= 120);
    const kpiSov = document.getElementById('kpi-sovereignty');
    if (kpiSov) {
      kpiSov.classList.toggle('danger', state.sovereignty < 40);
      kpiSov.classList.toggle('good', state.sovereignty >= 70);
    }

    // Panorama Metric Ribbon
    this.setMetric('literacy', state.literacy);
    this.setMetric('rail', state.rail);
    this.setMetric('shipyards', state.shipyards);
    this.setMetric('silk', state.silkQuality);
    this.setMetric('food', state.foodStability);
    this.setMetric('unrest', state.unrest);

    // Status banner (warnings / market swings)
    const banner = document.getElementById('active-status-banner');
    if (banner) {
      let msg = '';
      if (state.unrest >= 75) {
        msg = '⚠️ High Social Unrest! Enact a Reform Compromise or Farm Subsidies to prevent uprising.';
      } else if (state.silkMarketMult < 0.95) {
        msg = `📉 Global Silk Trade Shock: Export prices at ${Math.round(state.silkMarketMult * 100)}%. Emergency Bonds available.`;
      } else if (state.silkMarketMult > 1.05) {
        msg = `📈 World Silk Boom! Export prices surging at ${Math.round(state.silkMarketMult * 100)}%.`;
      } else if (state.gunboatPressure > 0 && state.turn > 1) {
        msg = '⚓ Western Gunboats anchored offshore — build Shipyards & Sovereignty!';
      }
      banner.textContent = msg;
      banner.classList.toggle('visible', Boolean(msg) && state.screen === 'playing');
    }

    // Render Budget Sliders, Policies, Ledger, Trend Chart
    const ledger = computeProjectedLedger(state);
    this.renderBudgetPanel(state, ledger.netChange);
    this.renderPolicyPanel(state);
    this.renderLedgerAndChart(state, ledger);

    // Bottom Enact Bar
    const summaryEl = document.getElementById('enact-summary');
    const projectedBalance = state.treasury + ledger.netChange;
    if (summaryEl) {
      summaryEl.innerHTML = `Spend: <strong>¥${ledger.totalExpenses}M</strong> • Income: <strong>¥${ledger.totalIncome}M</strong> • End Treasury: <strong class="${projectedBalance < 0 ? 'neg' : 'pos'}">${projectedBalance < 0 ? '-' : ''}¥${Math.abs(projectedBalance)}M</strong>`;
    }

    const enactBtn = document.getElementById('btn-enact') as HTMLButtonElement | null;
    if (enactBtn) {
      enactBtn.disabled = state.screen !== 'playing' || state.activeEvent !== null;
      enactBtn.textContent =
        state.turn >= state.maxTurns ? 'Enact Final 1898 Plan →' : 'Enact 2-Year Plan →';
    }

    // Render Tutorial Dock if active
    this.renderTutorial(state);
  }

  private setMetric(id: string, val: number): void {
    const bar = document.getElementById(`bar-${id}`);
    const num = document.getElementById(`val-${id}`);
    if (bar) bar.style.width = `${Math.max(0, Math.min(100, val))}%`;
    if (num) num.textContent = `${val}%`;
  }

  private renderBudgetPanel(state: GameState, _netChange: number): void {
    const container = document.getElementById('budget-list');
    const remPill = document.getElementById('budget-remaining-pill');
    if (!container) return;

    const spent = getTotalBudgetSpend(state.allocation);
    if (remPill) {
      remPill.textContent = `Allocated: ¥${spent}M`;
    }

    container.innerHTML = '';
    for (const item of BUDGET_ITEMS) {
      const val = state.allocation[item.key];
      const row = document.createElement('div');
      row.className = 'alloc-row';
      row.innerHTML = `
        <div class="alloc-top">
          <span class="alloc-name">${item.title}</span>
          <span class="alloc-amount">¥${val}M</span>
        </div>
        <div class="alloc-desc">${item.desc}</div>
        <div class="alloc-controls">
          <button class="step-btn" type="button" aria-label="Decrease ${item.title}">−</button>
          <input class="alloc-slider" type="range" min="0" max="60" step="5" value="${val}" aria-label="${item.title} budget" />
          <button class="step-btn" type="button" aria-label="Increase ${item.title}">+</button>
        </div>
      `;

      const [decBtn, incBtn] = Array.from(row.querySelectorAll<HTMLButtonElement>('.step-btn'));
      const slider = row.querySelector<HTMLInputElement>('.alloc-slider');

      decBtn?.addEventListener('click', () => {
        meijiAudio.unlockAndStartBgm();
        meijiAudio.playSfx('coin', 0.94);
        setBudgetAllocation(state, item.key, state.allocation[item.key] - 5);
        this.callbacks.onStateChanged();
      });

      incBtn?.addEventListener('click', () => {
        meijiAudio.unlockAndStartBgm();
        meijiAudio.playSfx('coin', 1.06);
        setBudgetAllocation(state, item.key, state.allocation[item.key] + 5);
        this.callbacks.onStateChanged();
      });

      slider?.addEventListener('input', () => {
        meijiAudio.unlockAndStartBgm();
        meijiAudio.playSfx('coin', 1.0);
        setBudgetAllocation(state, item.key, Number(slider.value));
        this.callbacks.onStateChanged();
      });

      container.appendChild(row);
    }
  }

  private renderPolicyPanel(state: GameState): void {
    const container = document.getElementById('policy-list');
    if (!container) return;

    const policies: Array<{
      id: keyof GameState['policies'];
      title: string;
      tag: string;
      desc: string;
      locked?: boolean;
      conceptId: ConceptId;
    }> = [
      {
        id: 'farmSubsidy',
        title: 'Farm Community Subsidies',
        tag: state.policies.farmSubsidy ? 'ACTIVE (-¥15M)' : `¥${FARM_SUBSIDY_COST}M / turn`,
        desc: 'Secures rural harvests (+10% Food Stability), calms Unrest (-6%), and keeps Land Tax steady.',
        conceptId: 'farm_subsidies',
      },
      {
        id: 'reformCompromise',
        title: 'Reform Compromise',
        tag: state.policies.reformCompromise ? 'ENACTED' : '1-Turn Relief',
        desc: 'Temporarily slows modernization (-25% pace) to appease traditionalists and lower Unrest (-14%).',
        conceptId: 'reform_compromise',
      },
      {
        id: 'emergencyBond',
        title: 'Issue Emergency Bonds',
        tag: state.policies.emergencyBond ? `+¥${EMERGENCY_BOND_AMOUNT}M QUEUED` : `+¥${EMERGENCY_BOND_AMOUNT}M Cash`,
        desc: 'Borrow emergency funds to weather trade shocks. Adds ¥40M Debt & 10% interest per turn.',
        conceptId: 'emergency_bonds',
      },
      {
        id: 'centralizedAcademies',
        title: 'Centralized Academies',
        tag: !state.academiesUnlocked
          ? 'Unlocks 1872'
          : state.policies.centralizedAcademies
            ? 'ACTIVE'
            : 'Available',
        desc: 'Uniform Western-style national schools fast-track technical experts (+35% Literacy/Shipyard gain, +5% Unrest).',
        locked: !state.academiesUnlocked,
        conceptId: 'centralized_academies',
      },
    ];

    container.innerHTML = '';
    for (const p of policies) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `policy-card${state.policies[p.id] ? ' active' : ''}${p.locked ? ' locked' : ''}`;
      card.disabled = Boolean(p.locked);
      card.innerHTML = `
        <div class="policy-top">
          <span class="policy-title">${p.title}</span>
          <span class="policy-tag">${p.tag}</span>
        </div>
        <div class="policy-desc">${p.desc}</div>
      `;

      card.addEventListener('click', () => {
        if (p.locked) return;
        meijiAudio.unlockAndStartBgm();
        const nextVal = !state.policies[p.id];
        state.policies[p.id] = nextVal;
        meijiAudio.playSfx(nextVal ? 'telegraph' : 'coin');
        this.callbacks.onStateChanged();

        // Trigger first-time educational explanation pop-up!
        if (nextVal && !state.seenConcepts[p.conceptId]) {
          state.seenConcepts[p.conceptId] = true;
          this.showConceptPopup(p.conceptId);
        }
      });

      container.appendChild(card);
    }
  }

  private renderLedgerAndChart(state: GameState, ledger: ReturnType<typeof computeProjectedLedger>): void {
    const gdpBadge = document.getElementById('gdp-badge');
    if (gdpBadge) gdpBadge.textContent = `GDP: ${state.gdpIndex}`;

    const table = document.getElementById('ledger-table');
    if (table) {
      table.innerHTML = `
        <tbody>
          <tr><td>Land Tax Revenue</td><td class="num pos">+¥${ledger.landTax}M</td></tr>
          <tr><td>Silk Export Revenue (${Math.round(state.silkMarketMult * 100)}%)</td><td class="num pos">+¥${ledger.silkExportRev}M</td></tr>
          <tr><td>Rail &amp; Trade Duties</td><td class="num pos">+¥${ledger.railTradeRev}M</td></tr>
          ${ledger.bondProceeds > 0 ? `<tr><td>Emergency Bond Proceeds</td><td class="num pos">+¥${ledger.bondProceeds}M</td></tr>` : ''}
          <tr><td>4-Pillar Budget Allocation</td><td class="num neg">-¥${ledger.budgetSpend}M</td></tr>
          ${ledger.subsidyCost > 0 ? `<tr><td>Farm Community Subsidies</td><td class="num neg">-¥${ledger.subsidyCost}M</td></tr>` : ''}
          ${ledger.feudalStipends > 0 ? `<tr><td>Legacy Feudal Stipends</td><td class="num neg">-¥${ledger.feudalStipends}M</td></tr>` : ''}
          ${ledger.debtInterest > 0 ? `<tr><td>Debt Interest Service (10%)</td><td class="num neg">-¥${ledger.debtInterest}M</td></tr>` : ''}
          <tr class="total">
            <td>Projected Net Change</td>
            <td class="num ${ledger.netChange >= 0 ? 'pos' : 'neg'}">${ledger.netChange >= 0 ? '+' : '-'}¥${Math.abs(ledger.netChange)}M</td>
          </tr>
        </tbody>
      `;
    }

    // Render SVG Trend Chart (GDP Index & Silk Export Revenue)
    const svg = document.getElementById('trend-svg');
    if (!svg) return;
    const pts = state.history;
    const w = 280;
    const h = 88;
    const padX = 12;
    const padY = 10;

    const maxGdp = Math.max(220, ...pts.map((p) => p.gdpIndex));
    const maxSilk = Math.max(55, ...pts.map((p) => p.silkExportRev));

    const toX = (idx: number) =>
      pts.length <= 1 ? padX : padX + (idx / (pts.length - 1)) * (w - padX * 2);
    const toY = (val: number, maxVal: number) =>
      h - padY - (Math.min(val, maxVal) / maxVal) * (h - padY * 2);

    const gdpLine = pts.map((p, i) => `${toX(i).toFixed(1)},${toY(p.gdpIndex, maxGdp).toFixed(1)}`).join(' ');
    const silkLine = pts.map((p, i) => `${toX(i).toFixed(1)},${toY(p.silkExportRev, maxSilk).toFixed(1)}`).join(' ');

    const last = pts[pts.length - 1];
    const lastX = toX(pts.length - 1);

    svg.innerHTML = `
      <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="rgba(22,44,72,0.22)" stroke-width="1"/>
      <line x1="${padX}" y1="${h / 2}" x2="${w - padX}" y2="${h / 2}" stroke="rgba(22,44,72,0.12)" stroke-dasharray="3,3" stroke-width="1"/>
      ${pts.length > 1 ? `<polyline fill="none" stroke="#162c48" stroke-width="2.2" points="${gdpLine}" />` : ''}
      ${pts.length > 1 ? `<polyline fill="none" stroke="#c43c2b" stroke-width="2.0" stroke-dasharray="4,2" points="${silkLine}" />` : ''}
      <circle cx="${lastX}" cy="${toY(last.gdpIndex, maxGdp)}" r="3.5" fill="#162c48" />
      <circle cx="${lastX}" cy="${toY(last.silkExportRev, maxSilk)}" r="3.5" fill="#c43c2b" />
      <text x="${padX}" y="12" font-size="9" font-family="SpaceMono, monospace" fill="#4c5b6e">1868</text>
      <text x="${w - padX}" y="12" text-anchor="end" font-size="9" font-family="SpaceMono, monospace" fill="#4c5b6e">${last.year}</text>
    `;
  }

  private renderTutorial(state: GameState): void {
    const dock = document.getElementById('tutorial-dock');
    if (!dock) return;

    this.clearHighlight();

    if (state.screen !== 'playing' || state.tutorialStep < 0 || state.tutorialStep >= TUTORIAL_STEPS.length || this.activeModalKind !== 'none') {
      dock.classList.remove('open');
      return;
    }

    const step = TUTORIAL_STEPS[state.tutorialStep];
    dock.classList.add('open');

    const tagEl = document.getElementById('tut-step-tag');
    const titleEl = document.getElementById('tut-title');
    const textEl = document.getElementById('tut-text');
    const hintEl = document.getElementById('tut-hint');
    const nextBtn = document.getElementById('btn-tut-next');
    const skipBtn = document.getElementById('btn-tut-skip');

    if (tagEl) tagEl.textContent = `GUIDED TUTORIAL ${state.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
    if (titleEl) titleEl.textContent = step.title;
    if (textEl) textEl.textContent = step.text;
    if (hintEl) hintEl.textContent = step.hint;
    if (nextBtn) {
      nextBtn.textContent = state.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Got It! Start Planning' : 'Next →';
      nextBtn.onclick = () => {
        meijiAudio.playSfx('coin', 1.1);
        if (state.tutorialStep >= TUTORIAL_STEPS.length - 1) {
          state.tutorialStep = -1;
        } else {
          state.tutorialStep += 1;
        }
        this.callbacks.onStateChanged();
      };
    }
    if (skipBtn) {
      skipBtn.onclick = () => {
        meijiAudio.playSfx('coin');
        state.tutorialStep = -1;
        this.callbacks.onStateChanged();
      };
    }

    if (step.mobileTab && window.innerWidth <= 920) {
      this.setMobileTab(step.mobileTab);
    }

    if (step.highlightSelector) {
      const target = document.querySelector(step.highlightSelector);
      if (target) {
        target.classList.add('highlight-pulse');
        this.highlightedEl = target;
      }
    }
  }

  private clearHighlight(): void {
    if (this.highlightedEl) {
      this.highlightedEl.classList.remove('highlight-pulse');
      this.highlightedEl = null;
    }
  }

  showConceptPopup(conceptId: ConceptId, onDismiss?: () => void): void {
    const info = CONCEPT_EXPLANATIONS[conceptId];
    if (!info) return;
    this.activeModalKind = 'concept';
    this.clearHighlight();
    document.getElementById('tutorial-dock')?.classList.remove('open');

    const title = document.getElementById('modal-title');
    const badge = document.getElementById('modal-badge');
    const body = document.getElementById('modal-body');
    const footer = document.getElementById('modal-footer');
    if (!title || !badge || !body || !footer) return;

    title.textContent = info.title;
    badge.textContent = info.badge;
    body.innerHTML = `
      <p>${info.plainExplanation}</p>
      <div class="callout-box">${info.realWorldLink}</div>
    `;
    footer.innerHTML = '';

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'btn-primary';
    okBtn.textContent = 'Understood';
    okBtn.addEventListener('click', () => {
      meijiAudio.playSfx('coin');
      this.closeModal();
      onDismiss?.();
    });
    footer.appendChild(okBtn);

    document.body.classList.add('modal-open');
    document.getElementById('modal-backdrop')?.classList.add('open');
  }

  showHistoricalEvent(event: HistoricalEvent, state: GameState, onResolved: (outcome: string) => void): void {
    this.activeModalKind = 'event';
    this.clearHighlight();
    document.getElementById('tutorial-dock')?.classList.remove('open');

    meijiAudio.playSfx(event.isCrisis ? 'alert' : 'telegraph');

    const title = document.getElementById('modal-title');
    const badge = document.getElementById('modal-badge');
    const body = document.getElementById('modal-body');
    const footer = document.getElementById('modal-footer');
    if (!title || !badge || !body || !footer) return;

    title.textContent = event.title;
    badge.textContent = event.badge;

    let conceptHtml = '';
    if (event.conceptId && !state.seenConcepts[event.conceptId]) {
      state.seenConcepts[event.conceptId] = true;
      const c = CONCEPT_EXPLANATIONS[event.conceptId];
      if (c) {
        conceptHtml = `<div class="callout-box"><strong>Quick Concept — ${c.title}:</strong> ${c.plainExplanation}</div>`;
      }
    }

    body.innerHTML = `
      <p>${event.description}</p>
      ${conceptHtml}
      <div class="callout-box" style="background:#f8f1df;border-left-color:var(--brass);">
        <strong>Historical Context:</strong> ${event.historicalNote}
      </div>
      <div class="choice-list" id="event-choices"></div>
    `;

    const choicesEl = body.querySelector('#event-choices');
    if (choicesEl) {
      for (const ch of event.choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.innerHTML = `<strong>${ch.label}</strong><span>${ch.summary}</span>`;
        btn.addEventListener('click', () => {
          meijiAudio.playSfx('stamp');
          const outcome = ch.apply(state);
          state.activeEvent = null;
          this.closeModal();
          onResolved(outcome);
        });
        choicesEl.appendChild(btn);
      }
    }

    footer.innerHTML = '<span style="font-size:12px;color:var(--ink-muted);">Choose a policy response to continue.</span>';
    document.body.classList.add('modal-open');
    document.getElementById('modal-backdrop')?.classList.add('open');
  }

  openGlossary(focusTermId?: string): void {
    this.activeModalKind = 'glossary';
    const title = document.getElementById('modal-title');
    const badge = document.getElementById('modal-badge');
    const body = document.getElementById('modal-body');
    const footer = document.getElementById('modal-footer');
    if (!title || !badge || !body || !footer) return;

    title.textContent = 'Meiji Economics & History Glossary';
    badge.textContent = 'K–12 GUIDE';

    const ordered = [...GLOSSARY];
    if (focusTermId) {
      ordered.sort((a, b) => (a.id === focusTermId ? -1 : b.id === focusTermId ? 1 : 0));
    }

    body.innerHTML = ordered
      .map(
        (g) => `
      <div class="glossary-item" ${g.id === focusTermId ? 'style="background:#eef5fb;padding:8px;border-radius:6px;"' : ''}>
        <h4>${g.term}</h4>
        <p>${g.definition}</p>
        <p class="glossary-real">Real-World Connection: ${g.realWorld}</p>
      </div>
    `
      )
      .join('');

    footer.innerHTML = '';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-primary';
    closeBtn.textContent = 'Close Glossary';
    closeBtn.addEventListener('click', () => {
      meijiAudio.playSfx('coin');
      this.closeModal();
    });
    footer.appendChild(closeBtn);

    document.body.classList.add('modal-open');
    document.getElementById('modal-backdrop')?.classList.add('open');
  }

  showFinalReport(state: GameState): void {
    this.activeModalKind = 'report';
    this.clearHighlight();
    document.getElementById('tutorial-dock')?.classList.remove('open');

    meijiAudio.playSfx(state.victory ? 'milestone' : 'alert');

    const title = document.getElementById('modal-title');
    const badge = document.getElementById('modal-badge');
    const body = document.getElementById('modal-body');
    const footer = document.getElementById('modal-footer');
    if (!title || !badge || !body || !footer) return;

    title.textContent = state.victory
      ? `1898 Meiji Era Report — Grade ${state.grade}`
      : `Modernization Halted (${state.year})`;
    badge.textContent = state.victory ? `SCORE: ${state.score}` : 'CRISIS REPORT';

    body.innerHTML = `
      <p><strong>${state.endReason}</strong></p>
      <div class="report-grid">
        <div class="report-stat"><div class="lbl">National Sovereignty</div><div class="val">${state.sovereignty}%</div></div>
        <div class="report-stat"><div class="lbl">GDP Index (1868 = 100)</div><div class="val">${state.gdpIndex}</div></div>
        <div class="report-stat"><div class="lbl">Universal Literacy</div><div class="val">${state.literacy}%</div></div>
        <div class="report-stat"><div class="lbl">Rail &amp; Shipyards</div><div class="val">${state.rail}% / ${state.shipyards}%</div></div>
        <div class="report-stat"><div class="lbl">Export Silk Quality</div><div class="val">${state.silkQuality}%</div></div>
        <div class="report-stat"><div class="lbl">Treasury / Debt</div><div class="val">¥${state.treasury}M / ¥${state.debt}M</div></div>
      </div>
      <div class="callout-box">
        <strong>Historical Comparison (1868–1898):</strong> In real history, Meiji Japan raised primary school attendance above 90%, built thousands of miles of railways and telegraphs, became the world’s top raw silk exporter, and renegotiated unequal Western treaties by the 1890s—showing how education, infrastructure, and fiscal discipline transform an economy in one generation.
      </div>
    `;

    footer.innerHTML = '';
    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'btn-primary';
    replayBtn.textContent = 'Plan Again (1868)';
    replayBtn.addEventListener('click', () => {
      meijiAudio.playSfx('stamp');
      this.closeModal();
      this.callbacks.onRestart();
    });
    footer.appendChild(replayBtn);

    document.body.classList.add('modal-open');
    document.getElementById('modal-backdrop')?.classList.add('open');
  }

  closeModal(): void {
    this.activeModalKind = 'none';
    document.body.classList.remove('modal-open');
    document.getElementById('modal-backdrop')?.classList.remove('open');
  }
}
