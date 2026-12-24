import { TUTORIAL_STEPS } from '../data/gameData';
import { AudioSystem } from '../systems/audio';
import { MarketSimulation } from '../systems/simulation';
import { ConceptEntry, DashboardTab, GameSnapshot, TulipId } from '../types';

export class DashboardUI {
  private sim: MarketSimulation;
  private audio: AudioSystem;
  private toastTimer: number | null = null;
  private activeConceptPopup: ConceptEntry | null = null;

  // Cached DOM references
  private eraSubtitle = document.getElementById('era-subtitle')!;
  private statTreasury = document.getElementById('stat-treasury')!;
  private statNetworth = document.getElementById('stat-networth')!;
  private statPolders = document.getElementById('stat-polders')!;
  private statRisk = document.getElementById('stat-risk')!;
  private btnAdvance = document.getElementById('btn-advance') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private tulipAlertDot = document.getElementById('tulip-alert-dot')!;

  private panelExchange = document.getElementById('panel-exchange')!;
  private panelTulips = document.getElementById('panel-tulips')!;
  private panelConcepts = document.getElementById('panel-concepts')!;

  private tutorialDock = document.getElementById('tutorial-dock')!;
  private tutorialStepBadge = document.getElementById('tutorial-step-badge')!;
  private tutorialTitle = document.getElementById('tutorial-title')!;
  private tutorialText = document.getElementById('tutorial-text')!;
  private tutorialHint = document.getElementById('tutorial-action-hint')!;
  private btnSkipTutorial = document.getElementById('btn-skip-tutorial') as HTMLButtonElement;

  private seasonToast = document.getElementById('season-toast')!;
  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalCard = document.getElementById('modal-card')!;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;

  constructor(sim: MarketSimulation, audio: AudioSystem) {
    this.sim = sim;
    this.audio = audio;

    this.bindStaticEvents();
    this.sim.on('state-changed', (snap) => this.render(snap));
    this.sim.on('toast', (msg) => this.showToast(msg));
    this.sim.on('concept-popup', (concept) => {
      this.activeConceptPopup = concept;
      this.render(this.sim.getSnapshot());
    });
    this.sim.on('sfx', (name) => this.audio.playSfx(name));
  }

  public markSceneReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Begin Trading ⚓';
  }

  private bindStaticEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.startGame();
    });

    this.btnAdvance.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.advanceSeason();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? '🔇' : '🔊';
    });

    this.btnSkipTutorial.addEventListener('click', () => {
      this.sim.skipTutorial();
    });

    document.querySelectorAll<HTMLButtonElement>('.dash-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        const tab = btn.dataset.tab as DashboardTab;
        if (tab) this.sim.setTab(tab);
      });
    });

    // Event delegation for Exchange shares
    this.panelExchange.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-buy-share]');
      if (!btn) return;
      this.audio.unlockAndStartBgm();
      const offerId = btn.dataset.offerId!;
      const pct = Number(btn.dataset.buyShare);
      this.sim.buyShare(offerId, pct);
    });

    // Event delegation for Tulip market
    this.panelTulips.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-tulip-action]');
      if (!btn) return;
      this.audio.unlockAndStartBgm();
      const id = btn.dataset.tulipId as TulipId;
      const action = btn.dataset.tulipAction;
      if (action === 'buy') this.sim.buyTulip(id);
      else if (action === 'sell1') this.sim.sellTulip(id, false);
      else if (action === 'sellall') this.sim.sellTulip(id, true);
    });
  }

  private showToast(msg: string): void {
    this.seasonToast.textContent = msg;
    this.seasonToast.classList.remove('hidden');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.seasonToast.classList.add('hidden');
    }, 4200);
  }

  public render(snap: GameSnapshot): void {
    // 1. Title screen visibility
    const titleVisible = snap.screen === 'title';
    const modalVisible =
      snap.screen === 'gameover' ||
      snap.pendingStorm !== null ||
      this.activeConceptPopup !== null;
    this.titleOverlay.classList.toggle('hidden', !titleVisible);
    document
      .getElementById('game-root')
      ?.classList.toggle('overlay-active', titleVisible || modalVisible);

    // 2. Top Ledger Bar
    this.eraSubtitle.textContent = `${snap.season} ${snap.year} • ${snap.headline}`;
    this.statTreasury.textContent = `ƒ ${snap.treasury.toLocaleString()}`;
    this.statNetworth.textContent = `ƒ ${snap.netWorth.toLocaleString()}`;
    this.statPolders.textContent = `${snap.polderAcres} ac (+ƒ${snap.polderIncome})`;

    this.statRisk.textContent = snap.riskLabel;
    this.statRisk.className =
      'stat-value ' +
      (snap.riskLabel === 'Diversified'
        ? 'badge-diversified'
        : snap.riskLabel === 'Balanced'
          ? 'badge-balanced'
          : 'badge-concentrated');

    this.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
    this.btnAdvance.disabled = snap.screen !== 'playing' || snap.pendingStorm !== null;

    // Pulse Next Season when player has bought a share during tutorial step 1
    const shouldPulseNext =
      snap.screen === 'playing' &&
      snap.tutorialStep === 1 &&
      snap.activeVoyages.length > 0;
    this.btnAdvance.classList.toggle('pulse-ready', shouldPulseNext);

    // Tulip alert badge during mania or tutorial step 4
    const tulipAlert = snap.bubbleRatio >= 2.2 || snap.tutorialStep === 4;
    this.tulipAlertDot.classList.toggle('hidden', !tulipAlert);

    // 3. Tabs
    document.querySelectorAll<HTMLButtonElement>('.dash-tab').forEach((btn) => {
      const isActive = btn.dataset.tab === snap.activeTab;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    this.panelExchange.classList.toggle('active', snap.activeTab === 'exchange');
    this.panelTulips.classList.toggle('active', snap.activeTab === 'tulips');
    this.panelConcepts.classList.toggle('active', snap.activeTab === 'concepts');

    this.renderExchangeTab(snap);
    this.renderTulipsTab(snap);
    this.renderConceptsTab(snap);
    this.renderTutorialDock(snap);
    this.renderModals(snap);
  }

  private renderExchangeTab(snap: GameSnapshot): void {
    const offersHtml = snap.voyageOffers
      .map((o) => {
        const remaining = 100 - o.purchasedPct;
        const riskCls =
          o.riskLabel === 'Low'
            ? 'risk-low'
            : o.riskLabel === 'Medium'
              ? 'risk-med'
              : 'risk-high';
        const highlight = snap.tutorialStep === 1 && o.routeId === 'spice' ? 'highlight-card' : '';
        const shareButtons = [25, 50, 100]
          .map((pct) => {
            const cost = Math.round((o.totalCost * pct) / 100);
            const disabled = pct > remaining || snap.treasury < cost || snap.pendingStorm !== null;
            return `<button class="share-btn" data-offer-id="${o.id}" data-buy-share="${pct}" ${
              disabled ? 'disabled' : ''
            }>${pct}% (ƒ${cost})</button>`;
          })
          .join('');

        return `
          <div class="ledger-card ${highlight}">
            <div class="card-top">
              <div>
                <div class="card-title">${o.shipName}</div>
                <div class="card-sub">${o.routeName}</div>
              </div>
              <span class="risk-tag ${riskCls}">${o.riskLabel} Risk</span>
            </div>
            <div class="card-metrics">
              <span>Target Return: <strong>+${Math.round((o.expectedReturnMult - 1) * 100)}%</strong></span>
              <span>Storm Chance: <strong>${Math.round(o.stormChance * 100)}%</strong></span>
              ${o.purchasedPct > 0 ? `<span>Owned: <strong>${o.purchasedPct}%</strong></span>` : ''}
            </div>
            <div class="share-row">${shareButtons}</div>
          </div>
        `;
      })
      .join('');

    const activeHtml =
      snap.activeVoyages.length === 0
        ? `<div class="card-sub">No ships currently at sea. Buy fractional shares above to launch voyages!</div>`
        : snap.activeVoyages
            .map(
              (v) => `
              <div class="active-voyage-row">
                <div>
                  <strong>${v.shipName}</strong> (${v.sharePct}% share)
                  <div class="card-sub">${v.routeName} • Invested ƒ${v.invested}</div>
                </div>
                <span class="risk-tag ${v.inStorm ? 'risk-high' : 'risk-low'}">
                  ${v.inStorm ? '⚡ In Storm!' : 'At Sea'}
                </span>
              </div>
            `
            )
            .join('');

    this.panelExchange.innerHTML = `
      <div class="section-heading">
        <span>Joint-Stock Voyages (${snap.year})</span>
        <span class="card-sub">Pool risk with fractions</span>
      </div>
      ${offersHtml}
      <div class="section-heading">
        <span>Active Fleet at Sea (${snap.activeVoyages.length})</span>
      </div>
      ${activeHtml}
    `;
  }

  private renderTulipsTab(snap: GameSnapshot): void {
    const ratio = snap.bubbleRatio;
    const bannerCls =
      snap.bubblePopped
        ? 'bubble-calm'
        : ratio >= 2.8
          ? 'bubble-mania'
          : ratio >= 1.6
            ? 'bubble-heated'
            : 'bubble-calm';
    const bannerText = snap.bubblePopped
      ? '📉 Post-Crash 1637: Prices returned to Fundamental Value.'
      : ratio >= 2.8
        ? `🚨 TULIP MANIA! Market is ${ratio.toFixed(1)}× Fundamental Value — Sell before it pops!`
        : ratio >= 1.6
          ? `⚠️ Speculation Rising: Market is ${ratio.toFixed(1)}× Fundamental Value.`
          : `✅ Fair Pricing: Market is ${ratio.toFixed(1)}× Fundamental Value.`;

    // Build SVG chart for flagship Semper Augustus (Market Price vs Fundamental Value)
    const flagship = snap.tulips[0];
    const svgChart = this.buildTulipChartSvg(flagship.priceHistory, flagship.fundamentalHistory);

    const cardsHtml = snap.tulips
      .map((t) => {
        const multiple = (t.price / Math.max(1, t.fundamentalValue)).toFixed(1);
        const canBuy = snap.treasury >= t.price && snap.pendingStorm === null;
        const canSell = t.owned > 0 && snap.pendingStorm === null;
        const pnl = t.owned > 0 ? (t.price - t.avgCost) * t.owned : 0;

        return `
          <div class="ledger-card">
            <div class="card-top">
              <div>
                <div class="card-title">${t.name}</div>
                <div class="card-sub">${t.subtitle}</div>
              </div>
              <span class="risk-tag ${Number(multiple) >= 2.5 ? 'risk-high' : Number(multiple) >= 1.5 ? 'risk-med' : 'risk-low'}">
                ${multiple}× Value
              </span>
            </div>
            <div class="card-metrics">
              <span>Market: <strong class="mono">ƒ${t.price}</strong></span>
              <span>Fundamental: <strong class="mono">ƒ${t.fundamentalValue}</strong></span>
              <span>Owned: <strong class="mono">${t.owned}</strong>${
                t.owned > 0 ? ` (${pnl >= 0 ? '+' : ''}ƒ${pnl})` : ''
              }</span>
            </div>
            <div class="tulip-actions">
              <button class="btn-secondary" data-tulip-id="${t.id}" data-tulip-action="buy" ${
                canBuy ? '' : 'disabled'
              }>Buy 1 (ƒ${t.price})</button>
              <button class="btn-outline" data-tulip-id="${t.id}" data-tulip-action="sell1" ${
                canSell ? '' : 'disabled'
              }>Sell 1</button>
              <button class="btn-danger" data-tulip-id="${t.id}" data-tulip-action="sellall" ${
                canSell ? '' : 'disabled'
              }>Sell All</button>
            </div>
          </div>
        `;
      })
      .join('');

    this.panelTulips.innerHTML = `
      <div class="bubble-banner ${bannerCls}">${bannerText}</div>
      <div class="chart-box">
        <div class="chart-header">
          <strong>Semper Augustus Price Chart</strong>
          <div class="chart-legend">
            <span class="legend-market">━ Market</span>
            <span class="legend-fundamental">┄ Fundamental</span>
          </div>
        </div>
        ${svgChart}
      </div>
      ${cardsHtml}
    `;
  }

  private buildTulipChartSvg(prices: number[], fundamentals: number[]): string {
    const w = 320;
    const h = 124;
    const padL = 36;
    const padR = 10;
    const padT = 10;
    const padB = 20;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxVal = Math.max(160, ...prices, ...fundamentals) * 1.08;
    const count = Math.max(2, prices.length);

    const toPoints = (arr: number[]): string =>
      arr
        .map((v, i) => {
          const x = padL + (i / (count - 1)) * plotW;
          const y = padT + plotH - (v / maxVal) * plotH;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    const pricePts = prices.length === 1 ? `${padL},${padT + plotH - (prices[0] / maxVal) * plotH} ${w - padR},${padT + plotH - (prices[0] / maxVal) * plotH}` : toPoints(prices);
    const fundPts = fundamentals.length === 1 ? `${padL},${padT + plotH - (fundamentals[0] / maxVal) * plotH} ${w - padR},${padT + plotH - (fundamentals[0] / maxVal) * plotH}` : toPoints(fundamentals);

    return `
      <svg class="tulip-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Tulip market price versus fundamental value chart">
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${h - padB}" stroke="#9db2c7" stroke-width="1.2" />
        <line x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" stroke="#9db2c7" stroke-width="1.2" />
        <text x="2" y="${padT + 8}" font-size="10" fill="#526170" font-family="SpaceMono, monospace">ƒ${Math.round(maxVal)}</text>
        <text x="2" y="${h - padB}" font-size="10" fill="#526170" font-family="SpaceMono, monospace">ƒ0</text>
        <text x="${padL}" y="${h - 4}" font-size="10" fill="#526170">1602</text>
        <text x="${w - 36}" y="${h - 4}" font-size="10" fill="#526170">Now</text>
        <polyline fill="none" stroke="#235082" stroke-width="2" stroke-dasharray="5,4" points="${fundPts}" />
        <polyline fill="none" stroke="#a83232" stroke-width="2.6" points="${pricePts}" />
      </svg>
    `;
  }

  private renderConceptsTab(snap: GameSnapshot): void {
    const unlockedCount = snap.concepts.filter((c) => c.unlocked).length;
    const listHtml = snap.concepts
      .map(
        (c) => `
        <div class="concept-card ${c.unlocked ? 'unlocked' : ''}">
          <div class="concept-term">
            <span>${c.term}</span>
            <span class="risk-tag ${c.unlocked ? 'risk-low' : 'risk-med'}">${c.unlocked ? 'Learned' : 'Guide'}</span>
          </div>
          <div class="concept-def">${c.shortDef}</div>
          <div class="concept-real">Real-World Link: ${c.realWorld}</div>
        </div>
      `
      )
      .join('');

    this.panelConcepts.innerHTML = `
      <div class="section-heading">
        <span>Merchant's Finance Glossary</span>
        <span class="card-sub">${unlockedCount}/${snap.concepts.length} discovered</span>
      </div>
      ${listHtml}
    `;
  }

  private renderTutorialDock(snap: GameSnapshot): void {
    const show =
      snap.screen === 'playing' &&
      snap.tutorialStep >= 1 &&
      snap.tutorialStep <= 4 &&
      snap.pendingStorm === null &&
      this.activeConceptPopup === null;

    this.tutorialDock.classList.toggle('hidden', !show);
    if (!show) return;

    const stepInfo = TUTORIAL_STEPS.find((s) => s.step === snap.tutorialStep);
    if (!stepInfo) return;

    this.tutorialStepBadge.textContent = `Guide ${stepInfo.step} / 4`;
    this.tutorialTitle.textContent = stepInfo.title;
    this.tutorialText.textContent = stepInfo.text;
    this.tutorialHint.textContent = stepInfo.hint;
  }

  private renderModals(snap: GameSnapshot): void {
    // Priority 1: Game Over 1637 Reckoning Summary
    if (snap.screen === 'gameover') {
      this.modalBackdrop.classList.remove('hidden');
      this.renderGameOverModal(snap);
      return;
    }

    // Priority 2: Storm Decision Modal
    if (snap.pendingStorm) {
      this.modalBackdrop.classList.remove('hidden');
      const s = snap.pendingStorm;
      this.modalCard.innerHTML = `
        <div class="modal-hero">
          <img src="assets/sprites/storm_cloud.png" alt="Storm" class="modal-icon" />
          <div>
            <div class="modal-subtitle">ROUGH WEATHER AT SEA!</div>
            <div class="modal-title">${s.shipName} Caught in a Gale</div>
          </div>
        </div>
        <p class="modal-copy">
          Your <strong>${s.sharePct}% share</strong> (ƒ${s.invested}) on the ${s.routeName} route is battling towering waves.
          Will you lighten the ship by jettisoning part of the cargo, or risk the entire hull?
        </p>
        <div class="modal-callout">
          <strong>Risk Management Tip:</strong> Jettisoning cargo guarantees the ship returns safely with a smaller payout (<strong>ƒ${s.jettisonPayout}</strong>). Braving the gale could bring <strong>ƒ${s.braveSuccessPayout}</strong>—or sink everything (${Math.round(s.braveLossChance * 100)}% loss risk)!
        </div>
        <div class="modal-actions">
          <button id="btn-storm-jettison" class="btn-primary" type="button">
            Jettison Cargo (Safe ƒ${s.jettisonPayout})
          </button>
          <button id="btn-storm-brave" class="btn-danger" type="button">
            Brave the Gale (${Math.round(s.braveLossChance * 100)}% Sink Risk)
          </button>
        </div>
      `;

      document.getElementById('btn-storm-jettison')?.addEventListener('click', () => {
        this.sim.resolveStorm('jettison');
      });
      document.getElementById('btn-storm-brave')?.addEventListener('click', () => {
        this.sim.resolveStorm('brave');
      });
      return;
    }

    // Priority 3: Contextual Concept Explanation Pop-up
    if (this.activeConceptPopup) {
      this.modalBackdrop.classList.remove('hidden');
      const c = this.activeConceptPopup;
      this.modalCard.innerHTML = `
        <div class="modal-hero">
          <img src="assets/sprites/trader_portrait.png" alt="Master Hendrik" class="modal-icon" />
          <div>
            <div class="modal-subtitle">MASTER HENDRIK'S LEDGER NOTE</div>
            <div class="modal-title">${c.term}</div>
          </div>
        </div>
        <p class="modal-copy">${c.shortDef}</p>
        <div class="modal-callout">
          <strong>Real-World Connection:</strong> ${c.realWorld}
        </div>
        <div class="modal-actions">
          <button id="btn-close-concept" class="btn-primary" type="button">Got It! Continue Trading</button>
        </div>
      `;
      document.getElementById('btn-close-concept')?.addEventListener('click', () => {
        this.audio.playSfx('click');
        this.activeConceptPopup = null;
        this.render(this.sim.getSnapshot());
      });
      return;
    }

    this.modalBackdrop.classList.add('hidden');
  }

  private renderGameOverModal(snap: GameSnapshot): void {
    const grade =
      snap.netWorth >= 2600 && snap.crashLoss <= 150
        ? 'S — Golden Age Master'
        : snap.netWorth >= 1800
          ? 'A — Shrewd Amsterdam Merchant'
          : snap.netWorth >= 1100
            ? 'B — Steady Burghers’ Steward'
            : 'C — Weathered the Bubble';

    const bubbleVerdict =
      snap.crashLoss === 0
        ? 'Brilliant bubble discipline! You avoided getting trapped when Tulip Mania burst in Spring 1637.'
        : `You lost ƒ${snap.crashLoss} in the 1637 Tulip Crash—a vivid reminder to compare Market Price to Fundamental Value!`;

    this.modalCard.innerHTML = `
      <div class="modal-hero">
        <img src="assets/sprites/tulip_bulb.png" alt="Tulip" class="modal-icon" />
        <div>
          <div class="modal-subtitle">SUMMER 1637 • END OF ERA SUMMARY</div>
          <div class="modal-title">The Amsterdam Reckoning</div>
        </div>
      </div>
      <div class="summary-grade">${grade}</div>
      <div class="summary-grid">
        <div class="summary-box">
          <div class="stat-label">Final Net Worth</div>
          <div class="stat-value mono">ƒ ${snap.netWorth.toLocaleString()}</div>
        </div>
        <div class="summary-box">
          <div class="stat-label">Polder Farmland</div>
          <div class="stat-value mono">${snap.polderAcres} acres</div>
        </div>
        <div class="summary-box">
          <div class="stat-label">Ship Dividends Earned</div>
          <div class="stat-value mono">ƒ ${snap.totalDividendsEarned.toLocaleString()}</div>
        </div>
        <div class="summary-box">
          <div class="stat-label">1637 Crash Loss</div>
          <div class="stat-value mono">ƒ ${snap.crashLoss.toLocaleString()}</div>
        </div>
      </div>
      <p class="modal-copy">${bubbleVerdict}</p>
      <div class="modal-callout">
        <strong>History &amp; Life Skill Takeaway:</strong> The Dutch Republic thrived for centuries not because of tulip mania, but because of real infrastructure (polders), shared risk (joint-stock companies), and disciplined investing.
      </div>
      <div class="modal-actions">
        <button id="btn-play-again" class="btn-primary" type="button">Play Again (1602)</button>
      </div>
    `;

    document.getElementById('btn-play-again')?.addEventListener('click', () => {
      this.activeConceptPopup = null;
      this.audio.playSfx('bell');
      this.sim.reset('playing');
    });
  }
}
