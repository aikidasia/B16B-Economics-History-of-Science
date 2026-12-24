import { ECON_CONCEPTS, TUTORIAL_STEPS } from '../data/concepts';
import { computePriceMetrics, getToolCost, getTrustTierLabel } from '../data/vehicles';
import { ConceptEntry, GameStateSnapshot, ToolKey, VehicleData } from '../types';

export interface UIActions {
  onStartGame: () => void;
  onInspectTool: (tool: ToolKey) => void;
  onToggleWarranty: () => void;
  onToggleEscrow: () => void;
  onUnlockExpansion: () => void;
  onDecide: (decision: 'certify' | 'reject') => void;
  onNextVehicle: () => void;
  onTutorialNext: () => void;
  onTutorialSkip: () => void;
  onToggleMute: () => boolean;
  onRestart: () => void;
  onContinueEndless: () => void;
  onUiClick: () => void;
}

export interface OutcomeDisplay {
  isGood: boolean;
  headline: string;
  body: string;
  deltas: Array<{ label: string; positive: boolean }>;
}

const EXPANSION_COST = 420;
const EXPANSION_TRUST_REQ = 55;

export class OverlayUI {
  private actions: UIActions;
  private conceptQueue: ConceptEntry[] = [];
  private activeConcept: ConceptEntry | null = null;

  constructor(actions: UIActions) {
    this.actions = actions;
    this.bindEvents();
    this.populateGlossary();
  }

  private el<T extends HTMLElement>(id: string): T {
    return document.getElementById(id) as T;
  }

  private bindEvents(): void {
    this.el('btn-start-game').addEventListener('click', () => {
      this.actions.onStartGame();
    });

    this.el('btn-scan').addEventListener('click', () => this.actions.onInspectTool('scanner'));
    this.el('btn-testdrive').addEventListener('click', () => this.actions.onInspectTool('testdrive'));
    this.el('btn-history').addEventListener('click', () => this.actions.onInspectTool('history'));

    this.el('btn-toggle-warranty').addEventListener('click', () => this.actions.onToggleWarranty());
    this.el('btn-toggle-escrow').addEventListener('click', () => this.actions.onToggleEscrow());
    this.el('expansion-btn').addEventListener('click', () => this.actions.onUnlockExpansion());

    this.el('btn-certify').addEventListener('click', () => this.actions.onDecide('certify'));
    this.el('btn-reject').addEventListener('click', () => this.actions.onDecide('reject'));
    this.el('btn-next-vehicle').addEventListener('click', () => this.actions.onNextVehicle());

    this.el('btn-tut-next').addEventListener('click', () => this.actions.onTutorialNext());
    this.el('btn-tut-skip').addEventListener('click', () => this.actions.onTutorialSkip());

    this.el('btn-concept-ok').addEventListener('click', () => {
      this.actions.onUiClick();
      this.closeConceptModal();
    });

    this.el('btn-glossary').addEventListener('click', () => {
      this.actions.onUiClick();
      this.el('glossary-modal').classList.remove('hidden');
    });
    this.el('btn-glossary-close').addEventListener('click', () => {
      this.actions.onUiClick();
      this.el('glossary-modal').classList.add('hidden');
    });

    this.el('btn-mute').addEventListener('click', () => {
      const muted = this.actions.onToggleMute();
      this.el('btn-mute').textContent = muted ? 'Sound: Off' : 'Sound: On';
    });

    this.el('btn-restart-game').addEventListener('click', () => this.actions.onRestart());
    this.el('btn-continue-endless').addEventListener('click', () => this.actions.onContinueEndless());
  }

  private populateGlossary(): void {
    const list = this.el('glossary-list');
    list.innerHTML = '';
    for (const c of Object.values(ECON_CONCEPTS)) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `<h4>${c.title}</h4><p>${c.definition}</p><p style="margin-top:4px;color:#145550;"><strong>Real life:</strong> ${c.realWorld}</p>`;
      list.appendChild(div);
    }
  }

  queueConceptPopup(conceptId: string): void {
    const entry = ECON_CONCEPTS[conceptId];
    if (!entry) return;
    if (this.activeConcept?.id === entry.id || this.conceptQueue.some((c) => c.id === entry.id)) {
      return;
    }
    this.conceptQueue.push(entry);
    if (!this.activeConcept) {
      this.showNextConcept();
    }
  }

  private showNextConcept(): void {
    const next = this.conceptQueue.shift() || null;
    this.activeConcept = next;
    const modal = this.el('concept-modal');
    if (!next) {
      modal.classList.add('hidden');
      return;
    }
    this.el('concept-tag').textContent = next.tag;
    this.el('concept-title').textContent = next.title;
    this.el('concept-def').textContent = next.definition;
    this.el('concept-real').textContent = next.realWorld;
    modal.classList.remove('hidden');
  }

  private closeConceptModal(): void {
    this.activeConcept = null;
    this.showNextConcept();
  }

  setMuteLabel(muted: boolean): void {
    this.el('btn-mute').textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  render(state: GameStateSnapshot, vehicle: VehicleData | null, outcome: OutcomeDisplay | null): void {
    const onTitle = state.screen === 'title';
    const onPlaying = state.screen === 'playing';

    this.el('title-modal').classList.toggle('hidden', !onTitle);
    this.el('hud-bar').classList.toggle('hidden', onTitle);
    this.el('play-workspace').classList.toggle('hidden', onTitle);

    if (onTitle) {
      this.el('end-modal').classList.add('hidden');
      this.el('concept-modal').classList.add('hidden');
      return;
    }

    // Update Top HUD
    this.el('hud-day').textContent = String(state.day);
    this.el('hud-trust-val').textContent = `${Math.round(state.marketTrust)}%`;
    this.el('hud-trust-tier').textContent = getTrustTierLabel(state.marketTrust);
    this.el('hud-trust-fill').style.width = `${Math.max(2, Math.min(100, state.marketTrust))}%`;
    this.el('hud-funds').textContent = `$${Math.round(state.funds)}`;
    this.el('hud-rep').textContent = String(Math.round(state.reputation));

    // Bay status chip
    this.el('bay-label').textContent = state.expansionUnlocked
      ? 'Standard + Heavy Machinery Bays'
      : 'Standard Inspection Bay';
    this.el('bay-queue-label').textContent = `Vehicle ${state.vehicleIndexInDay + 1} of ${state.vehiclesPerDay}`;

    // Tutorial banner
    this.renderTutorial(state);

    if (vehicle) {
      this.renderVehicleDesk(state, vehicle, outcome);
    }

    // Victory / Game Over Modal
    if (!onPlaying) {
      this.renderEndModal(state);
    } else {
      this.el('end-modal').classList.add('hidden');
    }
  }

  private renderTutorial(state: GameStateSnapshot): void {
    // Clear previous pulse highlights
    document.querySelectorAll('.pulse-highlight').forEach((el) => el.classList.remove('pulse-highlight'));

    const banner = this.el('tutorial-banner');
    if (state.tutorialStep < 0 || state.tutorialStep >= TUTORIAL_STEPS.length || state.screen !== 'playing') {
      banner.classList.add('hidden');
      return;
    }

    const step = TUTORIAL_STEPS[state.tutorialStep];
    banner.classList.remove('hidden');
    this.el('tut-step-badge').textContent = `Tutorial ${step.stepNum} of ${TUTORIAL_STEPS.length}`;
    this.el('tut-title').textContent = step.title;
    this.el('tut-body').textContent = step.body;

    const nextBtn = this.el('btn-tut-next');
    nextBtn.classList.toggle('hidden', step.requireAction);

    if (step.highlightId) {
      const target = document.getElementById(step.highlightId);
      if (target) target.classList.add('pulse-highlight');
    }
  }

  private renderVehicleDesk(
    state: GameStateSnapshot,
    vehicle: VehicleData,
    outcome: OutcomeDisplay | null
  ): void {
    this.el('veh-name').textContent = vehicle.name;
    this.el('veh-seller').textContent = `Seller: ${vehicle.sellerName} • ${vehicle.visibleTrait}`;
    const classBadge = this.el('veh-class');
    classBadge.textContent = vehicle.vehicleClass;
    classBadge.classList.toggle('heavy', vehicle.isHeavy);

    this.el('veh-quote').textContent = vehicle.sellerQuote;

    // Live Price Meter
    const metrics = computePriceMetrics(
      vehicle,
      state.marketTrust,
      state.warrantyUnlocked && state.warrantyActive,
      state.escrowUnlocked && state.escrowActive
    );
    this.el('hud-price-mult').textContent = `${metrics.buyerMultPct}%`;
    this.el('price-signal-bonus').textContent = metrics.signalBonusLabel;
    this.el('price-unverified').textContent = `$${metrics.unverifiedPrice.toLocaleString()}`;
    this.el('price-verified').textContent = `$${metrics.verifiedPrice.toLocaleString()}`;

    const maxScale = vehicle.trueValue * 1.38;
    const basePct = Math.min(100, Math.round((metrics.unverifiedPrice / maxScale) * 100));
    const verPct = Math.min(100, Math.round((metrics.verifiedPrice / maxScale) * 100));
    this.el('price-bar-base').style.width = `${basePct}%`;
    this.el('price-bar-verified').style.width = `${verPct}%`;

    // Inspection Tools
    const toolDefs: Array<{ key: ToolKey; cardId: string; btnId: string; findId: string; verb: string; hiddenText: string }> = [
      {
        key: 'scanner',
        cardId: 'tool-card-scanner',
        btnId: 'btn-scan',
        findId: 'finding-scanner',
        verb: 'Scan',
        hiddenText: 'Hidden: Engine & Brakes condition unknown.',
      },
      {
        key: 'testdrive',
        cardId: 'tool-card-testdrive',
        btnId: 'btn-testdrive',
        findId: 'finding-testdrive',
        verb: 'Drive',
        hiddenText: 'Hidden: Frame & Transmission unknown.',
      },
      {
        key: 'history',
        cardId: 'tool-card-history',
        btnId: 'btn-history',
        findId: 'finding-history',
        verb: 'Report',
        hiddenText: 'Hidden: Mileage & Accident log unknown.',
      },
    ];

    for (const td of toolDefs) {
      const card = this.el(td.cardId);
      const btn = this.el<HTMLButtonElement>(td.btnId);
      const findEl = this.el(td.findId);
      const cost = getToolCost(td.key, vehicle.isHeavy);
      const isRev = vehicle.revealed[td.key];

      card.classList.remove('revealed-good', 'revealed-warn', 'revealed-bad');
      if (isRev) {
        const attr = vehicle.attributes[td.key];
        card.classList.add(`revealed-${attr.rating}`);
        btn.textContent = 'Checked';
        btn.disabled = true;
        const tagText = attr.rating === 'good' ? 'PASS' : attr.rating === 'warn' ? 'MINOR' : 'FLAW';
        findEl.innerHTML = `<span class="status-pill ${attr.rating}">${tagText}</span>${attr.summary}`;
      } else {
        btn.textContent = `${td.verb} ($${cost})`;
        btn.disabled = Boolean(outcome) || state.funds < cost;
        findEl.textContent = td.hiddenText;
      }
    }

    // Signals: Warranty & Escrow
    const warBtn = this.el<HTMLButtonElement>('btn-toggle-warranty');
    const warState = this.el('warranty-state');
    warBtn.classList.toggle('locked', !state.warrantyUnlocked);
    warBtn.classList.toggle('active', state.warrantyUnlocked && state.warrantyActive);
    warBtn.disabled = !state.warrantyUnlocked || Boolean(outcome);
    warState.textContent = !state.warrantyUnlocked ? 'Day 2' : state.warrantyActive ? 'ON' : 'OFF';

    const escBtn = this.el<HTMLButtonElement>('btn-toggle-escrow');
    const escState = this.el('escrow-state');
    escBtn.classList.toggle('locked', !state.escrowUnlocked);
    escBtn.classList.toggle('active', state.escrowUnlocked && state.escrowActive);
    escBtn.disabled = !state.escrowUnlocked || Boolean(outcome);
    escState.textContent = !state.escrowUnlocked ? 'Day 3' : state.escrowActive ? 'ON' : 'OFF';

    // Expansion Bay button
    const expBtn = this.el<HTMLButtonElement>('expansion-btn');
    if (state.expansionUnlocked) {
      expBtn.classList.add('hidden');
    } else if (state.day >= 2) {
      expBtn.classList.remove('hidden');
      const canBuy = state.funds >= EXPANSION_COST && state.marketTrust >= EXPANSION_TRUST_REQ && !outcome;
      expBtn.disabled = !canBuy;
      this.el('expansion-cost').textContent =
        state.marketTrust < EXPANSION_TRUST_REQ
          ? `Need ${EXPANSION_TRUST_REQ}% Trust`
          : `$${EXPANSION_COST}`;
    } else {
      expBtn.classList.add('hidden');
    }

    // Decision Actions vs Outcome Card
    const actionsBar = this.el('desk-actions');
    const outcomeCard = this.el('outcome-card');

    if (outcome) {
      actionsBar.classList.add('hidden');
      outcomeCard.classList.remove('hidden');
      const hl = this.el('outcome-headline');
      hl.textContent = outcome.headline;
      hl.classList.toggle('good', outcome.isGood);
      hl.classList.toggle('bad', !outcome.isGood);
      this.el('outcome-text').textContent = outcome.body;

      const deltasWrap = this.el('outcome-deltas');
      deltasWrap.innerHTML = '';
      for (const d of outcome.deltas) {
        const span = document.createElement('span');
        span.className = `delta-chip ${d.positive ? 'pos' : 'neg'}`;
        span.textContent = d.label;
        deltasWrap.appendChild(span);
      }
    } else {
      actionsBar.classList.remove('hidden');
      outcomeCard.classList.add('hidden');
      this.el('certify-sub').textContent = `Verified Seal (+$${metrics.certFeeTotal})`;
      this.el('reject-sub').textContent = `Block Lemon (+$65 bounty)`;
    }
  }

  private renderEndModal(state: GameStateSnapshot): void {
    const modal = this.el('end-modal');
    modal.classList.remove('hidden');

    const isWin = state.screen === 'victory';
    this.el('end-badge').textContent = isWin ? 'Market Revived!' : 'Market Collapsed';
    this.el('end-title').textContent = isWin ? 'Gold Standard Plaza!' : 'Lemons Took Over';
    this.el('end-desc').textContent = isWin
      ? 'Amazing work! By eliminating asymmetric information with verified seals, warranties, and escrow, you brought honest sellers and confident buyers back to a thriving 100% trust market!'
      : state.funds < 0
      ? 'Your plaza ran out of funds from inspection costs and lemon refund penalties. Use targeted checks before certifying—and only offer warranties when you are sure a car is a peach!'
      : 'Market trust dropped to 0%! Because buyers feared hidden lemons, good-car sellers exited the market completely (Adverse Selection). Try again and catch those lemons early!';

    const stats = this.el('end-stats');
    stats.innerHTML = `
      <div class="stat-tile"><div class="stat-tile-num">${Math.round(state.marketTrust)}%</div><div class="stat-tile-lbl">Final Market Trust</div></div>
      <div class="stat-tile"><div class="stat-tile-num">$${Math.round(state.funds)}</div><div class="stat-tile-lbl">Plaza Funds</div></div>
      <div class="stat-tile"><div class="stat-tile-num">${state.peachesCertified}</div><div class="stat-tile-lbl">Peaches Certified</div></div>
      <div class="stat-tile"><div class="stat-tile-num">${state.lemonsBlocked}</div><div class="stat-tile-lbl">Lemons Blocked</div></div>
    `;

    this.el('btn-continue-endless').classList.toggle('hidden', !isWin);
  }
}
