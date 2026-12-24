import {
  EDUCATION_POPUPS,
  GLOSSARY_TERMS,
  GOALS,
  REFORMS,
  TUTORIAL_STEPS,
} from './data';
import type { TownSimulation } from './simulation';
import type { ReformId, ToolId } from './types';

export interface UICallbacks {
  onStart: () => void;
  onSelectTool: (tool: ToolId) => void;
  onToggleSewerView: () => void;
  onTogglePause: () => void;
  onToggleMute: () => boolean;
  onEnactReform: (id: ReformId) => void;
  onSkipTutorial: () => void;
  onModalStateChange: (open: boolean) => void;
  onRestart: () => void;
  onContinueAfterVictory: () => void;
  onEmergencyAid: () => void;
}

export class GameUI {
  private sim: TownSimulation;
  private cb: UICallbacks;

  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private statFunds: HTMLElement;
  private statCoal: HTMLElement;
  private statOutput: HTMLElement;
  private statLiving: HTMLElement;
  private statHealth: HTMLElement;
  private statAir: HTMLElement;
  private alertBanner: HTMLElement;
  private alertText: HTMLElement;
  private tutorialBanner: HTMLElement;
  private tutorialStepTag: HTMLElement;
  private tutorialTitle: HTMLElement;
  private tutorialBody: HTMLElement;
  private inspectorCard: HTMLElement;
  private inspectorTitle: HTMLElement;
  private inspectorBody: HTMLElement;
  private btnSewerView: HTMLElement;
  private btnReforms: HTMLElement;
  private reformBadge: HTMLElement;
  private pauseIco: HTMLElement;
  private muteIco: HTMLElement;

  private reformsModal: HTMLElement;
  private reformsList: HTMLElement;
  private goalsModal: HTMLElement;
  private goalsChecklist: HTMLElement;
  private glossaryList: HTMLElement;
  private eduModal: HTMLElement;
  private eduKicker: HTMLElement;
  private eduTitle: HTMLElement;
  private eduBody: HTMLElement;
  private eduTerm: HTMLElement;
  private eduDef: HTMLElement;
  private eduHistory: HTMLElement;
  private endModal: HTMLElement;
  private endKicker: HTMLElement;
  private endTitle: HTMLElement;
  private endBody: HTMLElement;
  private endStats: HTMLElement;
  private endPrimary: HTMLButtonElement;
  private endSecondary: HTMLButtonElement;

  private toolButtons: HTMLButtonElement[] = [];
  private eduQueue: string[] = [];
  private activeModal: 'none' | 'reforms' | 'goals' | 'edu' | 'end' = 'none';

  constructor(sim: TownSimulation, cb: UICallbacks) {
    this.sim = sim;
    this.cb = cb;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudRoot = document.getElementById('hud-root')!;
    this.statFunds = document.getElementById('stat-funds')!;
    this.statCoal = document.getElementById('stat-coal')!;
    this.statOutput = document.getElementById('stat-output')!;
    this.statLiving = document.getElementById('stat-living')!;
    this.statHealth = document.getElementById('stat-health')!;
    this.statAir = document.getElementById('stat-air')!;
    this.alertBanner = document.getElementById('alert-banner')!;
    this.alertText = document.getElementById('alert-text')!;
    this.tutorialBanner = document.getElementById('tutorial-banner')!;
    this.tutorialStepTag = document.getElementById('tutorial-step-tag')!;
    this.tutorialTitle = document.getElementById('tutorial-title')!;
    this.tutorialBody = document.getElementById('tutorial-body')!;
    this.inspectorCard = document.getElementById('inspector-card')!;
    this.inspectorTitle = document.getElementById('inspector-title')!;
    this.inspectorBody = document.getElementById('inspector-body')!;
    this.btnSewerView = document.getElementById('btn-sewer-view')!;
    this.btnReforms = document.getElementById('btn-reforms')!;
    this.reformBadge = document.getElementById('reform-badge')!;
    this.pauseIco = document.getElementById('pause-ico')!;
    this.muteIco = document.getElementById('mute-ico')!;

    this.reformsModal = document.getElementById('reforms-modal')!;
    this.reformsList = document.getElementById('reforms-list')!;
    this.goalsModal = document.getElementById('goals-modal')!;
    this.goalsChecklist = document.getElementById('goals-checklist')!;
    this.glossaryList = document.getElementById('glossary-list')!;
    this.eduModal = document.getElementById('edu-modal')!;
    this.eduKicker = document.getElementById('edu-kicker')!;
    this.eduTitle = document.getElementById('edu-title')!;
    this.eduBody = document.getElementById('edu-body')!;
    this.eduTerm = document.getElementById('edu-term')!;
    this.eduDef = document.getElementById('edu-def')!;
    this.eduHistory = document.getElementById('edu-history')!;
    this.endModal = document.getElementById('end-modal')!;
    this.endKicker = document.getElementById('end-kicker')!;
    this.endTitle = document.getElementById('end-title')!;
    this.endBody = document.getElementById('end-body')!;
    this.endStats = document.getElementById('end-stats')!;
    this.endPrimary = document.getElementById('end-primary') as HTMLButtonElement;
    this.endSecondary = document.getElementById('end-secondary') as HTMLButtonElement;

    this.bindEvents();
    this.populateGlossary();
    this.updateControlHint();
    this.sync();
  }

  private updateControlHint(): void {
    const hint = document.getElementById('control-hint');
    if (!hint) return;
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    hint.textContent = isTouch
      ? 'Tap to place buildings • Drag to lay rails & sewers • Use Inspect/Pan to scroll'
      : 'Click or drag to lay rails & sewers • Right-drag or WASD to pan • Wheel to zoom';
  }

  private bindEvents(): void {
    document.getElementById('start-btn')?.addEventListener('click', () => {
      this.cb.onStart();
    });

    this.toolButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.tool-btn[data-tool]'));
    for (const btn of this.toolButtons) {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.tool as ToolId;
        if (tool) this.cb.onSelectTool(tool);
      });
    }

    this.btnSewerView.addEventListener('click', () => this.cb.onToggleSewerView());
    document.getElementById('btn-pause')?.addEventListener('click', () => this.cb.onTogglePause());
    document.getElementById('btn-mute')?.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.muteIco.textContent = muted ? '🔇' : '🔊';
    });

    this.btnReforms.addEventListener('click', () => this.openReformsModal());
    document.getElementById('reforms-close')?.addEventListener('click', () => this.closeModals());
    document.getElementById('btn-goals')?.addEventListener('click', () => this.openGoalsModal());
    document.getElementById('goals-close')?.addEventListener('click', () => this.closeModals());

    document.getElementById('tutorial-skip-btn')?.addEventListener('click', () => {
      this.cb.onSkipTutorial();
      this.sync();
    });

    document.getElementById('inspector-close')?.addEventListener('click', () => {
      this.hideInspector();
    });

    document.getElementById('edu-continue')?.addEventListener('click', () => {
      this.closeEduModal();
    });

    this.endPrimary.addEventListener('click', () => {
      this.closeModals();
      this.cb.onRestart();
    });

    this.endSecondary.addEventListener('click', () => {
      this.closeModals();
      if (this.sim.screen === 'victory') {
        this.cb.onContinueAfterVictory();
      } else {
        this.cb.onEmergencyAid();
      }
    });
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = GLOSSARY_TERMS.map(
      (g) => `<div class="glossary-item"><strong>${g.term}</strong>${g.def}</div>`,
    ).join('');
  }

  public setMutedIcon(muted: boolean): void {
    this.muteIco.textContent = muted ? '🔇' : '🔊';
  }

  public showInspector(title: string, html: string): void {
    this.inspectorTitle.textContent = title;
    this.inspectorBody.innerHTML = html;
    this.inspectorCard.classList.remove('hidden');
  }

  public hideInspector(): void {
    this.inspectorCard.classList.add('hidden');
  }

  public queueEducationPopup(id: string): void {
    if (!EDUCATION_POPUPS[id]) return;
    if (this.eduQueue.includes(id)) return;
    this.eduQueue.push(id);
    if (this.activeModal === 'none') {
      this.showNextEduPopup();
    }
  }

  private showNextEduPopup(): void {
    const id = this.eduQueue.shift();
    if (!id) return;
    const data = EDUCATION_POPUPS[id];
    if (!data) return;

    this.eduKicker.textContent = data.kicker;
    this.eduTitle.textContent = data.title;
    this.eduBody.textContent = data.body;
    this.eduTerm.textContent = data.term;
    this.eduDef.textContent = data.definition;
    this.eduHistory.textContent = data.history;

    this.activeModal = 'edu';
    this.eduModal.classList.remove('hidden');
    this.cb.onModalStateChange(true);
  }

  private closeEduModal(): void {
    this.eduModal.classList.add('hidden');
    this.activeModal = 'none';
    if (this.eduQueue.length > 0) {
      this.showNextEduPopup();
    } else {
      this.cb.onModalStateChange(false);
    }
  }

  public openReformsModal(): void {
    if (this.sim.screen !== 'playing') return;
    this.renderReformsList();
    this.reformsModal.classList.remove('hidden');
    this.activeModal = 'reforms';
    this.cb.onModalStateChange(true);
  }

  private renderReformsList(): void {
    this.reformsList.innerHTML = '';
    for (const def of REFORMS) {
      const enacted = this.sim.enactedReforms.has(def.id);
      const canAfford = this.sim.funds >= def.cost;
      const card = document.createElement('div');
      card.className = `reform-card${enacted ? ' enacted' : ''}`;
      card.innerHTML = `
        <div>
          <h3>${def.name}</h3>
          <p class="reform-desc">${def.description}</p>
          <div class="reform-effect">${def.effectSummary}</div>
          <p class="reform-note">${def.historicalNote}</p>
        </div>
        <div class="reform-action-row">
          <span class="mono" style="color: var(--brass-bright); font-size: 14px;">£${def.cost}</span>
          ${
            enacted
              ? '<span class="enacted-stamp">ENACTED ✓</span>'
              : `<button class="btn-primary" type="button" ${canAfford ? '' : 'disabled style="opacity:0.45;cursor:not-allowed;"'}>Enact Law</button>`
          }
        </div>
      `;
      if (!enacted) {
        const btn = card.querySelector('button');
        btn?.addEventListener('click', () => {
          this.cb.onEnactReform(def.id);
          this.renderReformsList();
          this.sync();
        });
      }
      this.reformsList.appendChild(card);
    }
  }

  public openGoalsModal(): void {
    if (this.sim.screen !== 'playing') return;
    const activeOutbreaks = this.sim.districts.filter((d) => d.status === 'cholera').length;
    const items = [
      {
        label: `Industrial Output ≥ ${GOALS.industrialOutput}`,
        val: `${this.sim.industrialOutput}/${GOALS.industrialOutput}`,
        done: this.sim.industrialOutput >= GOALS.industrialOutput,
      },
      {
        label: `Living Standards ≥ ${GOALS.livingStandards}%`,
        val: `${this.sim.livingStandards}%`,
        done: this.sim.livingStandards >= GOALS.livingStandards,
      },
      {
        label: `Public Health ≥ ${GOALS.publicHealth}%`,
        val: `${this.sim.publicHealth}%`,
        done: this.sim.publicHealth >= GOALS.publicHealth,
      },
      {
        label: `Public Reforms ≥ ${GOALS.reformsRequired}`,
        val: `${this.sim.enactedReforms.size}/${GOALS.reformsRequired}`,
        done: this.sim.enactedReforms.size >= GOALS.reformsRequired,
      },
      {
        label: 'Zero Cholera Outbreaks',
        val: activeOutbreaks === 0 ? 'Clear' : `${activeOutbreaks} Active`,
        done: activeOutbreaks === 0,
      },
    ];
    this.goalsChecklist.innerHTML = items
      .map(
        (it) =>
          `<div class="goal-item${it.done ? ' done' : ''}"><span>${it.done ? '✓ ' : '○ '}${it.label}</span><strong class="mono">${it.val}</strong></div>`,
      )
      .join('');

    this.goalsModal.classList.remove('hidden');
    this.activeModal = 'goals';
    this.cb.onModalStateChange(true);
  }

  public showEndScreen(type: 'victory' | 'gameover'): void {
    this.closeModals();
    this.activeModal = 'end';
    if (type === 'victory') {
      this.endKicker.textContent = 'TOWN CHRONICLE — VICTORY';
      this.endTitle.textContent = 'A Thriving, Sunlit Rail Town!';
      this.endBody.textContent =
        'You proved that steam-powered industry and public well-being belong together. Your rail network fuels prosperity while sewers, clinics, clean air, and schools lifted living standards across the valley.';
      this.endSecondary.textContent = 'Keep Building';
      this.endPrimary.textContent = 'Play Again';
    } else {
      this.endKicker.textContent = 'CIVIC CRISIS';
      this.endTitle.textContent = 'Town Overwhelmed by Crisis';
      this.endBody.textContent =
        this.sim.publicHealth <= 0
          ? 'Unchecked cholera outbreaks overwhelmed the town’s workforce and public health. Next time, connect Sewer Pipes to the River Outfalls early and build Clinics near crowded districts!'
          : 'The town treasury ran dry with no active mills supplying income. Wire a Coal Mine to a Textile Mill via Rail Line early to build steady profits.';
      this.endSecondary.textContent = 'Emergency Aid (+£140)';
      this.endPrimary.textContent = 'Restart Town';
    }

    this.endStats.innerHTML = `
      <div class="end-stat"><span>Industrial Output</span><strong>${this.sim.industrialOutput}</strong></div>
      <div class="end-stat"><span>Living Standards</span><strong>${this.sim.livingStandards}%</strong></div>
      <div class="end-stat"><span>Public Health</span><strong>${this.sim.publicHealth}%</strong></div>
      <div class="end-stat"><span>Reforms Enacted</span><strong>${this.sim.enactedReforms.size}/4</strong></div>
    `;

    this.endModal.classList.remove('hidden');
    this.cb.onModalStateChange(true);
  }

  public closeModals(): void {
    this.reformsModal.classList.add('hidden');
    this.goalsModal.classList.add('hidden');
    this.eduModal.classList.add('hidden');
    this.endModal.classList.add('hidden');
    this.activeModal = 'none';
    this.cb.onModalStateChange(false);
  }

  public sync(): void {
    const isTitle = this.sim.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudRoot.classList.toggle('hidden', isTitle);

    if (isTitle) return;

    this.statFunds.textContent = `£${this.sim.funds}`;
    this.statFunds.className = `stat-value mono ${this.sim.funds < 40 ? 'warn' : 'good'}`;

    this.statCoal.textContent = `${this.sim.coal}`;
    this.statOutput.textContent = `${this.sim.industrialOutput}/${GOALS.industrialOutput}`;
    this.statOutput.className = `stat-value mono ${this.sim.industrialOutput >= GOALS.industrialOutput ? 'good' : ''}`;

    this.statLiving.textContent = `${this.sim.livingStandards}%`;
    this.statLiving.className = `stat-value mono ${
      this.sim.livingStandards >= GOALS.livingStandards ? 'good' : this.sim.livingStandards < 45 ? 'warn' : ''
    }`;

    this.statHealth.textContent = `${this.sim.publicHealth}%`;
    this.statHealth.className = `stat-value mono ${
      this.sim.publicHealth >= GOALS.publicHealth ? 'good' : this.sim.publicHealth < 45 ? 'bad' : 'warn'
    }`;

    const air = Math.round(this.sim.airQuality);
    this.statAir.textContent = `${air}%`;
    this.statAir.className = `stat-value mono ${air >= 75 ? 'good' : air < 45 ? 'warn' : ''}`;

    // Tool active highlights
    for (const btn of this.toolButtons) {
      btn.classList.toggle('active', btn.dataset.tool === this.sim.activeTool);
    }

    this.btnSewerView.classList.toggle('active', this.sim.sewerOverlay);
    this.pauseIco.textContent = this.sim.paused ? '▶' : '❚❚';

    // Reform badge & affordable glow
    this.reformBadge.textContent = `${this.sim.enactedReforms.size}/${REFORMS.length}`;
    const anyAffordableReform = REFORMS.some(
      (r) => !this.sim.enactedReforms.has(r.id) && this.sim.funds >= r.cost,
    );
    this.btnReforms.classList.toggle('affordable', anyAffordableReform);

    // Outbreak alert banner
    const choleraDistricts = this.sim.districts.filter((d) => d.status === 'cholera');
    if (choleraDistricts.length > 0) {
      const names = choleraDistricts.map((d) => d.name).join(' & ');
      this.alertText.textContent = `Cholera Outbreak in ${names}! Build a Clinic nearby and connect Sewer Pipes to cure workers.`;
      this.alertBanner.classList.remove('hidden');
    } else {
      this.alertBanner.classList.add('hidden');
    }

    // Interactive Tutorial Banner
    if (!this.sim.tutorialComplete && this.sim.tutorialStep < TUTORIAL_STEPS.length) {
      const step = TUTORIAL_STEPS[this.sim.tutorialStep];
      this.tutorialStepTag.textContent = step.tag;
      this.tutorialTitle.textContent = step.title;
      this.tutorialBody.textContent = step.body;
      this.tutorialBanner.classList.remove('hidden');
    } else {
      this.tutorialBanner.classList.add('hidden');
    }
  }
}
