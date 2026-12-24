import EventEmitter from 'eventemitter3';
import {
  ConceptEntry,
  ExpeditionId,
  FinchData,
  GenerationStats,
  MalaySpeciesData,
  SeasonId,
  SeedBushData,
} from '../types';
import { CONCEPTS, getTutorialCopy, MALAY_SPECIES } from '../data/curriculum';

export class OverlayUI {
  public events = new EventEmitter();
  public activeModal: string | null = null;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game')!;
  private btnContinue = document.getElementById('btn-continue-game')!;

  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private hudExpName = document.getElementById('hud-expedition-name')!;
  private hudPhaseTag = document.getElementById('hud-phase-tag')!;
  private hudProgressText = document.getElementById('hud-progress-text')!;
  private hudScoreVal = document.getElementById('hud-score-val')!;
  private btnJournal = document.getElementById('btn-journal')!;
  private btnMute = document.getElementById('btn-mute')!;

  private actionDock = document.getElementById('action-dock')!;
  private tutBanner = document.getElementById('tutorial-banner')!;
  private tutBadge = document.getElementById('tut-step-badge')!;
  private tutText = document.getElementById('tut-step-text')!;
  private btnTutDismiss = document.getElementById('btn-tut-dismiss')!;

  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalCard = document.getElementById('modal-card')!;
  private toastBar = document.getElementById('toast-bar')!;
  private toastTimer: number | null = null;

  constructor() {
    this.btnStart.addEventListener('click', () => this.events.emit('start-new'));
    this.btnContinue.addEventListener('click', () => this.events.emit('continue-saved'));
    this.btnJournal.addEventListener('click', () => this.events.emit('open-journal'));
    this.btnMute.addEventListener('click', () => this.events.emit('toggle-mute'));
    this.btnTutDismiss.addEventListener('click', () => {
      this.tutBanner.classList.add('hidden');
      this.events.emit('dismiss-tutorial');
    });

    // Clicking backdrop closes non-critical modals
    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop && this.activeModal !== 'victory') {
        this.closeModal();
      }
    });
  }

  public setContinueAvailable(available: boolean): void {
    this.btnContinue.classList.toggle('hidden', !available);
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.closeModal();
  }

  public showGameplayHud(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
  }

  public updateMuteButton(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  public updateHud(opts: {
    expedition: ExpeditionId;
    season: SeasonId;
    generation: number;
    score: number;
    progressLabel: string;
  }): void {
    this.hudScoreVal.textContent = String(opts.score);
    this.hudProgressText.textContent = opts.progressLabel;

    if (opts.expedition === 'galapagos') {
      this.hudExpName.textContent = 'Galapagos Island';
      this.hudPhaseTag.className = 'hud-tag ' + (
        opts.season === 'wet' ? 'tag-wet' : opts.season === 'drought' ? 'tag-drought' : 'tag-post'
      );
      const seasonName =
        opts.season === 'wet' ? 'Wet Season' : opts.season === 'drought' ? 'Severe Drought' : 'Post-Drought';
      this.hudPhaseTag.textContent = `${seasonName} · Gen ${opts.generation}`;
    } else {
      this.hudExpName.textContent = 'Malay Archipelago';
      this.hudPhaseTag.className = 'hud-tag tag-malay';
      this.hudPhaseTag.textContent = 'Biogeography Survey';
    }
  }

  public updateTutorial(step: number, hidden: boolean): void {
    if (hidden) {
      this.tutBanner.classList.add('hidden');
      return;
    }
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const copy = getTutorialCopy(step, isTouch);
    if (!copy) {
      this.tutBanner.classList.add('hidden');
      return;
    }
    this.tutBadge.textContent = copy.badge;
    this.tutText.textContent = copy.text;
    this.tutBanner.classList.remove('hidden');
  }

  public setActionButtons(buttons: { label: string; style?: string; onClick: () => void }[]): void {
    this.actionDock.innerHTML = '';
    for (const b of buttons) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn ${b.style ?? ''}`.trim();
      btn.textContent = b.label;
      btn.addEventListener('click', b.onClick);
      this.actionDock.appendChild(btn);
    }
  }

  public showToast(msg: string): void {
    this.toastBar.textContent = msg;
    this.toastBar.classList.add('show');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastBar.classList.remove('show');
    }, 3000);
  }

  public closeModal(): void {
    this.activeModal = null;
    this.modalBackdrop.classList.add('hidden');
    this.modalCard.innerHTML = '';
    this.modalCard.classList.remove('wide');
    if (this.titleOverlay.classList.contains('hidden')) {
      this.hudTop.classList.remove('hidden');
      this.hudBottom.classList.remove('hidden');
    }
    this.events.emit('modal-closed');
  }

  private openModalContainer(): void {
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.modalBackdrop.classList.remove('hidden');
    this.events.emit('modal-opened');
  }

  public showConceptPopup(concept: ConceptEntry): void {
    this.activeModal = `concept_${concept.id}`;
    this.modalCard.classList.remove('wide');
    this.modalCard.innerHTML = `
      <div class="modal-eyebrow">Naturalist Field Guide · New Concept</div>
      <h2 class="modal-title">${concept.title}</h2>
      <p class="modal-body"><strong>In plain words:</strong> ${concept.shortDef}</p>
      <p class="modal-body">${concept.explanation}</p>
      <div class="callout-box"><strong>Real-World Science:</strong> ${concept.realWorldTool}</div>
      <div class="modal-actions">
        <button class="btn" id="btn-concept-ok" type="button">Got It! Continue</button>
      </div>
    `;
    this.openModalContainer();
    document.getElementById('btn-concept-ok')?.addEventListener('click', () => this.closeModal());
  }

  public showCaliperModal(finch: FinchData, onSketch: (measuredMm: number) => void): void {
    this.activeModal = 'caliper';
    this.modalCard.classList.remove('wide');
    const spriteUrl =
      finch.category === 'shallow'
        ? 'assets/sprites/finch_shallow.png'
        : finch.category === 'medium'
          ? 'assets/sprites/finch_medium.png'
          : 'assets/sprites/finch_deep.png';

    const startVal = 7.0;
    const targetMm = finch.beakDepthMm;
    let currentMm = finch.measured ? targetMm : startVal;

    this.modalCard.innerHTML = `
      <div class="modal-eyebrow">Brass Vernier Caliper · ${finch.name}</div>
      <h2 class="modal-title">Measure &amp; Sketch Beak Depth</h2>
      <p class="modal-body">
        Slide the brass caliper jaws to match the finch's beak depth (${targetMm.toFixed(1)} mm), or tap <strong>Quick-Align</strong>, then sketch it into your Field Journal.
      </p>
      <div class="specimen-stage">
        <div class="specimen-preview-wrap">
          <img src="${spriteUrl}" alt="${finch.name}" />
          <div class="caliper-overlay">
            <div class="caliper-jaw"></div>
            <div class="caliper-gap" id="caliper-gap-bar" style="height: ${Math.round(currentMm * 2.8)}px"></div>
            <div class="caliper-jaw"></div>
          </div>
        </div>
        <div class="caliper-slider-row">
          <input type="range" id="caliper-range" min="7.0" max="13.5" step="0.1" value="${currentMm.toFixed(1)}" />
          <div class="caliper-readout" id="caliper-readout">${currentMm.toFixed(1)} mm</div>
        </div>
        <div id="caliper-feedback" style="font-size:13.5px; color:#5a4431; margin-top:6px;">
          Target beak depth: <strong>${targetMm.toFixed(1)} mm</strong> (${finch.category.toUpperCase()} beak)
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" id="btn-caliper-cancel" type="button">Close</button>
        <button class="btn btn-secondary" id="btn-caliper-align" type="button">Quick-Align</button>
        <button class="btn btn-sage" id="btn-caliper-sketch" type="button">Sketch in Journal</button>
      </div>
    `;

    this.openModalContainer();

    const slider = document.getElementById('caliper-range') as HTMLInputElement;
    const readout = document.getElementById('caliper-readout')!;
    const gapBar = document.getElementById('caliper-gap-bar')!;
    const feedback = document.getElementById('caliper-feedback')!;

    const syncSlider = (val: number) => {
      currentMm = val;
      slider.value = val.toFixed(1);
      readout.textContent = `${val.toFixed(1)} mm`;
      gapBar.style.height = `${Math.round(val * 2.8)}px`;
      const diff = Math.abs(val - targetMm);
      if (diff <= 0.4) {
        feedback.innerHTML = `<strong style="color:#225433;">✓ Caliper aligned! (${targetMm.toFixed(1)} mm — ${finch.category} beak)</strong>`;
      } else {
        feedback.innerHTML = `Adjust closer to <strong>${targetMm.toFixed(1)} mm</strong> (off by ${diff.toFixed(1)} mm)`;
      }
    };

    slider.addEventListener('input', () => {
      syncSlider(parseFloat(slider.value));
      this.events.emit('caliper-tick');
    });

    document.getElementById('btn-caliper-align')?.addEventListener('click', () => {
      syncSlider(targetMm);
      this.events.emit('caliper-tick');
    });

    document.getElementById('btn-caliper-cancel')?.addEventListener('click', () => this.closeModal());

    document.getElementById('btn-caliper-sketch')?.addEventListener('click', () => {
      // Snap cleanly if close, or accept measurement
      this.closeModal();
      onSketch(targetMm);
    });
  }

  public showBushModal(bush: SeedBushData, onLog: () => void): void {
    this.activeModal = 'bush';
    this.modalCard.classList.remove('wide');
    const spriteUrl = bush.type === 'soft' ? 'assets/sprites/bush_soft.png' : 'assets/sprites/bush_hard.png';
    const desc = bush.withered
      ? 'This meadow shrub has dried out during the severe drought! Its small, soft seeds are gone — leaving shallow-beaked finches without their usual food.'
      : bush.type === 'soft'
        ? 'Produces abundant tiny, soft-shelled seeds (only 2.5 Newtons to crack). Easy for shallow- and medium-beaked finches to eat during wet seasons!'
        : 'Produces large, woody, hard-shelled nuts (14.5 Newtons to crack). Survives severe droughts, giving deep-beaked finches a huge survival advantage!';

    this.modalCard.innerHTML = `
      <div class="modal-eyebrow">Botanical Seed Log</div>
      <h2 class="modal-title">${bush.label}</h2>
      <div class="specimen-stage">
        <img src="${spriteUrl}" alt="${bush.label}" style="max-height:115px; object-fit:contain; ${bush.withered ? 'filter: sepia(0.6) opacity(0.75);' : ''}" />
        <div style="margin-top:8px; font-weight:700;">
          Shell Hardness: ${bush.withered ? 'Withered (Unavailable)' : `${bush.hardnessN.toFixed(1)} Newtons`}
        </div>
      </div>
      <p class="modal-body">${desc}</p>
      <div class="modal-actions">
        <button class="btn btn-sage" id="btn-bush-log" type="button">Record in Field Journal</button>
      </div>
    `;
    this.openModalContainer();
    document.getElementById('btn-bush-log')?.addEventListener('click', () => {
      this.closeModal();
      onLog();
    });
  }

  public showFaunaModal(species: MalaySpeciesData, onClassify: (correct: boolean) => void): void {
    this.activeModal = 'fauna';
    this.modalCard.classList.remove('wide');
    this.modalCard.innerHTML = `
      <div class="modal-eyebrow">${species.islandName}</div>
      <h2 class="modal-title">${species.name}</h2>
      <div class="specimen-stage">
        <img src="assets/sprites/${species.spriteKey}.png" alt="${species.name}" style="max-height:130px; object-fit:contain;" />
      </div>
      <p class="modal-body"><strong>Field Clue:</strong> ${species.clue}</p>
      <div id="fauna-feedback" class="callout-box hidden"></div>
      <p class="modal-body" id="fauna-prompt" style="font-weight:700;">Which biogeographical region does this species belong to?</p>
      <div class="modal-actions" id="fauna-choices">
        <button class="btn btn-secondary" id="btn-realm-asian" type="button">Asian Fauna (West)</button>
        <button class="btn btn-secondary" id="btn-realm-australian" type="button">Australian Fauna (East)</button>
      </div>
    `;
    this.openModalContainer();

    const handleChoice = (choice: 'asian' | 'australian') => {
      const correct = choice === species.realm;
      const fb = document.getElementById('fauna-feedback')!;
      const choices = document.getElementById('fauna-choices')!;
      const prompt = document.getElementById('fauna-prompt')!;
      fb.classList.remove('hidden');
      if (correct) {
        fb.innerHTML = `<strong style="color:#225433;">✓ Spot on!</strong> ${species.fact}`;
        prompt.classList.add('hidden');
        choices.innerHTML = `<button class="btn btn-sage" id="btn-fauna-done" type="button">Sketch &amp; Log Species</button>`;
        document.getElementById('btn-fauna-done')?.addEventListener('click', () => {
          this.closeModal();
          onClassify(true);
        });
      } else {
        fb.innerHTML = `<strong style="color:#8c2d19;">Not quite!</strong> Re-read the field clue and check which side of the deep-ocean trench this island sits on. Try the other region!`;
      }
    };

    document.getElementById('btn-realm-asian')?.addEventListener('click', () => handleChoice('asian'));
    document.getElementById('btn-realm-australian')?.addEventListener('click', () => handleChoice('australian'));
  }

  public showJournalModal(opts: {
    generationHistory: GenerationStats[];
    observedSpeciesIds: string[];
    unlockedConcepts: string[];
    canVerifyEvolution: boolean;
    galapagosCompleted: boolean;
    onVerifyEvolution: () => void;
    onSailToMalay: () => void;
  }): void {
    this.activeModal = 'journal';
    this.modalCard.classList.add('wide');

    let activeTab: 'graph' | 'malay' | 'glossary' = 'graph';

    const renderTab = () => {
      const gen1 = opts.generationHistory.find((g) => g.generation === 1);
      const gen2 = opts.generationHistory.find((g) => g.generation === 2);
      const gen3 = opts.generationHistory.find((g) => g.generation === 3);

      const barHeight = (mm: number | undefined) => {
        if (!mm) return 10;
        return Math.max(18, Math.min(120, Math.round(((mm - 6.5) / 7.2) * 115)));
      };

      let bodyHtml = '';
      if (activeTab === 'graph') {
        bodyHtml = `
          <div class="graph-box">
            <div style="font-weight:700; margin-bottom:6px;">Average Finch Beak Depth Across Generations (mm)</div>
            <div class="graph-bars">
              <div class="graph-col">
                <div class="graph-val">${gen1 ? gen1.meanBeakDepth.toFixed(1) + ' mm' : '—'}</div>
                <div class="graph-bar" style="height:${barHeight(gen1?.meanBeakDepth)}px; background:#76a882;"></div>
                <div class="graph-lbl">Gen 1<br/>Wet Season</div>
              </div>
              <div class="graph-col">
                <div class="graph-val">${gen2 ? gen2.meanBeakDepth.toFixed(1) + ' mm' : '—'}</div>
                <div class="graph-bar" style="height:${barHeight(gen2?.meanBeakDepth)}px; background:#d68d43;"></div>
                <div class="graph-lbl">Gen 2<br/>Drought</div>
              </div>
              <div class="graph-col">
                <div class="graph-val">${gen3 ? gen3.meanBeakDepth.toFixed(1) + ' mm' : '—'}</div>
                <div class="graph-bar" style="height:${barHeight(gen3?.meanBeakDepth)}px; background:#537a9c;"></div>
                <div class="graph-lbl">Gen 3<br/>Offspring</div>
              </div>
            </div>
          </div>
          <div class="callout-box">
            <strong>Natural Selection Formula:</strong><br/>
            Trait <strong>Variation</strong> (shallow &amp; deep beaks) + <strong>Selection</strong> (drought hard seeds) + <strong>Heritability</strong> (passed to chicks) = <strong>Descent with Modification</strong>!
          </div>
          ${
            opts.canVerifyEvolution && !opts.galapagosCompleted
              ? `<button class="btn btn-sage" id="btn-verify-evo" type="button" style="width:100%;">Verify Natural Selection &amp; Unlock Malay Voyage</button>`
              : opts.galapagosCompleted
                ? `<button class="btn" id="btn-sail-malay" type="button" style="width:100%;">Sail to Malay Archipelago</button>`
                : `<p style="font-size:13.5px; color:#5a4431; margin:0;">Measure finches across all 3 generations (Wet → Drought → Post-Drought) to verify Natural Selection.</p>`
          }
        `;
      } else if (activeTab === 'malay') {
        const asian = MALAY_SPECIES.filter((s) => s.realm === 'asian');
        const aus = MALAY_SPECIES.filter((s) => s.realm === 'australian');
        const renderList = (list: typeof asian) =>
          list
            .map((sp) => {
              const seen = opts.observedSpeciesIds.includes(sp.id);
              return `
                <div class="ledger-item" style="opacity:${seen ? 1 : 0.5};">
                  <img src="assets/sprites/${sp.spriteKey}.png" alt="${sp.name}" />
                  <div>
                    <strong>${seen ? sp.name : 'Undiscovered Species'}</strong><br/>
                    <span style="font-size:12.5px; color:#5a4431;">${sp.islandName}</span>
                  </div>
                </div>
              `;
            })
            .join('');
        bodyHtml = `
          <div class="ledger-grid">
            <div class="ledger-col">
              <h4>West · Asian Fauna</h4>
              ${renderList(asian)}
            </div>
            <div class="ledger-col">
              <h4>East · Australian Fauna</h4>
              ${renderList(aus)}
            </div>
          </div>
        `;
      } else {
        const keys = opts.unlockedConcepts.length > 0 ? opts.unlockedConcepts : ['variation'];
        bodyHtml = keys
          .map((k) => {
            const c = CONCEPTS[k];
            if (!c) return '';
            return `
              <div class="glossary-item">
                <h4>${c.title}</h4>
                <p><strong>${c.shortDef}</strong> ${c.explanation}</p>
              </div>
            `;
          })
          .join('');
      }

      this.modalCard.innerHTML = `
        <div class="modal-eyebrow">Naturalist Field Journal</div>
        <h2 class="modal-title">Expedition Records &amp; Data</h2>
        <div class="tab-row">
          <button class="tab-btn ${activeTab === 'graph' ? 'active' : ''}" id="tab-graph" type="button">Finch Graph</button>
          <button class="tab-btn ${activeTab === 'malay' ? 'active' : ''}" id="tab-malay" type="button">Malay Ledger</button>
          <button class="tab-btn ${activeTab === 'glossary' ? 'active' : ''}" id="tab-glossary" type="button">Glossary (${opts.unlockedConcepts.length})</button>
        </div>
        <div>${bodyHtml}</div>
        <div class="modal-actions">
          <button class="btn btn-secondary" id="btn-journal-close" type="button">Close Journal</button>
        </div>
      `;

      document.getElementById('tab-graph')?.addEventListener('click', () => { activeTab = 'graph'; renderTab(); });
      document.getElementById('tab-malay')?.addEventListener('click', () => { activeTab = 'malay'; renderTab(); });
      document.getElementById('tab-glossary')?.addEventListener('click', () => { activeTab = 'glossary'; renderTab(); });
      document.getElementById('btn-journal-close')?.addEventListener('click', () => this.closeModal());
      document.getElementById('btn-verify-evo')?.addEventListener('click', () => {
        this.closeModal();
        opts.onVerifyEvolution();
      });
      document.getElementById('btn-sail-malay')?.addEventListener('click', () => {
        this.closeModal();
        opts.onSailToMalay();
      });
    };

    renderTab();
    this.openModalContainer();
  }

  public showVictoryMonograph(opts: {
    score: number;
    gen1Mean: number;
    gen3Mean: number;
    speciesCount: number;
    onPlayAgain: () => void;
    onExploreFreely: () => void;
  }): void {
    this.activeModal = 'victory';
    this.modalCard.classList.add('wide');
    this.modalCard.innerHTML = `
      <div class="modal-eyebrow">Expedition Complete · Royal Society Monograph</div>
      <h2 class="modal-title">Islands of Selection Mastered!</h2>
      <p class="modal-body">
        Congratulations, Field Naturalist! You proved both pillars of evolutionary biogeography through direct measurement and mapping:
      </p>
      <div class="callout-box">
        <strong>1. Galapagos Natural Selection:</strong> Average finch beak depth shifted from
        <strong>${opts.gen1Mean.toFixed(1)} mm</strong> (Wet Season) to
        <strong>${opts.gen3Mean.toFixed(1)} mm</strong> (Post-Drought Offspring) as hard seeds favored deeper beaks.<br/><br/>
        <strong>2. The Wallace Line:</strong> You logged <strong>${opts.speciesCount}/6</strong> distinct Asian &amp; Australian species and inked the Wallace Line along the deep-ocean trench that kept them evolving apart!
      </div>
      <div style="text-align:center; font-size:20px; font-weight:700; margin:10px 0;">
        Final Naturalist Score: ${opts.score}
      </div>
      <div class="modal-actions" style="justify-content:center;">
        <button class="btn btn-secondary" id="btn-victory-explore" type="button">Explore Archipelago</button>
        <button class="btn" id="btn-victory-replay" type="button">New Expedition</button>
      </div>
    `;
    this.openModalContainer();
    document.getElementById('btn-victory-replay')?.addEventListener('click', () => {
      this.closeModal();
      opts.onPlayAgain();
    });
    document.getElementById('btn-victory-explore')?.addEventListener('click', () => {
      this.closeModal();
      opts.onExploreFreely();
    });
  }
}
