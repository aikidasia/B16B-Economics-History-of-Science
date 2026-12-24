import {
  CARGOS,
  findConnectedRoutes,
  GLOSSARY,
  HUBS,
  IDEA_LIST,
  IDEAS,
  TUTORIAL_STEPS,
  VEHICLE_SPECS,
} from './data';
import { SoundManager } from './sound';
import { GameStateManager } from './state';
import {
  CargoId,
  ConceptPopup,
  DeliveryResult,
  DisruptionEvent,
  GameSnapshot,
  HubId,
  MonsoonPhase,
  VehicleKind,
} from './types';

export class UIController {
  private gsm: GameStateManager;
  private sound: SoundManager;

  // Drawer local selection state
  private chosenVehicle: VehicleKind = 'caravan';
  private chosenCargo: CargoId = 'silk';
  private chosenDest: HubId | null = null;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay')!;
  private titleHighscore = document.getElementById('title-highscore')!;
  private topHud = document.getElementById('top-hud')!;
  private hudGold = document.getElementById('hud-gold')!;
  private hudKnowledge = document.getElementById('hud-knowledge')!;
  private hudSeasonLabel = document.getElementById('hud-season-label')!;
  private hudWindName = document.getElementById('hud-wind-name')!;
  private hudWindArrow = document.getElementById('hud-wind-arrow')!;
  private hudSeasonBar = document.getElementById('hud-season-bar')!;
  private hudCodexCount = document.getElementById('hud-codex-count')!;
  private mapHint = document.getElementById('map-hint')!;

  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnSpeed1 = document.getElementById('btn-speed1') as HTMLButtonElement;
  private btnSpeed2 = document.getElementById('btn-speed2') as HTMLButtonElement;
  private btnCodex = document.getElementById('btn-codex') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialStepTag = document.getElementById('tutorial-step-tag')!;
  private tutorialTitle = document.getElementById('tutorial-title')!;
  private tutorialBody = document.getElementById('tutorial-body')!;
  private btnSkipTutorial = document.getElementById('btn-skip-tutorial') as HTMLButtonElement;

  private hubDrawer = document.getElementById('hub-drawer')!;
  private drawerHubName = document.getElementById('drawer-hub-name')!;
  private drawerHubType = document.getElementById('drawer-hub-type')!;
  private drawerHubDesc = document.getElementById('drawer-hub-desc')!;
  private drawerVehicles = document.getElementById('drawer-vehicles')!;
  private drawerCargos = document.getElementById('drawer-cargos')!;
  private drawerDestinations = document.getElementById('drawer-destinations')!;
  private drawerPreview = document.getElementById('drawer-preview')!;
  private btnDispatch = document.getElementById('btn-dispatch') as HTMLButtonElement;
  private btnCloseDrawer = document.getElementById('btn-close-drawer') as HTMLButtonElement;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptBadge = document.getElementById('concept-badge')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptTip = document.getElementById('concept-tip')!;
  private btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  private disruptionModal = document.getElementById('disruption-modal')!;
  private disruptionTitle = document.getElementById('disruption-title')!;
  private disruptionBody = document.getElementById('disruption-body')!;
  private btnDisruptionDrop = document.getElementById('btn-disruption-drop') as HTMLButtonElement;
  private btnDisruptionWait = document.getElementById('btn-disruption-wait') as HTMLButtonElement;

  private codexModal = document.getElementById('codex-modal')!;
  private codexList = document.getElementById('codex-list')!;
  private btnCodexClose = document.getElementById('btn-codex-close') as HTMLButtonElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  private gameoverModal = document.getElementById('gameover-modal')!;
  private gameoverBadge = document.getElementById('gameover-badge')!;
  private gameoverTitle = document.getElementById('gameover-title')!;
  private gameoverSummary = document.getElementById('gameover-summary')!;
  private gameoverStats = document.getElementById('gameover-stats')!;
  private btnEndless = document.getElementById('btn-endless') as HTMLButtonElement;
  private btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  private toastStack = document.getElementById('toast-stack')!;

  constructor(gsm: GameStateManager, sound: SoundManager) {
    this.gsm = gsm;
    this.sound = sound;
    this.populateGlossary();
    this.bindEvents();
    this.bindStateEvents();
    this.updateMuteIcon();
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = GLOSSARY.map(
      (g) => `
      <div class="glossary-term">
        <strong>${g.term}</strong>
        <p>${g.definition}</p>
      </div>`
    ).join('');
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.gsm.startNewGame();
    });

    this.btnPause.addEventListener('click', () => {
      this.sound.playClick();
      this.gsm.setSpeed(0);
    });
    this.btnSpeed1.addEventListener('click', () => {
      this.sound.playClick();
      this.gsm.setSpeed(1);
    });
    this.btnSpeed2.addEventListener('click', () => {
      this.sound.playClick();
      this.gsm.setSpeed(2);
    });

    this.btnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteIcon();
    });

    this.btnCodex.addEventListener('click', () => {
      this.sound.playClick();
      this.renderCodex();
      this.codexModal.classList.remove('hidden');
    });
    this.btnCodexClose.addEventListener('click', () => {
      this.sound.playClick();
      this.codexModal.classList.add('hidden');
    });

    this.btnGlossary.addEventListener('click', () => {
      this.sound.playClick();
      this.glossaryModal.classList.remove('hidden');
    });
    this.btnGlossaryClose.addEventListener('click', () => {
      this.sound.playClick();
      this.glossaryModal.classList.add('hidden');
    });

    document.getElementById('hud-wind-pill')!.addEventListener('click', () => {
      this.sound.playClick();
      this.glossaryModal.classList.remove('hidden');
    });

    this.btnSkipTutorial.addEventListener('click', () => {
      this.sound.playClick();
      this.gsm.skipTutorial();
    });

    this.btnCloseDrawer.addEventListener('click', () => {
      this.sound.playClick();
      this.gsm.selectHub(null);
    });

    this.btnDispatch.addEventListener('click', () => {
      const hubId = this.gsm.selectedHubId;
      if (!hubId || !this.chosenDest) return;
      const ok = this.gsm.dispatchExpedition(hubId, this.chosenDest, this.chosenVehicle, this.chosenCargo);
      if (ok) {
        if (this.chosenVehicle === 'caravan') this.sound.playCaravanDispatch();
        else this.sound.playDhowDispatch();
        this.renderHubDrawer();
      }
    });

    this.btnConceptOk.addEventListener('click', () => {
      this.sound.playClick();
      this.conceptModal.classList.add('hidden');
      this.gsm.dismissConcept();
    });

    this.btnDisruptionDrop.addEventListener('click', () => {
      this.sound.playClick();
      this.disruptionModal.classList.add('hidden');
      this.gsm.resolveDisruption('drop');
      this.showToast('Lightened cargo — expedition continues at full speed!');
    });

    this.btnDisruptionWait.addEventListener('click', () => {
      this.sound.playClick();
      this.disruptionModal.classList.add('hidden');
      this.gsm.resolveDisruption('wait');
      this.showToast('Sheltered safely — waiting out the delay with all cargo intact.');
    });

    this.btnEndless.addEventListener('click', () => {
      this.sound.playClick();
      this.gameoverModal.classList.add('hidden');
      this.gsm.continueEndless();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.sound.playClick();
      this.gameoverModal.classList.add('hidden');
      this.gsm.startNewGame();
    });
  }

  private bindStateEvents(): void {
    this.gsm.on('recordsLoaded', () => {
      if (this.gsm.records.highScore > 0) {
        this.titleHighscore.textContent = `Best Trade Score: ${this.gsm.records.highScore.toLocaleString()} • Goal: 2,500 Gold & 100 Knowledge`;
      }
    });

    this.gsm.on('stateChange', (snap: GameSnapshot) => this.renderHud(snap));
    this.gsm.on('tick', (snap: GameSnapshot) => this.renderSeasonBar(snap));

    this.gsm.on('hubSelected', (hubId: HubId | null) => {
      if (hubId) {
        this.sound.playClick();
        this.initDrawerDefaults(hubId);
        this.renderHubDrawer();
        this.hubDrawer.classList.remove('hidden');
      } else {
        this.hubDrawer.classList.add('hidden');
      }
    });

    this.gsm.on('delivery', (res: DeliveryResult) => {
      this.sound.playCoinFountain();
      if (res.ideaUnlocked) {
        this.sound.playKnowledgeChime();
        this.showToast(`💡 New Idea Spread: ${IDEAS[res.ideaUnlocked].name}!`);
      } else {
        this.showToast(`Delivered to ${HUBS[res.hubId].name}: +${res.goldEarned} Gold!`);
      }
      if (this.gsm.selectedHubId) this.renderHubDrawer();
    });

    this.gsm.on('monsoonShifted', (phase: MonsoonPhase) => {
      this.sound.playWindShift();
      const label =
        phase === 'SW_SUMMER'
          ? 'SW Summer Monsoon: Winds now blow Northeast (Africa → China)!'
          : 'NE Winter Monsoon: Winds now blow Southwest (China → Africa)!';
      this.showToast(label);
      if (this.gsm.selectedHubId) this.renderHubDrawer();
    });

    this.gsm.on('conceptTriggered', (popup: ConceptPopup) => {
      this.sound.playPopupChime();
      this.conceptBadge.textContent = popup.badge;
      this.conceptTitle.textContent = popup.title;
      this.conceptBody.textContent = popup.body;
      this.conceptTip.textContent = popup.tip;
      this.conceptModal.classList.remove('hidden');
    });

    this.gsm.on('disruptionTriggered', (ev: DisruptionEvent) => {
      this.sound.playDisruptionAlert();
      this.disruptionTitle.textContent = ev.title;
      this.disruptionBody.textContent = ev.description;
      this.disruptionModal.classList.remove('hidden');
    });

    this.gsm.on('gameOver', ({ won, snapshot }: { won: boolean; snapshot: GameSnapshot }) => {
      this.sound.playKnowledgeChime();
      this.gameoverBadge.textContent = won ? 'Victory — Trade Master' : '10 Seasons Complete';
      this.gameoverTitle.textContent = won
        ? 'Grand Silk Road & Monsoon Navigator!'
        : 'Season Journey Complete!';
      this.gameoverSummary.textContent = won
        ? 'You mastered both overland Silk Road caravans and Indian Ocean monsoon dhows, connecting continents with wealth and shared knowledge!'
        : 'Your ten-season expedition has ended. Review how your caravans and monsoon dhows performed, or continue in Endless Mode!';
      this.gameoverStats.innerHTML = `
        <div class="pillar-box"><strong>Total Gold</strong>${snapshot.gold.toLocaleString()} / ${snapshot.goldGoal.toLocaleString()}</div>
        <div class="pillar-box"><strong>Cultural Knowledge</strong>${snapshot.knowledge} / ${snapshot.knowledgeGoal}</div>
        <div class="pillar-box"><strong>Ideas Spread</strong>${snapshot.unlockedIdeas.length} / 4 Codex Ideas</div>
        <div class="pillar-box"><strong>Deliveries</strong>${snapshot.totalDeliveries} Expeditions</div>
      `;
      this.gameoverModal.classList.remove('hidden');
    });
  }

  private updateMuteIcon(): void {
    this.btnMute.textContent = this.sound.isMuted() ? 'Muted' : 'Sound';
  }

  private renderHud(snap: GameSnapshot): void {
    const isTitle = snap.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', isTitle);
    this.mapHint.classList.toggle('hidden', isTitle || Boolean(snap.selectedHubId) || snap.tutorialStep < 4);

    if (isTitle) return;

    this.hudGold.textContent = `${snap.gold.toLocaleString()} / ${snap.goldGoal.toLocaleString()}`;
    this.hudKnowledge.textContent = `${snap.knowledge} / ${snap.knowledgeGoal}`;
    this.hudSeasonLabel.textContent = snap.endlessMode
      ? `Season ${snap.season} (Endless)`
      : `Season ${snap.season} / ${snap.maxSeasons}`;

    const isSummer = snap.monsoon === 'SW_SUMMER';
    this.hudWindName.textContent = isSummer ? 'SW Summer Monsoon' : 'NE Winter Monsoon';
    this.hudWindArrow.textContent = isSummer ? '↗' : '↙';
    this.hudWindArrow.style.borderColor = isSummer ? '#41c2c8' : '#ffd257';
    this.hudWindArrow.style.color = isSummer ? '#41c2c8' : '#ffd257';

    this.hudCodexCount.textContent = `${snap.unlockedIdeas.length}/4`;

    this.btnPause.classList.toggle('active', snap.speed === 0);
    this.btnSpeed1.classList.toggle('active', snap.speed === 1);
    this.btnSpeed2.classList.toggle('active', snap.speed === 2);

    this.renderSeasonBar(snap);

    // Tutorial banner
    if (snap.tutorialStep < 4 && snap.screen === 'playing') {
      const t = TUTORIAL_STEPS[snap.tutorialStep];
      this.tutorialStepTag.textContent = t.tag;
      this.tutorialTitle.textContent = t.title;
      this.tutorialBody.textContent = t.body;
      this.tutorialBanner.classList.remove('hidden');
    } else {
      this.tutorialBanner.classList.add('hidden');
    }
  }

  private renderSeasonBar(snap: GameSnapshot): void {
    this.hudSeasonBar.style.width = `${Math.round(snap.seasonProgress * 100)}%`;
  }

  private initDrawerDefaults(hubId: HubId): void {
    const hasCaravan = findConnectedRoutes(hubId, 'caravan').length > 0;
    const hasDhow = findConnectedRoutes(hubId, 'dhow').length > 0;

    if (hasCaravan && !hasDhow) this.chosenVehicle = 'caravan';
    else if (hasDhow && !hasCaravan) this.chosenVehicle = 'dhow';
    else this.chosenVehicle = 'dhow';

    const hub = HUBS[hubId];
    this.chosenCargo = hub.produces[0];
    const conns = findConnectedRoutes(hubId, this.chosenVehicle);
    this.chosenDest = conns.length > 0 ? conns[0].to : null;
  }

  private renderHubDrawer(): void {
    const hubId = this.gsm.selectedHubId;
    if (!hubId) return;
    const hub = HUBS[hubId];

    this.drawerHubName.textContent = `${hub.name} — ${hub.region}`;
    this.drawerHubType.textContent =
      hub.hubType === 'oasis'
        ? 'Silk Road Caravanserai'
        : hub.hubType === 'port'
        ? 'Indian Ocean Maritime Port'
        : 'Land & Sea Crossroads Hub';
    this.drawerHubType.className = `hub-type-badge ${hub.hubType === 'oasis' ? 'oasis' : 'port'}`;
    this.drawerHubDesc.textContent = hub.description;

    // 1. Vehicle choices
    const hasCaravan = findConnectedRoutes(hubId, 'caravan').length > 0;
    const hasDhow = findConnectedRoutes(hubId, 'dhow').length > 0;
    if (this.chosenVehicle === 'caravan' && !hasCaravan) this.chosenVehicle = 'dhow';
    if (this.chosenVehicle === 'dhow' && !hasDhow) this.chosenVehicle = 'caravan';

    this.drawerVehicles.innerHTML = '';
    (['caravan', 'dhow'] as VehicleKind[]).forEach((v) => {
      const available = v === 'caravan' ? hasCaravan : hasDhow;
      const spec = VEHICLE_SPECS[v];
      const btn = document.createElement('button');
      btn.className = `choice-btn${this.chosenVehicle === v ? ' selected' : ''}`;
      btn.disabled = !available;
      btn.innerHTML = `
        <div class="choice-title"><span>${spec.icon} ${spec.name}</span><span>Cap ${spec.capacity}</span></div>
        <div class="choice-sub">${available ? (v === 'caravan' ? 'Overland • Steady' : 'Ocean • Monsoon Wind') : 'No route here'}</div>
      `;
      btn.addEventListener('click', () => {
        this.sound.playClick();
        this.chosenVehicle = v;
        const conns = findConnectedRoutes(hubId, v);
        this.chosenDest = conns[0]?.to ?? null;
        this.gsm.advanceTutorialTo(2);
        this.renderHubDrawer();
      });
      this.drawerVehicles.appendChild(btn);
    });

    // 2. Cargo choices
    this.drawerCargos.innerHTML = '';
    hub.produces.forEach((cid) => {
      const cargo = CARGOS[cid];
      const btn = document.createElement('button');
      btn.className = `choice-btn${this.chosenCargo === cid ? ' selected' : ''}`;
      const tagClass = cargo.category === 'luxury' ? 'tag-luxury' : 'tag-bulk';
      const matchHint =
        cargo.bestVehicle === this.chosenVehicle
          ? 'Best match!'
          : cargo.bestVehicle === 'both'
          ? 'Good fit'
          : 'Sub-optimal';
      btn.innerHTML = `
        <div class="choice-title"><span>${cargo.icon} ${cargo.name}</span><span class="${tagClass}">${cargo.category.toUpperCase()}</span></div>
        <div class="choice-sub">${matchHint}</div>
      `;
      btn.title = cargo.plainDesc;
      btn.addEventListener('click', () => {
        this.sound.playClick();
        this.chosenCargo = cid;
        this.gsm.advanceTutorialTo(2);
        this.renderHubDrawer();
      });
      this.drawerCargos.appendChild(btn);
    });

    // 3. Destination choices
    const conns = findConnectedRoutes(hubId, this.chosenVehicle);
    if (!conns.some((c) => c.to === this.chosenDest)) {
      this.chosenDest = conns[0]?.to ?? null;
    }

    this.drawerDestinations.innerHTML = '';
    conns.forEach((c) => {
      const dest = HUBS[c.to];
      const prev = this.gsm.previewDispatch(hubId, c.to, this.chosenVehicle, this.chosenCargo);
      const btn = document.createElement('button');
      btn.className = `choice-btn${this.chosenDest === c.to ? ' selected' : ''}`;
      const windSpan =
        prev?.windStatus === 'with'
          ? '<span class="tag-good">↗ With Wind</span>'
          : prev?.windStatus === 'against'
          ? '<span class="tag-warn">↙ Against Wind</span>'
          : '<span>Steady</span>';
      const wants = dest.demands.includes(this.chosenCargo) ? ' • High Demand!' : '';
      btn.innerHTML = `
        <div class="choice-title"><span>→ ${dest.name}</span><span>${prev ? `${prev.travelTime}s` : ''}</span></div>
        <div class="choice-sub">${windSpan}${wants}</div>
      `;
      btn.addEventListener('click', () => {
        this.sound.playClick();
        this.chosenDest = c.to;
        this.gsm.advanceTutorialTo(3);
        this.renderHubDrawer();
      });
      this.drawerDestinations.appendChild(btn);
    });

    // Preview & Dispatch button
    if (this.chosenDest) {
      const prev = this.gsm.previewDispatch(hubId, this.chosenDest, this.chosenVehicle, this.chosenCargo);
      if (prev) {
        const canAfford = this.gsm.gold >= prev.cost;
        const ideaLine = prev.willSpreadIdea
          ? `<br><span style="color: var(--violet); font-weight: 700;">✨ Will carry ${IDEAS[prev.willSpreadIdea].icon} ${IDEAS[prev.willSpreadIdea].name}</span>`
          : '';
        this.drawerPreview.innerHTML = `
          Cost: <strong>${prev.cost}g</strong> • Est. Return: <strong style="color: var(--emerald);">${prev.estimatedGold}g</strong> (+${prev.estimatedProfit}g)<br>
          ${prev.windLabel} • ${prev.units} units${ideaLine}
        `;
        this.btnDispatch.disabled = !canAfford;
        this.btnDispatch.textContent = canAfford ? `Dispatch (${prev.cost}g)` : `Need ${prev.cost}g`;
      }
    } else {
      this.drawerPreview.textContent = 'No connected destination for this transport.';
      this.btnDispatch.disabled = true;
    }
  }

  private renderCodex(): void {
    this.codexList.innerHTML = IDEA_LIST.map((idea) => {
      const unlocked = this.gsm.unlockedIdeas.has(idea.id);
      return `
        <div class="codex-item${unlocked ? ' unlocked' : ''}">
          <h3>
            <span>${idea.icon} ${idea.name}</span>
            <span style="font-size: 12px; color: ${unlocked ? 'var(--emerald)' : 'var(--ink-soft)'};">
              ${unlocked ? `Unlocked: ${idea.bonusLabel}` : `Origin: ${HUBS[idea.originHub].name}`}
            </span>
          </h3>
          <p>${idea.historyNote}</p>
        </div>
      `;
    }).join('');
  }

  showToast(message: string): void {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    this.toastStack.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, 3600);
  }
}
