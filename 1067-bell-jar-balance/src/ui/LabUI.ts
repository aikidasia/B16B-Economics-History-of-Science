import {
  ALL_NOMENCLATURE_PAIRS,
  WEIGHT_DENOMINATIONS_MG,
} from '../data';
import type {
  ConceptGuide,
  ExperimentDef,
  ExperimentStep,
  JournalExperimentRecord,
  NomenclaturePair,
  NomenclaturePuzzleDef,
} from '../types';

export interface LabUICallbacks {
  onStartNew: () => void;
  onContinue: () => void;
  onSealJar: () => void;
  onAddWeight: (mg: number) => void;
  onUndoWeight: () => void;
  onClearWeights: () => void;
  onConfirmCalibration: () => void;
  onIgnite: () => void;
  onRecordConservation: () => void;
  onUnsealJar: () => void;
  onCompleteExperiment: () => void;
  onDismissConcept: () => void;
  onNomenclatureMatched: (pair: NomenclaturePair) => void;
  onNomenclatureWrong: () => void;
  onNomenclatureFinished: (puzzleId: string) => void;
  onToggleMute: () => boolean;
  onOpenJournal: () => void;
  onReplay: () => void;
}

export class LabUI {
  private cb: LabUICallbacks;

  private uiLayer = document.getElementById('ui-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnContinue = document.getElementById('btn-continue') as HTMLButtonElement;

  private hudExpTitle = document.getElementById('hud-exp-title')!;
  private hudExpSub = document.getElementById('hud-exp-sub')!;
  private hudScore = document.getElementById('hud-score')!;
  private btnJournal = document.getElementById('btn-journal') as HTMLButtonElement;
  private journalBadge = document.getElementById('journal-badge')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private stepRibbon = document.getElementById('step-ribbon')!;
  private dockBottom = document.getElementById('dock-bottom')!;

  // Concept modal
  private conceptModal = document.getElementById('concept-modal')!;
  private conceptTag = document.getElementById('concept-tag')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptCallout = document.getElementById('concept-callout')!;
  private btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  // Nomenclature modal
  private nomenModal = document.getElementById('nomen-modal')!;
  private nomenTitle = document.getElementById('nomen-title')!;
  private nomenLeftList = document.getElementById('nomen-left-list')!;
  private nomenRightList = document.getElementById('nomen-right-list')!;
  private nomenFeedback = document.getElementById('nomen-feedback')!;
  private btnNomenDone = document.getElementById('btn-nomen-done') as HTMLButtonElement;

  // Journal modal
  private journalModal = document.getElementById('journal-modal')!;
  private tabExperiments = document.getElementById('tab-experiments') as HTMLButtonElement;
  private tabNomenclature = document.getElementById('tab-nomenclature') as HTMLButtonElement;
  private journalContent = document.getElementById('journal-content')!;
  private btnJournalClose = document.getElementById('btn-journal-close') as HTMLButtonElement;

  // Completion modal
  private completeModal = document.getElementById('complete-modal')!;
  private completeSummary = document.getElementById('complete-summary')!;
  private btnCompleteJournal = document.getElementById('btn-complete-journal') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

  // Active puzzle state
  private activePuzzle: NomenclaturePuzzleDef | null = null;
  private selectedAlchemicalId: string | null = null;
  private matchedIds = new Set<string>();

  // Journal cache
  private journalTab: 'experiments' | 'nomenclature' = 'experiments';
  private cachedExperiments: JournalExperimentRecord[] = [];
  private cachedUnlockedIds: string[] = [];

  constructor(cb: LabUICallbacks) {
    this.cb = cb;

    this.btnStart.addEventListener('click', () => this.cb.onStartNew());
    this.btnContinue.addEventListener('click', () => this.cb.onContinue());
    this.btnConceptOk.addEventListener('click', () => {
      this.conceptModal.classList.add('hidden');
      this.cb.onDismissConcept();
    });

    this.btnJournal.addEventListener('click', () => {
      this.journalBadge.classList.remove('visible');
      this.cb.onOpenJournal();
      this.openJournalModal();
    });

    this.btnJournalClose.addEventListener('click', () => {
      this.journalModal.classList.add('hidden');
    });

    this.tabExperiments.addEventListener('click', () => {
      this.journalTab = 'experiments';
      this.renderJournalContent();
    });
    this.tabNomenclature.addEventListener('click', () => {
      this.journalTab = 'nomenclature';
      this.renderJournalContent();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.setMutedLabel(muted);
    });

    this.btnNomenDone.addEventListener('click', () => {
      if (!this.activePuzzle) return;
      const id = this.activePuzzle.id;
      this.nomenModal.classList.add('hidden');
      this.activePuzzle = null;
      this.cb.onNomenclatureFinished(id);
    });

    this.btnCompleteJournal.addEventListener('click', () => {
      this.openJournalModal();
    });

    this.btnReplay.addEventListener('click', () => {
      this.completeModal.classList.add('hidden');
      this.cb.onReplay();
    });
  }

  public setContinueVisible(visible: boolean): void {
    this.btnContinue.classList.toggle('hidden', !visible);
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.uiLayer.classList.add('hidden');
    this.completeModal.classList.add('hidden');
    this.nomenModal.classList.add('hidden');
    this.conceptModal.classList.add('hidden');
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
  }

  public showConcept(guide: ConceptGuide): void {
    this.conceptTag.textContent = guide.tag;
    this.conceptTitle.textContent = guide.title;
    this.conceptBody.textContent = guide.body;
    this.conceptCallout.textContent = guide.callout;
    this.conceptModal.classList.remove('hidden');
  }

  public isModalOpen(): boolean {
    return (
      !this.conceptModal.classList.contains('hidden') ||
      !this.nomenModal.classList.contains('hidden') ||
      !this.journalModal.classList.contains('hidden') ||
      !this.completeModal.classList.contains('hidden')
    );
  }

  public markJournalUnread(): void {
    this.journalBadge.classList.add('visible');
  }

  public updateJournalData(
    experiments: JournalExperimentRecord[],
    unlockedIds: string[]
  ): void {
    this.cachedExperiments = experiments;
    this.cachedUnlockedIds = unlockedIds;
    if (!this.journalModal.classList.contains('hidden')) {
      this.renderJournalContent();
    }
  }

  public renderLabHUD(params: {
    experiment: ExperimentDef;
    step: ExperimentStep;
    score: number;
    leftMassMg: number;
    rightMassMg: number;
    isBalanced: boolean;
    isCombusting: boolean;
    combustionProgress: number;
  }): void {
    const {
      experiment,
      step,
      score,
      leftMassMg,
      rightMassMg,
      isBalanced,
      isCombusting,
      combustionProgress,
    } = params;

    const stepNumMap: Record<ExperimentStep, string> = {
      place_jar: 'Step 1 of 6 • Prepare Apparatus',
      weigh_initial: 'Step 2 of 6 • Initial Calibration',
      ignite: 'Step 3 of 6 • Sealed Combustion',
      verify_sealed: 'Step 4 of 6 • Conservation Check',
      unseal_jar: 'Step 5 of 6 • Isolate Solid Product',
      weigh_oxide: 'Step 6 of 6 • Weigh Oxide Product',
      complete_exp: 'Experiment Verified',
    };

    this.hudExpTitle.textContent = experiment.title;
    this.hudExpSub.textContent = stepNumMap[step];
    this.hudScore.textContent = `${score.toLocaleString()} pts`;

    // Guided objective banner
    const ribbonMap: Record<ExperimentStep, string> = {
      place_jar: `<strong>Objective:</strong> ${experiment.shortIntro}`,
      weigh_initial: `<strong>Calibrate:</strong> Add brass weights to match the sealed bell jar until the brass needle <strong>glows golden</strong> (0 mg offset).`,
      ignite: isCombusting
        ? `<strong>Heating:</strong> ${experiment.combustionNote}`
        : `<strong>Ignite:</strong> Focus the magnifying lens to heat the ${experiment.metalName.toLowerCase()} inside the sealed glass jar.`,
      verify_sealed: `<strong>Observe the Needle!</strong> The brass needle is still glowing golden—total sealed mass stayed <strong>${leftMassMg.toLocaleString()} mg</strong>!`,
      unseal_jar: `<strong>Next Test:</strong> Lift the bell jar to weigh ONLY the transformed ${experiment.modernProduct} against the original ${experiment.sampleMassMg.toLocaleString()} mg metal.`,
      weigh_oxide: `<strong>Refute Phlogiston:</strong> Original metal was <strong>${experiment.sampleMassMg.toLocaleString()} mg</strong>. Balance the ${experiment.modernProduct} to see how much oxygen mass it gained!`,
      complete_exp: `<strong>Recorded:</strong> ${experiment.takeaway}`,
    };
    this.stepRibbon.innerHTML = ribbonMap[step];

    // Bottom Dock Controls
    this.dockBottom.innerHTML = '';

    if (step === 'place_jar') {
      const row = document.createElement('div');
      row.className = 'dock-row';
      row.innerHTML = `
        <div class="mass-readout">
          <div class="mass-chip">${experiment.metalName}: ${experiment.sampleMassMg.toLocaleString()} mg</div>
          <div class="mass-chip">Jar + Air: ${experiment.jarAndAirMassMg.toLocaleString()} mg</div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-brass glow';
      btn.textContent = 'Seal Glass Bell Jar';
      btn.addEventListener('click', () => this.cb.onSealJar());
      row.appendChild(btn);
      this.dockBottom.appendChild(row);
      return;
    }

    if (step === 'weigh_initial' || step === 'weigh_oxide') {
      const diff = rightMassMg - leftMassMg;
      const topRow = document.createElement('div');
      topRow.className = 'dock-row';

      const readout = document.createElement('div');
      readout.className = 'mass-readout';

      const chipRight = document.createElement('div');
      chipRight.className = 'mass-chip';
      chipRight.textContent = `Brass Weights: ${rightMassMg.toLocaleString()} mg`;
      readout.appendChild(chipRight);

      const chipDiff = document.createElement('div');
      chipDiff.className = `mass-chip ${isBalanced ? 'balanced' : 'off'}`;
      chipDiff.textContent = isBalanced
        ? 'BALANCED — 0 mg!'
        : diff < 0
        ? `Need +${Math.abs(diff).toLocaleString()} mg`
        : `Too Heavy by +${diff.toLocaleString()} mg`;
      readout.appendChild(chipDiff);

      topRow.appendChild(readout);

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.className = `btn-brass ${isBalanced ? 'glow' : ''}`;
      confirmBtn.disabled = !isBalanced;
      confirmBtn.textContent =
        step === 'weigh_initial' ? 'Confirm Initial Mass' : 'Record Oxide Mass';
      confirmBtn.addEventListener('click', () => {
        if (step === 'weigh_initial') {
          this.cb.onConfirmCalibration();
        } else {
          this.cb.onCompleteExperiment();
        }
      });
      topRow.appendChild(confirmBtn);
      this.dockBottom.appendChild(topRow);

      // Weight Rack
      const rack = document.createElement('div');
      rack.className = 'weight-rack';
      for (const mg of WEIGHT_DENOMINATIONS_MG) {
        const wBtn = document.createElement('button');
        wBtn.type = 'button';
        wBtn.className = 'weight-btn';
        wBtn.textContent = mg >= 1000 ? `${mg / 1000}g` : `${mg}mg`;
        wBtn.title = `Add ${mg} mg brass weight`;
        wBtn.addEventListener('click', () => this.cb.onAddWeight(mg));
        rack.appendChild(wBtn);
      }

      const undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'weight-btn util';
      undoBtn.textContent = 'Undo';
      undoBtn.addEventListener('click', () => this.cb.onUndoWeight());
      rack.appendChild(undoBtn);

      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'weight-btn util';
      clearBtn.textContent = 'Clear';
      clearBtn.addEventListener('click', () => this.cb.onClearWeights());
      rack.appendChild(clearBtn);

      this.dockBottom.appendChild(rack);
      return;
    }

    if (step === 'ignite') {
      const row = document.createElement('div');
      row.className = 'dock-row';
      if (isCombusting) {
        const pct = Math.round(combustionProgress * 100);
        row.innerHTML = `
          <div class="mass-chip">Combustion Reaction: ${pct}%</div>
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" style="width:${pct}%"></div>
          </div>
        `;
      } else {
        row.innerHTML = `
          <div class="mass-readout">
            <div class="mass-chip balanced">Sealed Jar Balanced: ${leftMassMg.toLocaleString()} mg</div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-brass glow';
        btn.textContent = 'Focus Lens & Ignite Sample';
        btn.addEventListener('click', () => this.cb.onIgnite());
        row.appendChild(btn);
      }
      this.dockBottom.appendChild(row);
      return;
    }

    if (step === 'verify_sealed') {
      const row = document.createElement('div');
      row.className = 'dock-row';
      row.innerHTML = `
        <div class="mass-readout">
          <div class="mass-chip">Before Heating: ${leftMassMg.toLocaleString()} mg</div>
          <div class="mass-chip balanced">After Heating: ${leftMassMg.toLocaleString()} mg (0 mg Change!)</div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-brass glow';
      btn.textContent = 'Record Conservation of Mass';
      btn.addEventListener('click', () => this.cb.onRecordConservation());
      row.appendChild(btn);
      this.dockBottom.appendChild(row);
      return;
    }

    if (step === 'unseal_jar') {
      const row = document.createElement('div');
      row.className = 'dock-row';
      row.innerHTML = `
        <div class="mass-readout">
          <div class="mass-chip">Original ${experiment.metalName}: ${experiment.sampleMassMg.toLocaleString()} mg</div>
          <div class="mass-chip">Now Test: ${experiment.modernProduct} Alone</div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-brass glow';
      btn.textContent = 'Remove Bell Jar & Weigh Solid';
      btn.addEventListener('click', () => this.cb.onUnsealJar());
      row.appendChild(btn);
      this.dockBottom.appendChild(row);
      return;
    }
  }

  public openNomenclaturePuzzle(puzzle: NomenclaturePuzzleDef): void {
    this.activePuzzle = puzzle;
    this.selectedAlchemicalId = null;
    this.matchedIds.clear();

    this.nomenTitle.textContent = puzzle.title;
    this.nomenFeedback.textContent = '';
    this.nomenFeedback.classList.remove('error');
    this.btnNomenDone.classList.add('hidden');

    // Deterministic shuffled order for right column so it doesn't line up 1-to-1
    const rightPairs = [...puzzle.pairs].sort((a, b) => a.modern.localeCompare(b.modern));

    this.nomenLeftList.innerHTML = '';
    this.nomenRightList.innerHTML = '';

    for (const pair of puzzle.pairs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nomen-card';
      btn.dataset.id = pair.id;
      btn.innerHTML = `<strong>"${pair.alchemical}"</strong>`;
      btn.addEventListener('click', () => this.handleSelectLeft(pair.id));
      this.nomenLeftList.appendChild(btn);
    }

    for (const pair of rightPairs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nomen-card';
      btn.dataset.id = pair.id;
      btn.innerHTML = `<strong>${pair.modern}</strong> <span style="opacity:0.7">(${pair.formula})</span><small>${pair.definition}</small>`;
      btn.addEventListener('click', () => this.handleSelectRight(pair));
      this.nomenRightList.appendChild(btn);
    }

    this.nomenModal.classList.remove('hidden');
  }

  private handleSelectLeft(id: string): void {
    if (this.matchedIds.has(id)) return;
    this.selectedAlchemicalId = id;
    this.nomenLeftList.querySelectorAll('.nomen-card').forEach((el) => {
      const node = el as HTMLElement;
      node.classList.toggle('selected', node.dataset.id === id);
    });
  }

  private handleSelectRight(rightPair: NomenclaturePair): void {
    if (!this.selectedAlchemicalId || this.matchedIds.has(rightPair.id)) return;

    const leftBtn = this.nomenLeftList.querySelector(
      `[data-id="${this.selectedAlchemicalId}"]`
    ) as HTMLButtonElement | null;
    const rightBtn = this.nomenRightList.querySelector(
      `[data-id="${rightPair.id}"]`
    ) as HTMLButtonElement | null;

    if (this.selectedAlchemicalId === rightPair.id) {
      this.matchedIds.add(rightPair.id);
      this.selectedAlchemicalId = null;

      leftBtn?.classList.remove('selected');
      leftBtn?.classList.add('matched');
      if (leftBtn) leftBtn.disabled = true;

      rightBtn?.classList.add('matched');
      if (rightBtn) rightBtn.disabled = true;

      this.nomenFeedback.classList.remove('error');
      this.nomenFeedback.textContent = `Matched! "${rightPair.alchemical}" is now systematically named ${rightPair.modern} (${rightPair.formula}).`;
      this.cb.onNomenclatureMatched(rightPair);

      if (this.activePuzzle && this.matchedIds.size === this.activePuzzle.pairs.length) {
        this.btnNomenDone.classList.remove('hidden');
      }
    } else {
      rightBtn?.classList.add('wrong');
      setTimeout(() => rightBtn?.classList.remove('wrong'), 450);
      this.nomenFeedback.classList.add('error');
      this.nomenFeedback.textContent = 'Not quite—read the modern definition clue and try another pair!';
      this.cb.onNomenclatureWrong();
    }
  }

  private openJournalModal(): void {
    this.renderJournalContent();
    this.journalModal.classList.remove('hidden');
  }

  private renderJournalContent(): void {
    this.tabExperiments.classList.toggle('active', this.journalTab === 'experiments');
    this.tabNomenclature.classList.toggle('active', this.journalTab === 'nomenclature');

    this.journalContent.innerHTML = '';

    if (this.journalTab === 'experiments') {
      if (this.cachedExperiments.length === 0) {
        this.journalContent.innerHTML =
          '<p class="modal-body">No completed experiments recorded yet. Seal a bell jar and balance the scale to log your first discovery!</p>';
        return;
      }

      for (const rec of this.cachedExperiments) {
        const div = document.createElement('div');
        div.className = 'journal-entry';
        div.innerHTML = `
          <h4>${rec.title} &mdash; ${rec.modernProduct}</h4>
          <div class="ledger-grid">
            <div class="ledger-cell"><span>Sealed Before</span>${rec.initialSealedMg.toLocaleString()} mg</div>
            <div class="ledger-cell"><span>Sealed After</span>${rec.postCombustionSealedMg.toLocaleString()} mg</div>
            <div class="ledger-cell"><span>Original Metal</span>${rec.initialMetalMg.toLocaleString()} mg</div>
            <div class="ledger-cell"><span>Final Oxide</span>${rec.finalOxideMg.toLocaleString()} mg (+${rec.oxygenGainedMg.toLocaleString()} mg O₂)</div>
          </div>
          <div style="font-size:14px; color:#5f4533;">${rec.takeaway}</div>
        `;
        this.journalContent.appendChild(div);
      }
      return;
    }

    // Nomenclature tab
    const unlockedSet = new Set(this.cachedUnlockedIds);
    const unlockedPairs = ALL_NOMENCLATURE_PAIRS.filter((p) => unlockedSet.has(p.id));
    if (unlockedPairs.length === 0) {
      this.journalContent.innerHTML =
        '<p class="modal-body">Complete Nomenclature Workshops between experiments to record modern systematic chemical names here.</p>';
      return;
    }

    for (const pair of unlockedPairs) {
      const div = document.createElement('div');
      div.className = 'journal-entry';
      div.innerHTML = `
        <h4>${pair.modern} (${pair.formula}) <span style="font-weight:400; font-size:14px; color:#5f4533;">formerly "${pair.alchemical}"</span></h4>
        <div style="font-size:14px;">${pair.definition}</div>
      `;
      this.journalContent.appendChild(div);
    }
  }

  public showCompletion(score: number, expCount: number, nomenCount: number): void {
    this.completeSummary.textContent = `You completed all ${expCount} sealed-jar precision experiments and modernized ${nomenCount} alchemical terms, earning ${score.toLocaleString()} precision points!`;
    this.completeModal.classList.remove('hidden');
  }
}
