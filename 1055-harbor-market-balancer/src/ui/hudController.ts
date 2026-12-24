import { AudioManager } from '@pillowfort/web-kit/audio';
import { CONCEPTS, ROUNDS, TUTORIAL_STEPS } from '../data/scenarios';
import { computeEconomics } from '../sim/economics';
import { CurveTab, EconomicsSnapshot, GameScreen, PolicyState, RoundConfig, SaveData } from '../types';
import { renderCurveChart } from './curveChart';

export interface HudCallbacks {
  onPolicyChanged: (policy: PolicyState, snap: EconomicsSnapshot, round: RoundConfig) => void;
  onStartGame: () => void;
  onRoundChanged: (roundIndex: number) => void;
  onPauseChanged: (paused: boolean) => void;
  onSaveProgress: () => void;
}

export class HudController {
  private audio: AudioManager;
  private saveData: SaveData;
  private callbacks: HudCallbacks;

  public screen: GameScreen = 'title';
  public roundIndex = 0;
  public policy: PolicyState = {
    pollutionMode: 'tax',
    pigouvianTax: 0,
    emissionCapPct: 100,
    lighthouseFunding: 0,
    clinicRebate: 0
  };
  public snapshot: EconomicsSnapshot;
  public activeTab: CurveTab = 'smoke';
  public holdTimer = 0;
  public score = 0;

  private conceptQueue: string[] = [];
  private tutorialIndex = -1;
  private chartTime = 0;
  private toastTimeout?: number;
  private lastBalancedSound = false;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay')!;
  private uiRoot = document.getElementById('ui-root')!;
  private btnStart = document.getElementById('btn-start')!;
  private btnTitleMute = document.getElementById('btn-title-mute')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnGlossary = document.getElementById('btn-glossary')!;
  private hudRoundTag = document.getElementById('hud-round-tag')!;
  private hudRoundTitle = document.getElementById('hud-round-title')!;
  private hudGoalLabel = document.getElementById('hud-goal-label')!;
  private hudHoldTimer = document.getElementById('hud-hold-timer')!;
  private hudHoldFill = document.getElementById('hud-hold-fill')!;
  private hudBudget = document.getElementById('hud-budget')!;

  private valWelfare = document.getElementById('val-welfare')!;
  private barWelfare = document.getElementById('bar-welfare')!;
  private valAir = document.getElementById('val-air')!;
  private barAir = document.getElementById('bar-air')!;
  private valSafety = document.getElementById('val-safety')!;
  private barSafety = document.getElementById('bar-safety')!;
  private valHealth = document.getElementById('val-health')!;
  private barHealth = document.getElementById('bar-health')!;
  private metricSafetyWrap = document.getElementById('metric-safety-wrap')!;
  private metricHealthWrap = document.getElementById('metric-health-wrap')!;

  private blockPollution = document.getElementById('block-pollution')!;
  private blockLighthouse = document.getElementById('block-lighthouse')!;
  private blockClinic = document.getElementById('block-clinic')!;
  private pollutionModeSwitch = document.getElementById('pollution-mode-switch')!;
  private btnModeTax = document.getElementById('btn-mode-tax')!;
  private btnModeCap = document.getElementById('btn-mode-cap')!;
  private wrapPigouvian = document.getElementById('wrap-pigouvian')!;
  private wrapCaptrade = document.getElementById('wrap-captrade')!;

  private sliderTax = document.getElementById('slider-tax') as HTMLInputElement;
  private sliderCap = document.getElementById('slider-cap') as HTMLInputElement;
  private sliderLighthouse = document.getElementById('slider-lighthouse') as HTMLInputElement;
  private sliderClinic = document.getElementById('slider-clinic') as HTMLInputElement;

  private lblPollutionVal = document.getElementById('lbl-pollution-val')!;
  private metaTaxRev = document.getElementById('meta-tax-rev')!;
  private metaPermitPrice = document.getElementById('meta-permit-price')!;
  private lblLighthouseVal = document.getElementById('lbl-lighthouse-val')!;
  private descLighthouse = document.getElementById('desc-lighthouse')!;
  private metaLighthouseCost = document.getElementById('meta-lighthouse-cost')!;
  private lblClinicVal = document.getElementById('lbl-clinic-val')!;
  private descClinic = document.getElementById('desc-clinic')!;
  private metaClinicCost = document.getElementById('meta-clinic-cost')!;

  private curveCanvas = document.getElementById('curve-canvas') as HTMLCanvasElement;
  private scaleHint = document.getElementById('scale-hint')!;
  private scaleStatus = document.getElementById('scale-status')!;
  private bottomDock = document.getElementById('bottom-dock')!;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutStepTag = document.getElementById('tut-step-tag')!;
  private tutText = document.getElementById('tut-text')!;
  private btnTutNext = document.getElementById('btn-tut-next')!;
  private btnTutSkip = document.getElementById('btn-tut-skip')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptKicker = document.getElementById('concept-kicker')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptRealworld = document.getElementById('concept-realworld')!;
  private btnConceptOk = document.getElementById('btn-concept-ok')!;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close')!;

  private roundModal = document.getElementById('round-modal')!;
  private roundModalKicker = document.getElementById('round-modal-kicker')!;
  private roundModalTitle = document.getElementById('round-modal-title')!;
  private roundModalBody = document.getElementById('round-modal-body')!;
  private roundModalTakeaway = document.getElementById('round-modal-takeaway')!;
  private btnRoundReplay = document.getElementById('btn-round-replay')!;
  private btnRoundNext = document.getElementById('btn-round-next')!;

  private toastBanner = document.getElementById('toast-banner')!;

  constructor(audio: AudioManager, saveData: SaveData, callbacks: HudCallbacks) {
    this.audio = audio;
    this.saveData = saveData;
    this.callbacks = callbacks;
    this.snapshot = computeEconomics(this.policy, ROUNDS[0]);

    this.bindEvents();
    this.populateGlossary();
    this.syncMuteLabels();
  }

  public getCurrentRound(): RoundConfig {
    return ROUNDS[this.roundIndex] || ROUNDS[0];
  }

  private bindEvents(): void {
    const unlockAndStart = () => {
      this.audio.unlock();
      this.audio.playSfx('click');
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      this.startRound(0, true);
      this.callbacks.onStartGame();
    };

    this.btnStart.addEventListener('click', unlockAndStart);

    const toggleMute = () => {
      this.audio.unlock();
      this.audio.toggleMute();
      this.syncMuteLabels();
      if (!this.audio.isMuted()) {
        this.audio.playSfx('click');
      }
    };
    this.btnTitleMute.addEventListener('click', toggleMute);
    this.btnMute.addEventListener('click', toggleMute);

    // Pollution mode toggle (Tax vs Cap-and-Trade)
    this.btnModeTax.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.policy.pollutionMode = 'tax';
      this.recomputeAndRender();
    });
    this.btnModeCap.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.policy.pollutionMode = 'cap';
      this.recomputeAndRender();
      this.maybeTriggerConcept('cap_and_trade');
    });

    // Policy sliders
    this.sliderTax.addEventListener('input', () => {
      this.policy.pigouvianTax = Number(this.sliderTax.value);
      this.audio.playSfx('slider', { minGapMs: 85 });
      this.setActiveTab('smoke');
      this.recomputeAndRender();
    });

    this.sliderCap.addEventListener('input', () => {
      this.policy.emissionCapPct = Number(this.sliderCap.value);
      this.audio.playSfx('slider', { minGapMs: 85 });
      this.setActiveTab('smoke');
      this.recomputeAndRender();
    });

    this.sliderLighthouse.addEventListener('input', () => {
      this.policy.lighthouseFunding = Number(this.sliderLighthouse.value);
      this.audio.playSfx('slider', { minGapMs: 85 });
      this.setActiveTab('lighthouse');
      this.recomputeAndRender();
    });

    this.sliderClinic.addEventListener('input', () => {
      this.policy.clinicRebate = Number(this.sliderClinic.value);
      this.audio.playSfx('slider', { minGapMs: 85 });
      this.setActiveTab('clinic');
      this.recomputeAndRender();
    });

    // Chart tabs
    document.querySelectorAll<HTMLButtonElement>('.chart-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.curveTab as CurveTab;
        if (tab) {
          this.audio.playSfx('click');
          this.setActiveTab(tab);
        }
      });
    });

    // Mobile drawer tabs
    document.querySelectorAll<HTMLButtonElement>('[data-mobile-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mobileSelect || 'policies';
        this.bottomDock.dataset.mobileTab = mode;
        this.audio.playSfx('click');
      });
    });

    // Tutorial controls
    this.btnTutNext.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.advanceTutorial();
    });
    this.btnTutSkip.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.finishTutorial();
    });

    // Concept modal
    this.btnConceptOk.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.conceptModal.classList.add('hidden');
      this.showNextQueuedConcept();
    });

    // Glossary modal
    this.btnGlossary.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.uiRoot.classList.add('hidden');
      this.glossaryModal.classList.remove('hidden');
      this.callbacks.onPauseChanged(true);
    });
    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.glossaryModal.classList.add('hidden');
      this.uiRoot.classList.remove('hidden');
      this.callbacks.onPauseChanged(false);
    });

    // Keyboard shortcuts so desktop players can nudge active policy sliders smoothly
    window.addEventListener('keydown', (e) => {
      if (this.screen !== 'playing') return;
      const modalOpen =
        !this.conceptModal.classList.contains('hidden') ||
        !this.glossaryModal.classList.contains('hidden');
      if (modalOpen) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          if (!this.conceptModal.classList.contains('hidden')) {
            this.btnConceptOk.click();
          } else if (!this.glossaryModal.classList.contains('hidden')) {
            this.btnGlossaryClose.click();
          }
        }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.nudgeActivePolicy(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.nudgeActivePolicy(-1);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        this.nudgeActivePolicy(2);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        this.nudgeActivePolicy(-2);
      } else if (e.key === '1') {
        this.setActiveTab('smoke');
      } else if (e.key === '2') {
        this.setActiveTab('lighthouse');
      } else if (e.key === '3') {
        this.setActiveTab('clinic');
      }
    });

    // Round Complete modal
    this.btnRoundReplay.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.roundModal.classList.add('hidden');
      this.uiRoot.classList.remove('hidden');
      this.screen = 'playing';
      this.holdTimer = 0;
      this.callbacks.onPauseChanged(false);
    });
    this.btnRoundNext.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.roundModal.classList.add('hidden');
      const next = this.roundIndex + 1;
      if (next < ROUNDS.length) {
        this.startRound(next, false);
      } else {
        // Loop back to Round 1 or keep sandbox playing
        this.startRound(0, false);
      }
    });
  }

  private nudgeActivePolicy(delta: number): void {
    const round = this.getCurrentRound();
    if (this.activeTab === 'lighthouse' && round.unlockLighthouse) {
      this.policy.lighthouseFunding = Math.max(0, Math.min(120, this.policy.lighthouseFunding + delta * 5));
    } else if (this.activeTab === 'clinic' && round.unlockClinic) {
      this.policy.clinicRebate = Math.max(0, Math.min(45, this.policy.clinicRebate + delta * 2));
    } else if (this.policy.pollutionMode === 'cap' && round.unlockCapTrade) {
      this.policy.emissionCapPct = Math.max(20, Math.min(100, this.policy.emissionCapPct - delta * 2));
    } else {
      this.policy.pigouvianTax = Math.max(0, Math.min(50, this.policy.pigouvianTax + delta * 2));
    }
    this.audio.playSfx('slider', { minGapMs: 85 });
    this.syncSliderInputs();
    this.recomputeAndRender();
  }

  public startRound(index: number, showIntroTutorial: boolean): void {
    this.roundIndex = Math.max(0, Math.min(ROUNDS.length - 1, index));
    const round = this.getCurrentRound();
    this.screen = 'playing';
    this.holdTimer = 0;
    this.lastBalancedSound = false;

    // Reset newly unlocked policies to 0 so the player actively fixes the new market failure!
    if (this.roundIndex === 0) {
      this.policy = {
        pollutionMode: 'tax',
        pigouvianTax: 0,
        emissionCapPct: 100,
        lighthouseFunding: 0,
        clinicRebate: 0
      };
    } else if (this.roundIndex === 1) {
      this.policy.lighthouseFunding = 0;
      this.setActiveTab('lighthouse');
    } else if (this.roundIndex === 2) {
      this.policy.clinicRebate = 0;
      this.setActiveTab('clinic');
    } else {
      // Round 4 surge: start partially imbalanced to challenge full balancing
      this.policy.pigouvianTax = Math.min(this.policy.pigouvianTax, 14);
      this.policy.lighthouseFunding = Math.min(this.policy.lighthouseFunding, 45);
      this.policy.clinicRebate = Math.min(this.policy.clinicRebate, 8);
      this.setActiveTab('smoke');
    }

    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.roundModal.classList.add('hidden');

    this.syncSliderInputs();
    this.recomputeAndRender();
    this.callbacks.onRoundChanged(this.roundIndex);
    this.callbacks.onPauseChanged(false);

    // On Round 1 start, lead directly into the live non-blocking interactive tutorial
    // (and trigger the full Concept Wizard on Round 2+ or when switching policy tools).
    this.conceptQueue = [];
    if (this.roundIndex > 0) {
      for (const cid of round.introConceptIds) {
        if (!this.saveData.seenConcepts.includes(cid)) {
          this.conceptQueue.push(cid);
        }
      }
    }

    if (showIntroTutorial && !this.saveData.tutorialDone) {
      this.startTutorial();
    } else {
      this.finishTutorial();
    }

    this.showNextQueuedConcept();
  }

  public setPolicyProgrammatic(partial: Partial<PolicyState>): void {
    this.policy = { ...this.policy, ...partial };
    this.syncSliderInputs();
    this.recomputeAndRender();
  }

  public setActiveTab(tab: CurveTab): void {
    this.activeTab = tab;
    document.querySelectorAll<HTMLButtonElement>('.chart-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.curveTab === tab);
    });
    renderCurveChart(this.curveCanvas, this.activeTab, this.snapshot, this.getCurrentRound(), this.chartTime);
  }

  public showToast(msg: string): void {
    this.toastBanner.textContent = msg;
    this.toastBanner.classList.add('show');
    if (this.toastTimeout) window.clearTimeout(this.toastTimeout);
    this.toastTimeout = window.setTimeout(() => {
      this.toastBanner.classList.remove('show');
    }, 2400);
  }

  public tick(dt: number): void {
    this.chartTime += dt;
    if (this.screen === 'playing') {
      renderCurveChart(this.curveCanvas, this.activeTab, this.snapshot, this.getCurrentRound(), this.chartTime);

      const round = this.getCurrentRound();
      const modalOpen =
        !this.conceptModal.classList.contains('hidden') ||
        !this.glossaryModal.classList.contains('hidden');

      if (!modalOpen) {
        if (this.snapshot.isBalanced) {
          this.holdTimer = Math.min(round.holdDurationSec, this.holdTimer + dt);
          if (!this.lastBalancedSound) {
            this.lastBalancedSound = true;
            this.audio.playSfx('chime');
          }
          if (this.holdTimer >= round.holdDurationSec) {
            this.completeRound();
          }
        } else {
          this.holdTimer = Math.max(0, this.holdTimer - dt * 0.7);
          this.lastBalancedSound = false;
        }
        this.updateHoldBar();
      }
    }
  }

  private completeRound(): void {
    const round = this.getCurrentRound();
    this.screen = this.roundIndex >= ROUNDS.length - 1 ? 'victory' : 'round_clear';
    this.score += Math.round(this.snapshot.welfareScore * 10);
    this.audio.playSfx('clear');
    this.callbacks.onPauseChanged(true);

    // Save best welfare & progress
    const prevBest = this.saveData.bestWelfareByRound[round.id] ?? 0;
    this.saveData.bestWelfareByRound[round.id] = Math.max(prevBest, this.snapshot.welfareScore);
    this.saveData.highestRoundUnlocked = Math.max(
      this.saveData.highestRoundUnlocked,
      Math.min(ROUNDS.length - 1, this.roundIndex + 1)
    );
    this.callbacks.onSaveProgress();

    this.roundModalKicker.textContent =
      this.screen === 'victory' ? 'Master Welfare Architect!' : `${round.tag} Solved!`;
    this.roundModalTitle.textContent =
      this.screen === 'victory'
        ? `Full Harbor Equilibrium (${this.snapshot.welfareScore}% Welfare)`
        : `${round.title} Balanced!`;
    this.roundModalBody.textContent = round.clearSummary;
    this.roundModalTakeaway.textContent = round.clearTakeaway;
    this.btnRoundNext.textContent =
      this.screen === 'victory' ? 'Play Again from Round 1' : `Start Round ${this.roundIndex + 2}`;
    this.roundModal.classList.remove('hidden');
  }

  private syncSliderInputs(): void {
    this.sliderTax.value = String(this.policy.pigouvianTax);
    this.sliderCap.value = String(this.policy.emissionCapPct);
    this.sliderLighthouse.value = String(this.policy.lighthouseFunding);
    this.sliderClinic.value = String(this.policy.clinicRebate);
  }

  private recomputeAndRender(): void {
    const round = this.getCurrentRound();
    this.snapshot = computeEconomics(this.policy, round);

    // Top HUD
    this.hudRoundTag.textContent = round.tag;
    this.hudRoundTitle.textContent = round.title;
    this.hudGoalLabel.textContent = `Goal: ${round.targetWelfare}%+`;

    this.setMetric(this.valWelfare, this.barWelfare, this.snapshot.welfareScore, round.targetWelfare);
    this.setMetric(this.valAir, this.barAir, this.snapshot.airQuality, 80);
    this.setMetric(this.valSafety, this.barSafety, this.snapshot.harborSafety, 80);
    this.setMetric(this.valHealth, this.barHealth, this.snapshot.communityHealth, 80);

    this.metricSafetyWrap.style.opacity = round.unlockLighthouse ? '1' : '0.45';
    this.metricHealthWrap.style.opacity = round.unlockClinic ? '1' : '0.45';

    // Budget chip
    const net = this.snapshot.budgetNet;
    this.hudBudget.textContent = `Budget: ${net >= 0 ? '+' : '-'}$${Math.abs(net)}`;
    this.hudBudget.style.color = net >= 0 ? '#34d399' : '#fbbf24';

    // Policy 1: Smoke (Pigouvian Tax or Cap & Trade)
    this.pollutionModeSwitch.classList.toggle('hidden', !round.unlockCapTrade);
    const isCap = this.policy.pollutionMode === 'cap' && round.unlockCapTrade;
    this.btnModeTax.classList.toggle('active', !isCap);
    this.btnModeCap.classList.toggle('active', isCap);
    this.wrapPigouvian.classList.toggle('hidden', isCap);
    this.wrapCaptrade.classList.toggle('hidden', !isCap);

    this.lblPollutionVal.textContent = isCap
      ? `${this.policy.emissionCapPct}% Cap`
      : `$${this.policy.pigouvianTax} / ton`;
    this.metaTaxRev.textContent = `Rev: +$${this.snapshot.taxRevenue}`;
    this.metaPermitPrice.textContent = `Permit: $${this.snapshot.permitPrice}`;

    // Policy 2: Lighthouse
    this.blockLighthouse.classList.toggle('locked', !round.unlockLighthouse);
    this.lblLighthouseVal.textContent = `${this.policy.lighthouseFunding}% Funded`;
    this.descLighthouse.textContent = round.unlockLighthouse
      ? 'Fund the beacon via shared harbor levy so ships never free-ride or crash.'
      : 'Unlocks in Round 2 — stops free-riding so ships never crash.';
    this.metaLighthouseCost.textContent = `Cost: -$${this.snapshot.lighthouseCost}`;

    // Policy 3: Clinic
    this.blockClinic.classList.toggle('locked', !round.unlockClinic);
    this.lblClinicVal.textContent = `$${this.policy.clinicRebate} rebate`;
    this.descClinic.textContent = round.unlockClinic
      ? 'Cash rebates encourage vaccines & classes, spreading herd benefits to neighbors.'
      : 'Unlocks in Round 3 — cash rebates boost vaccines & education.';
    this.metaClinicCost.textContent = `Cost: -$${this.snapshot.clinicCost}`;

    // Scale status
    if (this.snapshot.isBalanced) {
      this.scaleStatus.textContent = 'Equilibrium Reached!';
      this.scaleStatus.style.color = '#34d399';
      this.scaleHint.textContent = 'Private & Social curves aligned';
    } else if (this.snapshot.balanceTilt > 0.15) {
      this.scaleStatus.textContent = 'Too Much Smoke';
      this.scaleStatus.style.color = '#fb7185';
      this.scaleHint.textContent = 'Raise Pollution Fee or tighten Cap';
    } else {
      this.scaleStatus.textContent = 'Under-Provided';
      this.scaleStatus.style.color = '#fbbf24';
      this.scaleHint.textContent = round.unlockClinic
        ? 'Check Lighthouse funding or Clinic rebate'
        : round.unlockLighthouse
        ? 'Fund the Lighthouse or ease over-taxing'
        : 'Tax is too high — ease it slightly';
    }

    this.updateHoldBar();
    renderCurveChart(this.curveCanvas, this.activeTab, this.snapshot, round, this.chartTime);
    this.callbacks.onPolicyChanged(this.policy, this.snapshot, round);
  }

  private setMetric(valEl: HTMLElement, barEl: HTMLElement, value: number, goodThresh: number): void {
    valEl.textContent = `${value}%`;
    barEl.style.width = `${value}%`;
    const color = value >= goodThresh ? '#34d399' : value >= 60 ? '#fbbf24' : '#fb7185';
    valEl.style.color = color;
    barEl.style.backgroundColor = color;
  }

  private updateHoldBar(): void {
    const round = this.getCurrentRound();
    const pct = Math.min(100, (this.holdTimer / round.holdDurationSec) * 100);
    this.hudHoldTimer.textContent = `${this.holdTimer.toFixed(1)} / ${round.holdDurationSec.toFixed(1)}s`;
    this.hudHoldFill.style.width = `${pct}%`;
  }

  private startTutorial(): void {
    this.tutorialIndex = 0;
    this.renderTutorialStep();
  }

  private advanceTutorial(): void {
    this.tutorialIndex += 1;
    if (this.tutorialIndex >= TUTORIAL_STEPS.length) {
      this.finishTutorial();
    } else {
      this.renderTutorialStep();
    }
  }

  private renderTutorialStep(): void {
    this.clearHighlights();
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    if (!step) {
      this.finishTutorial();
      return;
    }
    this.tutorialBanner.classList.remove('hidden');
    this.tutStepTag.textContent = step.tag;
    this.tutText.textContent = step.text;
    this.btnTutNext.textContent = this.tutorialIndex === TUTORIAL_STEPS.length - 1 ? 'Done' : 'Next';
    if (step.highlightElementId) {
      document.getElementById(step.highlightElementId)?.classList.add('highlight-pulse');
    }
  }

  private finishTutorial(): void {
    this.clearHighlights();
    this.tutorialBanner.classList.add('hidden');
    this.tutorialIndex = -1;
    if (!this.saveData.tutorialDone) {
      this.saveData.tutorialDone = true;
      this.callbacks.onSaveProgress();
    }
  }

  private clearHighlights(): void {
    document.querySelectorAll('.highlight-pulse').forEach((el) => el.classList.remove('highlight-pulse'));
  }

  private maybeTriggerConcept(conceptId: string): void {
    if (this.saveData.seenConcepts.includes(conceptId)) return;
    this.conceptQueue.push(conceptId);
    if (this.conceptModal.classList.contains('hidden')) {
      this.showNextQueuedConcept();
    }
  }

  private showNextQueuedConcept(): void {
    const nextId = this.conceptQueue.shift();
    if (!nextId) {
      this.uiRoot.classList.remove('hidden');
      this.callbacks.onPauseChanged(false);
      return;
    }
    const card = CONCEPTS[nextId];
    if (!card) return;
    if (!this.saveData.seenConcepts.includes(nextId)) {
      this.saveData.seenConcepts.push(nextId);
      this.callbacks.onSaveProgress();
    }
    this.conceptKicker.textContent = card.kicker;
    this.conceptTitle.textContent = card.title;
    this.conceptBody.textContent = card.body;
    this.conceptRealworld.textContent = card.realWorld;
    this.uiRoot.classList.add('hidden');
    this.conceptModal.classList.remove('hidden');
    this.callbacks.onPauseChanged(true);
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    Object.values(CONCEPTS).forEach((c) => {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `<h3>${c.title}</h3><p>${c.body}</p>`;
      this.glossaryList.appendChild(div);
    });
  }

  private syncMuteLabels(): void {
    const muted = this.audio.isMuted();
    this.btnTitleMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
    this.btnMute.textContent = muted ? 'Muted' : 'SFX';
  }
}
