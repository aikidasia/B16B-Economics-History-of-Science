import { audio } from './audio';
import { DISTRICT_MILESTONES, EDU_CARDS } from './education';
import type { CitySimulation } from './simulation';
import type { CityStateSnapshot, EduCardDef, ToolId, WeightChallenge } from './types';

export class UIManager {
  private sim: CitySimulation;
  private titleOverlay = document.getElementById('title-overlay')!;
  private uiRoot = document.getElementById('ui-root')!;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;

  private hudHealthVal = document.getElementById('hud-health-val')!;
  private hudHealthFill = document.getElementById('hud-health-fill')!;
  private hudRepVal = document.getElementById('hud-rep-val')!;
  private hudPopVal = document.getElementById('hud-pop-val')!;
  private hudBricksVal = document.getElementById('hud-bricks-val')!;
  private hudObjTitle = document.getElementById('hud-obj-title')!;
  private hudObjDetail = document.getElementById('hud-obj-detail')!;

  private btnElev = document.getElementById('btn-elev-toggle') as HTMLButtonElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private tutBanner = document.getElementById('tutorial-banner')!;
  private tutBadge = document.getElementById('tut-step-badge')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  private toastBar = document.getElementById('toast-bar')!;
  private toolButtons: HTMLButtonElement[] = [];

  // Modals
  private eduModal = document.getElementById('edu-modal')!;
  private eduTag = document.getElementById('edu-modal-tag')!;
  private eduTitle = document.getElementById('edu-modal-title')!;
  private eduText = document.getElementById('edu-modal-text')!;
  private eduRealWorld = document.getElementById('edu-modal-realworld')!;
  private btnEduClose = document.getElementById('btn-edu-close') as HTMLButtonElement;

  private weightsModal = document.getElementById('weights-modal')!;
  private scaleBeam = document.getElementById('scale-beam')!;
  private scaleGoodsLabel = document.getElementById('scale-goods-label')!;
  private scaleTargetVal = document.getElementById('scale-target-val')!;
  private scaleCurrentVal = document.getElementById('scale-current-val')!;
  private scaleStatus = document.getElementById('scale-status')!;
  private btnWeightsReset = document.getElementById('btn-weights-reset') as HTMLButtonElement;
  private btnWeightsCancel = document.getElementById('btn-weights-cancel') as HTMLButtonElement;

  private guideModal = document.getElementById('guide-modal')!;
  private guideContent = document.getElementById('guide-content')!;
  private btnGuideClose = document.getElementById('btn-guide-close') as HTMLButtonElement;

  private toastTimeout: number | null = null;
  private eduQueue: EduCardDef[] = [];
  private activeModalOpen = false;

  constructor(sim: CitySimulation) {
    this.sim = sim;
    this.toolButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('#tool-dock .tool-btn'));
    this.populateGuide();
    this.bindEvents();
    this.renderSnapshot(sim.getSnapshot());
  }

  public isModalOpen(): boolean {
    return this.activeModalOpen;
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      audio.unlockAndStartBgm();
      audio.playSfx('click');
      this.startFromOverlay();
    });

    // Allow clicking anywhere on the title overlay card or pressing Enter/Space to start
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        audio.unlockAndStartBgm();
        this.startFromOverlay();
        return;
      }
      if (this.sim.screen !== 'playing' || this.activeModalOpen) return;
      const keyMap: Record<string, ToolId> = {
        '1': 'street',
        '2': 'house',
        '3': 'drain',
        '4': 'well',
        '5': 'great_bath',
        '6': 'inspect',
        '7': 'demolish',
      };
      if (keyMap[e.key]) {
        this.sim.setTool(keyMap[e.key]);
      }
    });

    for (const btn of this.toolButtons) {
      btn.addEventListener('click', () => {
        audio.unlockAndStartBgm();
        const tool = btn.dataset.tool as ToolId;
        if (tool) this.sim.setTool(tool);
      });
    }

    this.btnElev.addEventListener('click', () => {
      audio.unlockAndStartBgm();
      const on = this.sim.toggleElevation();
      this.btnElev.textContent = on ? 'Elev: ON' : 'Elev: OFF';
      this.btnElev.classList.toggle('active', on);
    });

    this.btnMute.addEventListener('click', () => {
      const muted = audio.toggleMute();
      this.updateMuteLabel(muted);
    });
    this.updateMuteLabel(audio.isMuted());

    this.btnGuide.addEventListener('click', () => {
      audio.unlockAndStartBgm();
      audio.playSfx('click');
      this.openGuideModal();
    });

    this.btnGuideClose.addEventListener('click', () => {
      audio.playSfx('click');
      this.guideModal.classList.add('hidden');
      this.updateModalState();
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.sim.skipTutorial();
    });

    this.btnEduClose.addEventListener('click', () => {
      audio.playSfx('click');
      this.eduModal.classList.add('hidden');
      if (this.eduQueue.length > 0) {
        const next = this.eduQueue.shift()!;
        this.displayEduCard(next);
      } else {
        this.updateModalState();
      }
    });

    // Standardized Trade Weights Modal buttons
    const weightBtns = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.weight-stone-btn')
    );
    for (const btn of weightBtns) {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.weight || '1');
        const res = this.sim.addWeightToScale(val);
        if (!res.challenge) return;
        this.renderWeightScale(res.challenge, res.status);
        if (res.status === 'exact') {
          window.setTimeout(() => {
            this.weightsModal.classList.add('hidden');
            this.updateModalState();
          }, 520);
        }
      });
    }

    this.btnWeightsReset.addEventListener('click', () => {
      const ch = this.sim.resetWeightScale();
      if (ch) this.renderWeightScale(ch, 'under');
    });

    this.btnWeightsCancel.addEventListener('click', () => {
      audio.playSfx('click');
      this.sim.closeWeightScale();
      this.weightsModal.classList.add('hidden');
      this.updateModalState();
    });

    // Simulation events
    this.sim.on('stateChanged', (snap) => this.renderSnapshot(snap));
    this.sim.on('showEduCard', (card) => this.enqueueEduCard(card));
    this.sim.on('openWeightCheck', (ch) => this.openWeightsModal(ch));
    this.sim.on('toast', (msg, tone) => this.showToast(msg, tone));
    this.sim.on('sfx', (key) => audio.playSfx(key));
  }

  public startFromOverlay(): void {
    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.sim.startGame();
  }

  private updateMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'Sound';
    this.btnMute.classList.toggle('active', !muted);
  }

  private updateModalState(): void {
    const anyOpen =
      !this.eduModal.classList.contains('hidden') ||
      !this.weightsModal.classList.contains('hidden') ||
      !this.guideModal.classList.contains('hidden');
    this.activeModalOpen = anyOpen;
    this.sim.setPaused(anyOpen);
  }

  private enqueueEduCard(card: EduCardDef): void {
    if (!this.eduModal.classList.contains('hidden')) {
      this.eduQueue.push(card);
      return;
    }
    this.displayEduCard(card);
  }

  private displayEduCard(card: EduCardDef): void {
    this.eduTag.textContent = card.tag;
    this.eduTitle.textContent = card.title;
    this.eduText.textContent = card.body;
    this.eduRealWorld.textContent = card.realWorld;
    this.eduModal.classList.remove('hidden');
    this.updateModalState();
  }

  private openWeightsModal(ch: WeightChallenge): void {
    this.scaleGoodsLabel.textContent = ch.goodsName;
    this.scaleTargetVal.textContent = `${ch.targetUnits} units`;
    this.renderWeightScale(ch, 'under');
    this.weightsModal.classList.remove('hidden');
    this.updateModalState();
  }

  private renderWeightScale(
    ch: WeightChallenge,
    status: 'under' | 'exact' | 'over'
  ): void {
    this.scaleCurrentVal.textContent = `${ch.currentUnits} units`;
    if (status === 'exact') {
      this.scaleBeam.style.transform = 'rotate(0deg)';
      this.scaleStatus.textContent = 'Balanced! Harappan Seal Approved!';
      this.scaleStatus.style.color = '#2c7a4b';
    } else if (status === 'over') {
      this.scaleBeam.style.transform = 'rotate(6deg)';
      this.scaleStatus.textContent = `Too heavy (${ch.currentUnits} > ${ch.targetUnits})! Tap Clear Pan and try again.`;
      this.scaleStatus.style.color = '#b5382e';
    } else {
      const diff = ch.targetUnits - ch.currentUnits;
      const tilt = Math.max(-7, -diff * 0.9);
      this.scaleBeam.style.transform = `rotate(${tilt.toFixed(1)}deg)`;
      this.scaleStatus.textContent = `Need ${diff} more unit${diff === 1 ? '' : 's'} to balance the scale.`;
      this.scaleStatus.style.color = '#23476b';
    }
  }

  private openGuideModal(): void {
    this.guideModal.classList.remove('hidden');
    this.updateModalState();
  }

  private populateGuide(): void {
    const items = Object.values(EDU_CARDS)
      .map(
        (c) => `
        <div class="glossary-item">
          <h4>${c.title}</h4>
          <p>${c.body}</p>
        </div>`
      )
      .join('');
    this.guideContent.innerHTML = items;
  }

  private showToast(message: string, tone: 'info' | 'good' | 'warn' = 'info'): void {
    this.toastBar.textContent = message;
    this.toastBar.style.background =
      tone === 'good'
        ? 'rgba(42, 108, 70, 0.96)'
        : tone === 'warn'
        ? 'rgba(168, 78, 30, 0.96)'
        : 'rgba(35, 71, 107, 0.96)';
    this.toastBar.classList.remove('hidden');

    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastBar.classList.add('hidden');
      this.toastTimeout = null;
    }, 3600);
  }

  private renderSnapshot(snap: CityStateSnapshot): void {
    if (snap.screen === 'playing') {
      this.titleOverlay.classList.add('hidden');
      this.uiRoot.classList.remove('hidden');
    } else if (snap.screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.uiRoot.classList.add('hidden');
    }

    this.hudHealthVal.textContent = `${snap.civicHealth}%`;
    this.hudHealthFill.style.width = `${snap.civicHealth}%`;
    this.hudHealthFill.style.background =
      snap.civicHealth >= 75 ? '#3a8b5c' : snap.civicHealth >= 50 ? '#d48324' : '#c43c32';

    this.hudRepVal.textContent = `${snap.reputation}`;
    this.hudPopVal.textContent = `${snap.population}`;
    this.hudBricksVal.textContent = `${snap.bricks}`;

    // District Objective Pill
    this.hudObjTitle.textContent = snap.districtName;
    if (snap.districtIndex < DISTRICT_MILESTONES.length) {
      const m = DISTRICT_MILESTONES[snap.districtIndex];
      const parts: string[] = [
        `Drained Homes ${snap.drainedHouses}/${m.targetHouses}`,
      ];
      if (m.targetBaths > 0) parts.push(`Baths ${snap.bathsBuilt}/${m.targetBaths}`);
      parts.push(`Stalls ${snap.verifiedStalls}/${m.targetVerifiedStalls}`);
      if (snap.blockedDrains > 0) parts.push(`Silt: ${snap.blockedDrains}`);
      this.hudObjDetail.textContent = parts.join(' • ');
    } else {
      this.hudObjDetail.textContent = `Pristine City! Keep drains clear & expand freely.`;
    }

    // Tool dock selection state
    for (const btn of this.toolButtons) {
      btn.classList.toggle('selected', btn.dataset.tool === snap.selectedTool);
    }

    // Interactive Tutorial Banner
    const step = this.sim.getCurrentTutorialStep();
    if (step && snap.screen === 'playing') {
      this.tutBadge.textContent = `Step ${step.stepIndex + 1} of ${step.totalSteps}`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.tutBanner.classList.remove('hidden');
    } else {
      this.tutBanner.classList.add('hidden');
    }
  }
}
