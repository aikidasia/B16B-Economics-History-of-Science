import { BASES, CONCEPTS, CONTRIBUTORS, TUTORIAL_STEPS } from './data';
import type { BaseType, GameState } from './types';

export interface UiCallbacks {
  onStartLab: () => void;
  onDialChange: (field: 'angle' | 'frequency' | 'hydration', value: number) => void;
  onCapturePhoto51: () => void;
  onSelectBase: (base: BaseType) => void;
  onToggleMute: () => void;
  onOpenGuide: () => void;
  onOpenArchive: () => void;
  onModalPrimary: () => void;
  onModalSecondary: () => void;
  onReviewContributor: (id: string) => void;
  onInspectHelix: (inspecting: boolean) => void;
  onReplay: () => void;
}

export class LabUI {
  private cb: UiCallbacks;
  private toastTimeout: number | null = null;

  private titleScreen = document.getElementById('title-screen')!;
  private hudBar = document.getElementById('hud-bar')!;
  private hudPhaseBadge = document.getElementById('hud-phase-badge')!;
  private hudPhaseTitle = document.getElementById('hud-phase-title')!;
  private hudScoreValue = document.getElementById('hud-score-value')!;
  private archiveBadge = document.getElementById('archive-badge')!;
  private muteLabel = document.getElementById('mute-label')!;

  private toastBanner = document.getElementById('toast-banner')!;
  private phase1Panel = document.getElementById('phase1-panel')!;
  private phase2Panel = document.getElementById('phase2-panel')!;
  private phase3Panel = document.getElementById('phase3-panel')!;
  private inspectBar = document.getElementById('inspect-bar')!;

  // Phase 1 controls
  private lockPct = document.getElementById('lock-pct')!;
  private lockBarFill = document.getElementById('lock-bar-fill')!;
  private calibrationHint = document.getElementById('calibration-hint')!;
  private btnCapture = document.getElementById('btn-capture') as HTMLButtonElement;
  private sliderAngle = document.getElementById('slider-angle') as HTMLInputElement;
  private sliderFreq = document.getElementById('slider-freq') as HTMLInputElement;
  private sliderHydr = document.getElementById('slider-hydr') as HTMLInputElement;
  private valAngle = document.getElementById('val-angle')!;
  private valFreq = document.getElementById('val-freq')!;
  private valHydr = document.getElementById('val-hydr')!;
  private dialAngleCard = document.getElementById('dial-angle-card')!;
  private dialFreqCard = document.getElementById('dial-freq-card')!;
  private dialHydrCard = document.getElementById('dial-hydr-card')!;

  // Phase 2 controls
  private rungCounter = document.getElementById('rung-counter')!;
  private templateChip = document.getElementById('template-chip')!;
  private pctA = document.getElementById('pct-a')!;
  private pctT = document.getElementById('pct-t')!;
  private pctC = document.getElementById('pct-c')!;
  private pctG = document.getElementById('pct-g')!;

  // Phase 3 controls
  private statScore = document.getElementById('stat-score')!;
  private statLock = document.getElementById('stat-lock')!;
  private statAccuracy = document.getElementById('stat-accuracy')!;
  private contributorsGrid = document.getElementById('contributors-grid')!;

  // Modal controls
  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalEyebrow = document.getElementById('modal-eyebrow')!;
  private modalTitle = document.getElementById('modal-title')!;
  private modalBody = document.getElementById('modal-body')!;
  private modalGlossary = document.getElementById('modal-glossary')!;
  private modalExtra = document.getElementById('modal-extra')!;
  private modalSteps = document.getElementById('modal-steps')!;
  private modalPrimaryBtn = document.getElementById('modal-primary-btn') as HTMLButtonElement;
  private modalSecondaryBtn = document.getElementById('modal-secondary-btn') as HTMLButtonElement;

  constructor(callbacks: UiCallbacks) {
    this.cb = callbacks;
    this.bindEvents();
  }

  private bindEvents(): void {
    document.getElementById('btn-start-lab')?.addEventListener('click', () => this.cb.onStartLab());
    document.getElementById('btn-mute')?.addEventListener('click', () => this.cb.onToggleMute());
    document.getElementById('btn-guide')?.addEventListener('click', () => this.cb.onOpenGuide());
    document.getElementById('btn-archive')?.addEventListener('click', () => this.cb.onOpenArchive());

    this.sliderAngle.addEventListener('input', () => {
      this.cb.onDialChange('angle', Number(this.sliderAngle.value));
    });
    this.sliderFreq.addEventListener('input', () => {
      this.cb.onDialChange('frequency', Number(this.sliderFreq.value));
    });
    this.sliderHydr.addEventListener('input', () => {
      this.cb.onDialChange('hydration', Number(this.sliderHydr.value));
    });

    document.querySelectorAll<HTMLButtonElement>('.nudge-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dial = btn.dataset.dial as 'angle' | 'frequency' | 'hydration';
        const delta = Number(btn.dataset.delta);
        const input =
          dial === 'angle' ? this.sliderAngle : dial === 'frequency' ? this.sliderFreq : this.sliderHydr;
        const min = Number(input.min);
        const max = Number(input.max);
        const next = Math.min(max, Math.max(min, Number((Number(input.value) + delta).toFixed(1))));
        input.value = String(next);
        this.cb.onDialChange(dial, next);
      });
    });

    this.btnCapture.addEventListener('click', () => this.cb.onCapturePhoto51());

    document.querySelectorAll<HTMLButtonElement>('.base-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const base = btn.dataset.base as BaseType;
        this.cb.onSelectBase(base);
      });
    });

    this.modalPrimaryBtn.addEventListener('click', () => this.cb.onModalPrimary());
    this.modalSecondaryBtn.addEventListener('click', () => this.cb.onModalSecondary());

    document.getElementById('btn-inspect-helix')?.addEventListener('click', () => this.cb.onInspectHelix(true));
    document.getElementById('btn-back-timeline')?.addEventListener('click', () => this.cb.onInspectHelix(false));
    document.getElementById('btn-replay-lab')?.addEventListener('click', () => this.cb.onReplay());
    document.getElementById('btn-replay-inspect')?.addEventListener('click', () => this.cb.onReplay());
  }

  showToast(message: string, tone: 'info' | 'success' | 'warn' = 'info', durationMs = 2800): void {
    this.toastBanner.textContent = message;
    this.toastBanner.className = tone;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastBanner.classList.add('hidden');
      this.toastTimeout = null;
    }, durationMs);
  }

  hideToast(): void {
    this.toastBanner.classList.add('hidden');
  }

  sync(state: GameState): void {
    const onTitle = state.screen === 'title';
    const anyModal = state.tutorialOpen || state.conceptOpen || state.archiveOpen;
    this.titleScreen.classList.toggle('hidden', !onTitle);
    this.hudBar.classList.toggle('hidden', onTitle || anyModal);

    this.muteLabel.textContent = state.muted ? 'Muted' : 'SFX On';
    this.hudScoreValue.textContent = String(state.score);
    this.archiveBadge.textContent = String(state.unlockedNotes.length);

    if (state.phase === 1) {
      this.hudPhaseBadge.textContent = 'PHASE 1/3';
      this.hudPhaseTitle.textContent = 'Photo 51 X-Ray Bench';
    } else if (state.phase === 2) {
      this.hudPhaseBadge.textContent = 'PHASE 2/3';
      this.hudPhaseTitle.textContent = 'Double Helix Assembly';
    } else {
      this.hudPhaseBadge.textContent = 'PHASE 3/3';
      this.hudPhaseTitle.textContent = 'Discovery Timeline';
    }

    // Toggle phase panels (hidden while a modal is active to keep view clean and occlusion-free)
    this.phase1Panel.classList.toggle('hidden', onTitle || anyModal || state.phase !== 1);
    this.phase2Panel.classList.toggle('hidden', onTitle || anyModal || state.phase !== 2);
    this.phase3Panel.classList.toggle('hidden', onTitle || anyModal || state.phase !== 3 || state.inspectingHelix);
    this.inspectBar.classList.toggle('hidden', onTitle || anyModal || state.phase !== 3 || !state.inspectingHelix);

    if (state.phase === 1) {
      this.syncPhase1(state);
    } else if (state.phase === 2) {
      this.syncPhase2(state);
    } else if (state.phase === 3) {
      this.syncPhase3(state);
    }

    this.syncModal(state);
  }

  private syncPhase1(state: GameState): void {
    const cal = state.calibration;
    const pct = Math.round(cal.signalLock * 100);
    this.lockPct.textContent = `${pct}%`;
    this.lockBarFill.style.width = `${pct}%`;

    this.sliderAngle.value = String(cal.angle);
    this.sliderFreq.value = String(cal.frequency.toFixed(1));
    this.sliderHydr.value = String(cal.hydration);

    this.valAngle.textContent = `${Math.round(cal.angle)}°`;
    this.valFreq.textContent = `${cal.frequency.toFixed(1)} keV`;
    this.valHydr.textContent = `${Math.round(cal.hydration)}% RH`;

    const angleOk = Math.abs(cal.angle - cal.targetAngle) <= 4;
    const freqOk = Math.abs(cal.frequency - cal.targetFrequency) <= 0.5;
    const hydrOk = Math.abs(cal.hydration - cal.targetHydration) <= 5;

    this.dialAngleCard.classList.toggle('aligned', angleOk);
    this.dialFreqCard.classList.toggle('aligned', freqOk);
    this.dialHydrCard.classList.toggle('aligned', hydrOk);

    if (cal.captured) {
      this.calibrationHint.textContent = 'Photo 51 captured! Helical pitch (3.4 nm) & width (2.0 nm) unlocked.';
      this.btnCapture.disabled = true;
      this.btnCapture.classList.remove('ready');
      this.btnCapture.textContent = 'Photo 51 Captured';
    } else if (cal.signalLock >= 0.92) {
      this.calibrationHint.textContent = 'Crisp X-pattern locked! Press Capture Photo 51 to develop the film.';
      this.btnCapture.disabled = false;
      this.btnCapture.classList.add('ready');
      this.btnCapture.textContent = 'Capture Photo 51';
    } else {
      // Helpful, approachable directional hint
      const hints: string[] = [];
      if (!angleOk) {
        hints.push(cal.angle < cal.targetAngle ? 'Raise Beam Angle' : 'Lower Beam Angle');
      }
      if (!freqOk) {
        hints.push(cal.frequency < cal.targetFrequency ? 'Increase Frequency' : 'Decrease Frequency');
      }
      if (!hydrOk) {
        hints.push(
          cal.hydration < cal.targetHydration
            ? 'Increase Hydration toward B-form DNA'
            : 'Lower Hydration slightly'
        );
      }
      this.calibrationHint.textContent = `Tip: ${hints.slice(0, 2).join(' · ')}.`;
      this.btnCapture.disabled = true;
      this.btnCapture.classList.remove('ready');
      this.btnCapture.textContent = 'Align to Capture';
    }
  }

  private syncPhase2(state: GameState): void {
    const active = state.rungs[state.activeRungIndex];
    this.rungCounter.textContent = `RUNG ${Math.min(state.assembledCount + 1, state.totalRungs)}/${state.totalRungs}`;

    if (active) {
      const meta = BASES[active.templateBase];
      this.templateChip.textContent = `Template: ${meta.code} · ${meta.name} (${meta.family})`;
      this.templateChip.style.color = meta.color;
    }

    // Live Chargaff ratio percentages across all completed rungs (both strands)
    const counts: Record<BaseType, number> = { A: 0, T: 0, C: 0, G: 0 };
    let totalBases = 0;
    for (const r of state.rungs) {
      if (r.pairedBase) {
        counts[r.templateBase]++;
        counts[r.pairedBase]++;
        totalBases += 2;
      }
    }
    const pct = (b: BaseType) => (totalBases === 0 ? 0 : Math.round((counts[b] / totalBases) * 100));
    this.pctA.textContent = String(pct('A'));
    this.pctT.textContent = String(pct('T'));
    this.pctC.textContent = String(pct('C'));
    this.pctG.textContent = String(pct('G'));
  }

  private syncPhase3(state: GameState): void {
    this.statScore.textContent = String(state.score);
    this.statLock.textContent = `${state.calibration.captureLockPct}%`;
    const acc =
      state.player.attempts > 0
        ? Math.round((state.player.correctPairs / state.player.attempts) * 100)
        : 100;
    this.statAccuracy.textContent = `${acc}%`;

    this.contributorsGrid.innerHTML = '';
    for (const c of CONTRIBUTORS) {
      const reviewed = state.reviewedNotes.includes(c.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `contributor-card${reviewed ? ' reviewed' : ''}`;
      card.style.textAlign = 'left';
      card.innerHTML = `
        <div class="contributor-top">
          <span class="contributor-year">${c.year}</span>
          <span class="contributor-status">${reviewed ? 'CREDITED ✓' : 'TAP TO CREDIT'}</span>
        </div>
        <div class="contributor-name">${c.name}</div>
        <div class="contributor-role">${c.role}</div>
        <p class="contributor-desc">${c.summary}</p>
        <div class="contributor-clue">${c.clue}</div>
      `;
      card.addEventListener('click', () => this.cb.onReviewContributor(c.id));
      this.contributorsGrid.appendChild(card);
    }
  }

  private syncModal(state: GameState): void {
    const anyModal = state.tutorialOpen || state.conceptOpen || state.archiveOpen;
    this.modalBackdrop.classList.toggle('hidden', !anyModal);
    if (!anyModal) return;

    this.modalExtra.classList.add('hidden');
    this.modalExtra.innerHTML = '';
    this.modalSteps.classList.add('hidden');
    this.modalSecondaryBtn.classList.add('hidden');

    if (state.tutorialOpen) {
      const step = TUTORIAL_STEPS[state.tutorialStep] || TUTORIAL_STEPS[0];
      this.modalEyebrow.textContent = step.eyebrow;
      this.modalTitle.textContent = step.title;
      this.modalBody.textContent = step.body;
      this.renderGlossary(step.glossary);

      this.modalSteps.classList.remove('hidden');
      this.modalSteps.innerHTML = TUTORIAL_STEPS.map(
        (_, i) => `<span class="step-dot${i === state.tutorialStep ? ' active' : ''}"></span>`
      ).join('');

      const isLast = state.tutorialStep >= TUTORIAL_STEPS.length - 1;
      this.modalPrimaryBtn.textContent = isLast ? 'Start Darkroom Lab' : 'Next Step';
      this.modalSecondaryBtn.textContent = 'Skip Tour';
      this.modalSecondaryBtn.classList.remove('hidden');
      return;
    }

    if (state.conceptOpen && state.activeConceptId) {
      const card = CONCEPTS[state.activeConceptId];
      if (!card) return;
      this.modalEyebrow.textContent = card.eyebrow;
      this.modalTitle.textContent = card.title;
      this.modalBody.textContent = card.body;
      this.renderGlossary(card.glossary);
      this.modalPrimaryBtn.textContent = card.ctaLabel;
      return;
    }

    if (state.archiveOpen) {
      this.modalEyebrow.textContent = 'ARCHIVAL DOSSIER · DISCOVERY TIMELINE';
      this.modalTitle.textContent = 'Contributor Spotlight';
      this.modalBody.textContent =
        'Complete lab phases to unlock every scientist\'s archival note and see how X-ray crystallography and Chargaff\'s ratios came together.';
      this.modalGlossary.classList.add('hidden');
      this.modalExtra.classList.remove('hidden');
      this.modalExtra.innerHTML = CONTRIBUTORS.map((c) => {
        const unlocked = state.unlockedNotes.includes(c.id);
        return `
          <div style="padding:10px 12px; margin-bottom:8px; border-radius:10px; border:1px solid ${
            unlocked ? 'rgba(61,255,181,0.45)' : 'rgba(141,238,255,0.18)'
          }; background:rgba(12,24,42,0.85);">
            <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:12px; color:${
              unlocked ? 'var(--amber)' : 'var(--text-muted)'
            };">
              <span>${c.year} · ${c.name}</span>
              <span>${unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
            </div>
            <div style="font-size:13px; color:#d6e6f5; margin-top:4px; line-height:1.4;">
              ${unlocked ? c.summary : 'Complete the next lab phase to unlock this archival note.'}
            </div>
          </div>
        `;
      }).join('');
      this.modalPrimaryBtn.textContent = 'Close Archive';
    }
  }

  private renderGlossary(terms: { term: string; definition: string }[]): void {
    if (!terms.length) {
      this.modalGlossary.classList.add('hidden');
      return;
    }
    this.modalGlossary.classList.remove('hidden');
    this.modalGlossary.innerHTML = terms
      .map(
        (t) =>
          `<div class="glossary-item"><span class="glossary-term">${t.term}:</span> ${t.definition}</div>`
      )
      .join('');
  }
}
