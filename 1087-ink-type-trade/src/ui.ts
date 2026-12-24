import {
  BOOK_TYPES,
  CONCEPTS,
  CRESTS,
  RUN_SIZES,
  TOWNS,
  TUTORIAL_STEPS,
} from './data';
import { gameAudio } from './audio';
import type { GameSimulation } from './simulation';
import type { MapScene } from './MapScene';
import type {
  BookTypeId,
  ConceptEntry,
  ProofreadPuzzle,
  RunSizeId,
  TownId,
} from './types';

export class UIController {
  private sim: GameSimulation;
  private getScene: () => MapScene | null;

  private chosenBook: BookTypeId = 'pamphlet';
  private chosenRun: RunSizeId = 'small';
  private lastDrawerSignature = '';

  // Cached DOM elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private hudTop = document.getElementById('hud-top')!;
  private hudMiddle = document.getElementById('hud-middle')!;
  private hudBottom = document.getElementById('hud-bottom')!;

  private statFlorins = document.getElementById('stat-florins')!;
  private statPaper = document.getElementById('stat-paper')!;
  private statInk = document.getElementById('stat-ink')!;
  private statLiteracy = document.getElementById('stat-literacy')!;
  private statAccuracy = document.getElementById('stat-accuracy')!;
  private statYear = document.getElementById('stat-year')!;
  private statBooks = document.getElementById('stat-books')!;
  private statPriceBonus = document.getElementById('stat-price-bonus')!;

  private tutBanner = document.getElementById('tutorial-banner')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutText = document.getElementById('tut-text')!;

  private eventBanner = document.getElementById('event-banner')!;
  private eventTitle = document.getElementById('event-title')!;
  private eventDesc = document.getElementById('event-desc')!;

  private apprenticeStatus = document.getElementById('apprentice-status')!;
  private apprenticeActions = document.getElementById('apprentice-actions')!;

  private townDrawer = document.getElementById('town-drawer')!;
  private drawerTownName = document.getElementById('drawer-town-name')!;
  private drawerTownDesc = document.getElementById('drawer-town-desc')!;
  private drawerContent = document.getElementById('drawer-content')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptBadge = document.getElementById('concept-badge')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptHistory = document.getElementById('concept-history')!;

  private proofModal = document.getElementById('proof-modal')!;
  private proofTitle = document.getElementById('proof-title')!;
  private proofPrompt = document.getElementById('proof-prompt')!;
  private proofSample = document.getElementById('proof-sample')!;
  private proofOptions = document.getElementById('proof-options')!;
  private proofFeedback = document.getElementById('proof-feedback')!;
  private proofContinueRow = document.getElementById('proof-continue-row')!;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;

  private victoryModal = document.getElementById('victory-modal')!;
  private victoryBody = document.getElementById('victory-body')!;

  private muteBtn = document.getElementById('btn-mute')!;

  private pendingProofTown: TownId | null = null;
  private pendingProofCorrect = false;

  constructor(sim: GameSimulation, getScene: () => MapScene | null) {
    this.sim = sim;
    this.getScene = getScene;
    this.bindControls();
    this.bindSimEvents();
    this.render();
  }

  private bindControls(): void {
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      void gameAudio.initAndUnlock();
      this.sim.startNewGame();
    });

    document.getElementById('btn-skip-tut')?.addEventListener('click', () => {
      this.sim.skipTutorial();
    });

    document.getElementById('btn-close-drawer')?.addEventListener('click', () => {
      this.sim.selectTown(null);
    });

    document.getElementById('btn-grant-break')?.addEventListener('click', () => {
      this.sim.grantApprenticeBreak();
    });

    document.getElementById('btn-nudge-work')?.addEventListener('click', () => {
      this.sim.nudgeApprentice();
    });

    document.getElementById('btn-close-concept')?.addEventListener('click', () => {
      this.conceptModal.classList.add('hidden');
      this.updateModalUiMask();
      this.sim.dismissConceptPopup();
    });

    document.getElementById('btn-proof-done')?.addEventListener('click', () => {
      this.proofModal.classList.add('hidden');
      this.updateModalUiMask();
      if (this.pendingProofTown) {
        this.sim.resolveProofread(this.pendingProofTown, this.pendingProofCorrect);
        this.pendingProofTown = null;
      }
    });

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.openGlossary();
    });

    document.getElementById('btn-close-glossary')?.addEventListener('click', () => {
      this.glossaryModal.classList.add('hidden');
      this.updateModalUiMask();
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = gameAudio.toggleMute();
      this.muteBtn.textContent = muted ? 'Sound: Off' : 'Sound: On';
    });

    document.getElementById('btn-zoom-in')?.addEventListener('click', () => {
      this.getScene()?.zoomBy(0.16);
    });
    document.getElementById('btn-zoom-out')?.addEventListener('click', () => {
      this.getScene()?.zoomBy(-0.16);
    });
    document.getElementById('btn-zoom-fit')?.addEventListener('click', () => {
      this.getScene()?.fitCameraToEurope();
    });

    document.getElementById('btn-continue-endless')?.addEventListener('click', () => {
      this.victoryModal.classList.add('hidden');
      this.sim.continueEndless();
    });

    document.getElementById('btn-play-again')?.addEventListener('click', () => {
      this.victoryModal.classList.add('hidden');
      this.sim.startNewGame();
    });
  }

  private bindSimEvents(): void {
    this.sim.on('stateChanged', () => this.render());
    this.sim.on('conceptPopup', (concept) => this.showConceptPopup(concept));
    this.sim.on('proofreadRequired', (townId, puzzle) =>
      this.showProofreadModal(townId, puzzle)
    );
    this.sim.on('victory', () => this.showVictoryModal());
  }

  private showConceptPopup(concept: ConceptEntry): void {
    this.conceptBadge.textContent = concept.badge;
    this.conceptTitle.textContent = concept.title;
    this.conceptBody.textContent = concept.body;
    this.conceptHistory.textContent = concept.history;
    this.conceptModal.classList.remove('hidden');
    this.updateModalUiMask();
  }

  private showProofreadModal(townId: TownId, puzzle: ProofreadPuzzle): void {
    // Wait until concept popup is closed if it just popped up, or layer cleanly above it
    this.pendingProofTown = townId;
    this.pendingProofCorrect = false;

    this.proofTitle.textContent = `Proofread: ${puzzle.regionLabel}`;
    this.proofPrompt.textContent = puzzle.question;
    this.proofSample.textContent = puzzle.originalSentence;
    this.proofFeedback.classList.add('hidden');
    this.proofContinueRow.classList.add('hidden');
    this.proofOptions.innerHTML = '';

    // Deterministic shuffled order based on puzzle id length
    const opts = [...puzzle.options];
    if (puzzle.id.length % 2 === 1) {
      opts.reverse();
    }

    for (const opt of opts) {
      const btn = document.createElement('button');
      btn.className = 'btn proof-option-btn';
      btn.textContent = opt.text;
      btn.addEventListener('click', () => {
        this.pendingProofCorrect = opt.correct;
        // Disable all option buttons and highlight result
        for (const child of Array.from(this.proofOptions.children)) {
          (child as HTMLButtonElement).disabled = true;
        }
        btn.classList.add(opt.correct ? 'btn-green' : 'btn-primary');
        this.proofFeedback.innerHTML = opt.correct
          ? `<strong>Excellent Proofreading! (+25% Quality Bonus)</strong> ${opt.explanation}`
          : `<strong>Confusing Dialect Kept:</strong> ${opt.explanation}`;
        this.proofFeedback.classList.remove('hidden');
        this.proofContinueRow.classList.remove('hidden');
      });
      this.proofOptions.appendChild(btn);
    }

    this.proofModal.classList.remove('hidden');
    this.updateModalUiMask();
  }

  private openGlossary(): void {
    this.glossaryList.innerHTML = '';

    // Crests summary
    const crestSec = document.createElement('div');
    crestSec.className = 'glossary-entry';
    crestSec.innerHTML = `<strong>Prestigious Press Marks & Royal Crests</strong>`;
    for (const crest of CRESTS) {
      const unlocked = this.sim.unlockedCrests.has(crest.id);
      const row = document.createElement('div');
      row.style.marginTop = '4px';
      row.innerHTML = `${unlocked ? '✅' : '🔒'} <b>${crest.name}</b> (+${crest.priceBonusPct}% sale prices) — <i>${crest.requirementText}</i>`;
      crestSec.appendChild(row);
    }
    this.glossaryList.appendChild(crestSec);

    // Concepts
    for (const entry of Object.values(CONCEPTS)) {
      const div = document.createElement('div');
      div.className = 'glossary-entry';
      div.innerHTML = `<strong>${entry.title}</strong><div>${entry.body}</div><div style="margin-top:4px;color:#2b6b57;">${entry.history}</div>`;
      this.glossaryList.appendChild(div);
    }

    this.glossaryModal.classList.remove('hidden');
    this.updateModalUiMask();
  }

  private showVictoryModal(): void {
    this.victoryBody.innerHTML = `
      By <strong>${this.sim.year}</strong>, your printing network across
      <strong>${this.sim.ownedShops.size} European trade towns</strong> put
      <strong>${this.sim.booksPrinted.toLocaleString()}</strong> books into circulation,
      reaching <strong>100% Vernacular Literacy</strong> and
      <strong>100% Scientific Diagram Accuracy</strong>!
    `;
    this.victoryModal.classList.remove('hidden');
    this.updateModalUiMask();
  }

  private updateModalUiMask(): void {
    const anyModalOpen =
      !this.conceptModal.classList.contains('hidden') ||
      !this.proofModal.classList.contains('hidden') ||
      !this.glossaryModal.classList.contains('hidden') ||
      !this.victoryModal.classList.contains('hidden');
    const uiRoot = document.getElementById('ui-root');
    if (uiRoot) {
      uiRoot.style.visibility = anyModalOpen ? 'hidden' : 'visible';
    }
  }

  render(): void {
    const isTitle = this.sim.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudTop.classList.toggle('hidden', isTitle);
    this.hudMiddle.classList.toggle('hidden', isTitle);
    this.hudBottom.classList.toggle('hidden', isTitle);
    this.updateModalUiMask();

    if (isTitle) return;

    this.statFlorins.textContent = `${Math.floor(this.sim.florins)}`;
    this.statPaper.textContent = `${this.sim.paper}`;
    this.statInk.textContent = `${this.sim.ink}`;
    this.statLiteracy.textContent = `${Math.round(this.sim.literacy)}%`;
    this.statAccuracy.textContent = `${Math.round(this.sim.accuracy)}%`;
    this.statYear.textContent = `${this.sim.year}`;
    this.statBooks.textContent = this.sim.booksPrinted.toLocaleString();

    const bonusPct = Math.round((this.sim.getPriceBonusMultiplier() - 1) * 100);
    this.statPriceBonus.textContent = bonusPct > 0 ? `Crest Bonus: +${bonusPct}% Prices` : '';

    // Crest strip
    for (const crest of CRESTS) {
      const el = document.getElementById(`crest-${crest.id}`);
      if (el) {
        el.classList.toggle('unlocked', this.sim.unlockedCrests.has(crest.id));
      }
    }

    // Tutorial banner
    if (this.sim.tutorialStep < TUTORIAL_STEPS.length) {
      const step = TUTORIAL_STEPS[this.sim.tutorialStep];
      this.tutTitle.textContent = step.title;
      this.tutText.textContent = step.text;
      this.tutBanner.classList.remove('hidden');
    } else {
      this.tutBanner.classList.add('hidden');
    }

    // Supply event banner
    if (this.sim.activeEvent) {
      this.eventTitle.textContent = `⚠ ${this.sim.activeEvent.title} (${Math.ceil(
        this.sim.activeEvent.timeRemainingSec
      )}s)`;
      this.eventDesc.textContent = this.sim.activeEvent.description;
      this.eventBanner.classList.remove('hidden');
    } else {
      this.eventBanner.classList.add('hidden');
    }

    // Apprentice scholar widget
    const app = this.sim.apprentice;
    if (app.status === 'needs_break') {
      this.apprenticeStatus.textContent = 'Requesting a quick Book Break!';
      this.apprenticeStatus.className = 'apprentice-status break-needed';
      this.apprenticeActions.classList.remove('hidden');
    } else if (app.status === 'resting') {
      this.apprenticeStatus.textContent = `Reading quietly (${Math.ceil(app.restTimerSec)}s)…`;
      this.apprenticeStatus.className = 'apprentice-status';
      this.apprenticeActions.classList.add('hidden');
    } else {
      const pct = Math.round((app.speedMultiplier - 1) * 100);
      this.apprenticeStatus.textContent = `Typesetting Boost: +${pct}%`;
      this.apprenticeStatus.className = 'apprentice-status';
      this.apprenticeActions.classList.add('hidden');
    }

    this.renderTownDrawer();
  }

  private renderTownDrawer(): void {
    const townId = this.sim.selectedTown;
    if (!townId) {
      this.townDrawer.classList.add('hidden');
      this.lastDrawerSignature = '';
      return;
    }

    this.townDrawer.classList.remove('hidden');
    const town = TOWNS[townId];
    const owned = this.sim.ownedShops.has(townId);
    const job = this.sim.activeJobs.get(townId);
    const localStock = this.sim.readyStock.filter((s) => s.townId === townId);
    const paperInfo = this.sim.getTownPaperPrice(townId);
    const inkInfo = this.sim.getTownInkPrice(townId);

    // Avoid rebuilding DOM every 60fps tick unless state relevant to drawer changed
    const sig = JSON.stringify({
      townId,
      owned,
      florins: Math.floor(this.sim.florins),
      paper: this.sim.paper,
      ink: this.sim.ink,
      chosenBook: this.chosenBook,
      chosenRun: this.chosenRun,
      jobProg: job ? Math.floor(job.progress * 20) : -1,
      stockIds: localStock.map((s) => s.id),
      orders: this.sim.orders.map((o) => `${o.id}:${o.urgent}`),
      ev: this.sim.activeEvent?.id ?? '',
      crests: this.sim.unlockedCrests.size,
    });
    if (sig === this.lastDrawerSignature) return;
    this.lastDrawerSignature = sig;

    this.drawerTownName.textContent = `${town.name}${owned ? ' · Print Shop' : ''}`;
    this.drawerTownDesc.textContent = `${town.region} · ${town.specialty}`;

    const root = document.createElement('div');
    root.style.display = 'flex';
    root.style.flexDirection = 'column';
    root.style.gap = '9px';

    // 1. Supply Market Section (available in every town so players can import during shortages/strikes!)
    const marketSec = document.createElement('div');
    marketSec.className = 'drawer-section';
    marketSec.innerHTML = `<div class="section-heading"><span>Local Supply Market</span><span>${owned ? 'Instant' : 'Via Caravan'}</span></div>`;
    const grid = document.createElement('div');
    grid.className = 'market-grid';

    const paperCard = document.createElement('div');
    paperCard.className = 'market-card';
    paperCard.innerHTML = `
      <div><strong>📜 Rag Paper (10)</strong></div>
      <div class="price-tag ${paperInfo.surcharge ? 'shortage' : ''}">
        ${paperInfo.blocked ? 'MILL ON STRIKE' : `${paperInfo.price} Florins`}
      </div>
    `;
    const buyPaperBtn = document.createElement('button');
    buyPaperBtn.className = 'btn';
    buyPaperBtn.textContent = owned ? 'Buy +10 Paper' : 'Import +10 Paper';
    buyPaperBtn.disabled = paperInfo.blocked || this.sim.florins < paperInfo.price;
    buyPaperBtn.addEventListener('click', () => this.sim.buySupply(townId, 'paper', 10));
    paperCard.appendChild(buyPaperBtn);

    const inkCard = document.createElement('div');
    inkCard.className = 'market-card';
    inkCard.innerHTML = `
      <div><strong>🖋️ Lampblack Ink (10)</strong></div>
      <div class="price-tag ${inkInfo.surcharge ? 'shortage' : ''}">
        ${inkInfo.price} Florins${inkInfo.surcharge ? ' (SHORTAGE)' : ''}
      </div>
    `;
    const buyInkBtn = document.createElement('button');
    buyInkBtn.className = 'btn';
    buyInkBtn.textContent = owned ? 'Buy +10 Ink' : 'Import +10 Ink';
    buyInkBtn.disabled = this.sim.florins < inkInfo.price;
    buyInkBtn.addEventListener('click', () => this.sim.buySupply(townId, 'ink', 10));
    inkCard.appendChild(buyInkBtn);

    grid.append(paperCard, inkCard);
    marketSec.appendChild(grid);
    root.appendChild(marketSec);

    // 2. If not owned, show Establish Print Shop + local active orders
    if (!owned) {
      const expandSec = document.createElement('div');
      expandSec.className = 'drawer-section';
      expandSec.innerHTML = `
        <div class="section-heading"><span>Expand Your Network</span><span>${town.shopCost} Fl</span></div>
        <div style="font-size:13px;color:var(--ink-muted);margin-bottom:8px;">
          Open a local wooden screw press in <strong>${town.name}</strong> to print directly here, access local supply prices instantly, and multiply literacy growth across Europe!
        </div>
      `;
      const openBtn = document.createElement('button');
      openBtn.className = 'btn btn-gold';
      openBtn.style.width = '100%';
      openBtn.textContent = `Establish Print Shop (${town.shopCost} Florins)`;
      openBtn.disabled = this.sim.florins < town.shopCost;
      openBtn.addEventListener('click', () => this.sim.establishPrintShop(townId));
      expandSec.appendChild(openBtn);
      root.appendChild(expandSec);
    } else {
      // 3. Printing Press Section (Owned shop)
      const pressSec = document.createElement('div');
      pressSec.className = 'drawer-section';
      pressSec.innerHTML = `<div class="section-heading"><span>Screw Printing Press</span><span>${job ? 'Pressing…' : 'Idle'}</span></div>`;

      if (job) {
        const bCfg = BOOK_TYPES[job.bookType];
        const rCfg = RUN_SIZES[job.runSize];
        const pct = Math.round(job.progress * 100);
        pressSec.innerHTML += `
          <div style="font-size:13.5px;font-weight:700;">${bCfg.icon} ${rCfg.name}: ${rCfg.copies} ${bCfg.name}s (${pct}%)</div>
          <div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
          <div style="font-size:12px;color:var(--ink-muted);">Lukas is typesetting at ${Math.round(this.sim.apprentice.speedMultiplier * 100)}% speed.</div>
        `;
      } else {
        // Book type selector
        const bookRow = document.createElement('div');
        bookRow.className = 'selector-row';
        for (const b of Object.values(BOOK_TYPES)) {
          const chip = document.createElement('button');
          chip.className = `chip-btn ${this.chosenBook === b.id ? 'active' : ''}`;
          chip.textContent = `${b.icon} ${b.shortName}`;
          chip.addEventListener('click', () => {
            this.chosenBook = b.id;
            this.lastDrawerSignature = '';
            this.renderTownDrawer();
          });
          bookRow.appendChild(chip);
        }
        pressSec.appendChild(bookRow);

        // Run size selector
        const runRow = document.createElement('div');
        runRow.className = 'selector-row';
        for (const r of Object.values(RUN_SIZES)) {
          const chip = document.createElement('button');
          chip.className = `chip-btn ${this.chosenRun === r.id ? 'active' : ''}`;
          chip.innerHTML = `${r.name}<br><span style="font-size:11px;font-weight:400;">${r.copies} copies</span>`;
          chip.addEventListener('click', () => {
            this.chosenRun = r.id;
            this.lastDrawerSignature = '';
            this.renderTownDrawer();
          });
          runRow.appendChild(chip);
        }
        pressSec.appendChild(runRow);

        // Unit Economics preview
        const costs = this.sim.getRunCosts(this.chosenRun);
        const rCfg = RUN_SIZES[this.chosenRun];
        const bCfg = BOOK_TYPES[this.chosenBook];
        const estMaterialFlorins = costs.paper * 1.2 + costs.ink * 1.2 + costs.upkeep;
        const unitCost = (estMaterialFlorins / rCfg.copies).toFixed(2);
        const estRevenue = Math.round(
          bCfg.basePricePerBatch *
            rCfg.revenueMultiplier *
            this.sim.getPriceBonusMultiplier()
        );

        const ecoBox = document.createElement('div');
        ecoBox.className = 'economics-box';
        ecoBox.innerHTML = `
          <div><strong>Costs:</strong> ${costs.paper} Paper · ${costs.ink} Ink · ${costs.upkeep} Fl alloy upkeep</div>
          <div><strong>Unit Economics:</strong> ~${unitCost} Fl/book · Est. Sale: <strong>${estRevenue}+ Fl</strong> · Impact: <strong>${rCfg.impactMultiplier}×</strong></div>
        `;
        pressSec.appendChild(ecoBox);

        const canAfford =
          this.sim.paper >= costs.paper &&
          this.sim.ink >= costs.ink &&
          this.sim.florins >= costs.upkeep;

        const startBtn = document.createElement('button');
        startBtn.className = 'btn btn-primary';
        startBtn.style.width = '100%';
        startBtn.textContent = canAfford
          ? `Start Print Run (${rCfg.copies} ${bCfg.shortName}s)`
          : 'Need More Paper, Ink, or Florins';
        startBtn.disabled = !canAfford;
        startBtn.addEventListener('click', () =>
          this.sim.startPrintRun(townId, this.chosenBook, this.chosenRun)
        );
        pressSec.appendChild(startBtn);
      }
      root.appendChild(pressSec);

      // 4. Ready Stock & Shipping Dispatch
      if (localStock.length > 0) {
        const shipSec = document.createElement('div');
        shipSec.className = 'drawer-section';
        shipSec.innerHTML = `<div class="section-heading"><span>Ready Books to Ship</span><span>${localStock.length} batch${localStock.length > 1 ? 'es' : ''}</span></div>`;

        for (const stk of localStock) {
          const bCfg = BOOK_TYPES[stk.bookType];
          const item = document.createElement('div');
          item.style.marginBottom = '8px';
          item.innerHTML = `<div style="font-size:13.5px;font-weight:700;margin-bottom:4px;">${bCfg.icon} ${stk.copies} ${bCfg.name}s${stk.qualityBonus > 1 ? ' ✨' : ''}</div>`;

          const btnWrap = document.createElement('div');
          btnWrap.style.display = 'flex';
          btnWrap.style.flexWrap = 'wrap';
          btnWrap.style.gap = '5px';

          // Show matching active orders first, then best trade destinations
          const matchingOrders = this.sim.orders.filter(
            (o) => o.bookType === stk.bookType && o.townId !== townId
          );
          const shownTowns = new Set<TownId>();

          for (const ord of matchingOrders) {
            shownTowns.add(ord.townId);
            const btn = document.createElement('button');
            btn.className = ord.urgent ? 'btn btn-primary' : 'btn btn-green';
            btn.style.fontSize = '12.5px';
            btn.textContent = `Ship -> ${TOWNS[ord.townId].name} (+${ord.bonusFlorins} Fl Order)`;
            btn.addEventListener('click', () =>
              this.sim.shipStock(stk.id, ord.townId, ord.id)
            );
            btnWrap.appendChild(btn);
          }

          // Fallback: up to 2 other towns
          for (const other of Object.values(TOWNS)) {
            if (other.id === townId || shownTowns.has(other.id)) continue;
            if (btnWrap.children.length >= 3) break;
            const btn = document.createElement('button');
            btn.className = 'btn';
            btn.style.fontSize = '12.5px';
            btn.textContent = `Ship -> ${other.name}`;
            btn.addEventListener('click', () => this.sim.shipStock(stk.id, other.id));
            btnWrap.appendChild(btn);
          }

          item.appendChild(btnWrap);
          shipSec.appendChild(item);
        }
        root.appendChild(shipSec);
      }
    }

    // 5. Active European Book Orders overview
    const ordSec = document.createElement('div');
    ordSec.className = 'drawer-section';
    ordSec.innerHTML = `<div class="section-heading"><span>Active Book Orders</span><span>${this.sim.orders.length} open</span></div>`;
    if (this.sim.orders.length === 0) {
      ordSec.innerHTML += `<div style="font-size:13px;color:var(--ink-muted);">New orders arriving from merchants soon…</div>`;
    } else {
      for (const ord of this.sim.orders) {
        const bCfg = BOOK_TYPES[ord.bookType];
        const row = document.createElement('div');
        row.className = 'order-item';
        row.innerHTML = `
          <span>${ord.urgent ? '🔥 ' : ''}${bCfg.icon} <strong>${TOWNS[ord.townId].name}</strong> wants ${bCfg.name}</span>
          <span style="font-weight:700;color:${ord.urgent ? 'var(--wax-red)' : 'var(--verdigris)'};">+${ord.bonusFlorins} Fl</span>
        `;
        ordSec.appendChild(row);
      }
    }
    root.appendChild(ordSec);

    this.drawerContent.innerHTML = '';
    this.drawerContent.appendChild(root);
  }
}
