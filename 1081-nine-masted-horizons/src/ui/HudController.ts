import { CONCEPTS, GLOSSARY, PORTS, TRIBUTES, TUTORIAL_STEPS, VOYAGES } from '../data';
import { ConceptKey, GameState, PortId, TributeId } from '../types';
import { sound } from '../audio';

export interface HudCallbacks {
  onStartGame: () => void;
  onTradeAtPort: (portId: PortId) => void;
  onRepairHull: () => void;
  onRestockCargo: () => void;
  onApplyBudget: (fleetSilver: number, frontierSilver: number, upgradeType: 'cargo' | 'diplomacy' | 'hull') => void;
  onLevyTax: () => void;
  onResolveRebellion: (portId: PortId, method: 'mediate' | 'wait' | 'reroute') => void;
  onMonsoonResult: (success: boolean) => void;
  onTutorialStep: (nextStep: number | 'done') => void;
  onToggleMute: () => void;
  onRestart: () => void;
  onOpenCurrentPort: () => void;
}

export class HudController {
  private titleOverlay = document.getElementById('title-overlay')!;
  private uiLayer = document.getElementById('ui-layer')!;
  private toastBanner = document.getElementById('toast-banner')!;
  private tutorialCard = document.getElementById('tutorial-card')!;
  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalCard = document.getElementById('modal-card')!;

  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private btnTitleGlossary = document.getElementById('btn-title-glossary') as HTMLButtonElement;
  private btnTax = document.getElementById('btn-tax') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnPortAction = document.getElementById('btn-port-action') as HTMLButtonElement;

  private toastTimer: number | null = null;
  private monsoonInterval: number | null = null;
  private activeHighlightEl: HTMLElement | null = null;
  private cb: HudCallbacks;

  constructor(callbacks: HudCallbacks) {
    this.cb = callbacks;
    this.bindBaseListeners();
  }

  private bindBaseListeners(): void {
    this.btnStart.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      sound.playSfx('seal_stamp');
      this.cb.onStartGame();
    });

    window.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && this.lastState?.screen === 'title' && !this.isModalOpen()) {
        e.preventDefault();
        sound.unlockAndStartBgm();
        sound.playSfx('seal_stamp');
        this.cb.onStartGame();
      }
    });

    this.btnTitleGlossary.addEventListener('click', () => {
      sound.playSfx('compass_click');
      this.showGlossaryModal([]);
    });

    this.btnTax.addEventListener('click', () => {
      sound.playSfx('compass_click');
      this.showTaxModal();
    });

    this.btnGlossary.addEventListener('click', () => {
      sound.playSfx('compass_click');
      const state = this.lastState;
      this.showGlossaryModal(state?.collectedTributes ?? []);
    });

    this.btnMute.addEventListener('click', () => {
      this.cb.onToggleMute();
    });

    this.btnPortAction.addEventListener('click', () => {
      sound.playSfx('compass_click');
      this.cb.onOpenCurrentPort();
    });

    document.getElementById('tut-next')!.addEventListener('click', () => {
      sound.playSfx('compass_click');
      if (!this.lastState) return;
      const next = this.lastState.tutorialStep + 1;
      if (next >= TUTORIAL_STEPS.length) {
        this.cb.onTutorialStep('done');
      } else {
        this.cb.onTutorialStep(next);
      }
    });

    document.getElementById('tut-skip')!.addEventListener('click', () => {
      sound.playSfx('compass_click');
      this.cb.onTutorialStep('done');
    });
  }

  private lastState: GameState | null = null;

  public sync(state: GameState): void {
    this.lastState = state;

    const isTitle = state.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.uiLayer.classList.toggle('hidden', isTitle);

    // Update top HUD values
    this.setText('val-voyage', `${state.voyage}/7`);
    this.setText('val-silver', `${state.silver}`);
    this.setText('val-prestige', `${state.prestige}`);
    this.setText('val-happiness', `${state.happiness}%`);
    this.setText('val-frontier', `${state.frontier}%`);
    this.setText('val-cargo', `${state.cargo}/${state.maxCargo}`);
    this.setText('val-hull', `${state.hull}%`);

    this.setWarn('pill-silver', state.silver < 30);
    this.setWarn('pill-happiness', state.happiness <= 30);
    this.setWarn('pill-frontier', state.frontier <= 30);
    this.setWarn('pill-hull', state.hull <= 35);

    this.btnMute.textContent = state.muted ? 'Sound: Off' : 'Sound: On';

    // Update voyage banner
    const vDef = VOYAGES[Math.min(state.voyage - 1, VOYAGES.length - 1)];
    if (vDef) {
      this.setText('val-year', vDef.years);
      this.setText('val-voyage-name', vDef.title);
      const targetsLeft = vDef.targetPorts.filter((tp) => !state.visitedThisVoyage.includes(tp));
      if (targetsLeft.length > 0) {
        const names = targetsLeft.map((id) => PORTS[id].name).join(' & ');
        this.setText(
          'val-voyage-goal',
          `Docked at ${PORTS[state.currentPort].name}. Next goal: Sail to ${names}, then return to Liujiagang.`
        );
      } else if (state.currentPort !== 'liujiagang') {
        this.setText(
          'val-voyage-goal',
          `All voyage targets visited! Return east to Liujiagang to report to the Ming Court.`
        );
      } else {
        this.setText('val-voyage-goal', vDef.briefing);
      }
    }

    // Contextual port button
    const showPortBtn = state.screen === 'playing' && !state.sailing;
    this.btnPortAction.classList.toggle('hidden', !showPortBtn);
    if (showPortBtn) {
      this.btnPortAction.textContent =
        state.currentPort === 'liujiagang' ? 'Ming Court & Harbor' : `Trade at ${PORTS[state.currentPort].name}`;
    }

    // Tutorial visibility
    this.clearTutorialHighlight();
    if (state.screen === 'playing' && state.tutorialActive) {
      const step = TUTORIAL_STEPS[state.tutorialStep];
      if (step) {
        this.tutorialCard.classList.remove('hidden');
        this.setText('tut-step-badge', `Quartermaster Briefing ${state.tutorialStep + 1}/${TUTORIAL_STEPS.length}`);
        this.setText('tut-title', step.title);
        this.setText('tut-body', step.body);
        const nextBtn = document.getElementById('tut-next')!;
        nextBtn.textContent = state.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Set Sail!' : 'Next Step';
        if (step.highlightId) {
          const el = document.getElementById(step.highlightId);
          if (el) {
            el.classList.add('tutorial-highlight');
            this.activeHighlightEl = el;
          }
        }
      }
    } else {
      this.tutorialCard.classList.add('hidden');
    }
  }

  private clearTutorialHighlight(): void {
    if (this.activeHighlightEl) {
      this.activeHighlightEl.classList.remove('tutorial-highlight');
      this.activeHighlightEl = null;
    }
  }

  private setText(id: string, text: string): void {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  private setWarn(id: string, warn: boolean): void {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('warn', warn);
  }

  public showToast(msg: string, durationMs = 2600): void {
    this.toastBanner.textContent = msg;
    this.toastBanner.classList.remove('hidden');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.add('hidden');
    }, durationMs);
  }

  public closeModal(): void {
    if (this.monsoonInterval !== null) {
      window.clearInterval(this.monsoonInterval);
      this.monsoonInterval = null;
    }
    this.modalBackdrop.classList.add('hidden');
    this.modalCard.innerHTML = '';
  }

  public isModalOpen(): boolean {
    return !this.modalBackdrop.classList.contains('hidden');
  }

  private openModal(html: string): void {
    this.closeModal();
    this.modalCard.innerHTML = html;
    this.modalBackdrop.classList.remove('hidden');
  }

  public showConceptModal(key: ConceptKey, onContinue?: () => void): void {
    const c = CONCEPTS[key];
    this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">${c.badge}</span>
          <h2 class="porcelain-title" style="margin-top:6px;">${c.title}</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 10px;">${c.plainMeaning}</p>
        <div class="history-box">
          <strong>Quartermaster Tip:</strong> ${c.gameplayTip}
        </div>
      </div>
      <div class="modal-footer">
        <button id="modal-concept-ok" class="btn btn-gold">Got It!</button>
      </div>
    `);
    document.getElementById('modal-concept-ok')!.addEventListener('click', () => {
      sound.playSfx('compass_click');
      this.closeModal();
      onContinue?.();
    });
  }

  public showPortModal(state: GameState, portId: PortId): void {
    const port = PORTS[portId];
    const isHome = portId === 'liujiagang';
    const alreadyTraded = state.tradedThisVoyage.includes(portId);
    const tribute = port.tributeId ? TRIBUTES[port.tributeId] : undefined;
    const hasTribute = tribute ? state.collectedTributes.includes(tribute.id) : false;

    const repairCost = Math.max(10, Math.ceil((100 - state.hull) * 0.45));
    const canRepair = state.hull < 100 && state.silver >= repairCost;
    const canTrade = !isHome && !alreadyTraded && state.cargo >= port.cargoCost;
    const restockCost = Math.max(10, (state.maxCargo - state.cargo) * 10);
    const canRestock = isHome && state.cargo < state.maxCargo && state.silver >= restockCost;

    const tributeHtml = tribute
      ? `
        <div class="tribute-preview">
          <div class="tribute-icon-frame" style="background-position: ${(tribute.frameIndex * 100) / 3}% 0%;"></div>
          <div>
            <strong style="color:var(--cobalt-dark);font-family:'Spectral',serif;">Exotic Tribute: ${tribute.name}</strong>
            <div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">
              ${hasTribute ? 'Already presented to the Ming Court!' : `+${tribute.prestigeBonus} Prestige, +${tribute.happinessBonus}% Happiness`}
            </div>
            <div style="font-size:12px;margin-top:4px;">${tribute.description}</div>
          </div>
        </div>
      `
      : '';

    this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">${port.region}</span>
          <h2 class="porcelain-title" style="margin-top:6px;">${port.name}</h2>
        </div>
        <button id="modal-close-x" class="btn btn-outline btn-sm">Depart</button>
      </div>
      <div class="modal-body">
        <div class="history-box" style="margin-bottom:10px;">
          <strong>Historical Note:</strong> ${port.historicalNote}
        </div>
        ${tributeHtml}
        <div class="action-grid" style="margin-top:10px;">
          ${
            !isHome
              ? `
            <div class="choice-card">
              <div>
                <h3>Diplomatic Gift Exchange</h3>
                <p>Present <strong>${port.cargoCost} Porcelain &amp; Silk</strong> for <strong>+${port.prestigeReward + state.diplomacyBonus} Prestige</strong> and <strong>+${port.silverReward} Silver</strong>${tribute && !hasTribute ? ` plus <strong>${tribute.name}</strong>` : ''}.</p>
              </div>
              <button id="btn-do-trade" class="btn btn-gold" ${canTrade ? '' : 'disabled'}>
                ${alreadyTraded ? 'Diplomacy Completed' : state.cargo < port.cargoCost ? 'Need More Cargo' : 'Exchange Gifts'}
              </button>
            </div>
          `
              : `
            <div class="choice-card">
              <div>
                <h3>Load Porcelain &amp; Silk</h3>
                <p>Refill your hold to <strong>${state.maxCargo} Cargo</strong> at Nanjing kilns for <strong>${restockCost} Silver</strong>.</p>
              </div>
              <button id="btn-do-restock" class="btn btn-gold" ${canRestock ? '' : 'disabled'}>
                ${state.cargo >= state.maxCargo ? 'Hold Full' : `Restock (${restockCost} Silver)`}
              </button>
            </div>
          `
          }
          <div class="choice-card">
            <div>
              <h3>Shipyard Hull Repair</h3>
              <p>Patch watertight bamboo-caulked planks back to <strong>100% Hull</strong> for <strong>${repairCost} Silver</strong>.</p>
            </div>
            <button id="btn-do-repair" class="btn btn-outline" ${canRepair ? '' : 'disabled'}>
              ${state.hull >= 100 ? 'Hull Intact (100%)' : `Repair Hull (${repairCost} Silver)`}
            </button>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button id="btn-port-depart" class="btn">Return to Star-Chart</button>
      </div>
    `);

    const close = () => {
      sound.playSfx('compass_click');
      this.closeModal();
    };
    document.getElementById('modal-close-x')?.addEventListener('click', close);
    document.getElementById('btn-port-depart')?.addEventListener('click', close);
    document.getElementById('btn-do-trade')?.addEventListener('click', () => {
      this.cb.onTradeAtPort(portId);
    });
    document.getElementById('btn-do-restock')?.addEventListener('click', () => {
      this.cb.onRestockCargo();
    });
    document.getElementById('btn-do-repair')?.addEventListener('click', () => {
      this.cb.onRepairHull();
    });
  }

  public showBudgetModal(state: GameState, nextVoyageNumber: number): void {
    const vDef = VOYAGES[nextVoyageNumber - 1];
    const available = Math.min(state.silver, 140);
    let fleetSpend = Math.min(40, Math.floor(available * 0.45));
    let frontierSpend = Math.min(50, Math.floor(available * 0.45));
    let selectedUpgrade: 'cargo' | 'diplomacy' | 'hull' = 'cargo';

    this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">Imperial Court Council</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Annual Silver Budget (Voyage ${nextVoyageNumber})</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 8px;">
          The Ming Court granted <strong>+${vDef.silverGrant} Silver</strong> (Treasury: <strong>${state.silver} Silver</strong>).
          Northern steppe pressure will reduce Frontier Defense by <strong>-${vDef.frontierDrain}%</strong> this cycle.
          Split your budget wisely between the <strong>Treasure Fleet</strong> and <strong>Great Wall Garrisons</strong>!
        </p>

        <div class="budget-row" style="margin-bottom:8px;">
          <div class="budget-row-top">
            <span>Northern-Frontier Defense (Great Wall)</span>
            <span id="lbl-frontier-spend">${frontierSpend} Silver (+${Math.round(frontierSpend * 0.45)}% Defense)</span>
          </div>
          <input id="rng-frontier" type="range" min="0" max="${Math.max(0, state.silver)}" step="5" value="${frontierSpend}" />
        </div>

        <div class="budget-row" style="margin-bottom:8px;">
          <div class="budget-row-top">
            <span>Maritime Fleet Investment</span>
            <span id="lbl-fleet-spend">${fleetSpend} Silver</span>
          </div>
          <input id="rng-fleet" type="range" min="0" max="${Math.max(0, state.silver)}" step="5" value="${fleetSpend}" />
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">
            <button type="button" class="btn btn-sm" id="upg-cargo">+1 Max Cargo Hold</button>
            <button type="button" class="btn btn-outline btn-sm" id="upg-diplomacy">+5 Gift Prestige</button>
            <button type="button" class="btn btn-outline btn-sm" id="upg-hull">Full Hull Refit</button>
          </div>
        </div>

        <div class="history-box" id="lbl-budget-summary"></div>
      </div>
      <div class="modal-footer">
        <button id="btn-budget-tax" class="btn btn-vermilion">Emergency Tax (+75 Silver)</button>
        <button id="btn-budget-confirm" class="btn btn-gold">Approve Budget &amp; Launch Voyage ${nextVoyageNumber}</button>
      </div>
    `);

    const rngFrontier = document.getElementById('rng-frontier') as HTMLInputElement;
    const rngFleet = document.getElementById('rng-fleet') as HTMLInputElement;
    const lblFrontier = document.getElementById('lbl-frontier-spend')!;
    const lblFleet = document.getElementById('lbl-fleet-spend')!;
    const lblSummary = document.getElementById('lbl-budget-summary')!;
    const btnConfirm = document.getElementById('btn-budget-confirm') as HTMLButtonElement;

    const upgButtons: Record<'cargo' | 'diplomacy' | 'hull', HTMLButtonElement> = {
      cargo: document.getElementById('upg-cargo') as HTMLButtonElement,
      diplomacy: document.getElementById('upg-diplomacy') as HTMLButtonElement,
      hull: document.getElementById('upg-hull') as HTMLButtonElement,
    };

    const refresh = () => {
      frontierSpend = parseInt(rngFrontier.value, 10);
      fleetSpend = parseInt(rngFleet.value, 10);
      const total = frontierSpend + fleetSpend;
      const remaining = state.silver - total;
      const frontierGain = Math.round(frontierSpend * 0.45);
      const projectedFrontier = Math.min(100, Math.max(0, state.frontier - vDef.frontierDrain + frontierGain));

      lblFrontier.textContent = `${frontierSpend} Silver (+${frontierGain}% Defense)`;
      lblFleet.textContent = `${fleetSpend} Silver (${fleetSpend >= 35 ? 'Upgrade Unlocked!' : 'Need 35+ for Upgrade'})`;

      for (const [k, btn] of Object.entries(upgButtons)) {
        btn.classList.toggle('btn-outline', k !== selectedUpgrade);
      }

      if (remaining < 0) {
        lblSummary.innerHTML = `<strong style="color:var(--vermilion);">Over budget by ${-remaining} Silver!</strong> Lower a slider or levy Emergency Tax.`;
        btnConfirm.disabled = true;
      } else {
        lblSummary.innerHTML = `Remaining Treasury: <strong>${remaining} Silver</strong> &nbsp;|&nbsp; Projected Frontier Defense: <strong>${projectedFrontier}%</strong>`;
        btnConfirm.disabled = false;
      }
    };

    rngFrontier.addEventListener('input', refresh);
    rngFleet.addEventListener('input', refresh);

    (['cargo', 'diplomacy', 'hull'] as const).forEach((k) => {
      upgButtons[k].addEventListener('click', () => {
        sound.playSfx('compass_click');
        selectedUpgrade = k;
        refresh();
      });
    });

    document.getElementById('btn-budget-tax')!.addEventListener('click', () => {
      this.cb.onLevyTax();
      if (this.lastState) {
        this.showBudgetModal(this.lastState, nextVoyageNumber);
      }
    });

    btnConfirm.addEventListener('click', () => {
      sound.playSfx('seal_stamp');
      this.closeModal();
      this.cb.onApplyBudget(fleetSpend, frontierSpend, selectedUpgrade);
    });

    refresh();
  }

  public showTaxModal(): void {
    const state = this.lastState;
    if (!state) return;
    this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">Imperial Treasury Action</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Emergency Agricultural Taxation</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 10px;">
          Levy an emergency silver tax on Ming farming provinces to refill the imperial treasury.
        </p>
        <div class="history-box">
          <strong>Effect:</strong> +75 Silver Treasury &nbsp;|&nbsp; <strong style="color:var(--vermilion);">-18% Public Happiness</strong><br/>
          Current Happiness: <strong>${state.happiness}%</strong> (If Happiness reaches 0%, widespread unrest halts the Treasure Fleet.)
        </div>
      </div>
      <div class="modal-footer">
        <button id="btn-tax-cancel" class="btn btn-outline">Cancel</button>
        <button id="btn-tax-confirm" class="btn btn-vermilion">Collect Emergency Tax</button>
      </div>
    `);
    document.getElementById('btn-tax-cancel')!.addEventListener('click', () => {
      sound.playSfx('compass_click');
      this.closeModal();
    });
    document.getElementById('btn-tax-confirm')!.addEventListener('click', () => {
      this.closeModal();
      this.cb.onLevyTax();
    });
  }

  public showRebellionModal(state: GameState, portId: PortId): void {
    const port = PORTS[portId];
    const canMediate = state.cargo >= 1 && state.silver >= 10;
    const canWait = state.silver >= 15;

    this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">Port Unrest Alert</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Rebellion at ${port.name}!</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 10px;">
          Local faction disputes have temporarily closed the harbor at <strong>${port.name}</strong>.
          Choose how the Ming Treasure Fleet responds:
        </p>
        <div class="action-grid">
          <div class="choice-card">
            <div>
              <h3>Diplomatic Mediation</h3>
              <p>Offer imperial gifts (<strong>1 Cargo &amp; 10 Silver</strong>) to broker peace. Reopens harbor &amp; earns <strong>+12 Prestige</strong>.</p>
            </div>
            <button id="btn-reb-mediate" class="btn btn-gold" ${canMediate ? '' : 'disabled'}>Mediate Peace</button>
          </div>
          <div class="choice-card">
            <div>
              <h3>Wait Out Unrest</h3>
              <p>Anchor offshore until order returns. Costs <strong>15 Silver</strong> upkeep and <strong>-5% Frontier</strong> time pressure.</p>
            </div>
            <button id="btn-reb-wait" class="btn btn-outline" ${canWait ? '' : 'disabled'}>Wait Offshore</button>
          </div>
          <div class="choice-card">
            <div>
              <h3>Reroute Fleet</h3>
              <p>Leave ${port.name} closed for now and sail to another port along the Indian Ocean.</p>
            </div>
            <button id="btn-reb-reroute" class="btn">Reroute</button>
          </div>
        </div>
      </div>
    `);

    document.getElementById('btn-reb-mediate')!.addEventListener('click', () => {
      this.closeModal();
      this.cb.onResolveRebellion(portId, 'mediate');
    });
    document.getElementById('btn-reb-wait')!.addEventListener('click', () => {
      this.closeModal();
      this.cb.onResolveRebellion(portId, 'wait');
    });
    document.getElementById('btn-reb-reroute')!.addEventListener('click', () => {
      sound.playSfx('compass_click');
      this.closeModal();
      this.cb.onResolveRebellion(portId, 'reroute');
    });
  }

  public showMonsoonMinigame(destPort: PortId): void {
    sound.playSfx('storm_thunder');

    // Generate 4 well-spaced star coordinates (percentage)
    const nodes = [
      { id: 1, x: 16 + Math.random() * 12, y: 24 + Math.random() * 52 },
      { id: 2, x: 38 + Math.random() * 12, y: 20 + Math.random() * 56 },
      { id: 3, x: 60 + Math.random() * 12, y: 22 + Math.random() * 54 },
      { id: 4, x: 80 + Math.random() * 10, y: 24 + Math.random() * 52 },
    ];

    let nextExpected = 1;
    let stormProgress = 0;
    const maxSeconds = 16;

    this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">Monsoon Storm Ahead!</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Star-Chart Constellation Navigation</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 8px;">
          Heavy monsoon gales block the sea lane to <strong>${PORTS[destPort].name}</strong>!
          Tap the glowing stars in order <strong>1 → 2 → 3 → 4</strong> to lock your magnetic compass bearing before the storm gauge fills!
        </p>
        <div class="monsoon-canvas-wrap" id="monsoon-field">
          <svg id="monsoon-svg" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
          ${nodes
            .map(
              (n) =>
                `<button type="button" class="star-node ${n.id === 1 ? 'next' : ''}" data-star="${n.id}" style="left:${n.x}%;top:${n.y}%;">${n.id}</button>`
            )
            .join('')}
        </div>
        <div style="margin-top:10px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
            <span>Monsoon Gale Intensity</span>
            <span id="storm-pct">0%</span>
          </div>
          <div class="storm-bar-track">
            <div class="storm-bar-fill" id="storm-fill"></div>
          </div>
        </div>
      </div>
    `);

    const svg = document.getElementById('monsoon-svg')!;
    const fill = document.getElementById('storm-fill')!;
    const pct = document.getElementById('storm-pct')!;
    const starBtns = Array.from(this.modalCard.querySelectorAll('.star-node')) as HTMLButtonElement[];

    const finish = (success: boolean) => {
      this.closeModal();
      this.cb.onMonsoonResult(success);
    };

    const redrawLines = () => {
      let lines = '';
      for (let i = 0; i < nextExpected - 2; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#E8C775" stroke-width="1.3" stroke-dasharray="2.5 1.5" />`;
      }
      svg.innerHTML = lines;
    };

    starBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const num = parseInt(btn.dataset.star || '0', 10);
        if (num === nextExpected) {
          sound.playSfx('constellation_chime');
          btn.classList.remove('next');
          btn.classList.add('done');
          nextExpected++;
          redrawLines();
          if (nextExpected > 4) {
            finish(true);
            return;
          }
          const nextBtn = starBtns.find((b) => parseInt(b.dataset.star || '0', 10) === nextExpected);
          nextBtn?.classList.add('next');
        } else {
          // Wrong star nudges storm gauge slightly
          sound.playSfx('compass_click', 0.45);
          stormProgress = Math.min(100, stormProgress + 8);
        }
      });
    });

    this.monsoonInterval = window.setInterval(() => {
      stormProgress += (100 / maxSeconds) * 0.1;
      fill.style.width = `${Math.min(100, stormProgress)}%`;
      pct.textContent = `${Math.min(100, Math.round(stormProgress))}%`;
      if (stormProgress >= 100) {
        finish(false);
      }
    }, 100);
  }

  public showGlossaryModal(collected: TributeId[]): void {
    const tributesHtml = Object.values(TRIBUTES)
      .map((t) => {
        const unlocked = collected.includes(t.id);
        return `
          <div class="tribute-card" style="opacity:${unlocked ? 1 : 0.48};">
            <div class="tribute-icon-frame" style="width:52px;height:52px;background-position:${(t.frameIndex * 100) / 3}% 0%;"></div>
            <strong style="color:var(--cobalt-dark);">${t.name}</strong>
            <span style="color:var(--ink-muted);">${unlocked ? 'Collected' : `From ${PORTS[t.originPort].name}`}</span>
          </div>
        `;
      })
      .join('');

    const glossaryHtml = GLOSSARY.map(
      (g) => `
      <div class="glossary-item">
        <div class="glossary-term">${g.term}</div>
        <div style="font-size:13px;margin-top:2px;">${g.simpleDefinition}</div>
        <div style="font-size:12px;color:var(--ink-muted);margin-top:2px;"><em>History:</em> ${g.historicalContext}</div>
      </div>
    `
    ).join('');

    this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">K–12 Historical Field Guide</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Glossary &amp; Exotic Tributes</h2>
        </div>
        <button id="modal-gloss-close" class="btn btn-outline btn-sm">Close</button>
      </div>
      <div class="modal-body">
        <h3 class="porcelain-title" style="font-size:16px;margin-bottom:8px;">Exotic Tributes Collected (${collected.length}/4)</h3>
        <div class="tribute-gallery" style="margin-bottom:14px;">${tributesHtml}</div>
        <h3 class="porcelain-title" style="font-size:16px;margin-bottom:4px;">Key Maritime &amp; Historical Terms</h3>
        <div>${glossaryHtml}</div>
      </div>
      <div class="modal-footer">
        <button id="modal-gloss-ok" class="btn btn-gold">Back to Chart</button>
      </div>
    `);

    const close = () => {
      sound.playSfx('compass_click');
      this.closeModal();
    };
    document.getElementById('modal-gloss-close')!.addEventListener('click', close);
    document.getElementById('modal-gloss-ok')!.addEventListener('click', close);
  }

  public showVictoryModal(state: GameState): void {
    sound.playSfx('victory_fanfare');
    const rank =
      state.score >= 340
        ? 'Grand Imperial Navigator'
        : state.score >= 250
          ? 'Master Fleet Quartermaster'
          : 'Resolute Voyaging Officer';

    const tributesHtml =
      state.collectedTributes.length > 0
        ? state.collectedTributes
            .map((id) => {
              const t = TRIBUTES[id];
              return `
                <div class="tribute-card">
                  <div class="tribute-icon-frame" style="width:52px;height:52px;background-position:${(t.frameIndex * 100) / 3}% 0%;"></div>
                  <strong style="color:var(--cobalt-dark);">${t.name}</strong>
                </div>
              `;
            })
            .join('')
        : '<p style="font-size:13px;color:var(--ink-muted);">No exotic tributes collected this run.</p>';

    this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">All 7 Historic Voyages Complete!</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Grand Maritime Legacy</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 10px;">
          Congratulations, Quartermaster! Between 1405 and 1433, you guided Admiral Zheng He's
          nine-masted Treasure Fleet across the Indian Ocean through diplomatic gift-exchange,
          monsoon star-charts, and careful imperial budgeting.
        </p>
        <div class="history-box" style="margin-bottom:10px;">
          <strong>Quartermaster Rank:</strong> ${rank}<br/>
          <strong>Final Legacy Score:</strong> ${state.score} &nbsp;|&nbsp; <strong>Best Score:</strong> ${state.bestScore}<br/>
          <strong>Court Prestige:</strong> ${state.prestige} &nbsp;|&nbsp; <strong>Happiness:</strong> ${state.happiness}% &nbsp;|&nbsp; <strong>Frontier:</strong> ${state.frontier}%
        </div>
        <h3 class="porcelain-title" style="font-size:16px;margin-bottom:6px;">Exotic Tributes Presented to the Ming Court</h3>
        <div class="tribute-gallery">${tributesHtml}</div>
      </div>
      <div class="modal-footer">
        <button id="btn-victory-replay" class="btn btn-gold">Play Again</button>
      </div>
    `);

    document.getElementById('btn-victory-replay')!.addEventListener('click', () => {
      sound.playSfx('seal_stamp');
      this.closeModal();
      this.cb.onRestart();
    });
  }

  public showGameOverModal(state: GameState): void {
    sound.playSfx('rebellion_horn');
    this.openModal(`
      <div class="modal-header">
        <div>
          <span class="seal-badge">Expedition Halted</span>
          <h2 class="porcelain-title" style="margin-top:6px;">Imperial Court Debrief</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 10px;"><strong>${state.gameOverReason}</strong></p>
        <div class="history-box">
          <strong>Historical Connection:</strong> In real history, the Ming Court eventually ended the
          Treasure Voyages after 1433 because defending the northern frontier and funding domestic
          needs grew more expensive than overseas diplomacy. Balancing trade, public happiness, and
          defense was the central challenge of the era!
        </div>
        <p style="margin:10px 0 0;font-size:13px;color:var(--ink-muted);">
          Reached <strong>Voyage ${state.voyage}/7</strong> &nbsp;|&nbsp; Court Prestige: <strong>${state.prestige}</strong> &nbsp;|&nbsp; Score: <strong>${state.score}</strong>
        </p>
      </div>
      <div class="modal-footer">
        <button id="btn-gameover-replay" class="btn btn-gold">Play Again</button>
      </div>
    `);

    document.getElementById('btn-gameover-replay')!.addEventListener('click', () => {
      sound.playSfx('seal_stamp');
      this.closeModal();
      this.cb.onRestart();
    });
  }
}
