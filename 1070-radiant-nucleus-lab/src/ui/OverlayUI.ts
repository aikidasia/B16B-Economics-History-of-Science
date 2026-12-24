import { LabScene } from '../scenes/LabScene';
import { LabAudio } from '../audio/sfx';
import {
  CONCEPT_NOTES,
  DEDUCTION_QUESTION,
  GLOSSARY_ENTRIES,
  PATIENT_CASES,
  TUTORIAL_STEPS,
} from '../data/education';
import { ConceptId, StageId } from '../types';

export class OverlayUI {
  private scene: LabScene;
  private audio: LabAudio;
  private onSaveNeeded: () => void;
  private onResetAll: () => void;

  // DOM references
  private titleOverlay: HTMLElement;
  private uiLayer: HTMLElement;
  private btnStartLab: HTMLButtonElement;
  private btnTitleGlossary: HTMLButtonElement;
  private btnTitleMute: HTMLButtonElement;

  private tabStage1: HTMLButtonElement;
  private tabStage2: HTMLButtonElement;
  private tabStage3: HTMLButtonElement;
  private hudScore: HTMLElement;
  private btnGlossary: HTMLButtonElement;
  private btnHelp: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private objectiveStrip: HTMLElement;

  // Stage 1 controls
  private controlsS1: HTMLElement;
  private s1RadLabel: HTMLElement;
  private s1RadFill: HTMLElement;
  private btnLeadGear: HTMLButtonElement;
  private s1ProgTitle: HTMLElement;
  private s1ProgVal: HTMLElement;
  private s1ProgFill: HTMLElement;
  private btnS1Action: HTMLButtonElement;
  private btnS1Secondary: HTMLButtonElement;

  // Stage 2 controls
  private controlsS2: HTMLElement;
  private s2Straight: HTMLElement;
  private s2Deflected: HTMLElement;
  private s2Bounce: HTMLElement;
  private btnFireBurst: HTMLButtonElement;
  private btnBeamToggle: HTMLButtonElement;
  private btnDeduce: HTMLButtonElement;

  // Stage 3 controls
  private controlsS3: HTMLElement;
  private s3PatientTabs: HTMLButtonElement[];
  private s3KvSlider: HTMLInputElement;
  private s3KvVal: HTMLElement;
  private btnXrayScan: HTMLButtonElement;
  private btnXrayTreat: HTMLButtonElement;

  // Modals & Toast
  private modalBackdrop: HTMLElement;
  private modalCard: HTMLElement;
  private toastMsg: HTMLElement;
  private toastTimer?: number;

  public tutorialOpen = false;
  public conceptOpen = false;
  public glossaryOpen = false;
  private tutorialStepIdx = 0;
  private pendingTutorialAfterStart = true;

  constructor(
    scene: LabScene,
    audio: LabAudio,
    onSaveNeeded: () => void,
    onResetAll: () => void
  ) {
    this.scene = scene;
    this.audio = audio;
    this.onSaveNeeded = onSaveNeeded;
    this.onResetAll = onResetAll;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.uiLayer = document.getElementById('ui-layer')!;
    this.btnStartLab = document.getElementById('btn-start-lab') as HTMLButtonElement;
    this.btnTitleGlossary = document.getElementById('btn-title-glossary') as HTMLButtonElement;
    this.btnTitleMute = document.getElementById('btn-title-mute') as HTMLButtonElement;

    this.tabStage1 = document.getElementById('tab-stage-1') as HTMLButtonElement;
    this.tabStage2 = document.getElementById('tab-stage-2') as HTMLButtonElement;
    this.tabStage3 = document.getElementById('tab-stage-3') as HTMLButtonElement;
    this.hudScore = document.getElementById('hud-score')!;
    this.btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
    this.btnHelp = document.getElementById('btn-help') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.objectiveStrip = document.getElementById('objective-strip')!;

    this.controlsS1 = document.getElementById('controls-stage-1')!;
    this.s1RadLabel = document.getElementById('s1-rad-label')!;
    this.s1RadFill = document.getElementById('s1-rad-fill')!;
    this.btnLeadGear = document.getElementById('btn-lead-gear') as HTMLButtonElement;
    this.s1ProgTitle = document.getElementById('s1-prog-title')!;
    this.s1ProgVal = document.getElementById('s1-prog-val')!;
    this.s1ProgFill = document.getElementById('s1-prog-fill')!;
    this.btnS1Action = document.getElementById('btn-s1-action') as HTMLButtonElement;
    this.btnS1Secondary = document.getElementById('btn-s1-secondary') as HTMLButtonElement;

    this.controlsS2 = document.getElementById('controls-stage-2')!;
    this.s2Straight = document.getElementById('s2-straight')!;
    this.s2Deflected = document.getElementById('s2-deflected')!;
    this.s2Bounce = document.getElementById('s2-bounce')!;
    this.btnFireBurst = document.getElementById('btn-fire-burst') as HTMLButtonElement;
    this.btnBeamToggle = document.getElementById('btn-beam-toggle') as HTMLButtonElement;
    this.btnDeduce = document.getElementById('btn-deduce') as HTMLButtonElement;

    this.controlsS3 = document.getElementById('controls-stage-3')!;
    this.s3PatientTabs = Array.from(
      document.querySelectorAll('#s3-patient-tabs button')
    ) as HTMLButtonElement[];
    this.s3KvSlider = document.getElementById('s3-kv-slider') as HTMLInputElement;
    this.s3KvVal = document.getElementById('s3-kv-val')!;
    this.btnXrayScan = document.getElementById('btn-xray-scan') as HTMLButtonElement;
    this.btnXrayTreat = document.getElementById('btn-xray-treat') as HTMLButtonElement;

    this.modalBackdrop = document.getElementById('modal-backdrop')!;
    this.modalCard = document.getElementById('modal-card')!;
    this.toastMsg = document.getElementById('toast-msg')!;

    this.bindEvents();
    this.updateMuteButtons();
  }

  public enableStart(tutorialSeen: boolean): void {
    this.pendingTutorialAfterStart = !tutorialSeen;
    this.btnStartLab.disabled = false;
  }

  private bindEvents(): void {
    this.btnStartLab.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.titleOverlay.classList.add('hidden');
      this.uiLayer.classList.remove('hidden');
      const showTut = this.pendingTutorialAfterStart;
      this.pendingTutorialAfterStart = false;
      this.scene.startGame(1, !showTut);
      if (showTut) {
        this.openTutorial(0);
      }
      this.syncHud();
    });

    this.btnTitleGlossary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.openGlossary();
    });

    const toggleMute = () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteButtons();
    };
    this.btnTitleMute.addEventListener('click', toggleMute);
    this.btnMute.addEventListener('click', toggleMute);

    this.btnGlossary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.openGlossary();
    });

    this.btnHelp.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.openTutorial(0);
    });

    // Stage switcher tabs
    [this.tabStage1, this.tabStage2, this.tabStage3].forEach((tab) => {
      tab.addEventListener('click', () => {
        const st = Number(tab.dataset.stage) as StageId;
        if (st > this.scene.unlockedStage) return;
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.scene.setStage(st, true);
        this.syncHud();
      });
    });

    // Stage 1 controls
    this.btnLeadGear.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.scene.toggleLeadGear();
    });
    this.btnS1Action.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.scene.triggerStage1Action();
    });
    this.btnS1Secondary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.scene.triggerStage1Secondary();
    });

    // Stage 2 controls
    this.btnFireBurst.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.scene.fireAlphaBurst(10);
    });
    this.btnBeamToggle.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.scene.toggleContinuousBeam();
    });
    this.btnDeduce.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.openDeductionModal();
    });

    // Stage 3 controls
    this.s3PatientTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.patient);
        this.audio.unlockAndStartBgm();
        this.scene.selectPatient(idx);
      });
    });
    this.s3KvSlider.addEventListener('input', () => {
      this.scene.setXrayVoltage(Number(this.s3KvSlider.value));
    });
    this.btnXrayScan.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.scene.captureXray();
    });
    this.btnXrayTreat.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.scene.confirmTreatPatient();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.modalBackdrop.classList.contains('hidden')) {
        this.closeModal();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        toggleMute();
      }
      if (this.scene.screen === 'playing' && this.modalBackdrop.classList.contains('hidden')) {
        if (e.code === 'Space') {
          e.preventDefault();
          if (this.scene.stage === 1) this.scene.triggerStage1Action();
          else if (this.scene.stage === 2) this.scene.fireAlphaBurst(10);
          else if (this.scene.stage === 3) this.scene.captureXray();
        }
      }
    });

    // Scene events
    this.scene.bus.on('stateChanged', () => {
      this.syncHud();
      this.onSaveNeeded();
    });
    this.scene.bus.on('concept', (id) => {
      if (!this.tutorialOpen) {
        this.openConceptModal(id);
      }
    });
    this.scene.bus.on('toast', (msg) => this.showToast(msg));
    this.scene.bus.on('stageComplete', (stage) => {
      this.onSaveNeeded();
      this.openStageCompleteModal(stage);
    });
    this.scene.bus.on('allComplete', () => {
      this.onSaveNeeded();
      this.openFinalSummaryModal();
    });
  }

  private updateMuteButtons(): void {
    const label = this.audio.isMuted() ? 'Sound: Off' : 'Sound: On';
    this.btnTitleMute.textContent = label;
    this.btnMute.textContent = label;
  }

  public showToast(msg: string): void {
    this.toastMsg.textContent = msg;
    this.toastMsg.classList.add('visible');
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastMsg.classList.remove('visible');
    }, 3400);
  }

  public syncHud(): void {
    if (this.scene.screen === 'title') return;

    this.hudScore.textContent = String(this.scene.score);

    // Stage tabs
    const tabs: [HTMLButtonElement, StageId][] = [
      [this.tabStage1, 1],
      [this.tabStage2, 2],
      [this.tabStage3, 3],
    ];
    tabs.forEach(([tab, id]) => {
      tab.disabled = id > this.scene.unlockedStage;
      tab.classList.toggle('active', this.scene.stage === id);
      tab.classList.toggle('done', this.scene.completedStages.has(id));
    });

    // Toggle stage control bars
    this.controlsS1.classList.toggle('hidden', this.scene.stage !== 1);
    this.controlsS2.classList.toggle('hidden', this.scene.stage !== 2);
    this.controlsS3.classList.toggle('hidden', this.scene.stage !== 3);

    if (this.scene.stage === 1) {
      this.syncStage1Hud();
    } else if (this.scene.stage === 2) {
      this.syncStage2Hud();
    } else {
      this.syncStage3Hud();
    }
  }

  private syncStage1Hud(): void {
    const s1 = this.scene.s1;
    const radPct = Math.round(s1.radiation);
    const radStatus = radPct < 45 ? 'Safe' : radPct < 75 ? 'Caution' : 'High!';
    this.s1RadLabel.textContent = `${radStatus} (${radPct}%)`;
    this.s1RadFill.style.width = `${radPct}%`;
    this.s1RadFill.className = `meter-fill${radPct >= 75 ? ' danger' : radPct >= 45 ? ' warn' : ''}`;

    this.btnLeadGear.textContent = s1.leadGear ? 'Lead Gear: On' : 'Lead Gear: Off';
    this.btnLeadGear.classList.toggle('btn-active', s1.leadGear);

    this.btnS1Secondary.classList.add('hidden');
    this.btnS1Action.disabled = false;

    if (s1.step === 1) {
      if (s1.oreAdded < 3) {
        this.objectiveStrip.textContent = `Step 1/4: Tap pitchblende ore chunks (${s1.oreAdded}/3) to drop into sulfuric acid.`;
        this.s1ProgTitle.textContent = 'Ore Added';
        const pct = Math.round((s1.oreAdded / 3) * 100);
        this.s1ProgVal.textContent = `${s1.oreAdded}/3`;
        this.s1ProgFill.style.width = `${pct}%`;
        this.btnS1Action.textContent = 'Add Ore Chunk';
      } else {
        this.objectiveStrip.textContent = 'Step 1/4: Stir & Heat the sulfuric acid flask to dissolve the pitchblende ore.';
        this.s1ProgTitle.textContent = 'Dissolving';
        this.s1ProgVal.textContent = `${Math.round(s1.dissolveProgress)}%`;
        this.s1ProgFill.style.width = `${s1.dissolveProgress}%`;
        this.btnS1Action.textContent = 'Stir & Heat';
      }
    } else if (s1.step === 2) {
      this.objectiveStrip.textContent = 'Step 2/4: Filter and settle out the heavy dark mineral residue.';
      this.s1ProgTitle.textContent = 'Filtering Residue';
      this.s1ProgVal.textContent = `${Math.round(s1.settleProgress)}%`;
      this.s1ProgFill.style.width = `${s1.settleProgress}%`;
      this.btnS1Action.textContent = 'Settle & Filter';
    } else if (s1.step === 3) {
      this.objectiveStrip.textContent = s1.bariumAdded
        ? 'Step 3/4: Stir gently so barium crystals trap and co-precipitate the trace radium.'
        : 'Step 3/4: Tap the BaCl2 jar (or button) to add Barium Salts for co-precipitation.';
      this.s1ProgTitle.textContent = 'Co-Precipitation';
      this.s1ProgVal.textContent = `${Math.round(s1.bariumProgress)}%`;
      this.s1ProgFill.style.width = `${s1.bariumProgress}%`;
      this.btnS1Action.textContent = s1.bariumAdded ? 'Stir Precipitate' : 'Add Barium Salts';
    } else {
      this.objectiveStrip.textContent =
        s1.crystalPhase === 'heat'
          ? `Step 4/4 (Cycle ${s1.crystalCycle + 1}/3): Heat the radium-barium solution to dissolve crystals.`
          : `Step 4/4 (Cycle ${s1.crystalCycle + 1}/3): Cool & Crystallize to concentrate emerald Radium!`;
      this.s1ProgTitle.textContent = 'Radium Purity';
      this.s1ProgVal.textContent = `${s1.purity}%`;
      this.s1ProgFill.style.width = `${s1.purity}%`;
      this.btnS1Action.textContent = 'Heat Solution';
      this.btnS1Action.disabled = s1.crystalPhase !== 'heat';
      this.btnS1Secondary.classList.remove('hidden');
      this.btnS1Secondary.disabled = s1.crystalPhase !== 'cool';
    }
  }

  private syncStage2Hud(): void {
    const s2 = this.scene.s2;
    this.s2Straight.textContent = String(s2.straight);
    this.s2Deflected.textContent = String(s2.deflected);
    this.s2Bounce.textContent = String(s2.bounceBacks);

    this.btnBeamToggle.textContent = s2.continuousBeam
      ? 'Continuous Beam: On'
      : 'Continuous Beam: Off';
    this.btnBeamToggle.classList.toggle('btn-active', s2.continuousBeam);

    this.btnDeduce.disabled = !s2.deductionUnlocked;
    const total = s2.straight + s2.deflected + s2.bounceBacks;
    if (s2.completed) {
      this.objectiveStrip.textContent = 'Atomic Nucleus Discovered! Keep experimenting or advance to Stage 3.';
    } else if (s2.deductionUnlocked) {
      this.objectiveStrip.textContent = 'Data collected! Tap "Deduce Structure" to explain why rare particles bounced back.';
    } else {
      this.objectiveStrip.textContent = `Fire alpha particles at the gold foil (${Math.min(total, 45)}/45) and watch for rare Bounce-Backs!`;
    }
  }

  private syncStage3Hud(): void {
    const s3 = this.scene.s3;
    const p = PATIENT_CASES[s3.activePatient];
    const treated = s3.treated[p.id];

    this.s3PatientTabs.forEach((btn, idx) => {
      const done = s3.treated[idx];
      btn.textContent = done ? `Case ${idx + 1} ✓` : `Case ${idx + 1}`;
      btn.classList.toggle('btn-active', idx === s3.activePatient);
    });

    this.s3KvSlider.value = String(s3.voltageKv);
    this.s3KvVal.textContent = `${s3.voltageKv} kV`;
    this.btnXrayTreat.disabled = !s3.locatedInjury || treated;

    if (treated) {
      this.objectiveStrip.textContent = `${p.name} treated! Select another pending case to continue triage.`;
    } else if (s3.scannedQuality === 'clear' && s3.locatedInjury) {
      this.objectiveStrip.textContent = `${p.injuryLabel} located! Tap "Confirm & Treat" to complete triage.`;
    } else if (s3.scannedQuality === 'clear') {
      this.objectiveStrip.textContent = `Clear scan! Tap the ${p.injuryType === 'fracture' ? 'dark fracture crack' : 'bright metallic fragment'} on the X-ray plate.`;
    } else {
      this.objectiveStrip.textContent = `${p.name}: ${p.summary} Adjust kV & tap Capture X-Ray.`;
    }
  }

  // ==================== MODALS ====================

  private openModal(html: string, goldBorder = false): void {
    this.modalCard.className = `modal-card${goldBorder ? ' gold-border' : ''}`;
    this.modalCard.innerHTML = html;
    this.uiLayer.classList.add('hidden');
    this.modalBackdrop.classList.remove('hidden');
  }

  public closeModal(): void {
    const wasTutorial = this.tutorialOpen;
    this.tutorialOpen = false;
    this.conceptOpen = false;
    this.glossaryOpen = false;
    this.modalBackdrop.classList.add('hidden');
    this.modalCard.innerHTML = '';
    if (this.scene.screen === 'playing') {
      this.uiLayer.classList.remove('hidden');
    }

    // After closing onboarding tutorial, immediately show Stage 1 Step 1 concept if unseen
    if (wasTutorial && this.scene.screen === 'playing' && this.scene.stage === 1) {
      this.scene.maybeEmitConcept('dissolve');
    }
    this.onSaveNeeded();
  }

  public openTutorial(stepIdx = 0): void {
    this.tutorialOpen = true;
    this.conceptOpen = false;
    this.glossaryOpen = false;
    this.tutorialStepIdx = stepIdx;
    const step = TUTORIAL_STEPS[stepIdx];
    const isLast = stepIdx === TUTORIAL_STEPS.length - 1;

    const dots = TUTORIAL_STEPS.map(
      (_, i) => `<span class="step-dot${i === stepIdx ? ' active' : ''}"></span>`
    ).join('');

    this.openModal(`
      <div class="modal-kicker">${step.kicker}</div>
      <h2 class="modal-title">${step.title}</h2>
      <p class="modal-body">${step.body}</p>
      <div class="modal-callout">${step.tip}</div>
      <div class="modal-footer">
        <div class="step-dots">${dots}</div>
        <div class="btn-row">
          <button id="tut-skip" class="btn btn-ghost btn-sm">Skip</button>
          ${stepIdx > 0 ? '<button id="tut-prev" class="btn btn-ghost btn-sm">Back</button>' : ''}
          <button id="tut-next" class="btn btn-primary btn-sm">${isLast ? 'Start Lab' : 'Next'}</button>
        </div>
      </div>
    `);

    document.getElementById('tut-skip')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.closeModal();
    });
    document.getElementById('tut-prev')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.openTutorial(stepIdx - 1);
    });
    document.getElementById('tut-next')?.addEventListener('click', () => {
      this.audio.playUiClick();
      if (isLast) this.closeModal();
      else this.openTutorial(stepIdx + 1);
    });
  }

  public openConceptModal(id: ConceptId): void {
    const note = CONCEPT_NOTES[id];
    this.conceptOpen = true;
    this.tutorialOpen = false;
    this.glossaryOpen = false;

    this.openModal(`
      <div class="modal-kicker">${note.kicker}</div>
      <h2 class="modal-title">${note.title}</h2>
      <p class="modal-body">${note.body}</p>
      <div class="modal-callout">${note.realWorld}</div>
      <div class="modal-footer">
        <button id="concept-glossary" class="btn btn-ghost btn-sm">Open Glossary</button>
        <button id="concept-ok" class="btn btn-primary btn-sm">Got It</button>
      </div>
    `);

    document.getElementById('concept-glossary')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.openGlossary();
    });
    document.getElementById('concept-ok')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.closeModal();
    });
  }

  public openGlossary(): void {
    this.glossaryOpen = true;
    this.tutorialOpen = false;
    this.conceptOpen = false;

    const itemsHtml = GLOSSARY_ENTRIES.map(
      (g) => `
      <div class="glossary-item">
        <div class="glossary-term">${g.term}</div>
        <div class="glossary-def">${g.definition}<br><span style="color:#6ee7b7;font-size:13px;">Example: ${g.example}</span></div>
      </div>`
    ).join('');

    this.openModal(`
      <div class="modal-kicker">Plain-Language Science Reference</div>
      <h2 class="modal-title">Science Glossary</h2>
      <div class="glossary-list">${itemsHtml}</div>
      <div class="modal-footer">
        <span style="font-size:13px; color:var(--text-muted);">Open anytime from the top bar.</span>
        <button id="glossary-close" class="btn btn-primary btn-sm">Close</button>
      </div>
    `);

    document.getElementById('glossary-close')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.closeModal();
    });
  }

  private openDeductionModal(): void {
    this.conceptOpen = true;
    const choicesHtml = DEDUCTION_QUESTION.choices
      .map(
        (c) =>
          `<button class="btn choice-btn" data-choice="${c.id}">${c.text}</button>`
      )
      .join('');

    this.openModal(
      `
      <div class="modal-kicker">Stage 2 • Scientific Deduction</div>
      <h2 class="modal-title">What Is Inside an Atom?</h2>
      <p class="modal-body">${DEDUCTION_QUESTION.prompt}</p>
      <div class="choice-list">${choicesHtml}</div>
      <div id="deduction-feedback" class="modal-callout hidden"></div>
      <div class="modal-footer">
        <button id="deduction-close" class="btn btn-ghost btn-sm">Back to Lab</button>
        <button id="deduction-continue" class="btn btn-gold btn-sm hidden">Unlock Stage 3</button>
      </div>
    `,
      true
    );

    const fb = document.getElementById('deduction-feedback')!;
    const contBtn = document.getElementById('deduction-continue') as HTMLButtonElement;
    const choiceBtns = Array.from(this.modalCard.querySelectorAll('.choice-btn')) as HTMLButtonElement[];

    choiceBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const choice = DEDUCTION_QUESTION.choices.find((c) => c.id === btn.dataset.choice)!;
        fb.textContent = choice.feedback;
        fb.classList.remove('hidden');
        choiceBtns.forEach((b) => b.classList.remove('wrong', 'correct'));
        if (choice.correct) {
          btn.classList.add('correct');
          this.audio.playDiscoveryChime();
          contBtn.classList.remove('hidden');
        } else {
          btn.classList.add('wrong');
          this.audio.playWarningBeep();
        }
      });
    });

    document.getElementById('deduction-close')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.closeModal();
    });
    contBtn.addEventListener('click', () => {
      this.closeModal();
      this.scene.completeStage2Deduction();
    });
  }

  private openStageCompleteModal(stage: StageId): void {
    this.conceptOpen = true;
    const isS1 = stage === 1;
    const title = isS1
      ? 'Polonium & Radium Isolated!'
      : 'The Atomic Nucleus Discovered!';
    const body = isS1
      ? 'Your emerald vial glows with purified Radium & Polonium! You proved that atoms can release energy from within—shattering the old billiard-ball theory.'
      : 'Your gold-foil scattering data revealed the hidden architecture of matter: atoms are mostly empty space surrounding a tiny, ultra-dense, positively charged nucleus!';
    const nextLabel = isS1 ? 'Proceed to Stage 2: Gold Foil' : 'Proceed to Stage 3: X-Ray Van';
    const nextStage: StageId = isS1 ? 2 : 3;

    this.openModal(
      `
      <div class="modal-kicker">Discovery Milestone Unlocked</div>
      <h2 class="modal-title">${title}</h2>
      <p class="modal-body">${body}</p>
      <div class="modal-callout">Current Discovery Score: <strong>${this.scene.score}</strong> • You can revisit any unlocked stage using the top tabs.</div>
      <div class="modal-footer">
        <button id="sc-stay" class="btn btn-ghost btn-sm">Stay Here</button>
        <button id="sc-next" class="btn btn-gold btn-sm">${nextLabel}</button>
      </div>
    `,
      true
    );

    document.getElementById('sc-stay')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.closeModal();
    });
    document.getElementById('sc-next')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.closeModal();
      this.scene.setStage(nextStage, true);
    });
  }

  private openFinalSummaryModal(): void {
    this.conceptOpen = true;
    const safetyGrade =
      this.scene.s1.maxRadiation < 45
        ? 'Exemplary'
        : this.scene.s1.maxRadiation < 75
          ? 'Careful'
          : 'Needs Shielding';
    const alphaTotal =
      this.scene.s2.straight + this.scene.s2.deflected + this.scene.s2.bounceBacks;

    this.openModal(
      `
      <div class="modal-kicker">Expedition Complete • Chief Pioneer</div>
      <h2 class="modal-title">Pioneer of the Atom</h2>
      <p class="modal-body">
        From processing raw pitchblende ore to probing the atomic nucleus and guiding a mobile X-ray ambulance, you connected laboratory breakthroughs to real-world medicine!
      </p>
      <div class="summary-grid">
        <div class="summary-stat"><span class="val">${this.scene.score}</span><span class="lbl">Discovery Score</span></div>
        <div class="summary-stat"><span class="val">${safetyGrade}</span><span class="lbl">Lab Safety Rating</span></div>
        <div class="summary-stat"><span class="val">${this.scene.s2.bounceBacks} / ${alphaTotal}</span><span class="lbl">Alpha Bounce-Backs</span></div>
        <div class="summary-stat"><span class="val">3 / 3</span><span class="lbl">X-Ray Patients Treated</span></div>
      </div>
      <div class="modal-footer">
        <button id="sum-replay-all" class="btn btn-ghost btn-sm">New Expedition</button>
        <div class="btn-row">
          <button id="sum-s1" class="btn btn-ghost btn-sm">Stage 1</button>
          <button id="sum-s2" class="btn btn-ghost btn-sm">Stage 2</button>
          <button id="sum-s3" class="btn btn-primary btn-sm">Stage 3</button>
        </div>
      </div>
    `,
      true
    );

    document.getElementById('sum-replay-all')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.closeModal();
      this.onResetAll();
    });
    document.getElementById('sum-s1')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.closeModal();
      this.scene.resetStage1State();
      this.scene.setStage(1, false);
    });
    document.getElementById('sum-s2')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.closeModal();
      this.scene.resetStage2State();
      this.scene.setStage(2, false);
    });
    document.getElementById('sum-s3')?.addEventListener('click', () => {
      this.audio.playUiClick();
      this.closeModal();
      this.scene.resetStage3State();
      this.scene.setStage(3, false);
    });
  }
}
