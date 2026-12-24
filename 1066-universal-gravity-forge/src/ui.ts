import EventEmitter from 'eventemitter3';
import {
  DISCOVERY_DIALOGUES,
  GLOSSARY_TERMS,
  JOURNAL_ENTRIES,
  TUTORIAL_STEPS,
  WIND_SHEAR_DIALOGUE,
} from './content';
import type {
  DialoguePayload,
  DiscoveryId,
  LabMode,
  OrbitalState,
  PrismSnapshot,
  TelemetrySnapshot,
} from './types';

export class HudController {
  private eventsBus: EventEmitter;
  private isTouchDevice: boolean;
  private journalTab: 'entries' | 'glossary' = 'entries';
  private unlockedDiscoveries = new Set<DiscoveryId>();
  private tutorialSkipped = false;
  private activeDialogue: DialoguePayload | null = null;
  private dialogueQueue: DialoguePayload[] = [];
  private currentHighlightEl: HTMLElement | null = null;

  // Cached DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private topBar = document.getElementById('top-bar')!;
  private bottomDock = document.getElementById('bottom-dock')!;
  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutStepTag = document.getElementById('tut-step-tag')!;
  private tutText = document.getElementById('tut-text')!;

  private panelCannon = document.getElementById('panel-cannon')!;
  private panelPrism = document.getElementById('panel-prism')!;
  private tabCannon = document.getElementById('tab-cannon')!;
  private tabPrism = document.getElementById('tab-prism')!;

  private hudScore = document.getElementById('hud-score')!;
  private btnJournal = document.getElementById('btn-journal')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnWind = document.getElementById('btn-wind')!;

  private sliderVelocity = document.getElementById('slider-velocity') as HTMLInputElement;
  private valVelocity = document.getElementById('val-velocity')!;
  private sliderAngle = document.getElementById('slider-angle') as HTMLInputElement;
  private valAngle = document.getElementById('val-angle')!;

  private teleSpeed = document.getElementById('tele-speed')!;
  private teleAlt = document.getElementById('tele-alt')!;
  private teleGrav = document.getElementById('tele-grav')!;
  private teleOrbits = document.getElementById('tele-orbits')!;
  private teleState = document.getElementById('tele-state')!;

  private sliderPrism1 = document.getElementById('slider-prism1') as HTMLInputElement;
  private valPrism1 = document.getElementById('val-prism1')!;
  private sliderPrism2 = document.getElementById('slider-prism2') as HTMLInputElement;
  private valPrism2 = document.getElementById('val-prism2')!;
  private meterSplit = document.getElementById('meter-split')!;
  private meterRecombine = document.getElementById('meter-recombine')!;
  private prismStatus = document.getElementById('prism-status')!;

  private dialogueModal = document.getElementById('dialogue-modal')!;
  private dlgTag = document.getElementById('dlg-tag')!;
  private dlgTitle = document.getElementById('dlg-title')!;
  private dlgText = document.getElementById('dlg-text')!;
  private dlgTerm = document.getElementById('dlg-term')!;
  private btnDlgJournal = document.getElementById('btn-dlg-journal')!;
  private btnDlgOk = document.getElementById('btn-dlg-ok')!;

  private journalModal = document.getElementById('journal-modal')!;
  private journalContent = document.getElementById('journal-content')!;
  private jtabEntries = document.getElementById('jtab-entries')!;
  private jtabGlossary = document.getElementById('jtab-glossary')!;

  constructor(eventsBus: EventEmitter) {
    this.eventsBus = eventsBus;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

    this.bindDomEvents();
  }

  private bindDomEvents(): void {
    const startBtn = document.getElementById('btn-start')!;
    startBtn.addEventListener('click', () => {
      this.eventsBus.emit('ui:start');
    });

    this.tabCannon.addEventListener('click', () => {
      this.eventsBus.emit('ui:mode', 'cannon');
    });
    this.tabPrism.addEventListener('click', () => {
      this.eventsBus.emit('ui:mode', 'prism');
    });

    this.btnJournal.addEventListener('click', () => this.openJournal('entries'));
    this.btnMute.addEventListener('click', () => this.eventsBus.emit('ui:mute'));

    document.getElementById('btn-skip-tut')!.addEventListener('click', () => {
      this.tutorialSkipped = true;
      this.updateTutorialUI();
      this.eventsBus.emit('ui:tutorial-skipped');
    });

    // Velocity controls
    this.sliderVelocity.addEventListener('input', () => {
      const v = parseFloat(this.sliderVelocity.value);
      this.valVelocity.textContent = `${v.toFixed(1)} km/s`;
      this.eventsBus.emit('ui:velocity', v);
    });
    document.getElementById('btn-vel-down')!.addEventListener('click', () => {
      const next = Math.max(2.0, Math.round((parseFloat(this.sliderVelocity.value) - 0.3) * 10) / 10);
      this.setVelocityDisplay(next);
      this.eventsBus.emit('ui:velocity', next);
    });
    document.getElementById('btn-vel-up')!.addEventListener('click', () => {
      const next = Math.min(14.0, Math.round((parseFloat(this.sliderVelocity.value) + 0.3) * 10) / 10);
      this.setVelocityDisplay(next);
      this.eventsBus.emit('ui:velocity', next);
    });

    // Angle controls
    this.sliderAngle.addEventListener('input', () => {
      const a = parseInt(this.sliderAngle.value, 10);
      this.valAngle.textContent = `${a}°`;
      this.eventsBus.emit('ui:angle', a);
    });
    document.getElementById('btn-ang-down')!.addEventListener('click', () => {
      const next = Math.max(-5, parseInt(this.sliderAngle.value, 10) - 2);
      this.setAngleDisplay(next);
      this.eventsBus.emit('ui:angle', next);
    });
    document.getElementById('btn-ang-up')!.addEventListener('click', () => {
      const next = Math.min(20, parseInt(this.sliderAngle.value, 10) + 2);
      this.setAngleDisplay(next);
      this.eventsBus.emit('ui:angle', next);
    });

    document.getElementById('btn-fire')!.addEventListener('click', () => {
      this.eventsBus.emit('ui:fire');
    });
    this.btnWind.addEventListener('click', () => {
      this.eventsBus.emit('ui:toggle-wind');
    });
    document.getElementById('btn-clear')!.addEventListener('click', () => {
      this.eventsBus.emit('ui:clear');
    });

    // Prism controls
    const emitPrisms = () => {
      const p1 = parseInt(this.sliderPrism1.value, 10);
      const p2 = parseInt(this.sliderPrism2.value, 10);
      this.valPrism1.textContent = `${p1}°`;
      this.valPrism2.textContent = `${p2}°`;
      this.eventsBus.emit('ui:prisms', { p1, p2 });
    };
    this.sliderPrism1.addEventListener('input', emitPrisms);
    this.sliderPrism2.addEventListener('input', emitPrisms);

    document.getElementById('btn-p1-down')!.addEventListener('click', () => {
      this.sliderPrism1.value = String(Math.max(-45, parseInt(this.sliderPrism1.value, 10) - 4));
      emitPrisms();
    });
    document.getElementById('btn-p1-up')!.addEventListener('click', () => {
      this.sliderPrism1.value = String(Math.min(45, parseInt(this.sliderPrism1.value, 10) + 4));
      emitPrisms();
    });
    document.getElementById('btn-p2-down')!.addEventListener('click', () => {
      this.sliderPrism2.value = String(Math.max(-45, parseInt(this.sliderPrism2.value, 10) - 4));
      emitPrisms();
    });
    document.getElementById('btn-p2-up')!.addEventListener('click', () => {
      this.sliderPrism2.value = String(Math.min(45, parseInt(this.sliderPrism2.value, 10) + 4));
      emitPrisms();
    });
    document.getElementById('btn-prism-reset')!.addEventListener('click', () => {
      this.sliderPrism1.value = '0';
      this.sliderPrism2.value = '0';
      emitPrisms();
    });

    // Dialogue buttons
    this.btnDlgOk.addEventListener('click', () => this.dismissDialogue());
    this.btnDlgJournal.addEventListener('click', () => {
      this.dismissDialogue();
      this.openJournal('entries');
    });

    // Journal modal buttons
    document.getElementById('btn-journal-close')!.addEventListener('click', () => {
      this.closeJournal();
    });
    this.jtabEntries.addEventListener('click', () => {
      this.journalTab = 'entries';
      this.renderJournalContent();
    });
    this.jtabGlossary.addEventListener('click', () => {
      this.journalTab = 'glossary';
      this.renderJournalContent();
    });
  }

  public showGameplayHud(): void {
    this.titleOverlay.classList.add('hidden');
    this.topBar.classList.remove('hidden');
    this.bottomDock.classList.remove('hidden');
    this.updateTutorialUI();
  }

  public setMode(mode: LabMode): void {
    const isCannon = mode === 'cannon';
    this.panelCannon.classList.toggle('hidden', !isCannon);
    this.panelPrism.classList.toggle('hidden', isCannon);
    this.tabCannon.classList.toggle('btn-active', isCannon);
    this.tabPrism.classList.toggle('btn-active', !isCannon);
    this.updateTutorialUI(mode);
  }

  public setVelocityDisplay(kms: number): void {
    this.sliderVelocity.value = kms.toFixed(1);
    this.valVelocity.textContent = `${kms.toFixed(1)} km/s`;
  }

  public setAngleDisplay(deg: number): void {
    this.sliderAngle.value = String(Math.round(deg));
    this.valAngle.textContent = `${Math.round(deg)}°`;
  }

  public setWindDisplay(enabled: boolean): void {
    this.btnWind.textContent = enabled ? 'Wind: On' : 'Wind: Off';
    this.btnWind.classList.toggle('btn-active', enabled);
  }

  public setMuteDisplay(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  public setScoreAndDiscoveries(score: number, discoveries: DiscoveryId[], skipped: boolean): void {
    this.hudScore.textContent = String(score);
    this.unlockedDiscoveries = new Set(discoveries);
    this.tutorialSkipped = skipped;
    this.btnJournal.textContent = `Journal (${this.unlockedDiscoveries.size}/5)`;
    this.updateTutorialUI();
  }

  public updateTelemetry(snap: TelemetrySnapshot): void {
    this.teleSpeed.textContent = `${snap.speedKms.toFixed(1)} km/s`;
    this.teleAlt.textContent = `${snap.altitudeKm.toLocaleString()} km`;
    this.teleGrav.textContent = `${snap.gravityG.toFixed(2)} g`;
    this.teleOrbits.textContent = String(snap.orbitsCompleted);

    const badge = this.teleState;
    badge.className = 'state-badge';
    if (snap.inWindShear && snap.activeProjectiles > 0) {
      badge.textContent = 'Wind Shear Drag!';
      badge.classList.add('state-suborbital');
      return;
    }
    const labelMap: Record<OrbitalState, { label: string; cls: string }> = {
      ready: { label: 'Ready to Fire', cls: '' },
      suborbital: { label: 'Sub-Orbital (Falling)', cls: 'state-suborbital' },
      circular: { label: 'Circular Orbit!', cls: 'state-circular' },
      elliptical: { label: 'Elliptical Orbit!', cls: 'state-elliptical' },
      escape: { label: 'Escape Velocity!', cls: 'state-escape' },
    };
    const info = labelMap[snap.state];
    badge.textContent = info.label;
    if (info.cls) badge.classList.add(info.cls);
  }

  public updatePrismDisplay(snap: PrismSnapshot, syncSliders: boolean): void {
    if (syncSliders) {
      this.sliderPrism1.value = String(snap.prism1AngleDeg);
      this.sliderPrism2.value = String(snap.prism2AngleDeg);
      this.valPrism1.textContent = `${snap.prism1AngleDeg}°`;
      this.valPrism2.textContent = `${snap.prism2AngleDeg}°`;
    }
    this.meterSplit.style.width = `${Math.round(snap.splitQuality * 100)}%`;
    this.meterRecombine.style.width = `${Math.round(snap.recombineQuality * 100)}%`;

    this.prismStatus.className = 'state-badge';
    if (snap.solved) {
      this.prismStatus.textContent = 'White Light Recombined!';
      this.prismStatus.classList.add('state-circular');
    } else if (snap.splitQuality >= 0.85) {
      this.prismStatus.textContent = 'Rainbow Split — Align Prism 2';
      this.prismStatus.classList.add('state-elliptical');
    } else {
      this.prismStatus.textContent = 'Rotate Prism 1 (~22°)';
    }
  }

  public updateTutorialUI(currentMode?: LabMode): void {
    if (this.currentHighlightEl) {
      this.currentHighlightEl.classList.remove('tutorial-highlight');
      this.currentHighlightEl = null;
    }

    if (this.tutorialSkipped || !this.titleOverlay.classList.contains('hidden')) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }

    const nextStep = TUTORIAL_STEPS.find((s) => !this.unlockedDiscoveries.has(s.goalDiscovery));
    if (!nextStep) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }

    this.tutorialBanner.classList.remove('hidden');
    this.tutStepTag.textContent = `Step ${nextStep.id}/5`;
    this.tutText.textContent = this.isTouchDevice ? nextStep.textTouch : nextStep.textDesktop;

    let highlightId = nextStep.highlightElementId;
    if (nextStep.id === 5 && currentMode === 'prism') {
      highlightId = 'wrap-prism1';
    }
    const el = document.getElementById(highlightId);
    if (el) {
      el.classList.add('tutorial-highlight');
      this.currentHighlightEl = el;
    }
  }

  public showDiscoveryDialogue(id: DiscoveryId): void {
    const payload = DISCOVERY_DIALOGUES[id];
    if (payload) {
      this.queueDialogue(payload);
    }
  }

  public showWindShearDialogue(): void {
    this.queueDialogue(WIND_SHEAR_DIALOGUE);
  }

  public queueDialogue(payload: DialoguePayload): void {
    if (this.activeDialogue) {
      this.dialogueQueue.push(payload);
      return;
    }
    this.activeDialogue = payload;
    this.dlgTag.textContent = payload.tag;
    this.dlgTitle.textContent = payload.title;
    this.dlgText.textContent = payload.text;
    this.dlgTerm.innerHTML = `<strong>${payload.termLabel}:</strong> ${payload.termDefinition}`;
    this.btnDlgJournal.classList.toggle('hidden', !payload.unlockedJournalId);
    this.dialogueModal.classList.remove('hidden');
    this.eventsBus.emit('ui:modal-open', true);
  }

  public dismissDialogue(): void {
    if (!this.activeDialogue) return;
    this.activeDialogue = null;
    this.dialogueModal.classList.add('hidden');
    this.eventsBus.emit('ui:click');
    const next = this.dialogueQueue.shift();
    if (next) {
      this.queueDialogue(next);
    } else {
      this.eventsBus.emit('ui:modal-open', false);
    }
  }

  public isModalOpen(): boolean {
    return (
      !this.dialogueModal.classList.contains('hidden') ||
      !this.journalModal.classList.contains('hidden')
    );
  }

  public openJournal(tab: 'entries' | 'glossary' = 'entries'): void {
    this.journalTab = tab;
    this.renderJournalContent();
    this.journalModal.classList.remove('hidden');
    this.eventsBus.emit('ui:click');
    this.eventsBus.emit('ui:modal-open', true);
  }

  public closeJournal(): void {
    this.journalModal.classList.add('hidden');
    this.eventsBus.emit('ui:click');
    this.eventsBus.emit('ui:modal-open', Boolean(this.activeDialogue));
  }

  private renderJournalContent(): void {
    this.jtabEntries.classList.toggle('btn-active', this.journalTab === 'entries');
    this.jtabGlossary.classList.toggle('btn-active', this.journalTab === 'glossary');
    this.journalContent.innerHTML = '';

    if (this.journalTab === 'entries') {
      for (const entry of JOURNAL_ENTRIES) {
        const unlocked = this.unlockedDiscoveries.has(entry.id);
        const card = document.createElement('div');
        card.className = `entry-card${unlocked ? '' : ' locked'}`;
        if (unlocked) {
          card.innerHTML = `
            <div class="entry-header">
              <h3 class="entry-title">Entry #${entry.number}: ${entry.title}</h3>
              <span class="entry-date">${entry.date}</span>
            </div>
            <p class="entry-body">${entry.body}</p>
            <div class="entry-math">${entry.mathNote}</div>
          `;
        } else {
          card.innerHTML = `
            <div class="entry-header">
              <h3 class="entry-title">Entry #${entry.number}: Locked Discovery</h3>
              <span class="entry-date">Unexplored</span>
            </div>
            <p class="entry-body"><em>How to unlock:</em> ${entry.unlockHint}</p>
          `;
        }
        this.journalContent.appendChild(card);
      }
    } else {
      for (const item of GLOSSARY_TERMS) {
        const card = document.createElement('div');
        card.className = 'entry-card';
        card.innerHTML = `
          <div class="entry-header">
            <h3 class="entry-title">${item.term}</h3>
          </div>
          <p class="entry-body">${item.plainMeaning}</p>
          <div class="entry-math"><strong>Real-World Example:</strong> ${item.example}</div>
        `;
        this.journalContent.appendChild(card);
      }
    }
  }
}
