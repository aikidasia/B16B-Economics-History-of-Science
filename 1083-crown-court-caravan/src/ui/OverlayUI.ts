import { CONCEPTS, TUTORIAL_STEPS } from '../data/worldData';
import { AudioController } from '../systems/AudioController';
import { Simulation } from '../systems/Simulation';
import { ConceptId, Province, TaxPolicy, TradeRoute } from '../types';

export class OverlayUI {
  private sim: Simulation;
  private audio: AudioController;
  private onStartNew: () => void;
  private onContinue: () => void;

  private uiRoot = document.getElementById('ui-root')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStartNew = document.getElementById('btn-start-new') as HTMLButtonElement;
  private btnContinue = document.getElementById('btn-continue-save') as HTMLButtonElement;

  private hudGold = document.getElementById('hud-gold')!;
  private hudStability = document.getElementById('hud-stability')!;
  private hudTrade = document.getElementById('hud-trade')!;
  private hudTrust = document.getElementById('hud-trust')!;
  private hudSeason = document.getElementById('hud-season')!;
  private hudYear = document.getElementById('hud-year')!;

  private btnWonders = document.getElementById('btn-wonders') as HTMLButtonElement;
  private btnCodex = document.getElementById('btn-codex') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutStepBadge = document.getElementById('tut-step-badge')!;
  private tutStepBody = document.getElementById('tut-step-body')!;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  private eventToast = document.getElementById('event-toast')!;
  private inspectorPanel = document.getElementById('inspector-panel')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private modalTag = document.getElementById('modal-tag')!;
  private modalTitle = document.getElementById('modal-title')!;
  private modalBody = document.getElementById('modal-body')!;
  private modalCallout = document.getElementById('modal-callout')!;
  private modalFooter = document.getElementById('modal-footer')!;

  private libraryModal = document.getElementById('library-modal')!;
  private libModalTitle = document.getElementById('lib-modal-title')!;
  private libModalContent = document.getElementById('lib-modal-content')!;
  private btnLibClose = document.getElementById('btn-lib-close') as HTMLButtonElement;

  private tooltipBox = document.getElementById('tooltip-box')!;
  private toastTimer: number | null = null;
  private lastInspectorKey = '';

  constructor(
    sim: Simulation,
    audio: AudioController,
    callbacks: { onStartNew: () => void; onContinue: () => void }
  ) {
    this.sim = sim;
    this.audio = audio;
    this.onStartNew = callbacks.onStartNew;
    this.onContinue = callbacks.onContinue;

    this.bindControls();
    this.bindTooltips();
    this.bindSimEvents();
    this.syncMuteButton();
    this.render();
  }

  public setHasSavedGame(hasSave: boolean): void {
    this.btnContinue.style.display = hasSave ? 'inline-flex' : 'none';
  }

  private bindControls(): void {
    this.btnStartNew.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.onStartNew();
    });

    this.btnContinue.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.onContinue();
    });

    this.btnWonders.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.openWondersModal();
    });

    this.btnCodex.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.openCodexModal();
    });

    this.btnPause.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.paused = !this.sim.paused;
      this.render();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.syncMuteButton();
    });

    this.btnTutNext.addEventListener('click', () => {
      this.audio.playSfx('click');
      if (this.sim.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
        this.sim.tutorialStepIndex += 1;
      } else {
        this.sim.tutorialDone = true;
      }
      this.render();
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.sim.tutorialDone = true;
      this.render();
    });

    this.btnLibClose.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.libraryModal.classList.add('hidden');
    });

    this.libraryModal.addEventListener('click', (e) => {
      if (e.target === this.libraryModal) {
        this.libraryModal.classList.add('hidden');
      }
    });
  }

  private bindTooltips(): void {
    const showTip = (el: HTMLElement, x: number, y: number) => {
      const title = el.getAttribute('data-tip-title');
      const body = el.getAttribute('data-tip-body');
      if (!title || !body) return;
      this.tooltipBox.innerHTML = `<strong>${title}</strong>${body}`;
      this.tooltipBox.style.display = 'block';
      const rect = this.tooltipBox.getBoundingClientRect();
      const left = Math.min(window.innerWidth - rect.width - 12, Math.max(12, x + 14));
      const top = Math.min(window.innerHeight - rect.height - 12, Math.max(12, y + 16));
      this.tooltipBox.style.left = `${left}px`;
      this.tooltipBox.style.top = `${top}px`;
    };

    const hideTip = () => {
      this.tooltipBox.style.display = 'none';
    };

    document.addEventListener('pointerover', (e) => {
      const target = (e.target as HTMLElement | null)?.closest('[data-tip-title]') as HTMLElement | null;
      if (target) showTip(target, e.clientX, e.clientY);
    });
    document.addEventListener('pointermove', (e) => {
      if (this.tooltipBox.style.display === 'block') {
        const target = (e.target as HTMLElement | null)?.closest('[data-tip-title]') as HTMLElement | null;
        if (target) showTip(target, e.clientX, e.clientY);
        else hideTip();
      }
    });
    document.addEventListener('pointerout', (e) => {
      const target = (e.target as HTMLElement | null)?.closest('[data-tip-title]');
      if (target) hideTip();
    });
  }

  private bindSimEvents(): void {
    this.sim.on('stateChanged', () => this.render());
    this.sim.on('selectionChanged', () => {
      this.lastInspectorKey = '';
      this.renderInspector();
    });
    this.sim.on('conceptTriggered', (id) => this.showConceptModal(id));
    this.sim.on('toast', (msg, kind) => this.showToast(msg, kind));
    this.sim.on('sfx', (key) => this.audio.playSfx(key));
    this.sim.on('screenChanged', (screen) => {
      if (screen === 'playing') {
        this.titleOverlay.classList.add('hidden');
        this.uiRoot.classList.remove('title-hidden');
      } else if (screen === 'title') {
        this.titleOverlay.classList.remove('hidden');
        this.uiRoot.classList.add('title-hidden');
      } else if (screen === 'victory') {
        this.showEndModal(true);
      } else if (screen === 'gameover') {
        this.showEndModal(false);
      }
      this.render();
    });
  }

  private syncMuteButton(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Sound: Off' : 'Sound: On';
  }

  private showToast(msg: string, kind: 'good' | 'warn' | 'danger'): void {
    this.eventToast.textContent = msg;
    this.eventToast.style.borderColor =
      kind === 'danger' ? '#ff8c98' : kind === 'warn' ? '#f2c96b' : '#6ad3ae';
    this.eventToast.classList.add('visible');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.eventToast.classList.remove('visible');
    }, 4200);
  }

  public showConceptModal(id: ConceptId): void {
    const entry = CONCEPTS[id];
    if (!entry) return;
    const wasPaused = this.sim.paused;
    this.sim.paused = true;

    this.modalTag.textContent = entry.tag;
    this.modalTitle.textContent = entry.title;
    this.modalBody.textContent = entry.plainExplanation;
    this.modalCallout.textContent = entry.realWorldLink;
    this.modalFooter.innerHTML = '';

    const okBtn = document.createElement('button');
    okBtn.className = 'btn btn-primary';
    okBtn.textContent = 'Got It — Continue Governing';
    okBtn.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.conceptModal.classList.add('hidden');
      this.sim.paused = wasPaused;
      this.render();
    });
    this.modalFooter.appendChild(okBtn);
    this.conceptModal.classList.remove('hidden');
  }

  private showEndModal(victory: boolean): void {
    this.modalTag.textContent = victory ? 'Imperial Golden Age Achieved!' : 'Imperial Crisis';
    this.modalTitle.textContent = victory
      ? 'A Flourishing Cosmopolitan Empire'
      : 'Imperial Stability Collapsed';
    this.modalBody.textContent = victory
      ? `Through fair Zabt land-tax surveys, lively artisan guilds, guarded mountain caravans, and inclusive Sulh-i Kul civic courts, your empire completed all 3 Architectural Wonders with ${Math.round(this.sim.metrics.stability)}% Stability!`
      : 'Widespread unrest and unguarded trade routes fractured imperial stability. Try switching harsh tax-farming provinces to Fair Zabt surveys and funding Inclusive Civic Courts earlier.';
    this.modalCallout.textContent = `Final Score: ${this.sim.metrics.score} • Caravans Delivered: ${this.sim.metrics.caravansDelivered} • Outlaw Raids Repelled: ${this.sim.metrics.raidsRepelled}`;
    this.modalFooter.innerHTML = '';

    if (victory) {
      const keepBtn = document.createElement('button');
      keepBtn.className = 'btn btn-emerald';
      keepBtn.textContent = 'Continue Governing';
      keepBtn.addEventListener('click', () => {
        this.audio.playSfx('click');
        this.conceptModal.classList.add('hidden');
        this.sim.screen = 'playing';
        this.render();
      });
      this.modalFooter.appendChild(keepBtn);
    }

    const restartBtn = document.createElement('button');
    restartBtn.className = 'btn btn-primary';
    restartBtn.textContent = 'Start New Reign';
    restartBtn.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.conceptModal.classList.add('hidden');
      this.onStartNew();
    });
    this.modalFooter.appendChild(restartBtn);
    this.conceptModal.classList.remove('hidden');
  }

  private openWondersModal(): void {
    this.libModalTitle.textContent = 'Imperial Architectural Wonders';
    this.libModalContent.innerHTML = '';

    const intro = document.createElement('p');
    intro.className = 'modal-body';
    intro.style.fontSize = '14px';
    intro.textContent =
      'Commission iconic public monuments to unite your empire. Building all 3 wonders while maintaining 80%+ Imperial Stability ushers in a Golden Age!';
    this.libModalContent.appendChild(intro);

    for (const w of this.sim.wonders) {
      const card = document.createElement('div');
      card.className = 'wonder-item';
      const canAfford = this.sim.metrics.gold >= w.cost;
      card.innerHTML = `
        <img src="assets/sprites/${w.spriteKey}.png" alt="${w.name}" />
        <div class="wonder-info">
          <h4>${w.name} ${w.built ? '&#x2705;' : ''}</h4>
          <p>${w.summary}</p>
          <p style="color:#1f6f54; font-weight:700; margin-bottom:6px;">${w.effectText}</p>
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = w.built ? 'btn btn-emerald btn-sm' : 'btn btn-primary btn-sm';
      btn.textContent = w.built ? 'Completed' : `Build (${w.cost}g)`;
      btn.disabled = w.built || !canAfford;
      btn.addEventListener('click', () => {
        if (this.sim.commissionWonder(w.id)) {
          this.openWondersModal();
        }
      });
      card.querySelector('.wonder-info')!.appendChild(btn);
      this.libModalContent.appendChild(card);
    }

    this.libraryModal.classList.remove('hidden');
  }

  private openCodexModal(): void {
    this.libModalTitle.textContent = 'Imperial Codex — Plain-Language Guide';
    this.libModalContent.innerHTML = '';
    for (const entry of Object.values(CONCEPTS)) {
      const block = document.createElement('div');
      block.className = 'wonder-item';
      block.style.flexDirection = 'column';
      block.style.alignItems = 'flex-start';
      block.innerHTML = `
        <span class="modal-tag" style="margin-bottom:4px;">${entry.tag}</span>
        <h4 style="margin:0 0 4px; color:#14284b;">${entry.title}</h4>
        <p style="margin:0 0 6px; font-size:14px; color:#221a12;">${entry.plainExplanation}</p>
        <p style="margin:0; font-size:13px; color:#1f6f54; font-weight:700;">${entry.realWorldLink}</p>
      `;
      this.libModalContent.appendChild(block);
    }
    this.libraryModal.classList.remove('hidden');
  }

  public render(): void {
    const m = this.sim.metrics;
    this.hudGold.textContent = `${Math.round(m.gold)}g`;

    const stab = Math.round(m.stability);
    this.hudStability.textContent = `${stab}%`;
    this.hudStability.className = `stat-value ${stab >= 65 ? 'good' : stab >= 35 ? 'warn' : 'danger'}`;

    const trade = Math.round(m.tradeVitality);
    this.hudTrade.textContent = `${trade}%`;
    this.hudTrade.className = `stat-value ${trade >= 65 ? 'good' : 'warn'}`;

    const trust = Math.round(m.publicTrust);
    this.hudTrust.textContent = `${trust}%`;
    this.hudTrust.className = `stat-value ${trust >= 65 ? 'good' : trust >= 40 ? 'warn' : 'danger'}`;

    this.hudSeason.textContent = this.sim.getSeasonName();
    this.hudYear.textContent = String(m.year);

    this.btnWonders.textContent = `Wonders (${m.wondersBuilt}/3)`;
    this.btnPause.textContent = this.sim.paused ? 'Resume' : 'Pause';
    this.btnPause.classList.toggle('active', this.sim.paused);

    // Tutorial banner
    if (this.sim.screen === 'playing' && !this.sim.tutorialDone) {
      const step = TUTORIAL_STEPS[Math.min(this.sim.tutorialStepIndex, TUTORIAL_STEPS.length - 1)];
      this.tutStepBadge.textContent = step.badge;
      this.tutStepBody.textContent = step.text;
      this.btnTutNext.textContent =
        this.sim.tutorialStepIndex === TUTORIAL_STEPS.length - 1 ? 'Finish' : 'Next';
      this.tutorialBanner.classList.remove('hidden');
    } else {
      this.tutorialBanner.classList.add('hidden');
    }

    this.renderInspector();
  }

  private renderInspector(): void {
    if (this.sim.screen !== 'playing') {
      this.inspectorPanel.classList.add('hidden');
      return;
    }

    if (this.sim.selectedProvinceId) {
      const p = this.sim.provinces.find((x) => x.id === this.sim.selectedProvinceId);
      if (p) {
        const key = `p:${p.id}:${p.taxPolicy}:${p.guildLevel}:${p.courtLevel}:${Math.round(p.prosperity)}:${Math.round(p.unrest)}:${p.revoltActive}:${Math.floor(this.sim.metrics.gold / 5)}`;
        if (key !== this.lastInspectorKey) {
          this.lastInspectorKey = key;
          this.renderProvinceInspector(p);
        }
        this.inspectorPanel.classList.remove('hidden');
        return;
      }
    }

    if (this.sim.selectedRouteId) {
      const r = this.sim.routes.find((x) => x.id === this.sim.selectedRouteId);
      if (r) {
        const key = `r:${r.id}:${r.useMountainPass}:${r.escortAssigned}:${r.lowlandBlockaded}:${Math.floor(this.sim.metrics.gold / 5)}`;
        if (key !== this.lastInspectorKey) {
          this.lastInspectorKey = key;
          this.renderRouteInspector(r);
        }
        this.inspectorPanel.classList.remove('hidden');
        return;
      }
    }

    this.inspectorPanel.classList.add('hidden');
  }

  private renderProvinceInspector(p: Province): void {
    const guildCost = this.sim.getGuildUpgradeCost(p);
    const courtCost = this.sim.getCourtUpgradeCost(p);

    this.inspectorPanel.innerHTML = `
      <div class="inspector-header">
        <div>
          <h3 class="inspector-title">${p.name}</h3>
          <div class="inspector-sub">${p.regionLabel} &bull; ${p.communities}</div>
        </div>
        <button id="btn-close-inspector" class="close-btn" aria-label="Close">&times;</button>
      </div>
      <div class="meter-grid">
        <div class="mini-meter" data-tip-title="Province Prosperity" data-tip-body="Measures local harvests and bazaar wealth. Higher prosperity increases fair Zabt tax revenue.">
          <div class="mini-meter-label">Prosperity</div>
          <div class="mini-meter-val" style="color:#7ee3b8">${Math.round(p.prosperity)}%</div>
        </div>
        <div class="mini-meter" data-tip-title="Local Unrest" data-tip-body="If unrest reaches 72%, a Tax Revolt breaks out! Lower unrest using Fair Zabt taxes and Inclusive Civic Courts.">
          <div class="mini-meter-label">Unrest</div>
          <div class="mini-meter-val" style="color:${p.unrest > 50 ? '#ff8c98' : '#f2c96b'}">${Math.round(p.unrest)}%</div>
        </div>
        <div class="mini-meter" data-tip-title="Civic Status" data-tip-body="Shows whether the province is peaceful or currently experiencing a tax revolt.">
          <div class="mini-meter-label">Status</div>
          <div class="mini-meter-val" style="color:${p.revoltActive ? '#ff8c98' : '#7ee3b8'}">${p.revoltActive ? 'Revolt!' : 'Orderly'}</div>
        </div>
      </div>

      <div class="control-section">
        <div class="control-section-head">
          <span>1. Land-Tax Survey (Zabt vs. Tax-Farming)</span>
        </div>
        <div class="control-desc">Fair Zabt surveys earn steady gold and lower unrest. Tax-Farming yields quick gold but sparks revolts.</div>
        <div class="policy-row">
          <button class="policy-btn ${p.taxPolicy === 'zabt_fair' ? 'selected' : ''}" data-tax="zabt_fair" data-tip-title="Fair Zabt Survey" data-tip-body="Measured 10-year crop averages. Steady gold, lowers unrest, and grows prosperity.">Fair Zabt</button>
          <button class="policy-btn ${p.taxPolicy === 'moderate' ? 'selected' : ''}" data-tax="moderate" data-tip-title="Standard Levy" data-tip-body="Balanced imperial tax rate with +25% gold and mild unrest.">Standard</button>
          <button class="policy-btn danger ${p.taxPolicy === 'tax_farming' ? 'selected' : ''}" data-tax="tax_farming" data-tip-title="Tax-Farming" data-tip-body="Private contractors collect +75% fast gold, but sharply raise unrest and risk a Tax Revolt!">Tax-Farming</button>
        </div>
      </div>

      <div class="control-section">
        <div class="control-section-head">
          <span>2. Guilds &amp; Inclusive Civic Courts (Sulh-i Kul)</span>
        </div>
        <div class="action-row">
          <button id="btn-up-guild" class="btn btn-primary btn-sm" ${p.guildLevel >= 4 || this.sim.metrics.gold < guildCost ? 'disabled' : ''} data-tip-title="Fund Trade Guilds" data-tip-body="Supports local weavers, merchants, and craftspeople to boost caravan profit and Trade Vitality.">
            ${p.guildLevel >= 4 ? 'Guilds Max (T4)' : `Guilds T${p.guildLevel}→T${p.guildLevel + 1} (${guildCost}g)`}
          </button>
          <button id="btn-up-court" class="btn btn-emerald btn-sm" ${p.courtLevel >= 4 || this.sim.metrics.gold < courtCost ? 'disabled' : ''} data-tip-title="Inclusive Civic Courts (Sulh-i Kul)" data-tip-body="Funds fair multi-community courts that calm unrest, stop revolts, and raise Public Trust & Stability.">
            ${p.courtLevel >= 4 ? 'Courts Max (T4)' : `Courts T${p.courtLevel}→T${p.courtLevel + 1} (${courtCost}g)`}
          </button>
        </div>
      </div>
    `;

    this.inspectorPanel.querySelector('#btn-close-inspector')?.addEventListener('click', () => {
      this.sim.selectProvince(null);
    });
    this.inspectorPanel.querySelectorAll<HTMLButtonElement>('[data-tax]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const policy = btn.getAttribute('data-tax') as TaxPolicy;
        this.sim.setTaxPolicy(p.id, policy);
      });
    });
    this.inspectorPanel.querySelector('#btn-up-guild')?.addEventListener('click', () => {
      this.sim.upgradeGuild(p.id);
    });
    this.inspectorPanel.querySelector('#btn-up-court')?.addEventListener('click', () => {
      this.sim.upgradeCourt(p.id);
    });
  }

  private renderRouteInspector(r: TradeRoute): void {
    const expectedGold = this.sim.computeCaravanGold(r);
    const escortCost = this.sim.getEscortCost();

    this.inspectorPanel.innerHTML = `
      <div class="inspector-header">
        <div>
          <h3 class="inspector-title">${r.name}</h3>
          <div class="inspector-sub">Caravan Value: ${expectedGold}g per trip ${r.lowlandBlockaded ? '• Lowland Customs Blockade!' : ''}</div>
        </div>
        <button id="btn-close-inspector" class="close-btn" aria-label="Close">&times;</button>
      </div>

      <div class="control-section">
        <div class="control-section-head">
          <span>Route Path: ${r.useMountainPass ? 'Mountain Pass Detour' : 'Lowland Imperial Road'}</span>
        </div>
        <div class="control-desc">
          ${
            r.useMountainPass
              ? 'Caravans earn +60% gold through high mountain markets, but face outlaw ambushes unless guarded!'
              : r.lowlandBlockaded
              ? 'Lowland customs delays are slowing caravans (-45% profit). Reroute through the Mountain Pass to bypass!'
              : 'Safe, steady lowland road. Switch to the Mountain Pass Detour for +60% caravan profits.'
          }
        </div>
        <div class="action-row">
          <button id="btn-toggle-detour" class="btn ${r.useMountainPass ? 'btn-ghost' : 'btn-primary'} btn-sm" data-tip-title="Reroute Caravan" data-tip-body="Switch between the safer Lowland Road and the high-profit Mountain Pass Detour.">
            ${r.useMountainPass ? 'Return to Lowland Road' : 'Reroute via Mountain Pass (+60%)'}
          </button>
        </div>
      </div>

      <div class="control-section">
        <div class="control-section-head">
          <span>Imperial Musketeer Escort Patrol</span>
        </div>
        <div class="control-desc">
          ${
            r.escortAssigned
              ? 'Musketeer Patrol active! Outlaw ambushes on this route will be repelled (Upkeep: 12g/season).'
              : `Recruit a salaried Imperial Musketeer Escort (${escortCost}g, upkeep 12g/season) to guard mountain caravans.`
          }
        </div>
        <div class="action-row">
          <button id="btn-toggle-escort" class="btn ${r.escortAssigned ? 'btn-ruby' : 'btn-emerald'} btn-sm" ${!r.escortAssigned && this.sim.metrics.gold < escortCost ? 'disabled' : ''} data-tip-title="Musketeer Escort Patrol" data-tip-body="Trained gunpowder escorts repel mountain bandits and protect your caravan gold.">
            ${r.escortAssigned ? 'Recall Musketeer Escort' : `Assign Musketeer Escort (${escortCost}g)`}
          </button>
        </div>
      </div>
    `;

    this.inspectorPanel.querySelector('#btn-close-inspector')?.addEventListener('click', () => {
      this.sim.selectRoute(null);
    });
    this.inspectorPanel.querySelector('#btn-toggle-detour')?.addEventListener('click', () => {
      this.sim.toggleMountainDetour(r.id);
    });
    this.inspectorPanel.querySelector('#btn-toggle-escort')?.addEventListener('click', () => {
      this.sim.toggleEscortPatrol(r.id);
    });
  }
}
