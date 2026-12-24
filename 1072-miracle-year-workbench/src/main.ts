import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { AudioController } from './audio';
import { PAPER_ORDER, PAPERS, TUTORIAL_CARDS, VICTORY_CARD } from './content';
import { BrownianExperiment } from './experiments/brownian';
import { MassEnergyExperiment } from './experiments/massEnergy';
import { PhotoelectricExperiment } from './experiments/photoelectric';
import { RelativityExperiment } from './experiments/relativity';
import {
  DeskToolsState,
  DialogueCard,
  ExperimentContext,
  ExperimentId,
  ExperimentModule,
  LoadedAssets,
  SaveData,
  SubScreen,
} from './types';
import { WorkbenchRenderer } from './workbench';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completed: {
    photoelectric: false,
    brownian: false,
    relativity: false,
    mass_energy: false,
  },
  tutorialDone: false,
  score: 0,
};

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

class MiracleYearGame {
  private canvas: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private audio = new AudioController();
  private workbench = new WorkbenchRenderer();

  private assets: LoadedAssets = {
    bgOffice: null,
    clerkPortrait: null,
    pocketWatch: null,
    brassCompass: null,
    waxStamp: null,
  };

  private experiments: Record<ExperimentId, ExperimentModule> = {
    photoelectric: new PhotoelectricExperiment(),
    brownian: new BrownianExperiment(),
    relativity: new RelativityExperiment(),
    mass_energy: new MassEnergyExperiment(),
  };

  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private subScreen: SubScreen = 'title';
  private activeExperiment: ExperimentId | null = null;
  private tutorialStep = 0;
  private paused = false;

  private tools: DeskToolsState = {
    watchActive: true,
    compassActive: false,
    watchTimeSec: 0,
    lastTickSecond: 0,
  };

  private width = window.innerWidth;
  private height = window.innerHeight;
  private dpr = Math.min(window.devicePixelRatio || 1, 2);

  // DOM elements
  private uiLayer = document.getElementById('ui-layer') as HTMLDivElement;
  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private btnBackDesk = document.getElementById('btn-back-desk') as HTMLButtonElement;
  private hudModeTitle = document.getElementById('hud-mode-title') as HTMLSpanElement;
  private hudProgressText = document.getElementById('hud-progress-text') as HTMLSpanElement;
  private sealDotsEl = document.getElementById('seal-dots') as HTMLDivElement;
  private btnToolWatch = document.getElementById('btn-tool-watch') as HTMLButtonElement;
  private btnToolCompass = document.getElementById('btn-tool-compass') as HTMLButtonElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private objectiveBar = document.getElementById('objective-bar') as HTMLDivElement;
  private dockPanel = document.getElementById('dock-panel') as HTMLDivElement;

  private dialogueModal = document.getElementById('dialogue-modal') as HTMLDivElement;
  private dialogueSpeaker = document.getElementById('dialogue-speaker') as HTMLDivElement;
  private dialogueTitle = document.getElementById('dialogue-title') as HTMLHeadingElement;
  private dialogueBody = document.getElementById('dialogue-body') as HTMLParagraphElement;
  private dialogueVocab = document.getElementById('dialogue-vocab') as HTMLDivElement;
  private dialogueStepHint = document.getElementById('dialogue-step-hint') as HTMLSpanElement;
  private btnDialogueNext = document.getElementById('btn-dialogue-next') as HTMLButtonElement;

  private stampModal = document.getElementById('stamp-modal') as HTMLDivElement;
  private stampTitle = document.getElementById('stamp-title') as HTMLHeadingElement;
  private stampSummary = document.getElementById('stamp-summary') as HTMLParagraphElement;
  private btnStampWorkbench = document.getElementById('btn-stamp-workbench') as HTMLButtonElement;
  private btnStampNext = document.getElementById('btn-stamp-next') as HTMLButtonElement;

  private onDialogueDone: (() => void) | null = null;
  private dialogueOpen = false;
  private stampOpen = false;
  private lastRafTime = 0;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.g = ctx;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.bindUI();
    this.bindCanvasEvents();
    this.registerWindowHandle();
  }

  async boot(): Promise<void> {
    // Load fonts, assets, audio, and saved progress in parallel
    await Promise.all([
      document.fonts?.ready?.catch(() => undefined),
      this.loadAssets(),
      this.audio.initAndPreload(),
      this.hydrateSave(),
    ]);

    this.syncProgressHUD();
    this.syncToolButtons();
    this.syncMuteButton();
    this.renderWorkbenchDock();
    this.syncUiLayerVisibility();

    registerAutoSave(() => ({ miracle_year_save: this.save }), { intervalMs: 10000 });

    this.lastRafTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  private syncUiLayerVisibility(): void {
    const blocked = this.subScreen === 'title' || this.dialogueOpen || this.stampOpen;
    this.uiLayer.style.display = blocked ? 'none' : 'flex';
  }

  private async loadAssets(): Promise<void> {
    const [bg, clerk, watch, compass, stamp] = await Promise.all([
      loadImage('assets/backgrounds/office_workbench.png'),
      loadImage('assets/sprites/clerk_portrait.png'),
      loadImage('assets/sprites/pocket_watch.png'),
      loadImage('assets/sprites/brass_compass.png'),
      loadImage('assets/sprites/wax_stamp.png'),
    ]);
    this.assets = {
      bgOffice: bg,
      clerkPortrait: clerk,
      pocketWatch: watch,
      brassCompass: compass,
      waxStamp: stamp,
    };
  }

  private async hydrateSave(): Promise<void> {
    const loaded = await loadState<Partial<SaveData>>('miracle_year_save', DEFAULT_SAVE);
    const comp = loaded?.completed ?? DEFAULT_SAVE.completed;
    this.save = {
      schemaVersion: 1,
      completed: {
        photoelectric: Boolean(comp.photoelectric),
        brownian: Boolean(comp.brownian),
        relativity: Boolean(comp.relativity),
        mass_energy: Boolean(comp.mass_energy),
      },
      tutorialDone: Boolean(loaded?.tutorialDone),
      score: Number.isFinite(loaded?.score) ? Number(loaded?.score) : 0,
    };
  }

  private persistSave(): void {
    void saveState('miracle_year_save', this.save);
  }

  private resize(): void {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private bindUI(): void {
    const startFromTitle = () => {
      if (this.subScreen !== 'title') return;
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.titleOverlay.style.display = 'none';
      this.subScreen = 'workbench';
      this.renderWorkbenchDock();
      this.syncProgressHUD();

      if (!this.save.tutorialDone) {
        this.tutorialStep = 0;
        this.showTutorialStep(0);
      }
      this.syncUiLayerVisibility();
    };

    this.btnStart.addEventListener('click', startFromTitle);

    this.btnBackDesk.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.returnToWorkbench();
    });

    this.btnToolWatch.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('tick');
      this.tools.watchActive = !this.tools.watchActive;
      this.syncToolButtons();
    });

    this.btnToolCompass.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.tools.compassActive = !this.tools.compassActive;
      this.syncToolButtons();
    });

    this.btnGuide.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('chalk');
      if (this.activeExperiment) {
        this.showDialogue(PAPERS[this.activeExperiment].introCard);
      } else {
        this.showTutorialStep(0);
      }
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncMuteButton();
    });

    this.btnDialogueNext.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.closeDialogue();
    });

    this.btnStampWorkbench.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.stampModal.style.display = 'none';
      this.stampOpen = false;
      this.returnToWorkbench();
      this.syncUiLayerVisibility();
    });

    this.btnStampNext.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.stampModal.style.display = 'none';
      this.stampOpen = false;
      const nextUnfinished = PAPER_ORDER.find((id) => !this.save.completed[id]);
      if (nextUnfinished) {
        this.startExperiment(nextUnfinished);
      } else {
        this.returnToWorkbench();
        this.showDialogue(VICTORY_CARD);
      }
      this.syncUiLayerVisibility();
    });

    // Keyboard shortcuts (Escape returns to workbench or closes modal, Enter advances dialogue)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (this.subScreen === 'title') {
          e.preventDefault();
          startFromTitle();
        } else if (this.dialogueOpen) {
          e.preventDefault();
          this.closeDialogue();
        }
      } else if (e.key === 'Escape') {
        if (this.dialogueOpen) {
          this.closeDialogue();
        } else if (this.activeExperiment) {
          this.returnToWorkbench();
        }
      }
    });
  }

  private bindCanvasEvents(): void {
    const getPos = (ev: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
    };

    this.canvas.addEventListener('pointerdown', (ev) => {
      this.audio.unlockAndStartBgm();
      if (this.dialogueOpen || this.stampOpen || this.subScreen === 'title') return;
      const pos = getPos(ev);

      if (this.subScreen === 'workbench') {
        const hit = this.workbench.setHover(pos.x, pos.y);
        if (hit) {
          this.audio.playSfx('chalk');
          this.startExperiment(hit);
        }
      } else if (this.subScreen === 'experiment' && this.activeExperiment) {
        this.experiments[this.activeExperiment].onPointerDown(pos.x, pos.y, this.makeExpContext());
      }
    });

    this.canvas.addEventListener('pointermove', (ev) => {
      const pos = getPos(ev);
      if (this.subScreen === 'workbench') {
        const hit = this.workbench.setHover(pos.x, pos.y);
        this.canvas.style.cursor = hit ? 'pointer' : 'default';
      } else if (this.subScreen === 'experiment' && this.activeExperiment) {
        this.canvas.style.cursor = 'crosshair';
        this.experiments[this.activeExperiment].onPointerMove(pos.x, pos.y, this.makeExpContext());
      }
    });

    this.canvas.addEventListener('pointerup', () => {
      if (this.subScreen === 'experiment' && this.activeExperiment) {
        this.experiments[this.activeExperiment].onPointerUp();
      }
    });
  }

  private showTutorialStep(idx: number): void {
    const card = TUTORIAL_CARDS[idx];
    if (!card) {
      this.save.tutorialDone = true;
      this.persistSave();
      return;
    }
    this.tutorialStep = idx + 1;
    this.showDialogue(card, () => {
      if (idx + 1 < TUTORIAL_CARDS.length) {
        this.showTutorialStep(idx + 1);
      } else {
        this.save.tutorialDone = true;
        this.persistSave();
      }
    });
  }

  private showDialogue(card: DialogueCard, onDone?: () => void): void {
    this.dialogueSpeaker.textContent = card.speaker;
    this.dialogueTitle.textContent = card.title;
    this.dialogueBody.textContent = card.body;
    this.dialogueStepHint.textContent = card.stepHint ?? '';
    this.btnDialogueNext.textContent = card.actionLabel || 'Got It';

    this.dialogueVocab.innerHTML = '';
    for (const v of card.vocab) {
      const item = document.createElement('div');
      item.className = 'vocab-item';
      item.innerHTML = `<span class="vocab-term">${v.term}:</span> ${v.definition}`;
      this.dialogueVocab.appendChild(item);
    }

    this.onDialogueDone = onDone ?? null;
    this.dialogueOpen = true;
    this.dialogueModal.style.display = 'flex';
    this.syncUiLayerVisibility();
  }

  private closeDialogue(): void {
    this.dialogueModal.style.display = 'none';
    this.dialogueOpen = false;
    this.syncUiLayerVisibility();
    const cb = this.onDialogueDone;
    this.onDialogueDone = null;
    if (cb) cb();
  }

  private makeExpContext(): ExperimentContext {
    return {
      width: this.width,
      height: this.height,
      boardRect: this.workbench.computeBoardRect(this.width, this.height),
      tools: this.tools,
      playSfx: (name, opts) => this.audio.playSfx(name, opts),
      showDialogue: (card, onDone) => this.showDialogue(card, onDone),
      onObjectiveChange: () => this.renderObjectiveBar(),
      onComplete: () => this.handleExperimentComplete(),
      assets: this.assets,
    };
  }

  public startExperiment(id: ExperimentId): void {
    if (this.activeExperiment) {
      this.experiments[this.activeExperiment].leave();
    }
    this.activeExperiment = id;
    this.subScreen = 'experiment';
    this.btnBackDesk.style.display = 'inline-flex';
    this.hudModeTitle.textContent = PAPERS[id].fullTitle;

    const exp = this.experiments[id];
    exp.enter(this.makeExpContext(), this.dockPanel);
    this.renderObjectiveBar();
    this.syncToolButtons();

    // Automatically trigger friendly K-12 explanation dialogue introducing this paper's concept
    this.showDialogue(PAPERS[id].introCard);
  }

  public returnToWorkbench(): void {
    if (this.activeExperiment) {
      this.experiments[this.activeExperiment].leave();
      this.activeExperiment = null;
    }
    this.subScreen = 'workbench';
    this.btnBackDesk.style.display = 'none';
    this.hudModeTitle.textContent = '1905 Bern Workbench';
    this.objectiveBar.style.display = 'none';
    this.renderWorkbenchDock();
    this.syncProgressHUD();
    this.syncUiLayerVisibility();
  }

  private handleExperimentComplete(): void {
    if (!this.activeExperiment) return;
    const id = this.activeExperiment;
    const wasAlreadyDone = this.save.completed[id];
    this.save.completed[id] = true;
    const doneCount = this.getCompletedCount();
    this.save.score = Math.max(this.save.score, doneCount * 250);
    if (!wasAlreadyDone) {
      this.persistSave();
    }
    this.syncProgressHUD();

    // Satisfying wax stamp thud + golden completion chime!
    this.audio.playSfx('stamp', { volume: 0.9 });
    setTimeout(() => this.audio.playSfx('complete', { volume: 0.8 }), 220);

    const meta = PAPERS[id];
    this.stampTitle.textContent = `${meta.fullTitle} — Stamped!`;
    this.stampSummary.textContent = meta.completionSummary;

    const remaining = PAPER_ORDER.find((p) => !this.save.completed[p]);
    this.btnStampNext.textContent = remaining ? `Next: ${PAPERS[remaining].shortTitle} →` : 'View Miracle Year Award ★';

    this.stampOpen = true;
    this.stampModal.style.display = 'flex';
    this.syncUiLayerVisibility();
  }

  private renderWorkbenchDock(): void {
    this.dockPanel.innerHTML = '';
    for (const id of PAPER_ORDER) {
      const meta = PAPERS[id];
      const done = this.save.completed[id];
      const btn = document.createElement('button');
      btn.className = 'paper-dock-btn' + (done ? ' completed' : '');
      btn.innerHTML = `
        <span class="paper-num">${done ? '★' : meta.roman}</span>
        <span class="paper-btn-text">
          <span class="paper-btn-title">${meta.shortTitle}</span>
          <span class="paper-btn-sub">${meta.formula}${done ? ' • Stamped' : ''}</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('chalk');
        this.startExperiment(id);
      });
      this.dockPanel.appendChild(btn);
    }
  }

  private renderObjectiveBar(): void {
    if (!this.activeExperiment) {
      this.objectiveBar.style.display = 'none';
      return;
    }
    const steps = this.experiments[this.activeExperiment].getObjectives();
    this.objectiveBar.innerHTML = '';
    steps.forEach((s) => {
      const span = document.createElement('span');
      span.className = 'obj-step' + (s.done ? ' done' : '');
      span.textContent = s.label;
      this.objectiveBar.appendChild(span);
    });
    this.objectiveBar.style.display = 'flex';
  }

  private getCompletedCount(): number {
    return PAPER_ORDER.filter((id) => this.save.completed[id]).length;
  }

  private syncProgressHUD(): void {
    const count = this.getCompletedCount();
    this.hudProgressText.textContent = `${count}/4`;
    const dots = this.sealDotsEl.querySelectorAll<HTMLElement>('.seal-dot');
    dots.forEach((dot) => {
      const paper = dot.dataset.paper as ExperimentId | undefined;
      if (paper) {
        dot.classList.toggle('stamped', Boolean(this.save.completed[paper]));
      }
    });
  }

  private syncToolButtons(): void {
    this.btnToolWatch.classList.toggle('active', this.tools.watchActive);
    this.btnToolCompass.classList.toggle('active', this.tools.compassActive);
  }

  private syncMuteButton(): void {
    this.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  public step(dt: number): void {
    this.workbench.update(dt);

    if (this.tools.watchActive && this.subScreen !== 'title' && !this.dialogueOpen && !this.stampOpen) {
      this.tools.watchTimeSec += dt;
      const wholeSec = Math.floor(this.tools.watchTimeSec);
      if (wholeSec > this.tools.lastTickSecond) {
        this.tools.lastTickSecond = wholeSec;
        // Soft ambient pocket watch tick only when not in relativity (relativity has its own dual light-clock ticks)
        if (this.activeExperiment !== 'relativity') {
          this.audio.playSfx('tick', { volume: 0.16 });
        }
      }
    }

    if (this.subScreen === 'experiment' && this.activeExperiment && !this.dialogueOpen && !this.stampOpen) {
      this.experiments[this.activeExperiment].update(dt, this.makeExpContext());
    }
  }

  private render(): void {
    this.g.clearRect(0, 0, this.width, this.height);
    const inExp = this.subScreen === 'experiment' && Boolean(this.activeExperiment);
    const board = this.workbench.renderBackdrop(this.g, this.width, this.height, this.assets, inExp);

    if (inExp && this.activeExperiment) {
      const ctx = this.makeExpContext();
      this.experiments[this.activeExperiment].render(this.g, ctx);
      this.workbench.renderActiveToolsOverlay(this.g, board, this.assets, this.tools);
    } else {
      this.workbench.renderWorkbenchHub(this.g, board, this.save.completed, this.assets, this.tools);
    }
  }

  private loop(now: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastRafTime) / 1000));
    this.lastRafTime = now;

    if (!this.paused) {
      this.step(dt);
    }
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        const expDebug = self.activeExperiment
          ? self.experiments[self.activeExperiment].getDebugState()
          : undefined;
        const screen: 'title' | 'playing' | 'gameover' =
          self.subScreen === 'title' ? 'title' : 'playing';
        return {
          screen,
          subScreen: self.subScreen,
          score: self.save.score,
          lives: 4,
          completedCount: self.getCompletedCount(),
          completed: { ...self.save.completed },
          activeExperiment: self.activeExperiment,
          tutorialStep: self.tutorialStep,
          dialogueOpen: self.dialogueOpen,
          stampOpen: self.stampOpen,
          watchActive: self.tools.watchActive,
          compassActive: self.tools.compassActive,
          player: { name: 'Lukas Halden', x: Math.round(self.width * 0.5), y: Math.round(self.height * 0.5) },
          experimentDebug: expDebug,
        };
      },
      sim(seconds: number) {
        const stepSize = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / stepSize));
        for (let i = 0; i < steps; i++) {
          self.step(stepSize);
        }
        self.render();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startExperiment(id: ExperimentId) {
        if (self.subScreen === 'title') {
          self.titleOverlay.style.display = 'none';
          self.subScreen = 'workbench';
        }
        self.closeDialogue();
        self.startExperiment(id);
      },
      returnToWorkbench() {
        self.closeDialogue();
        self.stampModal.style.display = 'none';
        self.stampOpen = false;
        self.returnToWorkbench();
      },
      dismissModal() {
        if (self.dialogueOpen) self.closeDialogue();
        if (self.stampOpen) {
          self.stampModal.style.display = 'none';
          self.stampOpen = false;
        }
      },
    };
  }
}

const game = new MiracleYearGame();
void game.boot();
