import type { AudioManager } from '@pillowfort/web-kit/audio';
import {
  GLOSSARY_ENTRIES,
  MOUNT_BREEDS,
  STATION_COST,
  WARM_UPGRADE_COST,
} from '../data/worldData';
import { MapScene } from '../scenes/MapScene';
import { GameSimulation } from '../sim/simulation';
import { EduPopupData, LifetimeRecords, YamStation } from '../types';

export class HudController {
  private sim: GameSimulation;
  private audio: AudioManager;
  private getScene: () => MapScene | null;
  private records: LifetimeRecords;
  private selectedStation: YamStation | null = null;
  private lastDispatchRender = 0;

  // Cached DOM references
  private topHud = document.getElementById('top-hud')!;
  private middleRow = document.getElementById('middle-row')!;
  private titleScreen = document.getElementById('title-screen')!;
  private frostOverlay = document.getElementById('frost-overlay')!;
  private blizzardBanner = document.getElementById('blizzard-banner')!;
  private blizzardText = document.getElementById('blizzard-text')!;
  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutStepLabel = document.getElementById('tut-step-label')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;

  private hudSilver = document.getElementById('hud-silver')!;
  private hudGoldSeals = document.getElementById('hud-gold-seals')!;
  private hudAvgWeeks = document.getElementById('hud-avg-weeks')!;
  private hudCoverage = document.getElementById('hud-coverage')!;
  private hudDeliveries = document.getElementById('hud-deliveries')!;
  private hudMissed = document.getElementById('hud-missed')!;
  private activeRidersCount = document.getElementById('active-riders-count')!;
  private dispatchCardsEl = document.getElementById('dispatch-cards')!;
  private mountStripEl = document.getElementById('mount-strip')!;

  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private btnSkipTut = document.getElementById('btn-skip-tut') as HTMLButtonElement;
  private btnPlaceMode = document.getElementById('btn-place-mode') as HTMLButtonElement;
  private btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private stationPopover = document.getElementById('station-popover')!;
  private popoverTitle = document.getElementById('popover-station-name')!;
  private popoverDesc = document.getElementById('popover-station-desc')!;
  private btnUpgradeWarm = document.getElementById('btn-upgrade-warm') as HTMLButtonElement;
  private btnClosePopover = document.getElementById('btn-close-popover') as HTMLButtonElement;

  private eduModal = document.getElementById('edu-modal')!;
  private eduKicker = document.getElementById('edu-kicker')!;
  private eduTitle = document.getElementById('edu-title')!;
  private eduBody = document.getElementById('edu-body')!;
  private eduVocab = document.getElementById('edu-vocab')!;
  private btnEduClose = document.getElementById('btn-edu-close') as HTMLButtonElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryStats = document.getElementById('glossary-stats')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnCloseGlossary = document.getElementById('btn-close-glossary') as HTMLButtonElement;
  private btnGlossaryDone = document.getElementById('btn-glossary-done') as HTMLButtonElement;

  private endModal = document.getElementById('end-modal')!;
  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endSummary = document.getElementById('end-summary')!;
  private endStats = document.getElementById('end-stats')!;
  private btnEndContinue = document.getElementById('btn-end-continue') as HTMLButtonElement;
  private btnEndRestart = document.getElementById('btn-end-restart') as HTMLButtonElement;

  constructor(
    sim: GameSimulation,
    audio: AudioManager,
    getScene: () => MapScene | null,
    records: LifetimeRecords
  ) {
    this.sim = sim;
    this.audio = audio;
    this.getScene = getScene;
    this.records = records;

    this.populateGlossaryList();
    this.bindDomEvents();
    this.bindSimEvents();
    this.render();

    // Smooth periodic refresh for countdown bars & frost overlay
    window.setInterval(() => {
      if (this.sim.screen === 'playing') {
        const now = performance.now();
        if (now - this.lastDispatchRender >= 250) {
          this.renderDispatches();
          this.updateFrostOverlay();
          this.lastDispatchRender = now;
        }
      }
    }, 250);
  }

  private populateGlossaryList(): void {
    this.glossaryList.innerHTML = GLOSSARY_ENTRIES.map(
      (entry) => `
        <div class="glossary-item">
          <div class="glossary-term">${entry.term}</div>
          <div>${entry.definition}</div>
        </div>
      `
    ).join('');
  }

  private bindDomEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('paiza_gold', { volume: 0.7 });
      this.audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 900 });
      this.sim.startNewGame();
      this.render();
    });

    this.btnSkipTut.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.sim.skipTutorial();
    });

    this.btnPlaceMode.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      const scene = this.getScene();
      if (scene) {
        scene.placeMode = !scene.placeMode;
        this.btnPlaceMode.classList.toggle('active', scene.placeMode);
      }
    });

    this.btnSpeed.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.sim.toggleSpeed();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.sim.setPaused(true);
      this.renderGlossaryStats();
      this.glossaryModal.classList.remove('hidden');
    });

    const closeGlossary = () => {
      this.audio.playSfx('ui_click');
      this.glossaryModal.classList.add('hidden');
      this.sim.setPaused(false);
    };
    this.btnCloseGlossary.addEventListener('click', closeGlossary);
    this.btnGlossaryDone.addEventListener('click', closeGlossary);

    this.btnClosePopover.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.selectStation(null);
    });

    this.btnUpgradeWarm.addEventListener('click', () => {
      if (!this.selectedStation) return;
      if (this.sim.upgradeStation(this.selectedStation.id)) {
        this.selectStation(this.selectedStation);
      }
    });

    this.btnEduClose.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.sim.dismissPopup();
    });

    this.btnEndContinue.addEventListener('click', () => {
      this.audio.playSfx('ui_click');
      this.sim.continueEndless();
    });

    this.btnEndRestart.addEventListener('click', () => {
      this.audio.playSfx('paiza_silver');
      this.selectedStation = null;
      this.stationPopover.classList.add('hidden');
      this.sim.startNewGame();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!this.eduModal.classList.contains('hidden')) {
          this.sim.dismissPopup();
        } else if (!this.glossaryModal.classList.contains('hidden')) {
          this.glossaryModal.classList.add('hidden');
          this.sim.setPaused(false);
        } else {
          this.selectStation(null);
        }
      } else if (e.key === ' ' && this.sim.screen === 'title') {
        e.preventDefault();
        this.btnStart.click();
      }
    });
  }

  private bindSimEvents(): void {
    this.sim.on('stateChanged', () => this.render());
    this.sim.on('stationBuilt', () => this.audio.playSfx('build_station', { volume: 0.75 }));
    this.sim.on('stationUpgraded', () => this.audio.playSfx('upgrade_warm', { volume: 0.8 }));
    this.sim.on('riderDispatched', (rider) => {
      this.audio.playSfx(rider.paiza === 'gold' ? 'paiza_gold' : 'paiza_silver', { volume: 0.75 });
    });
    this.sim.on('horseSwapped', () => {
      this.audio.playSfx('hoof', { volume: 0.45, jitter: 0.08, minGapMs: 320 });
    });
    this.sim.on('deliveryCompleted', () => {
      this.audio.playSfx('deliver', { volume: 0.72 });
    });
    this.sim.on('blizzardStarted', () => {
      this.audio.playSfx('blizzard', { volume: 0.65 });
    });
    this.sim.on('popupTriggered', (popup) => this.showEduPopup(popup));
  }

  public selectStation(station: YamStation | null): void {
    this.selectedStation = station;
    if (!station) {
      this.stationPopover.classList.add('hidden');
      return;
    }

    const corridor = this.sim.corridorMap.get(station.corridorId);
    const inBlizzard =
      this.sim.blizzard.active && corridor?.region === this.sim.blizzard.region;

    this.popoverTitle.textContent = station.warm
      ? `Warm Yam Station — ${corridor?.name ?? 'Steppe'}`
      : `Yam Relay Station — ${corridor?.name ?? 'Steppe'}`;

    if (station.warm) {
      this.popoverDesc.textContent =
        'Equipped with insulated felt yurts, glowing stove hearths, and winter fodder. Riders swap horses at 100% speed even during blizzards!';
      this.btnUpgradeWarm.textContent = 'Warm Hearth Active ✓';
      this.btnUpgradeWarm.disabled = true;
    } else {
      this.popoverDesc.textContent = inBlizzard
        ? '❄ FROZEN IN BLIZZARD! Riders passing through here are slowed. Build a Warm Hearth & Felt Yurt to melt the frost and restore full speed.'
        : 'Fresh relay horses wait here every ~40 km. Upgrade with Warm Hearths & Felt Yurts to protect couriers from sudden steppe blizzards.';
      this.btnUpgradeWarm.textContent = `Upgrade: Warm Hearth & Felt Yurt (${WARM_UPGRADE_COST} Silver)`;
      this.btnUpgradeWarm.disabled = this.sim.silver < WARM_UPGRADE_COST;
    }

    this.stationPopover.classList.remove('hidden');
  }

  private showEduPopup(popup: EduPopupData): void {
    this.eduKicker.textContent = popup.kicker;
    this.eduTitle.textContent = popup.title;
    this.eduBody.textContent = popup.body;
    this.eduVocab.innerHTML = `<strong>Key Term — ${popup.vocabTerm}:</strong> ${popup.vocabDef}`;
    this.eduModal.classList.remove('hidden');
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Muted' : 'Sound On';
  }

  private updateFrostOverlay(): void {
    const active = this.sim.blizzard.active && this.sim.screen === 'playing';
    this.frostOverlay.classList.toggle('active', active);
    this.blizzardBanner.classList.toggle('hidden', !active);
    if (active) {
      this.blizzardText.textContent = `Blizzard in ${this.sim.blizzard.regionLabel} (${Math.ceil(
        this.sim.blizzard.remainingSec
      )}s) — Tap stations for Warm Hearths!`;
    }
  }

  public render(): void {
    const snap = this.sim.getSnapshot();
    const playing = snap.screen === 'playing';

    this.titleScreen.classList.toggle('hidden', snap.screen !== 'title');
    this.topHud.classList.toggle('hidden', !playing);
    this.middleRow.classList.toggle('hidden', !playing);
    this.eduModal.classList.toggle('hidden', this.sim.activePopup === null);

    // HUD counters
    this.hudSilver.textContent = `${snap.silver}`;
    this.hudGoldSeals.textContent = snap.goldUnlocked
      ? `${snap.goldSeals}/${snap.maxGoldSeals}`
      : 'Locked';
    this.hudAvgWeeks.textContent =
      snap.avgDeliveryWeeks !== null ? `${snap.avgDeliveryWeeks.toFixed(1)} wks` : '-- wks';
    this.hudCoverage.textContent = `${snap.networkCoveragePct}%`;
    this.hudDeliveries.textContent = snap.endlessMode
      ? `${snap.deliveriesCompleted} ★`
      : `${snap.deliveriesCompleted} / ${snap.targetDeliveries}`;
    this.hudMissed.textContent = `${snap.missedDeliveries} / ${snap.maxMissedDeliveries}`;
    this.activeRidersCount.textContent = `${snap.activeRiderCount} ${
      snap.activeRiderCount === 1 ? 'rider' : 'riders'
    } active`;

    this.btnSpeed.textContent = `${snap.speedMultiplier}×`;
    this.btnSpeed.classList.toggle('active', snap.speedMultiplier > 1);
    this.updateMuteLabel();

    const placeLabel = document.getElementById('place-btn-label');
    if (placeLabel) {
      placeLabel.textContent = `Place Yam (${STATION_COST} Silver)`;
    }

    // Tutorial Banner
    const showTut = playing && snap.tutorialStep >= 1 && snap.tutorialStep <= 3;
    this.tutorialBanner.classList.toggle('hidden', !showTut);
    if (showTut) {
      this.tutStepLabel.textContent = `TUTORIAL STEP ${snap.tutorialStep} OF 3`;
      if (snap.tutorialStep === 1) {
        this.tutTitle.textContent = 'Build a Yam Relay Station (~40 km Spacing)';
        this.tutBody.textContent =
          'Click or tap the pulsing gold circle between Karakorum and Samarkand so riders have fresh horses every ~40 km.';
      } else if (snap.tutorialStep === 2) {
        this.tutTitle.textContent = 'Issue a Silver Paiza Passport';
        this.tutBody.textContent =
          'Click "Silver Paiza" on the Imperial Dispatch Board to authorize safe passage and launch your first courier!';
      } else {
        this.tutTitle.textContent = 'Watch the Relay Fly!';
        this.tutBody.textContent =
          'Your courier swaps to fresh horses at each Yam station, shrinking an 18-week caravan trip into just a few weeks.';
      }
    }

    this.updateFrostOverlay();
    this.renderMounts();
    this.renderDispatches();

    if (this.selectedStation) {
      const stillExists = this.sim.stations.find((s) => s.id === this.selectedStation!.id);
      if (stillExists) {
        this.selectStation(stillExists);
      } else {
        this.selectStation(null);
      }
    }

    // Victory / Game Over Modal
    const isEnd = snap.screen === 'victory' || snap.screen === 'gameover';
    this.endModal.classList.toggle('hidden', !isEnd);
    if (isEnd) {
      const won = snap.screen === 'victory';
      this.endKicker.textContent = won ? 'PAX MONGOLICA MASTERED' : 'TENURE CONCLUDED';
      this.endTitle.textContent = won ? 'Grand Superintendent of the Yam!' : 'Relay Network Strained';
      this.endSummary.textContent = won
        ? 'Your 40 km Yam relay network connected Korea to Hungary in record weeks, uniting Eurasian trade, diplomacy, and craft exchange!'
        : 'Too many urgent dispatches missed their deadlines. Space Yam stations closer to 40 km and upgrade Warm Hearths before blizzards strike!';
      this.btnEndContinue.classList.toggle('hidden', !won);
      this.endStats.innerHTML = `
        <div class="stat-tile"><div class="st-label">Avg Delivery</div><div class="st-val">${
          snap.avgDeliveryWeeks !== null ? `${snap.avgDeliveryWeeks.toFixed(1)} wks` : '--'
        }</div></div>
        <div class="stat-tile"><div class="st-label">Network Coverage</div><div class="st-val">${snap.networkCoveragePct}%</div></div>
        <div class="stat-tile"><div class="st-label">Relays Completed</div><div class="st-val">${snap.deliveriesCompleted}</div></div>
        <div class="stat-tile"><div class="st-label">Prestige Score</div><div class="st-val">${snap.prestige}</div></div>
      `;
    }
  }

  private renderMounts(): void {
    this.mountStripEl.innerHTML = MOUNT_BREEDS.map((breed) => {
      const unlocked = this.sim.unlockedMountIds.has(breed.id);
      return `<div class="mount-chip ${unlocked ? '' : 'locked'}" title="${breed.description}">
        <span>${unlocked ? '🐎' : '🔒'}</span>
        <span>${breed.name}${unlocked ? ` (${breed.bonusLabel})` : ` (${breed.unlockDeliveries} relays)`}</span>
      </div>`;
    }).join('');
  }

  private renderDispatches(): void {
    if (this.sim.dispatches.length === 0) {
      this.dispatchCardsEl.innerHTML = `
        <div class="dispatch-card" style="opacity:0.86;">
          <div class="dispatch-route">Awaiting Next Dispatch...</div>
          <div class="dispatch-type">Use this moment to space Yam stations every ~40 km or add Warm Hearths.</div>
        </div>
      `;
      return;
    }

    const goldUnlocked = this.sim.goldUnlocked;
    const canGold =
      goldUnlocked && (this.sim.goldSeals > 0 || this.sim.silver >= 20);

    this.dispatchCardsEl.innerHTML = this.sim.dispatches
      .map((d) => {
        const fromCity = this.sim.cityMap.get(d.from)?.name ?? d.from;
        const toCity = this.sim.cityMap.get(d.to)?.name ?? d.to;
        const pct = Math.max(0, Math.min(100, (d.remainingWeeks / d.deadlineWeeks) * 100));
        const barClass = pct < 30 ? 'crit' : pct < 55 ? 'warn' : '';
        const goldLabel = !goldUnlocked
          ? 'Gold (2 Relays)'
          : this.sim.goldSeals > 0
          ? 'Gold Paiza'
          : 'Gold (20)';

        return `
          <div class="dispatch-card ${pct < 30 ? 'urgent' : ''}">
            <div class="dispatch-top">
              <div>
                <div class="dispatch-route">${fromCity} → ${toCity}</div>
                <div class="dispatch-type">${d.title} • ${d.cargo}</div>
              </div>
            </div>
            <div class="dispatch-meta">
              <span>Due: <strong>${d.remainingWeeks.toFixed(1)} wks</strong> (Old: ${d.historicalWeeks} wks)</span>
              <span><strong>+${d.rewardSilver}</strong> Silver</span>
            </div>
            <div class="deadline-bar">
              <div class="deadline-fill ${barClass}" style="width:${pct}%"></div>
            </div>
            <div class="paiza-actions">
              <button class="paiza-btn silver" data-dispatch="${d.id}" data-tier="silver">
                <img src="assets/sprites/paiza_silver.png" alt="Silver Paiza" />
                <span>Silver Paiza</span>
              </button>
              <button class="paiza-btn gold" data-dispatch="${d.id}" data-tier="gold" ${
                canGold ? '' : 'disabled'
              }>
                <img src="assets/sprites/paiza_gold.png" alt="Gold Paiza" />
                <span>${goldLabel}</span>
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    this.dispatchCardsEl.querySelectorAll<HTMLButtonElement>('.paiza-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dispId = btn.dataset.dispatch;
        const tier = btn.dataset.tier as 'silver' | 'gold' | undefined;
        if (dispId && tier) {
          this.sim.issueDispatch(dispId, tier);
        }
      });
    });
  }

  private renderGlossaryStats(): void {
    const snap = this.sim.getSnapshot();
    const bestWks =
      this.records.bestAvgWeeks !== null
        ? `${this.records.bestAvgWeeks.toFixed(1)} wks`
        : '--';
    this.glossaryStats.innerHTML = `
      <div class="stat-tile"><div class="st-label">Network Coverage</div><div class="st-val">${snap.networkCoveragePct}%</div></div>
      <div class="stat-tile"><div class="st-label">Trade Volume</div><div class="st-val">${snap.totalTradeVolume.toLocaleString()}</div></div>
      <div class="stat-tile"><div class="st-label">Best Avg Speed</div><div class="st-val">${bestWks}</div></div>
      <div class="stat-tile"><div class="st-label">High Prestige</div><div class="st-val">${Math.max(
        this.records.highScore,
        snap.prestige
      )}</div></div>
    `;
  }
}
