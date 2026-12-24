import type { SoundManager } from '../audio/soundManager';
import {
  EXPLANATIONS,
  GLOSSARY_TERMS,
  RAIL_CORRIDORS,
  SHOWCASE_WORKS,
  getCityById,
} from '../data/historicalData';
import type { GameStateManager } from '../state/gameState';
import type { ExplanationId, GameSnapshot, TurnReport } from '../types';

export class HudController {
  private gsm: GameStateManager;
  private sound: SoundManager;
  private toastTimer: number | null = null;

  // DOM elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private uiRoot = document.getElementById('ui-root')!;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;

  private hudYear = document.getElementById('hud-year')!;
  private hudTrains = document.getElementById('hud-trains')!;
  private hudInk = document.getElementById('hud-ink')!;
  private hudBranches = document.getElementById('hud-branches')!;
  private hudReach = document.getElementById('hud-reach')!;

  private btnShowcase = document.getElementById('btn-showcase') as HTMLButtonElement;
  private showcaseBadge = document.getElementById('showcase-badge')!;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialStepTag = document.getElementById('tutorial-step-tag')!;
  private tutorialText = document.getElementById('tutorial-text')!;
  private btnSkipTutorial = document.getElementById('btn-skip-tutorial') as HTMLButtonElement;

  private turnToast = document.getElementById('turn-toast')!;

  private corridorPills = document.getElementById('corridor-pills')!;
  private panelName = document.getElementById('panel-corridor-name')!;
  private panelRoute = document.getElementById('panel-corridor-route')!;
  private panelProgressLabel = document.getElementById('panel-progress-label')!;
  private panelProgressFill = document.getElementById('panel-progress-fill')!;
  private panelDemandNote = document.getElementById('panel-demand-note')!;

  private btnTrainMinus = document.getElementById('btn-train-minus') as HTMLButtonElement;
  private btnTrainPlus = document.getElementById('btn-train-plus') as HTMLButtonElement;
  private valTrainAlloc = document.getElementById('val-train-alloc')!;

  private btnInkMinus = document.getElementById('btn-ink-minus') as HTMLButtonElement;
  private btnInkPlus = document.getElementById('btn-ink-plus') as HTMLButtonElement;
  private valInkAlloc = document.getElementById('val-ink-alloc')!;

  private btnDispatch = document.getElementById('btn-dispatch-turn') as HTMLButtonElement;

  // Modals
  private modalShowcase = document.getElementById('modal-showcase')!;
  private showcaseBody = document.getElementById('showcase-body')!;
  private btnCloseShowcase = document.getElementById('btn-close-showcase') as HTMLButtonElement;

  private modalGlossary = document.getElementById('modal-glossary')!;
  private glossaryBody = document.getElementById('glossary-body')!;
  private btnCloseGlossary = document.getElementById('btn-close-glossary') as HTMLButtonElement;

  private modalExplain = document.getElementById('modal-explain')!;
  private explainTitle = document.getElementById('explain-title')!;
  private explainBody = document.getElementById('explain-body')!;
  private btnCloseExplain = document.getElementById('btn-close-explain') as HTMLButtonElement;

  private modalVictory = document.getElementById('modal-victory')!;
  private victoryBody = document.getElementById('victory-body')!;
  private btnKeepExploring = document.getElementById('btn-keep-exploring') as HTMLButtonElement;
  private btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  private vocabPopover = document.getElementById('vocab-popover')!;
  private vocabPopTitle = document.getElementById('vocab-pop-title')!;
  private vocabPopDef = document.getElementById('vocab-pop-def')!;
  private vocabPopReal = document.getElementById('vocab-pop-real')!;
  private vocabPopClose = document.getElementById('vocab-pop-close') as HTMLButtonElement;

  constructor(gsm: GameStateManager, sound: SoundManager) {
    this.gsm = gsm;
    this.sound = sound;
    this.bindControls();
    this.renderGlossaryList();
    this.updateMuteLabel();

    this.gsm.on('stateChanged', (snap) => this.render(snap));
    this.gsm.on('dispatchStarted', (report) => this.onDispatchStarted(report));
    this.gsm.on('dispatchFinished', (report) => this.onDispatchFinished(report));
    this.gsm.on('explanationTriggered', (id) => this.openExplanationModal(id));
    this.gsm.on('workCurated', () => {
      this.sound.playShowcase();
      this.renderShowcaseGrid();
    });
    this.gsm.on('victory', (snap) => this.openVictoryModal(snap));

    this.render(this.gsm.getSnapshot());
  }

  private bindControls(): void {
    this.btnStart.addEventListener('click', () => {
      void this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.gsm.startNewGame(true);
    });

    this.btnSkipTutorial.addEventListener('click', () => {
      this.sound.playClick();
      this.gsm.skipTutorial();
    });

    this.btnTrainMinus.addEventListener('click', () => {
      const id = this.gsm.getSnapshot().selectedCorridorId;
      if (id && this.gsm.adjustTrainAllocation(id, -1)) {
        this.sound.playClick();
      }
    });

    this.btnTrainPlus.addEventListener('click', () => {
      const id = this.gsm.getSnapshot().selectedCorridorId;
      if (id && this.gsm.adjustTrainAllocation(id, 1)) {
        this.sound.playClick();
      }
    });

    this.btnInkMinus.addEventListener('click', () => {
      const id = this.gsm.getSnapshot().selectedCorridorId;
      if (id && this.gsm.adjustInkAllocation(id, -1)) {
        this.sound.playClick();
      }
    });

    this.btnInkPlus.addEventListener('click', () => {
      const id = this.gsm.getSnapshot().selectedCorridorId;
      if (id && this.gsm.adjustInkAllocation(id, 1)) {
        this.sound.playPress();
      }
    });

    this.btnDispatch.addEventListener('click', () => {
      void this.sound.unlockAndStartBgm();
      this.gsm.dispatchTurn();
    });

    this.btnShowcase.addEventListener('click', () => {
      this.sound.playClick();
      this.renderShowcaseGrid();
      this.modalShowcase.classList.remove('hidden');
      this.gsm.triggerShowcaseExplanationIfFirst();
    });

    this.btnCloseShowcase.addEventListener('click', () => {
      this.sound.playClick();
      this.modalShowcase.classList.add('hidden');
    });

    this.btnGlossary.addEventListener('click', () => {
      this.sound.playClick();
      this.modalGlossary.classList.remove('hidden');
    });

    this.btnCloseGlossary.addEventListener('click', () => {
      this.sound.playClick();
      this.modalGlossary.classList.add('hidden');
    });

    this.btnCloseExplain.addEventListener('click', () => {
      this.sound.playClick();
      this.modalExplain.classList.add('hidden');
      this.gsm.flushNextExplanation();
    });

    this.btnKeepExploring.addEventListener('click', () => {
      this.sound.playClick();
      this.modalVictory.classList.add('hidden');
      this.gsm.continueExploringAfterVictory();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.sound.playClick();
      this.modalVictory.classList.add('hidden');
      this.gsm.startNewGame(true);
    });

    this.btnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteLabel();
    });

    this.vocabPopClose.addEventListener('click', () => {
      this.vocabPopover.classList.add('hidden');
    });

    // Global delegated click handler for accessible vocabulary terms (.vocab-term)
    document.addEventListener('click', (ev) => {
      const target = ev.target as HTMLElement | null;
      if (!target) return;
      const vocabEl = target.closest('.vocab-term') as HTMLElement | null;
      if (vocabEl) {
        ev.stopPropagation();
        const termId = vocabEl.dataset.term;
        if (termId) {
          this.showVocabPopover(termId, vocabEl);
        }
        return;
      }
      if (!target.closest('#vocab-popover')) {
        this.vocabPopover.classList.add('hidden');
      }
    });

    // Keyboard shortcuts: Enter/Space to dispatch when playing & no modal open
    window.addEventListener('keydown', (ev) => {
      const snap = this.gsm.getSnapshot();
      if (snap.screen !== 'playing') return;
      const anyModalOpen =
        !this.modalShowcase.classList.contains('hidden') ||
        !this.modalGlossary.classList.contains('hidden') ||
        !this.modalExplain.classList.contains('hidden') ||
        !this.modalVictory.classList.contains('hidden');
      if (anyModalOpen) {
        if (ev.key === 'Escape') {
          this.modalShowcase.classList.add('hidden');
          this.modalGlossary.classList.add('hidden');
          this.modalExplain.classList.add('hidden');
          this.vocabPopover.classList.add('hidden');
        }
        return;
      }
      if (ev.key === '1' || ev.key === '2' || ev.key === '3' || ev.key === '4') {
        const idx = Number(ev.key) - 1;
        const def = RAIL_CORRIDORS[idx];
        if (def) this.gsm.selectCorridor(def.id);
      }
    });
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.sound.isMuted() ? 'Sound: Off' : 'Sound: On';
  }

  private render(snap: GameSnapshot): void {
    if (snap.screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.uiRoot.classList.add('hidden');
      return;
    }

    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');

    // Top HUD counters
    this.hudYear.textContent = `${snap.year} · T${snap.turn}`;
    this.hudTrains.textContent = `${snap.trainCarsAvailable} / ${snap.trainCarsMax}`;
    this.hudInk.textContent = `${snap.inkAvailable} / ${snap.inkMax}`;
    this.hudBranches.textContent = `${snap.branchesEstablished} / ${snap.totalBranches}`;
    this.hudReach.textContent = `${snap.score}`;

    // Showcase notification badge
    const curatableCount = this.gsm.getCuratableWorksCount();
    if (curatableCount > 0) {
      this.showcaseBadge.textContent = String(curatableCount);
      this.showcaseBadge.classList.remove('hidden');
    } else {
      this.showcaseBadge.classList.add('hidden');
    }

    // Tutorial Banner
    this.renderTutorial(snap);

    // Corridor quick-select pills
    this.renderCorridorPills(snap);

    // Bottom Dispatch Panel
    this.renderDispatchPanel(snap);

    // Keep Showcase modal synced if open
    if (!this.modalShowcase.classList.contains('hidden')) {
      this.renderShowcaseGrid();
    }
  }

  private renderTutorial(snap: GameSnapshot): void {
    if (snap.tutorialStep === 'done') {
      this.tutorialBanner.classList.add('hidden');
      return;
    }

    this.tutorialBanner.classList.remove('hidden');
    if (snap.tutorialStep === 'select_corridor') {
      this.tutorialStepTag.textContent = 'Interactive Guide · Step 1 of 3';
      this.tutorialText.innerHTML =
        'Tap <strong>Chicago</strong> on the map (or the <strong>Illinois Central</strong> tab below) to open your first <span class="vocab-term" data-term="rail_corridor">Rail Corridor</span>.';
    } else if (snap.tutorialStep === 'allocate_resources') {
      this.tutorialStepTag.textContent = 'Interactive Guide · Step 2 of 3';
      this.tutorialText.innerHTML =
        'Use the <strong>+</strong> buttons below to assign at least <strong>1 Train Car</strong> and <strong>1 Printing Press Ink</strong> for <span class="vocab-term" data-term="dispatch">Newspaper Dispatches</span>.';
    } else if (snap.tutorialStep === 'dispatch_turn') {
      this.tutorialStepTag.textContent = 'Interactive Guide · Step 3 of 3';
      this.tutorialText.innerHTML =
        'Great! Now press <strong>Dispatch Turn</strong> to send trains north, grow your <span class="vocab-term" data-term="city_branch">City Branch</span>, and advance the Great Migration.';
    }
  }

  private renderCorridorPills(snap: GameSnapshot): void {
    this.corridorPills.innerHTML = '';
    for (const def of RAIL_CORRIDORS) {
      const cp = snap.corridors[def.id];
      const toCity = getCityById(def.toCityId);
      const btn = document.createElement('button');
      btn.className = 'corridor-pill';
      if (snap.selectedCorridorId === def.id) btn.classList.add('active');
      if (!cp.unlocked) btn.classList.add('locked');
      if (cp.branchEstablished) btn.classList.add('established');

      const badge = cp.branchEstablished
        ? '★'
        : !cp.unlocked
          ? '🔒'
          : cp.allocatedTrains > 0 || cp.allocatedInk > 0
            ? `🚂${cp.allocatedTrains} 🖋${cp.allocatedInk}`
            : `${Math.round((cp.progress / (toCity.milestoneGoal ?? 100)) * 100)}%`;

      btn.innerHTML = `<span>${toCity.shortName}</span><span style="opacity:0.85;">${badge}</span>`;
      btn.disabled = !cp.unlocked;
      btn.addEventListener('click', () => {
        this.sound.playClick();
        this.gsm.selectCorridor(def.id);
      });
      this.corridorPills.appendChild(btn);
    }
  }

  private renderDispatchPanel(snap: GameSnapshot): void {
    this.btnDispatch.disabled = snap.dispatching;
    this.btnDispatch.textContent = snap.dispatching ? 'Dispatching…' : 'Dispatch Turn';

    if (!snap.selectedCorridorId) {
      this.panelName.textContent = 'Select a Rail Corridor';
      this.panelRoute.textContent = 'Tap Chicago, Harlem, or a corridor tab above to plan dispatches.';
      this.panelProgressLabel.textContent = 'Milestone: —';
      this.panelProgressFill.style.width = '0%';
      this.panelDemandNote.innerHTML =
        'Tip: Tap underlined words like <span class="vocab-term" data-term="great_migration">Great Migration</span> or <span class="vocab-term" data-term="mutual_aid">Mutual Aid</span> for K–12 definitions.';
      this.panelDemandNote.className = 'demand-note';
      this.valTrainAlloc.textContent = '0';
      this.valInkAlloc.textContent = '0';
      this.btnTrainMinus.disabled = true;
      this.btnTrainPlus.disabled = true;
      this.btnInkMinus.disabled = true;
      this.btnInkPlus.disabled = true;
      return;
    }

    const { def, from, to, state } = this.gsm.getCorridorMeta(snap.selectedCorridorId);
    const goal = to.milestoneGoal ?? 100;
    const reqTrains = to.baseTrainDemand ?? 2;
    const reqInk = to.baseInkDemand ?? 1;
    const pct = Math.min(100, Math.round((state.progress / goal) * 100));

    this.panelName.textContent = `${def.name} → ${to.name}`;
    this.panelRoute.textContent = `From ${from.name} · ${def.historicalSummary}`;
    this.panelProgressLabel.textContent = state.branchEstablished
      ? `★ City Branch Established (${goal}/${goal})`
      : `Milestone: ${state.progress} / ${goal} (${pct}%)`;
    this.panelProgressFill.style.width = `${pct}%`;

    if (state.branchEstablished) {
      this.panelDemandNote.innerHTML =
        'Branch active! Extra trains & ink sent here earn bonus <span class="vocab-term" data-term="cultural_reach">Cultural Reach</span>.';
      this.panelDemandNote.className = 'demand-note';
    } else {
      const isShort = state.allocatedTrains < reqTrains || state.allocatedInk < reqInk;
      if (isShort) {
        this.panelDemandNote.innerHTML = `Suggested: <strong>${reqTrains} Trains, ${reqInk} Ink</strong> · Shortfalls activate <span class="vocab-term" data-term="mutual_aid">Mutual Aid</span> support.`;
        this.panelDemandNote.className = 'demand-note warn';
      } else {
        this.panelDemandNote.innerHTML = `Full demand met! Reward on milestone: <strong>${to.branchRewardText}</strong>`;
        this.panelDemandNote.className = 'demand-note';
      }
    }

    this.valTrainAlloc.textContent = String(state.allocatedTrains);
    this.valInkAlloc.textContent = String(state.allocatedInk);

    this.btnTrainMinus.disabled = snap.dispatching || state.allocatedTrains <= 0;
    this.btnTrainPlus.disabled = snap.dispatching || snap.trainCarsAvailable <= 0;
    this.btnInkMinus.disabled = snap.dispatching || state.allocatedInk <= 0;
    this.btnInkPlus.disabled = snap.dispatching || snap.inkAvailable <= 0;
  }

  private onDispatchStarted(report: TurnReport): void {
    const anyTrain = report.outcomes.some((o) => o.trainsSent > 0);
    if (anyTrain) {
      this.sound.playTrain();
    } else {
      this.sound.playPress();
    }
  }

  private onDispatchFinished(report: TurnReport): void {
    const established = report.outcomes.filter((o) => o.branchJustEstablished);
    const mutualAidCities = report.outcomes.filter((o) => o.mutualAidHelped);

    if (established.length > 0) {
      this.sound.playMilestone();
      this.showToast(
        `★ City Branch Established in ${established.map((e) => e.cityName).join(', ')}! (+${report.totalReachEarned} Cultural Reach)`
      );
    } else if (mutualAidCities.length > 0) {
      this.sound.playMutualAid();
      this.showToast(
        `Mutual-Aid societies supported ${mutualAidCities.map((m) => m.cityName).join(' & ')} during a shortfall. (+${report.totalReachEarned} Reach)`
      );
    } else {
      this.showToast(
        `Year ${report.year}: Dispatches delivered! +${report.totalReachEarned} Cultural Reach.`
      );
    }
  }

  private showToast(message: string): void {
    this.turnToast.textContent = message;
    this.turnToast.classList.remove('hidden');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.turnToast.classList.add('hidden');
      this.toastTimer = null;
    }, 3600);
  }

  private openExplanationModal(id: ExplanationId): void {
    const content = EXPLANATIONS[id];
    if (!content) return;
    this.explainTitle.textContent = content.title;
    this.explainBody.innerHTML = content.bodyHtml;
    this.modalExplain.classList.remove('hidden');
  }

  private renderShowcaseGrid(): void {
    const snap = this.gsm.getSnapshot();
    const grid = document.createElement('div');
    grid.className = 'showcase-grid';

    for (const work of SHOWCASE_WORKS) {
      const isCurated = snap.curatedWorks.includes(work.id);
      const meetsBranches = snap.branchesEstablished >= work.requiredBranches;
      const meetsInk = snap.inkAvailable >= work.inkCost;

      const card = document.createElement('div');
      card.className = `showcase-card${isCurated ? ' curated' : ''}`;

      card.innerHTML = `
        <div class="showcase-card-top">
          <img class="showcase-thumb" src="${work.spritePath}" alt="${work.title}" />
          <div>
            <div class="showcase-cat">${work.category}</div>
            <h4 class="showcase-name">${work.title}</h4>
            <div class="showcase-author">${work.creator}</div>
          </div>
        </div>
        <p class="showcase-desc">${work.description}</p>
        <div class="showcase-perk">Bonus: +${work.reachBonus} Reach &middot; ${work.perkLabel}</div>
      `;

      const actionBtn = document.createElement('button');
      actionBtn.className = isCurated
        ? 'deco-btn deco-btn-navy'
        : 'deco-btn deco-btn-gold';
      actionBtn.style.minHeight = '40px';
      actionBtn.style.width = '100%';

      if (isCurated) {
        actionBtn.textContent = '★ Curated in Archive';
        actionBtn.disabled = true;
      } else if (!meetsBranches) {
        actionBtn.textContent = `Requires ${work.requiredBranches} City Branch${work.requiredBranches > 1 ? 'es' : ''}`;
        actionBtn.disabled = true;
      } else if (!meetsInk) {
        actionBtn.textContent = `Need ${work.inkCost} Available Ink`;
        actionBtn.disabled = true;
      } else {
        actionBtn.textContent = `Curate Work (${work.inkCost} Ink)`;
        actionBtn.addEventListener('click', () => {
          this.gsm.curateWork(work.id);
        });
      }

      card.appendChild(actionBtn);
      grid.appendChild(card);
    }

    this.showcaseBody.innerHTML = '';
    this.showcaseBody.appendChild(grid);
  }

  private renderGlossaryList(): void {
    this.glossaryBody.innerHTML = GLOSSARY_TERMS.map(
      (g) => `
      <div class="glossary-item">
        <div class="glossary-term-name">${g.term}</div>
        <p class="glossary-def">${g.definition}</p>
        <p class="glossary-realworld">Real-World Connection: ${g.realWorldContext}</p>
      </div>
    `
    ).join('');
  }

  private showVocabPopover(termId: string, anchor: HTMLElement): void {
    const entry = GLOSSARY_TERMS.find((g) => g.id === termId);
    if (!entry) return;
    this.sound.playClick();
    this.vocabPopTitle.textContent = entry.term;
    this.vocabPopDef.textContent = entry.definition;
    this.vocabPopReal.textContent = entry.realWorldContext;

    this.vocabPopover.classList.remove('hidden');
    const rect = anchor.getBoundingClientRect();
    const popRect = this.vocabPopover.getBoundingClientRect();
    const left = Math.min(
      Math.max(12, rect.left),
      window.innerWidth - popRect.width - 12
    );
    const top =
      rect.bottom + 8 + popRect.height < window.innerHeight
        ? rect.bottom + 8
        : Math.max(12, rect.top - popRect.height - 8);

    this.vocabPopover.style.left = `${left}px`;
    this.vocabPopover.style.top = `${top}px`;
  }

  private openVictoryModal(snap: GameSnapshot): void {
    this.sound.playMilestone();
    this.victoryBody.innerHTML = `
      <p style="font-size:16px;">Across <strong>${snap.turn} turns</strong> (reaching <strong>${snap.year}</strong>), you established all <strong>${snap.totalBranches} City Branches</strong> across Chicago, Harlem, Detroit, and Los Angeles!</p>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin:14px 0;">
        <div style="background:rgba(11,21,40,0.08); padding:10px; border-radius:4px; border:1px solid #D4AF37;">
          <div style="font-size:12px; text-transform:uppercase; color:#3A4A63;">Final Cultural Reach</div>
          <div style="font-size:24px; font-weight:700; color:#0B1528;">${snap.score}</div>
        </div>
        <div style="background:rgba(11,21,40,0.08); padding:10px; border-radius:4px; border:1px solid #D4AF37;">
          <div style="font-size:12px; text-transform:uppercase; color:#3A4A63;">Showcase Works Curated</div>
          <div style="font-size:24px; font-weight:700; color:#0B1528;">${snap.curatedWorks.length} / ${SHOWCASE_WORKS.length}</div>
        </div>
      </div>
      <p style="font-size:14px; color:#3A4A63;">Between 1916 and 1970, six million Black Americans built enduring civic, literary, musical, and mutual-aid institutions that transformed the United States.</p>
    `;
    this.modalVictory.classList.remove('hidden');
  }
}
