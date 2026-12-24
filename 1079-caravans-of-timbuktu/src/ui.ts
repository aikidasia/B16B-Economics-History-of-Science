import {
  LIBRARY_SCHOLARSHIP_REWARD,
  MAP_NODES,
  MAX_CARAVANS,
  NEW_CARAVAN_COST,
  STAR_CHART_TIERS,
  TUTORIAL_STEPS,
} from './data';
import type { GameAudio } from './audio';
import type { GameSimulation } from './simulation';
import type { EduTopic, NodeId } from './types';

type ActiveModal = 'none' | 'timbuktu' | 'cairo' | 'ledger' | 'edu' | 'end';

export class UIController {
  private sim: GameSimulation;
  private audio: GameAudio;
  private activeModal: ActiveModal = 'none';
  private activeEduTopic: EduTopic | null = null;
  private lastEndScreen: string = '';

  // DOM refs
  private titleScreen = document.getElementById('title-screen')!;
  private topHud = document.getElementById('top-hud')!;
  private bottomDock = document.getElementById('bottom-dock')!;
  private hudGold = document.getElementById('hud-gold')!;
  private hudWater = document.getElementById('hud-water')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudYear = document.getElementById('hud-year')!;
  private hudInflationVal = document.getElementById('hud-inflation-val')!;
  private hudInflationBar = document.getElementById('hud-inflation-bar')!;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialText = document.getElementById('tutorial-text')!;
  private stormBanner = document.getElementById('storm-banner')!;
  private stormBannerDesc = document.getElementById('storm-banner-desc')!;
  private caravanBar = document.getElementById('caravan-bar')!;
  private btnAutoLoop = document.getElementById('btn-auto-loop') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalContent = document.getElementById('modal-content')!;

  constructor(sim: GameSimulation, audio: GameAudio) {
    this.sim = sim;
    this.audio = audio;
    this.bindEvents();
    this.render();
  }

  private bindEvents(): void {
    document.getElementById('btn-start-game')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.startGame();
      this.closeModal();
      this.render();
    });

    document.getElementById('btn-timbuktu')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.openModal('timbuktu');
    });

    document.getElementById('btn-cairo')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.openModal('cairo');
    });

    document.getElementById('btn-ledger')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.openModal('ledger');
    });

    this.btnPause.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.setPaused(!this.sim.paused);
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'Audio';
      this.btnMute.classList.toggle('active', muted);
    });

    document.getElementById('btn-tutorial-next')!.addEventListener('click', () => {
      this.sim.advanceTutorial();
    });

    document.getElementById('btn-tutorial-skip')!.addEventListener('click', () => {
      this.sim.skipTutorial();
    });

    document.getElementById('btn-storm-shield')!.addEventListener('click', () => {
      this.sim.shieldSandstorm();
    });

    this.btnAutoLoop.addEventListener('click', () => {
      this.sim.toggleAutoLoop();
    });

    document.getElementById('btn-buy-water')!.addEventListener('click', () => {
      this.sim.buyWaterReserves();
    });

    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop && this.activeModal !== 'end') {
        this.closeModal();
      }
    });

    this.sim.on('stateChanged', () => this.render());
    this.sim.on('eduPopup', (topic) => {
      this.activeEduTopic = topic;
      this.openModal('edu');
    });
  }

  openNodeModal(nodeId: NodeId): void {
    if (nodeId === 'timbuktu') {
      this.openModal('timbuktu');
    } else if (nodeId === 'cairo') {
      this.openModal('cairo');
    }
  }

  openModal(modal: ActiveModal): void {
    this.activeModal = modal;
    this.sim.setModalPaused(modal !== 'none');
    this.modalBackdrop.classList.toggle('hidden', modal === 'none');
    this.renderModalContent();
  }

  closeModal(): void {
    this.activeModal = 'none';
    this.sim.setModalPaused(false);
    this.modalBackdrop.classList.add('hidden');
  }

  render(): void {
    const snap = this.sim.getSnapshot();

    const isTitle = snap.screen === 'title';
    this.titleScreen.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', isTitle);
    this.bottomDock.classList.toggle('hidden', isTitle);

    if (isTitle) return;

    // Top stats
    this.hudGold.textContent = `${snap.gold}g`;
    this.hudWater.textContent = `${snap.waterReserves}`;
    this.hudScore.textContent = `${snap.score} / ${snap.goalScore}`;
    this.hudYear.textContent = `${Math.floor(snap.year)}`;

    // Inflation meter
    this.hudInflationVal.textContent = `${snap.cairoInflation}%`;
    this.hudInflationBar.style.width = `${Math.min(100, snap.cairoInflation)}%`;
    if (snap.cairoInflation < 35) {
      this.hudInflationBar.style.background = '#2b7a4b';
    } else if (snap.cairoInflation < 65) {
      this.hudInflationBar.style.background = '#d48216';
    } else {
      this.hudInflationBar.style.background = '#b83227';
    }

    this.btnPause.textContent = this.sim.paused ? 'Resume' : 'Pause';
    this.btnPause.classList.toggle('active', this.sim.paused);

    // Tutorial Banner
    if (snap.tutorialStep >= 0 && snap.tutorialStep < TUTORIAL_STEPS.length && snap.screen === 'playing') {
      const step = TUTORIAL_STEPS[snap.tutorialStep];
      this.tutorialBanner.classList.remove('hidden');
      this.tutorialText.innerHTML = `<strong>${step.title}:</strong> ${step.text}`;
    } else {
      this.tutorialBanner.classList.add('hidden');
    }

    // Sandstorm Banner
    const unshieldedStorm = this.sim.sandstorms.find((s) => !s.shielded);
    if (unshieldedStorm && snap.screen === 'playing') {
      const fromName = MAP_NODES[unshieldedStorm.from].shortName;
      const toName = MAP_NODES[unshieldedStorm.to].shortName;
      this.stormBanner.classList.remove('hidden');
      this.stormBannerDesc.textContent = `Swirling between ${fromName} & ${toName} (${Math.ceil(unshieldedStorm.timeRemaining)}s).`;
    } else {
      this.stormBanner.classList.add('hidden');
    }

    // Caravan chips
    this.caravanBar.innerHTML = '';
    for (const c of snap.caravans) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `caravan-chip${c.id === snap.selectedCaravanId ? ' selected' : ''}`;
      const cargoLabel =
        c.cargoType === 'salt'
          ? `Salt ${c.cargoAmount}`
          : c.cargoType === 'gold'
            ? `Gold ${c.cargoAmount}`
            : 'Empty';
      const locLabel = c.targetNode
        ? `-> ${MAP_NODES[c.targetNode].shortName}`
        : `@ ${MAP_NODES[c.currentNode].shortName}`;
      chip.innerHTML = `<span class="caravan-chip-title">${c.name} (${cargoLabel})</span><span class="caravan-chip-meta">${locLabel} • H2O ${c.water}%</span>`;
      chip.addEventListener('click', () => this.sim.selectCaravan(c.id));
      this.caravanBar.appendChild(chip);
    }

    const sel = snap.caravans.find((c) => c.id === snap.selectedCaravanId);
    this.btnAutoLoop.textContent = `Auto-Trade: ${sel?.autoLoop ? 'On' : 'Off'}`;

    // Victory / Game Over modal trigger
    if ((snap.screen === 'victory' || snap.screen === 'gameover') && this.lastEndScreen !== snap.screen) {
      this.lastEndScreen = snap.screen;
      this.openModal('end');
    } else if (snap.screen === 'playing') {
      this.lastEndScreen = '';
      if (this.activeModal !== 'none' && this.activeModal !== 'edu') {
        this.renderModalContent();
      }
    }
  }

  private renderModalContent(): void {
    if (this.activeModal === 'timbuktu') {
      this.renderTimbuktuModal();
    } else if (this.activeModal === 'cairo') {
      this.renderCairoModal();
    } else if (this.activeModal === 'ledger') {
      this.renderLedgerModal();
    } else if (this.activeModal === 'edu' && this.activeEduTopic) {
      this.renderEduModal(this.activeEduTopic);
    } else if (this.activeModal === 'end') {
      this.renderEndModal();
    }
  }

  private renderTimbuktuModal(): void {
    const libCost = this.sim.getNextLibraryCost();
    const nextStar = STAR_CHART_TIERS[this.sim.starChartLevel];
    const canRecruit = this.sim.caravans.length < MAX_CARAVANS;

    this.modalContent.innerHTML = `
      <div class="modal-header">
        <h2>Timbuktu &amp; Sankore Libraries</h2>
        <button class="modal-close" id="modal-x" type="button" aria-label="Close">×</button>
      </div>
      <p class="edu-body" style="margin-bottom:12px;">
        Invest Malian gold in Timbuktu’s famous manuscript libraries and astronomy star charts. Current Caravan Navigation Speed: <strong>${Math.round(this.sim.getCaravanSpeedMultiplier() * 100)}%</strong>.
      </p>
      <div class="upgrade-grid">
        <div class="upgrade-card">
          <div>
            <h3>Fund Sankore Manuscript Library</h3>
            <p>Sponsor scholars copying history, law, and math scrolls. Grants <strong>+${LIBRARY_SCHOLARSHIP_REWARD} Scholarship</strong>. (Funded: ${this.sim.librariesFunded})</p>
          </div>
          <button class="btn btn-primary" id="act-fund-lib" type="button" ${this.sim.gold < libCost ? 'disabled' : ''}>
            Fund Library (${libCost}g)
          </button>
        </div>
        <div class="upgrade-card">
          <div>
            <h3>${nextStar ? nextStar.name : 'All Star Charts Mastered!'}</h3>
            <p>${nextStar ? `${nextStar.description} Grants <strong>+${nextStar.scholarshipReward} Scholarship</strong>.` : 'Your astronomers have mapped the entire Sahara sky (+80% Caravan Speed)!'}</p>
          </div>
          ${
            nextStar
              ? `<button class="btn btn-gold" id="act-star-chart" type="button" ${this.sim.gold < nextStar.cost ? 'disabled' : ''}>Sponsor Charts (${nextStar.cost}g)</button>`
              : `<button class="btn btn-ghost" type="button" disabled>Max Level</button>`
          }
        </div>
        <div class="upgrade-card">
          <div>
            <h3>Recruit Camel Caravan (${this.sim.caravans.length}/${MAX_CARAVANS})</h3>
            <p>Add another merchant caravan at Timbuktu to haul Salt from Taghaza or Gold to Cairo in parallel.</p>
          </div>
          <button class="btn btn-adobe" id="act-recruit" type="button" ${!canRecruit || this.sim.gold < NEW_CARAVAN_COST ? 'disabled' : ''}>
            ${canRecruit ? `Recruit Caravan (${NEW_CARAVAN_COST}g)` : 'Fleet Full'}
          </button>
        </div>
      </div>
    `;

    this.modalContent.querySelector('#modal-x')?.addEventListener('click', () => this.closeModal());
    this.modalContent.querySelector('#act-fund-lib')?.addEventListener('click', () => this.sim.fundLibrary());
    this.modalContent.querySelector('#act-star-chart')?.addEventListener('click', () => this.sim.upgradeStarChart());
    this.modalContent.querySelector('#act-recruit')?.addEventListener('click', () => this.sim.recruitCaravan());
  }

  private renderCairoModal(): void {
    const inf = Math.round(this.sim.cairoInflation);
    const priceIndex = this.sim.getCairoPriceIndex().toFixed(2);
    const statusLabel =
      inf < 35 ? 'Stable Market (100% Prestige)' : inf < 65 ? 'Heating Up (65% Prestige)' : 'Inflation Danger! Wait to Cool';
    const statusColor = inf < 35 ? '#2b7a4b' : inf < 65 ? '#d48216' : '#b83227';

    this.modalContent.innerHTML = `
      <div class="modal-header">
        <h2>Cairo Market &amp; 1324 Pilgrimage</h2>
        <button class="modal-close" id="modal-x" type="button" aria-label="Close">×</button>
      </div>
      <div class="ledger-summary">
        <div class="ledger-box">
          <div class="stat-label">Cairo Gold Vault</div>
          <div class="stat-val gold-text">${this.sim.cairoGoldVault}g</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Inflation Rate</div>
          <div class="stat-val" style="color:${statusColor}">${inf}%</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Market Price Index</div>
          <div class="stat-val">${priceIndex}x</div>
        </div>
      </div>
      <div class="edu-vocab" style="border-left-color:${statusColor};">
        <strong>Market Status: ${statusLabel}</strong><br />
        Send caravans with Gold east to Cairo to fill the Cairo Vault, then pace your disbursements below. Inflation cools down naturally over time!
      </div>
      <div class="cairo-actions">
        <button class="btn btn-primary" id="act-disb-20" type="button" ${this.sim.cairoGoldVault < 20 ? 'disabled' : ''}>
          Modest Gift (20g)<br/><small>+10% Inflation</small>
        </button>
        <button class="btn btn-gold" id="act-disb-40" type="button" ${this.sim.cairoGoldVault < 40 ? 'disabled' : ''}>
          Steady Grant (40g)<br/><small>+19% Inflation</small>
        </button>
        <button class="btn btn-adobe" id="act-disb-70" type="button" ${this.sim.cairoGoldVault < 70 ? 'disabled' : ''}>
          Lavish Feast (70g)<br/><small>+46% Inflation!</small>
        </button>
      </div>
    `;

    this.modalContent.querySelector('#modal-x')?.addEventListener('click', () => this.closeModal());
    this.modalContent.querySelector('#act-disb-20')?.addEventListener('click', () => this.sim.disburseCairo(20));
    this.modalContent.querySelector('#act-disb-40')?.addEventListener('click', () => this.sim.disburseCairo(40));
    this.modalContent.querySelector('#act-disb-70')?.addEventListener('click', () => this.sim.disburseCairo(70));
  }

  private renderLedgerModal(): void {
    const net = this.sim.totalIncome - this.sim.totalExpenses;
    const rows = this.sim.ledger
      .slice(0, 10)
      .map(
        (entry) => `
      <tr>
        <td>${entry.year}</td>
        <td><strong>${entry.label}</strong></td>
        <td class="${entry.goldDelta > 0 ? 'pos' : entry.goldDelta < 0 ? 'neg' : ''}">
          ${entry.goldDelta > 0 ? `+${entry.goldDelta}g` : entry.goldDelta < 0 ? `${entry.goldDelta}g` : '—'}
        </td>
        <td>${entry.note}</td>
      </tr>`
      )
      .join('');

    this.modalContent.innerHTML = `
      <div class="modal-header">
        <h2>Royal Treasury Ledger</h2>
        <button class="modal-close" id="modal-x" type="button" aria-label="Close">×</button>
      </div>
      <div class="ledger-summary">
        <div class="ledger-box">
          <div class="stat-label">Total Income</div>
          <div class="stat-val pos">+${this.sim.totalIncome}g</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Total Expenses</div>
          <div class="stat-val neg">-${this.sim.totalExpenses}g</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Net Balance</div>
          <div class="stat-val">${net >= 0 ? '+' : ''}${net}g</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Cairo Price Index</div>
          <div class="stat-val">${this.sim.getCairoPriceIndex().toFixed(2)}x</div>
        </div>
      </div>
      <table class="ledger-table">
        <thead>
          <tr><th>Year</th><th>Entry</th><th>Gold</th><th>Notes</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;

    this.modalContent.querySelector('#modal-x')?.addEventListener('click', () => this.closeModal());
  }

  private renderEduModal(topic: EduTopic): void {
    this.modalContent.innerHTML = `
      <div class="edu-badge">${topic.badge}</div>
      <div class="modal-header" style="margin-top:0;">
        <h2>${topic.title}</h2>
        <button class="modal-close" id="modal-x" type="button" aria-label="Close">×</button>
      </div>
      <p class="edu-body">${topic.body}</p>
      <div class="edu-vocab">
        <strong>Key Term — ${topic.term}:</strong> ${topic.definition}
      </div>
      <div style="text-align:right;">
        <button class="btn btn-primary" id="act-edu-ok" type="button">Continue Journey</button>
      </div>
    `;

    this.modalContent.querySelector('#modal-x')?.addEventListener('click', () => this.closeModal());
    this.modalContent.querySelector('#act-edu-ok')?.addEventListener('click', () => this.closeModal());
  }

  private renderEndModal(): void {
    const isWin = this.sim.screen === 'victory';
    this.modalContent.innerHTML = `
      <div class="edu-badge" style="background:${isWin ? '#2b7a4b' : '#b83227'};">
        ${isWin ? 'Golden Age Achieved' : 'Treasury Report'}
      </div>
      <div class="modal-header">
        <h2>${isWin ? 'Timbuktu & Cairo Prosper!' : 'Journey Concluded'}</h2>
      </div>
      <p class="edu-body">${this.sim.getEndReason()}</p>
      <div class="ledger-summary">
        <div class="ledger-box">
          <div class="stat-label">Scholarship</div>
          <div class="stat-val scholar-text">${this.sim.score} / ${this.sim.goalScore}</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Libraries</div>
          <div class="stat-val">${this.sim.librariesFunded}</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Star Charts</div>
          <div class="stat-val">Tier ${this.sim.starChartLevel}</div>
        </div>
        <div class="ledger-box">
          <div class="stat-label">Cairo Inflation</div>
          <div class="stat-val">${Math.round(this.sim.cairoInflation)}%</div>
        </div>
      </div>
      <div style="text-align:center; margin-top:14px;">
        <button class="btn btn-primary btn-start" id="act-play-again" type="button">Play Again</button>
      </div>
    `;

    this.modalContent.querySelector('#act-play-again')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.startGame();
      this.closeModal();
    });
  }
}
