import { ITEMS } from './data/items';
import { GLOSSARY_ENTRIES, MISSIONS } from './data/missions';
import { REGION_ORDER, REGIONS } from './data/regions';
import { AtlasSimulation } from './simulation';
import { ItemId, RegionId, SimSnapshot } from './types';

export interface UiCallbacks {
  onStart: () => void;
  onToggleMute: () => void;
  isMuted: () => boolean;
  onPlayPageSfx: () => void;
}

export class AtlasUI {
  private sim: AtlasSimulation;
  private cb: UiCallbacks;
  private glossaryOpen = false;
  private glossaryFilter: string = 'All';

  // Cached DOM references
  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private yearValue: HTMLElement;
  private popValue: HTMLElement;
  private calValue: HTMLElement;
  private pauseBtn: HTMLButtonElement;
  private speedBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;
  private missionTitle: HTMLElement;
  private missionChecks: HTMLElement;
  private tutorialBar: HTMLElement;
  private tutorialText: HTMLElement;
  private tutorialActionBtn: HTMLButtonElement;
  private remixToast: HTMLElement;
  private exchangeTray: HTMLElement;
  private conceptModal: HTMLElement;
  private glossaryModal: HTMLElement;
  private victoryModal: HTMLElement;

  private lastSignature = '';

  constructor(sim: AtlasSimulation, cb: UiCallbacks) {
    this.sim = sim;
    this.cb = cb;

    this.titleOverlay = this.el('title-overlay');
    this.hudRoot = this.el('hud-root');
    this.yearValue = this.el('hud-year');
    this.popValue = this.el('hud-pop');
    this.calValue = this.el('hud-cal');
    this.pauseBtn = this.el('btn-pause') as HTMLButtonElement;
    this.speedBtn = this.el('btn-speed') as HTMLButtonElement;
    this.muteBtn = this.el('btn-mute') as HTMLButtonElement;
    this.missionTitle = this.el('mission-title');
    this.missionChecks = this.el('mission-checks');
    this.tutorialBar = this.el('tutorial-bar');
    this.tutorialText = this.el('tutorial-text');
    this.tutorialActionBtn = this.el('btn-tutorial-done') as HTMLButtonElement;
    this.remixToast = this.el('remix-toast');
    this.exchangeTray = this.el('exchange-tray');
    this.conceptModal = this.el('concept-modal');
    this.glossaryModal = this.el('glossary-modal');
    this.victoryModal = this.el('victory-modal');

    this.bindStaticEvents();
  }

  private el(id: string): HTMLElement {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing DOM element #${id}`);
    return node;
  }

  private bindStaticEvents(): void {
    const startBtn = this.el('btn-start');
    startBtn.addEventListener('click', () => this.cb.onStart());

    this.pauseBtn.addEventListener('click', () => this.sim.togglePause());
    this.speedBtn.addEventListener('click', () => this.sim.toggleSpeed());
    this.muteBtn.addEventListener('click', () => {
      this.cb.onToggleMute();
      this.updateMuteLabel();
    });

    this.el('btn-glossary').addEventListener('click', () => this.toggleGlossary());
    this.el('btn-glossary-close').addEventListener('click', () => this.setGlossaryOpen(false));
    this.el('btn-tutorial-skip').addEventListener('click', () => this.sim.skipTutorial());
    this.tutorialActionBtn.addEventListener('click', () => this.sim.finishTutorialStep3());
    this.el('btn-concept-dismiss').addEventListener('click', () => this.sim.dismissConceptModal());
    this.el('btn-victory-sandbox').addEventListener('click', () => this.sim.continueSandbox());
    this.el('btn-victory-restart').addEventListener('click', () => this.sim.reset(true));

    // Glossary filter tabs
    const filterButtons = this.glossaryModal.querySelectorAll<HTMLButtonElement>('[data-gcat]');
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.glossaryFilter = btn.dataset.gcat || 'All';
        filterButtons.forEach((b) => b.classList.toggle('active', b === btn));
        this.renderGlossaryList();
      });
    });

    this.renderGlossaryList();
    this.updateMuteLabel();
  }

  toggleGlossary(): void {
    this.setGlossaryOpen(!this.glossaryOpen);
  }

  setGlossaryOpen(open: boolean): void {
    if (this.glossaryOpen === open) return;
    this.glossaryOpen = open;
    this.glossaryModal.classList.toggle('hidden', !open);
    this.cb.onPlayPageSfx();
  }

  isGlossaryOpen(): boolean {
    return this.glossaryOpen;
  }

  updateMuteLabel(): void {
    const muted = this.cb.isMuted();
    this.muteBtn.textContent = muted ? 'Muted' : 'Sound';
    this.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  private renderGlossaryList(): void {
    const container = this.el('glossary-list');
    const items =
      this.glossaryFilter === 'All'
        ? GLOSSARY_ENTRIES
        : GLOSSARY_ENTRIES.filter((g) => g.category === this.glossaryFilter);

    container.innerHTML = items
      .map(
        (entry) => `
      <div class="glossary-item">
        <div class="glossary-item-head">
          <strong>${entry.term}</strong>
          <span class="glossary-cat">${entry.category}</span>
        </div>
        <p class="glossary-def">${entry.definition}</p>
        <p class="glossary-ex"><em>Example:</em> ${entry.example}</p>
      </div>`
      )
      .join('');
  }

  sync(snap: SimSnapshot): void {
    // Always update fast-changing numeric counters
    this.yearValue.textContent = String(snap.year);
    this.popValue.textContent = `${snap.globalPopulationM}M`;
    this.calValue.textContent = `${snap.globalCaloricIndex}`;

    // Build structural signature to avoid unnecessary innerHTML churn at 60fps
    const sig = JSON.stringify({
      screen: snap.screen,
      paused: snap.paused,
      speed: snap.speed,
      mission: snap.activeMissionIndex,
      completed: snap.completedMissions.length,
      routes: snap.routes.length,
      remixes: snap.discoveredRemixes.length,
      latestRemix: snap.latestRemix?.id ?? null,
      concept: snap.pendingConcept?.id ?? null,
      src: snap.selectedSource,
      item: snap.selectedItem,
      tut: snap.tutorial,
      stress: REGION_ORDER.map((r) => Math.round(snap.regions[r].stress * 10)),
      unlocked: REGION_ORDER.map((r) => snap.regions[r].unlocked),
    });

    if (sig === this.lastSignature) return;
    this.lastSignature = sig;

    // 1. Title & HUD visibility
    const onTitle = snap.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !onTitle);
    this.hudRoot.classList.toggle('hidden', onTitle);

    // 2. Pause & Speed buttons
    this.pauseBtn.textContent = snap.paused ? 'Resume' : 'Pause';
    this.speedBtn.textContent = `${snap.speed}x`;

    // 3. Active Mission Banner
    const mission = MISSIONS[snap.activeMissionIndex];
    if (mission && snap.completedMissions.length < MISSIONS.length) {
      this.missionTitle.textContent = `Mission ${mission.number}: ${mission.title}`;
      this.missionChecks.innerHTML = mission.requirements
        .map((req, idx) => {
          const done = this.sim.isRequirementMet(mission, idx);
          return `<span class="mission-req ${done ? 'done' : ''}">${done ? '✓' : '○'} ${req.label}</span>`;
        })
        .join('');
    } else {
      this.missionTitle.textContent = 'All 5 Historical Missions Complete · Sandbox Mode';
      this.missionChecks.innerHTML = `<span class="mission-req done">✓ Remixes Discovered: ${snap.discoveredRemixes.length}/7</span>`;
    }

    // 4. Interactive Onboarding Tutorial Bar
    if (snap.screen === 'playing' && snap.tutorial.active && !snap.pendingConcept) {
      this.tutorialBar.classList.remove('hidden');
      const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
      const tapWord = isCoarse ? 'Tap' : 'Click';
      if (snap.tutorial.step === 0) {
        this.tutorialText.innerHTML = `<strong>Tutorial 1/4:</strong> ${tapWord} the pulsing <strong>Andes</strong> medallion in the Western Hemisphere to view its New-World crops.`;
        this.tutorialActionBtn.classList.add('hidden');
      } else if (snap.tutorial.step === 1) {
        this.tutorialText.innerHTML = `<strong>Tutorial 2/4:</strong> Select <strong>Potatoes</strong> in the Exchange Bar below to load a transatlantic shipment.`;
        this.tutorialActionBtn.classList.add('hidden');
      } else if (snap.tutorial.step === 2) {
        this.tutorialText.innerHTML = `<strong>Tutorial 3/4:</strong> Now ${tapWord} <strong>Western Europe</strong> (on the map or in the bar) to launch your first trade route!`;
        this.tutorialActionBtn.classList.add('hidden');
      } else {
        this.tutorialText.innerHTML = `<strong>Tutorial 4/4:</strong> Your ship is crossing the Atlantic! Watch <strong>Global Population</strong> and <strong>Caloric Index</strong> rise, and check the <strong>Glossary</strong> anytime.`;
        this.tutorialActionBtn.classList.remove('hidden');
      }
    } else {
      this.tutorialBar.classList.add('hidden');
    }

    // 5. Culinary Remix Toast
    if (snap.latestRemix && !snap.pendingConcept && snap.screen === 'playing') {
      this.remixToast.classList.remove('hidden');
      this.remixToast.innerHTML = `
        <div class="remix-badge">Culinary Remix Discovered!</div>
        <div class="remix-title">${snap.latestRemix.title} — <em>${snap.latestRemix.dishExample}</em></div>
        <div class="remix-fact">${snap.latestRemix.fact}</div>
      `;
    } else {
      this.remixToast.classList.add('hidden');
    }

    // 6. Bottom Exchange Tray
    this.renderExchangeTray(snap);

    // 7. Concept Explanation Pop-up Card
    if (snap.pendingConcept && snap.screen === 'playing') {
      this.conceptModal.classList.remove('hidden');
      const card = snap.pendingConcept;
      const box = this.el('concept-card-box');
      box.dataset.tone = card.tone;
      this.el('concept-badge').textContent = card.badge;
      this.el('concept-title').textContent = card.title;
      this.el('concept-def').textContent = card.plainDefinition;
      this.el('concept-history').textContent = card.historicalImpact;
      this.el('concept-modern').textContent = card.realWorldConnection;
    } else {
      this.conceptModal.classList.add('hidden');
    }

    // 8. Final Atlas Report (Victory)
    if (snap.screen === 'victory') {
      this.victoryModal.classList.remove('hidden');
      this.el('victory-pop').textContent = `${snap.globalPopulationM}M`;
      this.el('victory-cal').textContent = String(snap.globalCaloricIndex);
      this.el('victory-remixes').textContent = `${snap.discoveredRemixes.length} / 7`;
      this.el('victory-score').textContent = String(snap.score);
    } else {
      this.victoryModal.classList.add('hidden');
    }
  }

  private renderExchangeTray(snap: SimSnapshot): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    const tapWord = isCoarse ? 'Tap' : 'Click';

    if (!snap.selectedSource) {
      const unlockedList = REGION_ORDER.filter((id) => snap.regions[id].unlocked);
      this.exchangeTray.innerHTML = `
        <div class="tray-idle">
          <div class="tray-idle-copy">
            <strong>Select a Source Region</strong> — ${tapWord} a globe medallion or choose below to trace a transfer.
          </div>
          <div class="tray-quick-regions">
            ${unlockedList
              .map((id) => {
                const cfg = REGIONS[id];
                const st = snap.regions[id];
                const tutPulse = snap.tutorial.active && snap.tutorial.step === 0 && id === 'andes';
                return `<button class="pill-btn ${tutPulse ? 'tut-highlight' : ''}" data-pick-region="${id}">
                  ${cfg.shortName} <span class="pill-sub">${Math.round(st.populationM)}M</span>
                </button>`;
              })
              .join('')}
          </div>
        </div>
      `;

      this.exchangeTray
        .querySelectorAll<HTMLButtonElement>('[data-pick-region]')
        .forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.pickRegion as RegionId;
            this.sim.selectRegion(id);
          });
        });
      return;
    }

    const srcCfg = REGIONS[snap.selectedSource];
    const srcState = snap.regions[snap.selectedSource];

    // If an item is selected, show destination quick-picks alongside map click
    if (snap.selectedItem) {
      const itemCfg = ITEMS[snap.selectedItem];
      const destinations = REGION_ORDER.filter(
        (id) => id !== snap.selectedSource && snap.regions[id].unlocked
      );
      this.exchangeTray.innerHTML = `
        <div class="tray-header">
          <div>
            <strong>Send ${itemCfg.name}</strong> from ${srcCfg.shortName}
            <span class="tray-sub">→ ${tapWord} destination on map or pick below:</span>
          </div>
          <button class="text-btn" id="btn-cancel-item">Back</button>
        </div>
        <div class="tray-dest-row">
          ${destinations
            .map((id) => {
              const dCfg = REGIONS[id];
              const tutPulse =
                snap.tutorial.active && snap.tutorial.step === 2 && id === 'europe';
              return `<button class="dest-btn ${tutPulse ? 'tut-highlight' : ''}" data-send-to="${id}">
                → ${dCfg.name}
              </button>`;
            })
            .join('')}
        </div>
      `;

      this.el('btn-cancel-item').addEventListener('click', () => {
        if (snap.selectedItem) this.sim.selectItem(snap.selectedItem);
      });
      this.exchangeTray
        .querySelectorAll<HTMLButtonElement>('[data-send-to]')
        .forEach((btn) => {
          btn.addEventListener('click', () => {
            const to = btn.dataset.sendTo as RegionId;
            if (snap.selectedSource && snap.selectedItem) {
              this.sim.launchTransfer(snap.selectedSource, to, snap.selectedItem);
            }
          });
        });
      return;
    }

    // Source selected, choose an item to export
    const statusBadge =
      srcState.stress > 0.25 && srcState.stressReason
        ? `<span class="status-warn">${srcState.stressReason}</span>`
        : `<span class="status-ok">Caloric Index ${srcState.caloricIndex}</span>`;

    const itemsHtml =
      srcState.items.length > 0
        ? srcState.items
            .map((itemId) => {
              const it = ITEMS[itemId];
              const tutPulse =
                snap.tutorial.active &&
                snap.tutorial.step === 1 &&
                snap.selectedSource === 'andes' &&
                itemId === 'potatoes';
              return `<button class="item-chip ${tutPulse ? 'tut-highlight' : ''}" data-pick-item="${itemId}">
                <span class="item-dot" style="background:${it.color};border-color:${it.accentColor}"></span>
                <span class="item-meta">
                  <span class="item-name">${it.name}</span>
                  <span class="item-tag">${it.shortTag}</span>
                </span>
              </button>`;
            })
            .join('')
        : `<div class="tray-empty">No native exports yet — send crops here first to build trade!</div>`;

    this.exchangeTray.innerHTML = `
      <div class="tray-header">
        <div class="tray-region-info">
          <strong>${srcCfg.name}</strong>
          <span class="tray-stat">Pop: ${Math.round(srcState.populationM)}M</span>
          ${statusBadge}
        </div>
        <button class="text-btn" id="btn-clear-src">Close</button>
      </div>
      <div class="tray-items-row">${itemsHtml}</div>
    `;

    this.el('btn-clear-src').addEventListener('click', () => this.sim.clearSelection());
    this.exchangeTray
      .querySelectorAll<HTMLButtonElement>('[data-pick-item]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const itemId = btn.dataset.pickItem as ItemId;
          this.sim.selectItem(itemId);
        });
      });
  }
}
