import { ACTS, CONCEPT_CARDS, GLOSSARY_ORDER } from '../data/curriculum';
import { evaluateAcoustics } from '../systems/acoustics';
import type { AudioSystem } from '../systems/audio';
import type { AmphitheaterScene } from '../scenes/AmphitheaterScene';
import type {
  AcousticParams,
  AcousticResult,
  ConceptCard,
  DialogueChoice,
  GameStateSnapshot,
  ScreenMode,
  TutorialStep
} from '../types';

export class HudController {
  private readonly scene: AmphitheaterScene;
  private readonly audio: AudioSystem;

  private screen: ScreenMode = 'title';
  private tutorialStep: TutorialStep = 1;
  private firstRowPlaced = false;
  private actIndex = 0;
  private actsCompleted = 0;
  private score = 0;
  private params: AcousticParams = { ...ACTS[0].initialParams };
  private lastResult: AcousticResult | null = null;
  private shownConcepts = new Set<string>();
  private activeConceptId: string | null = null;
  private pendingConceptQueue: string[] = [];
  private selectedChoice: DialogueChoice | null = null;
  private toastTimeout: number | null = null;

  // DOM Elements
  private readonly titleScreen = document.getElementById('title-screen')!;
  private readonly uiOverlay = document.getElementById('ui-overlay')!;
  private readonly hudAct = document.getElementById('hud-act')!;
  private readonly hudClarity = document.getElementById('hud-clarity')!;
  private readonly hudClarityBar = document.getElementById('hud-clarity-bar')!;
  private readonly hudSpectators = document.getElementById('hud-spectators')!;
  private readonly btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private readonly btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private readonly btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private readonly tutorialBanner = document.getElementById('tutorial-banner')!;
  private readonly tutorialBadge = document.getElementById('tutorial-badge')!;
  private readonly tutorialText = document.getElementById('tutorial-text')!;
  private readonly btnTutorialAction = document.getElementById('btn-tutorial-action') as HTMLButtonElement;

  private readonly sliderSlope = document.getElementById('slider-slope') as HTMLInputElement;
  private readonly sliderHeight = document.getElementById('slider-height') as HTMLInputElement;
  private readonly sliderSpacing = document.getElementById('slider-spacing') as HTMLInputElement;
  private readonly valSlope = document.getElementById('val-slope')!;
  private readonly valHeight = document.getElementById('val-height')!;
  private readonly valSpacing = document.getElementById('val-spacing')!;
  private readonly btnTestWhisper = document.getElementById('btn-test-whisper') as HTMLButtonElement;
  private readonly btnStageScene = document.getElementById('btn-stage-scene') as HTMLButtonElement;

  private readonly statusToast = document.getElementById('status-toast')!;

  private readonly conceptModal = document.getElementById('concept-modal')!;
  private readonly conceptMask = document.getElementById('concept-mask') as HTMLImageElement;
  private readonly conceptTag = document.getElementById('concept-tag')!;
  private readonly conceptTitle = document.getElementById('concept-title')!;
  private readonly conceptPronounce = document.getElementById('concept-pronounce')!;
  private readonly conceptBody = document.getElementById('concept-body')!;
  private readonly conceptRealWorld = document.getElementById('concept-realworld')!;
  private readonly btnConceptClose = document.getElementById('btn-concept-close') as HTMLButtonElement;

  private readonly stageModal = document.getElementById('stage-modal')!;
  private readonly stageMask = document.getElementById('stage-mask') as HTMLImageElement;
  private readonly stageActTag = document.getElementById('stage-act-tag')!;
  private readonly stageTitle = document.getElementById('stage-title')!;
  private readonly stageChorusQuote = document.getElementById('stage-chorus-quote')!;
  private readonly stageChoices = document.getElementById('stage-choices')!;
  private readonly stageFeedback = document.getElementById('stage-feedback')!;
  private readonly btnStageCancel = document.getElementById('btn-stage-cancel') as HTMLButtonElement;
  private readonly btnStagePerform = document.getElementById('btn-stage-perform') as HTMLButtonElement;

  private readonly glossaryModal = document.getElementById('glossary-modal')!;
  private readonly glossaryList = document.getElementById('glossary-list')!;
  private readonly btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  private readonly finaleModal = document.getElementById('finale-modal')!;
  private readonly finaleSummary = document.getElementById('finale-summary')!;
  private readonly btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  private readonly isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

  constructor(scene: AmphitheaterScene, audio: AudioSystem) {
    this.scene = scene;
    this.audio = audio;

    this.bindEvents();
    this.populateGlossary();
    this.syncSlidersFromParams();
    this.syncSceneAndHud();
    this.updateMuteLabel();
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      tutorialStep: this.tutorialStep,
      firstRowPlaced: this.firstRowPlaced,
      actIndex: this.actIndex,
      actsCompleted: this.actsCompleted,
      params: { ...this.params },
      lastResult: this.lastResult ? { ...this.lastResult } : null,
      activeConceptId: this.activeConceptId,
      player: {
        role: 'Epidaurus Dramaturg & Architect',
        clarityPct: this.lastResult ? this.lastResult.clarityPct : 0,
        spectatorsHearing: this.lastResult ? this.lastResult.spectatorsHearing : 0
      }
    };
  }

  public placeFirstRow(): void {
    if (this.firstRowPlaced) return;
    this.firstRowPlaced = true;
    this.audio.playStone();
    this.score += 100;

    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
    }

    this.syncSceneAndHud();
    this.showToast('Limestone tiers placed! Now test a whispered line from the orchestra.', 'good');
  }

  public setAcoustics(partial: Partial<AcousticParams>): void {
    if (typeof partial.slopeDeg === 'number') this.params.slopeDeg = partial.slopeDeg;
    if (typeof partial.stepHeightCm === 'number') this.params.stepHeightCm = partial.stepHeightCm;
    if (typeof partial.rowSpacingCm === 'number') this.params.rowSpacingCm = partial.rowSpacingCm;
    this.syncSlidersFromParams();
    this.syncSceneAndHud();
  }

  public testWhisper(): AcousticResult {
    const act = ACTS[this.actIndex];
    const result = evaluateAcoustics(this.params, act, this.firstRowPlaced);
    this.lastResult = result;

    this.audio.playWhisper();
    this.scene.triggerSoundWave(
      result,
      result.isSuccess
        ? '"Hear me, citizens of Epidaurus..."'
        : '"Hear me—[muffled echo]..."'
    );

    if (result.isSuccess) {
      window.setTimeout(() => this.audio.playApplause(), 220);
      this.showToast(
        `${result.clarityPct}% Clarity! ${result.spectatorsHearing.toLocaleString()} spectators hear the whisper cleanly.`,
        'good'
      );
    } else {
      window.setTimeout(() => this.audio.playBadEcho(), 180);
      this.showToast(`Dissonant Echoes (${result.clarityPct}%): ${result.diagnosis}`, 'bad');
    }

    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this.queueConcept('acoustics');
      this.flushConceptQueue();
    } else if (this.tutorialStep === 3 && result.isSuccess) {
      this.tutorialStep = 'done';
      this.score += 200;
      this.queueConcept('chorus');
      this.queueConcept(act.conceptId);
      this.flushConceptQueue();
    }

    this.syncSceneAndHud();
    return result;
  }

  public dismissModal(): void {
    this.closeConceptModal();
    this.stageModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.startGame());

    this.scene.eventsBus.on('scene-ready', () => {
      this.syncSceneAndHud();
    });

    this.scene.eventsBus.on('request-place-first-row', () => {
      if (this.screen === 'playing') {
        this.placeFirstRow();
      }
    });

    this.btnTutorialAction.addEventListener('click', () => {
      this.audio.playUi();
      if (this.tutorialStep === 1) {
        this.placeFirstRow();
      } else if (this.tutorialStep === 2) {
        this.testWhisper();
      } else if (this.tutorialStep === 3) {
        // Helpful quick-hint nudge toward Epidaurus sweet spot
        this.setAcoustics({ slopeDeg: 26, stepHeightCm: 38, rowSpacingCm: 80 });
        this.testWhisper();
      }
    });

    const onSliderChange = () => {
      this.params.slopeDeg = Number(this.sliderSlope.value);
      this.params.stepHeightCm = Number(this.sliderHeight.value);
      this.params.rowSpacingCm = Number(this.sliderSpacing.value);
      this.audio.playStone();
      this.syncSlidersFromParams();
      this.syncSceneAndHud();
    };

    this.sliderSlope.addEventListener('input', onSliderChange);
    this.sliderHeight.addEventListener('input', onSliderChange);
    this.sliderSpacing.addEventListener('input', onSliderChange);

    this.btnTestWhisper.addEventListener('click', () => {
      this.testWhisper();
    });

    this.btnStageScene.addEventListener('click', () => {
      this.audio.playUi();
      this.openStageModal();
    });

    this.btnConceptClose.addEventListener('click', () => {
      this.audio.playUi();
      this.closeConceptModal();
    });

    this.btnStageCancel.addEventListener('click', () => {
      this.audio.playUi();
      this.stageModal.classList.add('hidden');
    });

    this.btnStagePerform.addEventListener('click', () => {
      this.performStagedScene();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.playUi();
      this.glossaryModal.classList.remove('hidden');
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.playUi();
      this.glossaryModal.classList.add('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.audio.playUi();
      this.resetGame();
    });
  }

  private startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUi();
    this.screen = 'playing';
    this.titleScreen.classList.add('hidden');
    this.uiOverlay.classList.remove('hidden');
    this.syncSceneAndHud();
  }

  private resetGame(): void {
    this.finaleModal.classList.add('hidden');
    this.screen = 'playing';
    this.tutorialStep = 'done';
    this.firstRowPlaced = true;
    this.actIndex = 0;
    this.actsCompleted = 0;
    this.score = 0;
    this.params = { ...ACTS[0].initialParams };
    this.lastResult = null;
    this.syncSlidersFromParams();
    this.syncSceneAndHud();
    this.showToast('New festival begun! Tune Act I acoustics and stage Archon Lykos’s tragedy.', 'good');
  }

  private openStageModal(): void {
    const act = ACTS[this.actIndex];
    const check = evaluateAcoustics(this.params, act, this.firstRowPlaced);
    this.lastResult = check;
    this.syncSceneAndHud();

    if (!this.firstRowPlaced) {
      this.showToast('Place the limestone tiers first before staging the scene!', 'bad');
      return;
    }

    if (!check.isSuccess) {
      this.audio.playBadEcho();
      this.scene.triggerSoundWave(check, '"[Echoes drown the stage...]"');
      this.showToast(
        `Need ${act.minClarityPct}% Clarity to stage ${act.shortLabel} (currently ${check.clarityPct}%). ${check.diagnosis}`,
        'bad'
      );
      return;
    }

    // Ensure the player has seen this Act's Aristotelian term card
    if (!this.shownConcepts.has(act.conceptId)) {
      this.queueConcept(act.conceptId);
      this.flushConceptQueue();
      return;
    }

    this.selectedChoice = null;
    this.btnStagePerform.disabled = true;
    this.stageFeedback.classList.add('hidden');
    this.stageMask.src = `assets/sprites/mask_${act.maskIndex}.png`;
    this.stageActTag.textContent = act.shortLabel;
    this.stageTitle.textContent = act.title;
    this.stageChorusQuote.textContent = act.chorusPrompt;

    this.stageChoices.innerHTML = '';
    for (const choice of act.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.innerHTML = `
        <span class="choice-label">${choice.label}</span>
        <span class="choice-line">${choice.line}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.playUi();
        this.selectDialogueChoice(choice, btn);
      });
      this.stageChoices.appendChild(btn);
    }

    this.stageModal.classList.remove('hidden');
  }

  private selectDialogueChoice(choice: DialogueChoice, buttonEl: HTMLButtonElement): void {
    const allBtns = this.stageChoices.querySelectorAll('.choice-btn');
    allBtns.forEach((b) => b.classList.remove('selected-good', 'selected-warn'));

    this.stageFeedback.classList.remove('hidden', 'good', 'warn');
    this.stageFeedback.textContent = choice.feedback;

    if (choice.isCanonical) {
      this.selectedChoice = choice;
      buttonEl.classList.add('selected-good');
      this.stageFeedback.classList.add('good');
      this.btnStagePerform.disabled = false;
    } else {
      this.selectedChoice = null;
      buttonEl.classList.add('selected-warn');
      this.stageFeedback.classList.add('warn');
      this.btnStagePerform.disabled = true;
    }
  }

  private performStagedScene(): void {
    if (!this.selectedChoice) return;
    const act = ACTS[this.actIndex];
    const result = evaluateAcoustics(this.params, act, this.firstRowPlaced);
    this.lastResult = result;
    this.stageModal.classList.add('hidden');

    this.score += 300 + result.clarityPct * 3;
    this.actsCompleted += 1;

    this.audio.playFanfare();
    this.scene.triggerSoundWave(result, this.selectedChoice.line);
    this.showToast(act.successBanner, 'good');

    if (this.actIndex < ACTS.length - 1) {
      this.actIndex += 1;
      const nextAct = ACTS[this.actIndex];
      this.params = { ...nextAct.initialParams };
      this.lastResult = null;
      this.syncSlidersFromParams();
      this.syncSceneAndHud();

      window.setTimeout(() => {
        this.queueConcept(nextAct.conceptId);
        this.flushConceptQueue();
      }, 1500);
    } else {
      this.screen = 'gameover';
      this.syncSceneAndHud();
      window.setTimeout(() => {
        this.finaleSummary.innerHTML = `
          <p>Bravo, Master Dramaturg! You tuned the stepped limestone rows of Epidaurus so all <strong>14,000 spectators</strong> heard every whispered truth—and guided Archon Lykos through all three pillars of Aristotle’s tragic arc:</p>
          <p><strong>Act I (Hamartia)</strong> → <strong>Act II (Anagnorisis)</strong> → <strong>Act III (Catharsis)</strong></p>
          <p>Final Mastery Score: <strong>${this.score.toLocaleString()}</strong></p>
        `;
        this.finaleModal.classList.remove('hidden');
      }, 1600);
    }
  }

  private queueConcept(id: string): void {
    if (this.shownConcepts.has(id) || this.pendingConceptQueue.includes(id)) return;
    this.pendingConceptQueue.push(id);
  }

  private flushConceptQueue(): void {
    if (this.activeConceptId || this.pendingConceptQueue.length === 0) return;
    const nextId = this.pendingConceptQueue.shift()!;
    const card: ConceptCard | undefined = CONCEPT_CARDS[nextId];
    if (!card) return;

    this.shownConcepts.add(nextId);
    this.activeConceptId = nextId;

    this.conceptMask.src = `assets/sprites/mask_${card.maskIndex}.png`;
    this.conceptTag.textContent = card.tag;
    this.conceptTitle.textContent = card.title;
    this.conceptPronounce.textContent = card.pronunciation;
    this.conceptBody.textContent = card.summary;
    this.conceptRealWorld.innerHTML = `<strong>${card.realWorldTitle}</strong>${card.realWorldBody}`;
    this.conceptModal.classList.remove('hidden');
  }

  private closeConceptModal(): void {
    this.conceptModal.classList.add('hidden');
    this.activeConceptId = null;
    if (this.pendingConceptQueue.length > 0) {
      this.flushConceptQueue();
    }
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const id of GLOSSARY_ORDER) {
      const c = CONCEPT_CARDS[id];
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `
        <h4>${c.title} <span style="font-size:12px;color:#6c7585;font-family:VarelaRound,sans-serif">(${c.pronunciation})</span></h4>
        <p>${c.summary}</p>
      `;
      this.glossaryList.appendChild(div);
    }
  }

  private syncSlidersFromParams(): void {
    this.sliderSlope.value = String(this.params.slopeDeg);
    this.sliderHeight.value = String(this.params.stepHeightCm);
    this.sliderSpacing.value = String(this.params.rowSpacingCm);

    this.valSlope.textContent = `${this.params.slopeDeg}°`;
    this.valHeight.textContent = `${this.params.stepHeightCm} cm`;
    this.valSpacing.textContent = `${this.params.rowSpacingCm} cm`;
  }

  private syncSceneAndHud(): void {
    const act = ACTS[this.actIndex];
    const preview = this.lastResult ?? evaluateAcoustics(this.params, act, this.firstRowPlaced);

    const isTitle = this.screen === 'title';
    this.scene.setAcousticState(
      isTitle ? { slopeDeg: 27, stepHeightCm: 39, rowSpacingCm: 81 } : this.params,
      isTitle ? true : this.firstRowPlaced,
      this.lastResult,
      act.maskIndex,
      !isTitle
    );

    this.hudAct.textContent = this.tutorialStep !== 'done' ? 'Guided Tutorial' : act.shortLabel;

    const shownClarity = this.firstRowPlaced ? preview.clarityPct : 0;
    this.hudClarity.textContent = this.firstRowPlaced ? `${shownClarity}%` : '--%';
    this.hudClarity.className = `hud-value ${
      shownClarity >= act.minClarityPct ? 'good' : shownClarity >= 55 ? 'warn' : 'bad'
    }`;
    this.hudClarityBar.style.width = `${shownClarity}%`;

    const listeners = this.firstRowPlaced ? preview.spectatorsHearing : 0;
    this.hudSpectators.textContent = `${listeners.toLocaleString()} / 14,000`;

    // Update interactive tutorial banner & objective guidance
    const verb = this.isTouchDevice ? 'Tap' : 'Click';
    if (this.tutorialStep === 1) {
      this.tutorialBanner.classList.remove('hidden');
      this.tutorialBadge.textContent = 'Step 1 of 3';
      this.tutorialText.innerHTML = `<strong>Build the Amphitheater:</strong> ${verb} the glowing limestone outline on the hill (or press <em>Place Row</em>) to carve the first stepped tiers.`;
      this.btnTutorialAction.textContent = 'Place Row';
      this.btnTutorialAction.classList.remove('hidden');
    } else if (this.tutorialStep === 2) {
      this.tutorialBanner.classList.remove('hidden');
      this.tutorialBadge.textContent = 'Step 2 of 3';
      this.tutorialText.innerHTML = `<strong>Test Sound Waves:</strong> Press <strong>Test Whisper</strong> to send a soft voice from the orchestra and watch the Wave Oscilloscope!`;
      this.btnTutorialAction.textContent = 'Test Whisper';
      this.btnTutorialAction.classList.remove('hidden');
    } else if (this.tutorialStep === 3) {
      this.tutorialBanner.classList.remove('hidden');
      this.tutorialBadge.textContent = 'Step 3 of 3';
      this.tutorialText.innerHTML = `<strong>Tune the Limestone:</strong> Adjust the 3 sliders below until red echo spikes turn into smooth golden-teal waves (<strong>≥ ${act.minClarityPct}% Clarity</strong>), then press <em>Test Whisper</em>.`;
      this.btnTutorialAction.textContent = 'Auto-Tune Hint';
      this.btnTutorialAction.classList.remove('hidden');
    } else {
      this.tutorialBanner.classList.remove('hidden');
      this.tutorialBadge.textContent = act.shortLabel;
      this.tutorialText.innerHTML = `${act.acousticBrief} Then press <strong>Stage Scene</strong> for the Chorus vs. Protagonist exchange!`;
      this.btnTutorialAction.classList.add('hidden');
    }

    // Enable/disable controls cleanly
    const slidersDisabled = !this.firstRowPlaced;
    this.sliderSlope.disabled = slidersDisabled;
    this.sliderHeight.disabled = slidersDisabled;
    this.sliderSpacing.disabled = slidersDisabled;
    this.btnTestWhisper.disabled = !this.firstRowPlaced;
    this.btnStageScene.disabled = this.tutorialStep !== 'done';
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Sound Off' : 'Sound On';
  }

  private showToast(message: string, kind: 'good' | 'bad'): void {
    this.statusToast.textContent = message;
    this.statusToast.classList.remove('hidden', 'toast-good', 'toast-bad');
    this.statusToast.classList.add(kind === 'good' ? 'toast-good' : 'toast-bad');

    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.statusToast.classList.add('hidden');
      this.toastTimeout = null;
    }, 3600);
  }
}
