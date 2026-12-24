import {
  ACTIONS,
  FACTION_META,
  GLOSSARY_ENTRIES,
  PHASES,
  REGIONS,
  TUTORIAL_STEPS,
} from '../data/historicalData';
import { GameAudio, SfxKey } from '../systems/audioManager';
import {
  ActionEffectPayload,
  GameEngine,
  HazardPayload,
} from '../systems/gameEngine';
import {
  FactionId,
  GameState,
  HistoricalEvent,
  PhaseConfig,
  SystemGuide,
} from '../types';

export class HudController {
  private engine: GameEngine;
  private audio: GameAudio;

  // DOM elements
  private titleScreen = document.getElementById('title-screen')!;
  private btnStartGame = document.getElementById('btn-start-game') as HTMLButtonElement;
  private uiOverlay = document.getElementById('ui-overlay')!;

  private yearPill = document.getElementById('hud-year-pill')!;
  private timelineTrack = document.getElementById('hud-timeline-track')!;
  private resSupplies = document.getElementById('res-supplies')!;
  private resMorale = document.getElementById('res-morale')!;
  private resDiplomacy = document.getElementById('res-diplomacy')!;
  private resDefense = document.getElementById('res-defense')!;
  private resAp = document.getElementById('res-ap')!;

  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private diplomacyStrip = document.getElementById('diplomacy-strip')!;
  private phaseObjectivePill = document.getElementById('phase-objective-pill')!;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialStepBadge = document.getElementById('tutorial-step-badge')!;
  private tutorialTitle = document.getElementById('tutorial-title')!;
  private tutorialBody = document.getElementById('tutorial-body')!;
  private tutorialVocab = document.getElementById('tutorial-vocab')!;
  private btnTutorialNext = document.getElementById('btn-tutorial-next') as HTMLButtonElement;
  private btnTutorialSkip = document.getElementById('btn-tutorial-skip') as HTMLButtonElement;

  private regionTitle = document.getElementById('region-title')!;
  private regionTags = document.getElementById('region-tags')!;
  private regionDesc = document.getElementById('region-desc')!;
  private actionsGrid = document.getElementById('actions-grid')!;
  private btnAdvancePhase = document.getElementById('btn-advance-phase') as HTMLButtonElement;

  private toastBanner = document.getElementById('toast-banner')!;
  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalCard = document.getElementById('modal-card')!;

  private toastTimer: number | null = null;
  private modalQueue: Array<() => void> = [];
  private modalOpen = false;

  constructor(engine: GameEngine, audio: GameAudio) {
    this.engine = engine;
    this.audio = audio;

    this.bindControls();
    this.bindEngineEvents();
    this.updateMuteIcon();
  }

  private bindControls(): void {
    const startHandler = () => {
      if (this.engine.state.screen !== 'title') return;
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('seal');
      this.titleScreen.classList.add('hidden');
      this.uiOverlay.classList.remove('hidden');
      this.engine.startNewGame(false);
    };
    this.btnStartGame.addEventListener('click', (e) => {
      e.stopPropagation();
      startHandler();
    });
    this.titleScreen.addEventListener('click', startHandler);

    this.btnGlossary.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.openGlossaryModal();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteIcon();
    });

    this.btnTutorialNext.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.engine.nextTutorialStep();
    });

    this.btnTutorialSkip.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.engine.skipTutorial();
    });

    this.btnAdvancePhase.addEventListener('click', () => {
      this.audio.playSfx('phase');
      this.engine.requestAdvanceTimeline();
    });
  }

  private bindEngineEvents(): void {
    this.engine.on('state-change', (state: GameState) => this.render(state));

    this.engine.on(
      'action-effect',
      (_payload: ActionEffectPayload, sfx: SfxKey) => {
        this.audio.playSfx(sfx);
      }
    );

    this.engine.on('toast', (msg: string) => this.showToast(msg));

    this.engine.on('hazard', (payload: HazardPayload) => {
      this.audio.playSfx(
        payload.type === 'storm' ? 'storm_horn' : 'battle_drum'
      );
      this.showToast(payload.message, 4200);
    });

    this.engine.on('phase-change', (_phase: PhaseConfig) => {
      // Subtle audio cue when advancing eras (skip initial 1791)
      if (this.engine.state.phaseIndex > 0) {
        this.audio.playSfx('phase');
      }
    });

    this.engine.on('guide-popup', (guide: SystemGuide) => {
      this.enqueueModal(() => this.showSystemGuideModal(guide));
    });

    this.engine.on('event-modal', (evt: HistoricalEvent) => {
      this.audio.playSfx('seal');
      this.enqueueModal(() => this.showHistoricalEventModal(evt));
    });

    this.engine.on('victory', (state: GameState) => {
      this.audio.playSfx('victory');
      this.enqueueModal(() => this.showVictoryModal(state));
    });

    this.engine.on('game-over', (state: GameState) => {
      this.audio.playSfx('defeat');
      this.enqueueModal(() => this.showDefeatModal(state));
    });
  }

  private updateMuteIcon(): void {
    this.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  public render(state: GameState): void {
    if (state.screen === 'title') {
      this.titleScreen.classList.remove('hidden');
      this.uiOverlay.classList.add('hidden');
      return;
    }

    this.titleScreen.classList.add('hidden');
    this.uiOverlay.classList.remove('hidden');

    const phase = PHASES[Math.min(state.phaseIndex, PHASES.length - 1)];

    // 1. Year & interactive timeline track
    this.yearPill.textContent = phase.yearLabel;
    this.timelineTrack.innerHTML = '';
    for (const p of PHASES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'timeline-node';
      if (p.index < state.phaseIndex) btn.classList.add('done');
      else if (p.index === state.phaseIndex) btn.classList.add('active');
      btn.innerHTML = `<span class="timeline-bar-seg"></span><span>${p.shortYear}</span>`;
      btn.title = `${p.yearLabel}: ${p.title}`;
      btn.addEventListener('click', () => {
        this.audio.playSfx('click');
        this.showToast(`${p.yearLabel} — ${p.title}: ${p.objective}`, 3600);
      });
      this.timelineTrack.appendChild(btn);
    }

    // 2. Resources
    this.setResValue(this.resSupplies, state.resources.supplies, 22);
    this.setResValue(this.resMorale, state.resources.morale, 25);
    this.setResValue(this.resDiplomacy, state.resources.diplomacy, 18);
    this.setResValue(this.resDefense, state.resources.defense, 25);
    const apVal = this.resAp.querySelector('.res-val');
    if (apVal) apVal.textContent = `${state.ap}/${state.maxAp}`;

    // 3. Diplomatic Badges Strip
    this.diplomacyStrip.innerHTML = '';
    const factions: FactionId[] = ['france', 'spain', 'britain', 'independent'];
    for (const f of factions) {
      const stance = state.diplomacy[f];
      const meta = FACTION_META[f];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'diplo-btn';
      btn.innerHTML = `
        <span class="badge-icon ${f}"></span>
        <span>${meta.name}</span>
        <span class="stance-dot stance-${stance}">${this.formatStance(stance)}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.playSfx('click');
        this.showFactionModal(f, stance);
      });
      this.diplomacyStrip.appendChild(btn);
    }

    // 4. Phase Objective
    this.phaseObjectivePill.innerHTML = `<strong>${phase.title}:</strong> ${phase.objective}`;

    // 5. Guided Prologue Tutorial Banner
    if (state.tutorialActive && state.tutorialStep < TUTORIAL_STEPS.length) {
      const step = TUTORIAL_STEPS[state.tutorialStep];
      this.tutorialBanner.classList.remove('hidden');
      this.tutorialStepBadge.textContent = `Prologue ${state.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
      this.tutorialTitle.textContent = step.title;
      this.tutorialBody.textContent = step.body;
      this.tutorialVocab.innerHTML = `<strong>Key Term — ${step.vocabTerm}:</strong> ${step.vocabDef}`;
      this.btnTutorialNext.textContent =
        state.tutorialStep === TUTORIAL_STEPS.length - 1
          ? 'Start Leading!'
          : 'Next →';
    } else {
      this.tutorialBanner.classList.add('hidden');
    }

    // 6. Selected Region Action Panel
    const regCfg = REGIONS[state.selectedRegion];
    const regState = state.regions[state.selectedRegion];
    this.regionTitle.textContent = regCfg.name;
    this.regionDesc.textContent = regCfg.description;

    this.regionTags.innerHTML = '';
    const addTag = (label: string, cls = '') => {
      const span = document.createElement('span');
      span.className = `region-tag ${cls}`;
      span.textContent = label;
      this.regionTags.appendChild(span);
    };
    if (regState.fortressLevel > 0) {
      addTag(`Fortress Lv.${regState.fortressLevel}`, 'fort');
    }
    if (regState.cropsDiversified) {
      addTag('Diversified Crops', 'farm');
    } else if (regState.farmLevel > 0) {
      addTag(`Farm Lv.${regState.farmLevel}`, 'farm');
    }
    if (regState.portDefended) {
      addTag('Port Guard Active', 'fort');
    }
    if (regState.stormDamaged) {
      addTag('Storm Damaged', 'storm');
    }

    // Context-sensitive action buttons
    this.actionsGrid.innerHTML = '';
    const tutStep = state.tutorialActive
      ? TUTORIAL_STEPS[state.tutorialStep]
      : null;

    for (const actionId of regCfg.availableActions) {
      const def = ACTIONS[actionId];
      const check = this.engine.canPerformAction(state.selectedRegion, actionId);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn';
      btn.disabled = !check.ok;
      if (tutStep?.highlightAction === actionId && check.ok) {
        btn.classList.add('highlight-pulse');
      }

      const costText =
        def.suppliesCost > 0
          ? `⚡${def.apCost} · 🌾-${def.suppliesCost}`
          : `⚡${def.apCost} · Free`;

      btn.innerHTML = `
        <span class="action-btn-title">${def.label}</span>
        <span class="action-btn-meta">${check.ok ? `${costText} · ${def.shortBenefit}` : check.reason}</span>
      `;
      btn.addEventListener('click', () => {
        this.engine.performAction(actionId, state.selectedRegion);
      });
      this.actionsGrid.appendChild(btn);
    }

    // Advance Timeline button label
    if (state.phaseIndex === PHASES.length - 1) {
      this.btnAdvancePhase.textContent = 'Proclaim Haiti 1804 →';
    } else {
      const nextP = PHASES[state.phaseIndex + 1];
      this.btnAdvancePhase.textContent =
        state.ap === 0
          ? `Advance to ${nextP.yearLabel} →`
          : `Next Era (${nextP.shortYear}) →`;
    }
  }

  private setResValue(el: HTMLElement, val: number, lowThreshold: number): void {
    const span = el.querySelector('.res-val');
    if (span) span.textContent = String(val);
    if (val <= lowThreshold) el.classList.add('low');
    else el.classList.remove('low');
  }

  private formatStance(stance: string): string {
    return stance.charAt(0).toUpperCase() + stance.slice(1);
  }

  public showToast(message: string, durationMs = 3000): void {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.remove('hidden');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.add('hidden');
      this.toastTimer = null;
    }, durationMs);
  }

  private enqueueModal(renderFn: () => void): void {
    if (this.modalOpen) {
      this.modalQueue.push(renderFn);
      return;
    }
    this.modalOpen = true;
    renderFn();
    this.modalBackdrop.classList.remove('hidden');
  }

  private closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
    this.modalCard.innerHTML = '';
    this.modalOpen = false;
    const next = this.modalQueue.shift();
    if (next) {
      this.enqueueModal(next);
    }
  }

  private showSystemGuideModal(guide: SystemGuide): void {
    const stepsHtml = guide.steps
      .map(
        (s, idx) =>
          `<li><span class="step-num">${idx + 1}</span><span>${s}</span></li>`
      )
      .join('');

    this.modalCard.innerHTML = `
      <div class="modal-kicker">${guide.kicker}</div>
      <h2 class="modal-title">${guide.title}</h2>
      <p class="modal-body">${guide.intro}</p>
      <ol class="guide-steps">${stepsHtml}</ol>
      <div class="vocab-callout">${guide.realWorldLink}</div>
      <div class="modal-footer">
        <button id="btn-modal-ok" class="btn-primary" type="button">Got It — Continue</button>
      </div>
    `;
    this.modalCard.querySelector('#btn-modal-ok')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
  }

  private showHistoricalEventModal(evt: HistoricalEvent): void {
    const vocabHtml =
      evt.vocabTerm && evt.vocabDef
        ? `<div class="vocab-callout"><strong>Key Term — ${evt.vocabTerm}:</strong> ${evt.vocabDef}</div>`
        : '';

    const choicesHtml = evt.choices
      .map(
        (c) => `
        <button class="choice-btn" data-choice-id="${c.id}" type="button">
          <div class="choice-title">${c.title}</div>
          <div class="choice-desc">${c.description}</div>
          <div class="choice-effect">${c.effectSummary}</div>
        </button>
      `
      )
      .join('');

    this.modalCard.innerHTML = `
      <div class="modal-kicker warning">Historical Turning Point · ${evt.yearLabel}</div>
      <h2 class="modal-title">${evt.title}</h2>
      <p class="modal-body">${evt.story}</p>
      ${vocabHtml}
      <div class="choices-list">${choicesHtml}</div>
    `;

    this.modalCard.querySelectorAll<HTMLButtonElement>('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const choiceId = btn.dataset.choiceId;
        if (!choiceId) return;
        this.audio.playSfx('seal');
        this.closeModal();
        this.engine.resolveEventChoice(evt.id, choiceId);
      });
    });
  }

  private showFactionModal(faction: FactionId, stance: string): void {
    const meta = FACTION_META[faction];
    this.enqueueModal(() => {
      this.modalCard.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
          <span class="badge-icon ${faction}" style="width:46px;height:46px;"></span>
          <div>
            <div class="modal-kicker" style="margin-bottom:4px;">Diplomatic Badge</div>
            <h2 class="modal-title" style="margin:0;">${meta.name} — ${this.formatStance(stance)}</h2>
          </div>
        </div>
        <p class="modal-body">${meta.role}</p>
        <div class="vocab-callout">
          <strong>Tip:</strong> Send a Diplomatic Envoy from Port Cities or the Northern Plain to improve relations with hostile or neutral powers.
        </div>
        <div class="modal-footer">
          <button id="btn-modal-close" class="btn-primary" type="button">Close</button>
        </div>
      `;
      this.modalCard.querySelector('#btn-modal-close')?.addEventListener('click', () => {
        this.audio.playSfx('click');
        this.closeModal();
      });
    });
  }

  private openGlossaryModal(): void {
    const itemsHtml = GLOSSARY_ENTRIES.map(
      (g) => `
      <div class="glossary-item">
        <div class="glossary-term">${g.term}</div>
        <div class="glossary-def">${g.definition}</div>
        <div class="glossary-realworld">${g.realWorld}</div>
      </div>
    `
    ).join('');

    this.enqueueModal(() => {
      this.modalCard.innerHTML = `
        <div class="modal-kicker">K–12 World History Reference</div>
        <h2 class="modal-title">Glossary & Strategy Guide</h2>
        <p class="modal-body">
          Plain-language definitions of key historical terms and how they connect to real-world systems.
        </p>
        <div class="glossary-list">${itemsHtml}</div>
        <div class="modal-footer">
          <button id="btn-glossary-close" class="btn-primary" type="button">Back to Map</button>
        </div>
      `;
      this.modalCard.querySelector('#btn-glossary-close')?.addEventListener('click', () => {
        this.audio.playSfx('click');
        this.closeModal();
      });
    });
  }

  private showVictoryModal(state: GameState): void {
    const decisionsHtml = state.decisions
      .map(
        (d) =>
          `<li><span class="step-num">★</span><span><strong>${d.year} — ${d.eventTitle}:</strong> ${d.choiceTitle}</span></li>`
      )
      .join('');

    this.modalCard.innerHTML = `
      <div class="modal-kicker success">January 1, 1804 · Sovereignty Achieved</div>
      <h2 class="modal-title">Independent Haiti Proclaimed!</h2>
      <p class="modal-body">
        Against three European empires, tropical storms, and international embargoes, you guided
        Saint-Domingue to become independent Haiti—the world's first free Black republic and the only
        nation founded by a successful revolution of enslaved people holding the world to Universal Rights.
      </p>
      <div class="summary-stats">
        <div class="summary-stat-box">
          <div class="summary-stat-val">${state.score}</div>
          <div class="summary-stat-lbl">Chronicle Score</div>
        </div>
        <div class="summary-stat-box">
          <div class="summary-stat-val">${state.resources.morale}%</div>
          <div class="summary-stat-lbl">Final Morale</div>
        </div>
        <div class="summary-stat-box">
          <div class="summary-stat-val">${state.stormsSurvived}</div>
          <div class="summary-stat-lbl">Storms Weathered</div>
        </div>
        <div class="summary-stat-box">
          <div class="summary-stat-val">${state.invasionsRepelled}</div>
          <div class="summary-stat-lbl">Invasions Repelled</div>
        </div>
      </div>
      <ol class="guide-steps">${decisionsHtml}</ol>
      <div class="modal-footer">
        <button id="btn-victory-replay" class="btn-primary" type="button">Play Chronicle Again</button>
      </div>
    `;

    this.modalCard.querySelector('#btn-victory-replay')?.addEventListener('click', () => {
      this.audio.playSfx('seal');
      this.closeModal();
      this.engine.startNewGame(true);
    });
  }

  private showDefeatModal(state: GameState): void {
    const phase = PHASES[Math.min(state.phaseIndex, PHASES.length - 1)];
    this.modalCard.innerHTML = `
      <div class="modal-kicker warning">Chronicle Setback · ${phase.yearLabel}</div>
      <h2 class="modal-title">The Movement Faltered</h2>
      <p class="modal-body">${state.lossReason}</p>
      <div class="vocab-callout">
        <strong>Strategy Tip:</strong> Upgrade Mountain Fortresses in Central Mountains for high Defense,
        and Diversify Crops in Hidden Inland Valleys to protect Supplies from Tropical Storms and Embargoes.
      </div>
      <div class="modal-footer">
        <button id="btn-retry-phase" class="btn-primary" type="button">Try Again (${phase.yearLabel})</button>
        <button id="btn-restart-all" class="btn-secondary" type="button">Restart from 1791</button>
      </div>
    `;

    this.modalCard.querySelector('#btn-retry-phase')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
      this.engine.retryCurrentPhase();
    });

    this.modalCard.querySelector('#btn-restart-all')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
      this.engine.startNewGame(false);
    });
  }
}
