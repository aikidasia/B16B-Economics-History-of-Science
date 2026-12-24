import { MarketSimulation } from '../simulation';
import { BoardRenderer } from '../canvas/boardRenderer';
import { SECTORS, MERGER_CASES } from '../data/sectors';
import { CONCEPTS, TUTORIAL_STEPS } from '../data/concepts';
import { SectorId } from '../types';
import { sound } from '../audio';

export class UIController {
  private sim: MarketSimulation;
  private renderer: BoardRenderer;

  private appEl = document.getElementById('app')!;
  private sectorNavEl = document.getElementById('sector-nav')!;
  private fundsValEl = document.getElementById('funds-val')!;
  private hudFundsEl = document.getElementById('hud-funds')!;
  private scoreValEl = document.getElementById('score-val')!;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private freezeBannerEl = document.getElementById('freeze-banner')!;
  private freezeTimerEl = document.getElementById('freeze-timer')!;

  private strategyPanelEl = document.getElementById('strategy-panel')!;
  private pieLegendEl = document.getElementById('pie-legend')!;
  private hhiBadgeEl = document.getElementById('hhi-badge')!;
  private sectorStatusTagEl = document.getElementById('sector-status-tag')!;

  private surplusValEl = document.getElementById('surplus-val')!;
  private surplusTargetEl = document.getElementById('surplus-target')!;
  private surplusFillEl = document.getElementById('surplus-fill')!;
  private surplusMarkerEl = document.getElementById('surplus-marker')!;

  private rdValEl = document.getElementById('rd-val')!;
  private rdTargetEl = document.getElementById('rd-target')!;
  private rdFillEl = document.getElementById('rd-fill')!;
  private rdMarkerEl = document.getElementById('rd-marker')!;

  private advisorCardEl = document.getElementById('advisor-card')!;
  private advisorTitleEl = document.getElementById('advisor-title')!;
  private advisorTextEl = document.getElementById('advisor-text')!;

  private titleOverlayEl = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnContinue = document.getElementById('btn-continue') as HTMLButtonElement;

  private modalOverlayEl = document.getElementById('modal-overlay')!;
  private modalCardEl = document.getElementById('modal-card')!;

  constructor(sim: MarketSimulation, renderer: BoardRenderer) {
    this.sim = sim;
    this.renderer = renderer;

    this.bindStaticControls();

    this.sim.on('change', () => this.renderAll());
    this.sim.on('tick', () => this.renderFreezeBanner());
    this.sim.on('burst', (color: string) => this.renderer.spawnBurst(color, 30));

    this.renderAll();
  }

  private bindStaticControls(): void {
    this.btnStart.addEventListener('click', () => this.sim.startNewGame(false));
    this.btnContinue.addEventListener('click', () => this.sim.startNewGame(true));

    this.btnGlossary.addEventListener('click', () => this.sim.toggleGlossary());
    this.btnMute.addEventListener('click', () => {
      const muted = sound.toggleMute();
      this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
    });
    this.btnRestart.addEventListener('click', () => {
      this.sim.startNewGame(false);
    });
  }

  private renderFreezeBanner(): void {
    const frozen = this.sim.isFrozen();
    this.freezeBannerEl.classList.toggle('visible', frozen);
    this.renderer.setFreezeActive(frozen);
    if (frozen) {
      this.freezeTimerEl.textContent = `${this.sim.marketFreezeRemaining.toFixed(1)}s`;
    }
  }

  public renderAll(): void {
    this.btnMute.textContent = sound.isMuted() ? 'Sound: Off' : 'Sound: On';

    // Title overlay visibility
    const isTitle = this.sim.screen === 'title';
    this.titleOverlayEl.classList.toggle('visible', isTitle);
    this.btnContinue.style.display = this.sim.hasSavedProgress ? 'inline-flex' : 'none';

    // HUD Stats
    this.fundsValEl.textContent = `$${this.sim.funds.toLocaleString()}M`;
    this.hudFundsEl.classList.toggle('low', this.sim.funds <= 300);
    this.scoreValEl.textContent = this.sim.score.toLocaleString();

    this.renderSectorNav();
    this.renderFreezeBanner();
    this.renderStrategyPanel();
    this.renderTelemetry();
    const modalVisible = this.renderModal();
    this.appEl.classList.toggle('hidden-behind-modal', isTitle || modalVisible);
  }

  private renderSectorNav(): void {
    const ids: SectorId[] = [1, 2, 3, 4];
    this.sectorNavEl.innerHTML = '';

    for (const id of ids) {
      const sec = SECTORS[id];
      const unlocked = this.sim.unlockedSectors.includes(id);
      const cleared = this.sim.clearedSectors.includes(id);
      const active = this.sim.currentSector === id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sector-pill${active ? ' active' : ''}${cleared ? ' cleared' : ''}`;
      btn.disabled = !unlocked;
      const prefix = cleared ? '✓ ' : unlocked ? '' : '🔒 ';
      btn.textContent = `${prefix}${sec.shortName}`;
      btn.addEventListener('click', () => this.sim.selectSector(id));
      this.sectorNavEl.appendChild(btn);
    }
  }

  private renderStrategyPanel(): void {
    const id = this.sim.currentSector;
    const sec = SECTORS[id];
    const rt = this.sim.runtime[id];
    const frozen = this.sim.isFrozen();

    this.strategyPanelEl.innerHTML = '';

    // Inline Interactive Tutorial Wizard (non-blocking, sits cleanly above the live matrix!)
    if (this.sim.tutorialStep !== null && this.sim.screen === 'playing') {
      const step = TUTORIAL_STEPS[this.sim.tutorialStep];
      const isLast = this.sim.tutorialStep === TUTORIAL_STEPS.length - 1;
      const dots = TUTORIAL_STEPS.map(
        (_, i) => `<span class="step-dot${i === this.sim.tutorialStep ? ' active' : ''}"></span>`
      ).join('');
      const dock = document.createElement('div');
      dock.className = 'tutorial-dock';
      dock.innerHTML = `
        <div class="tutorial-dock-head">
          <span class="tutorial-dock-title">${step.kicker}: ${step.title}</span>
          <div class="step-dots">${dots}</div>
        </div>
        <div class="tutorial-dock-body">${step.body}</div>
        <div class="tutorial-dock-foot">
          <span style="font-size:12px; color:#fde68a;">Tip: ${step.tip}</span>
          <div class="btn-row">
            <button class="btn" id="m-skip-tut" type="button" style="min-height:34px; padding:4px 10px; font-size:12px;">Skip</button>
            <button class="btn btn-primary" id="m-next-tut" type="button" style="min-height:34px; padding:4px 12px; font-size:12px;">${isLast ? 'Got It' : 'Next'}</button>
          </div>
        </div>
      `;
      this.strategyPanelEl.appendChild(dock);
      dock.querySelector('#m-skip-tut')?.addEventListener('click', () => this.sim.finishTutorial());
      dock.querySelector('#m-next-tut')?.addEventListener('click', () => this.sim.nextTutorialStep());
    }

    // Header
    const header = document.createElement('div');
    header.className = 'sector-header';
    header.innerHTML = `
      <div>
        <div class="sector-tag">Sector ${sec.id} of 4</div>
        <h2 class="sector-title">${sec.title}</h2>
        <div class="sector-sub">${sec.subtitle}</div>
      </div>
      <div class="goal-pill">
        <span class="g-surplus">Surplus ≥ ${sec.targetSurplus}%</span>
        <span>&bull;</span>
        <span class="g-rd">R&amp;D ≥ ${sec.targetRd}%</span>
      </div>
    `;
    this.strategyPanelEl.appendChild(header);

    // 2x2 Payoff Matrix
    const matrixWrap = document.createElement('div');
    matrixWrap.className = 'matrix-wrap';

    const matLabel = document.createElement('div');
    matLabel.className = 'section-label';
    matLabel.innerHTML = `
      <span>2×2 Payoff Matrix: ${sec.firmAName} vs. ${sec.firmBName}</span>
      <span style="color:${rt.nashFound ? 'var(--green)' : 'var(--amber)'}">${rt.nashFound ? '✓ Nash Found' : 'Select Nash Cell'}</span>
    `;
    matrixWrap.appendChild(matLabel);

    const grid = document.createElement('div');
    grid.className = 'matrix-grid';

    // Corner
    const corner = document.createElement('div');
    corner.className = 'matrix-corner';
    corner.innerHTML = `<span class="a-lbl">${sec.firmAName} ↓</span><span class="b-lbl">${sec.firmBName} →</span>`;
    grid.appendChild(corner);

    // Column headers
    for (let c = 0; c < 2; c++) {
      const ch = document.createElement('div');
      ch.className = 'matrix-hdr col';
      ch.innerHTML = `${sec.colHeaders[c]}<small>${sec.colSubs[c]}</small>`;
      grid.appendChild(ch);
    }

    // Rows
    for (let r = 0; r < 2; r++) {
      const rh = document.createElement('div');
      rh.className = 'matrix-hdr row';
      rh.innerHTML = `${sec.rowHeaders[r]}<small>${sec.rowSubs[r]}</small>`;
      grid.appendChild(rh);

      for (let c = 0; c < 2; c++) {
        const cell = sec.cells.find((x) => x.row === r && x.col === c)!;
        const isMysteryHidden = Boolean(cell.isMystery && !rt.mysterySolved);
        const isSelected = rt.selectedCellId === cell.id;
        const isNashFound = cell.isNash && rt.nashFound;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = frozen;
        btn.className = `matrix-cell${isSelected ? ' selected' : ''}${isNashFound ? ' nash-found' : ''}${isMysteryHidden ? ' mystery' : ''}`;

        if (isMysteryHidden) {
          btn.innerHTML = `
            <div class="payoff-pair"><span class="payoff-a">?</span><span class="payoff-sep">/</span><span class="payoff-b">?</span></div>
            <div class="cell-note">Fill missing payoff below</div>
          `;
        } else {
          btn.innerHTML = `
            ${isNashFound ? '<span class="nash-badge">NASH</span>' : ''}
            <div class="payoff-pair">
              <span class="payoff-a">${cell.labelA}</span>
              <span class="payoff-sep">/</span>
              <span class="payoff-b">${cell.labelB}</span>
            </div>
            <div class="cell-note">${cell.note}</div>
          `;
        }

        btn.addEventListener('click', () => this.sim.selectMatrixCell(cell.id));
        grid.appendChild(btn);
      }
    }

    matrixWrap.appendChild(grid);
    this.strategyPanelEl.appendChild(matrixWrap);

    // Mystery Puzzle Box (Sector 2)
    if (sec.mysteryOptions && !rt.mysterySolved) {
      const pBox = document.createElement('div');
      pBox.className = 'puzzle-box';
      pBox.innerHTML = `
        <div class="section-label"><span style="color:var(--amber)">Interactive Matrix Puzzle</span><span>Step 1</span></div>
        <div class="puzzle-prompt">${sec.mysteryPrompt}</div>
      `;
      const row = document.createElement('div');
      row.className = 'btn-row';
      sec.mysteryOptions.forEach((opt, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.disabled = frozen;
        b.textContent = opt.label;
        b.addEventListener('click', () => this.sim.answerMystery(idx));
        row.appendChild(b);
      });
      pBox.appendChild(row);
      this.strategyPanelEl.appendChild(pBox);
    }

    // Sector-specific Real-World Policy Tools
    this.appendSectorPolicyTools(id, frozen);
  }

  private appendSectorPolicyTools(id: SectorId, frozen: boolean): void {
    const rt = this.sim.runtime[id];
    const box = document.createElement('div');
    box.className = 'policy-box';

    if (id === 1) {
      box.innerHTML = `
        <div class="section-label"><span>Policy Lab • Price-Taker Experiment</span><span>Marginal Cost: $3.50</span></div>
        <div class="slider-row">
          <div class="slider-head">
            <span>Test Valley Farm's Apple Price</span>
            <span class="slider-val">$${rt.farmerTestPrice.toFixed(2)} / basket</span>
          </div>
        </div>
      `;
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = '3.6';
      slider.max = '6.0';
      slider.step = '0.2';
      slider.value = String(rt.farmerTestPrice);
      slider.disabled = frozen;
      slider.addEventListener('input', () => this.sim.setFarmerTestPrice(parseFloat(slider.value)));
      box.querySelector('.slider-row')!.appendChild(slider);

      const note = document.createElement('div');
      note.className = 'cell-note';
      note.textContent =
        'Try sliding above $4.00 to see shoppers flee to neighboring farms—then click the Competitive Equilibrium cell in the matrix to clear Sector 1!';
      box.appendChild(note);
    } else if (id === 2) {
      box.innerHTML = `
        <div class="section-label"><span>Policy Tool • Cartel &amp; Price-War Desk</span><span>Duopoly Oversight</span></div>
        <div class="puzzle-prompt">Test a secret Cartel agreement to see why it collapses, then enforce a Fair-Competition Ruling after locating the Nash Equilibrium.</div>
      `;
      const row = document.createElement('div');
      row.className = 'btn-row';

      const bCartel = document.createElement('button');
      bCartel.type = 'button';
      bCartel.className = 'btn btn-amber';
      bCartel.disabled = frozen;
      bCartel.textContent = 'Test $3 Cartel Deal';
      bCartel.addEventListener('click', () => this.sim.testCartelDeal());

      const bRuling = document.createElement('button');
      bRuling.type = 'button';
      bRuling.className = 'btn btn-success';
      bRuling.disabled = frozen || rt.fairRulingIssued;
      bRuling.textContent = rt.fairRulingIssued ? '✓ Fair-Competition Ruling Active' : 'Enforce Anti-Cartel Ruling';
      bRuling.addEventListener('click', () => this.sim.issueFairCompetitionRuling());

      row.append(bCartel, bRuling);
      box.appendChild(row);
    } else if (id === 3) {
      box.innerHTML = `
        <div class="section-label"><span>Public Utility Tool • Price-Cap Slider</span><span>Natural Monopoly Oversight</span></div>
        <div class="slider-row">
          <div class="slider-head">
            <span>Regulated Water Rate Cap</span>
            <span class="slider-val">$${rt.waterPriceCap.toFixed(2)} / 1,000 gal</span>
          </div>
        </div>
      `;
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = '2.0';
      slider.max = '9.0';
      slider.step = '0.5';
      slider.value = String(rt.waterPriceCap);
      slider.disabled = frozen;
      slider.addEventListener('input', () => this.sim.setWaterPriceCap(parseFloat(slider.value)));
      box.querySelector('.slider-row')!.appendChild(slider);

      const row = document.createElement('div');
      row.className = 'btn-row';
      const grantBtn = document.createElement('button');
      grantBtn.type = 'button';
      grantBtn.className = rt.pipeUpgradeGrant ? 'btn btn-success' : 'btn btn-primary';
      grantBtn.disabled = frozen;
      grantBtn.textContent = rt.pipeUpgradeGrant ? '✓ Smart-Pipe R&D Grant Active (+14% R&D)' : 'Enable Smart-Pipe R&D Grant';
      grantBtn.addEventListener('click', () => this.sim.togglePipeUpgradeGrant());
      row.appendChild(grantBtn);
      box.appendChild(row);
    } else if (id === 4) {
      const mCase = MERGER_CASES[rt.mergerIndex];
      const allResolved = rt.resolvedMergers.length === MERGER_CASES.length;

      if (allResolved) {
        box.innerHTML = `
          <div class="section-label"><span style="color:var(--green)">All Merger Reviews Complete!</span><span>2 / 2 Resolved</span></div>
          <div class="puzzle-prompt">Great work! Make sure you have also clicked the Fair Competition Nash Equilibrium cell in the matrix above to finalize Sector 4.</div>
        `;
      } else if (mCase) {
        box.innerHTML = `
          <div class="section-label"><span>Antitrust Merger Review Checklist</span><span>${rt.resolvedMergers.length} / ${MERGER_CASES.length} Cases Cleared</span></div>
          <div style="font-weight:700; color:var(--cyan); font-size:15px;">${mCase.title}</div>
          <div class="puzzle-prompt">${mCase.firms}. ${mCase.summary}</div>
        `;

        const list = document.createElement('div');
        list.className = 'checklist';
        for (const item of mCase.checklist) {
          const checked = rt.checkedIds.includes(item.id);
          const el = document.createElement('div');
          el.className = `check-item${checked ? ' checked' : ''}`;
          el.innerHTML = `
            <span class="check-box">${checked ? '✓' : ''}</span>
            <div>
              <div style="font-weight:700;">${item.label}</div>
              ${
                checked
                  ? `<div style="font-size:12px; color:${item.isRisk ? '#fca5a5' : '#86efac'};">${item.finding}</div>`
                  : `<div style="font-size:12px; color:var(--text-muted);">Tap to run economic audit</div>`
              }
            </div>
          `;
          el.addEventListener('click', () => this.sim.toggleChecklistItem(item.id));
          list.appendChild(el);
        }
        box.appendChild(list);

        const row = document.createElement('div');
        row.className = 'btn-row';

        const bBlock = document.createElement('button');
        bBlock.type = 'button';
        bBlock.className = 'btn btn-danger';
        bBlock.disabled = frozen;
        bBlock.textContent = 'Block Merger';
        bBlock.addEventListener('click', () => this.sim.submitMergerDecision('block'));

        const bApprove = document.createElement('button');
        bApprove.type = 'button';
        bApprove.className = 'btn btn-success';
        bApprove.disabled = frozen;
        bApprove.textContent = 'Approve Merger';
        bApprove.addEventListener('click', () => this.sim.submitMergerDecision('approve'));

        row.append(bBlock, bApprove);
        box.appendChild(row);
      }
    }

    this.strategyPanelEl.appendChild(box);
  }

  private renderTelemetry(): void {
    const sec = SECTORS[this.sim.currentSector];
    const { surplus, rd, slices, hhi } = this.sim.getMetrics();

    this.renderer.setSlices(slices);

    // HHI Market Concentration badge
    if (hhi >= 4500) {
      this.hhiBadgeEl.className = 'hhi-tag high';
      this.hhiBadgeEl.textContent = `High Concentration (HHI ${hhi})`;
    } else if (hhi >= 2200) {
      this.hhiBadgeEl.className = 'hhi-tag mid';
      this.hhiBadgeEl.textContent = `Concentrated (HHI ${hhi})`;
    } else {
      this.hhiBadgeEl.className = 'hhi-tag low';
      this.hhiBadgeEl.textContent = `Competitive (HHI ${hhi})`;
    }

    // Pie legend
    this.pieLegendEl.innerHTML = '';
    slices.forEach((s, idx) => {
      const row = document.createElement('div');
      row.className = 'legend-row';
      row.innerHTML = `
        <span class="legend-left">
          <span class="legend-dot" style="background:${s.color}"></span>
          <span class="legend-name">${s.name}</span>
        </span>
        <span class="legend-pct">${s.share}%</span>
      `;
      row.addEventListener('mouseenter', () => this.renderer.setHighlightedSlice(idx));
      row.addEventListener('mouseleave', () => this.renderer.setHighlightedSlice(-1));
      row.addEventListener('click', () => this.renderer.setHighlightedSlice(idx));
      this.pieLegendEl.appendChild(row);
    });

    // Meters
    this.surplusValEl.textContent = `${surplus}%`;
    this.surplusTargetEl.textContent = `Goal: ${sec.targetSurplus}%`;
    this.surplusFillEl.style.width = `${surplus}%`;
    this.surplusMarkerEl.style.left = `${sec.targetSurplus}%`;

    this.rdValEl.textContent = `${rd}%`;
    this.rdTargetEl.textContent = `Goal: ${sec.targetRd}%`;
    this.rdFillEl.style.width = `${rd}%`;
    this.rdMarkerEl.style.left = `${sec.targetRd}%`;

    const cleared = this.sim.clearedSectors.includes(this.sim.currentSector);
    this.sectorStatusTagEl.textContent = cleared ? '✓ Sector Cleared' : 'In Progress';
    this.sectorStatusTagEl.style.color = cleared ? 'var(--green)' : 'var(--cyan)';

    // Advisor
    this.advisorCardEl.className = `advisor-card ${this.sim.advisor.tone === 'info' ? '' : this.sim.advisor.tone}`;
    this.advisorTitleEl.textContent = this.sim.advisor.title;
    this.advisorTextEl.textContent = this.sim.advisor.text;
  }

  private renderModal(): boolean {
    // Priority: Victory / GameOver > Sector Cleared > Concept Pop-up > Glossary
    if (this.sim.screen === 'victory') {
      this.showModal(`
        <div class="modal-kicker" style="color:var(--green)">Campaign Complete &bull; Chief Economist</div>
        <h2 class="modal-title">All 4 Industry Sectors Balanced!</h2>
        <p class="modal-body">
          You mastered Perfect Competition, Cartel Prisoner’s Dilemmas, Natural Monopoly oversight, and Antitrust Merger Reviews—keeping Consumer Surplus high while preserving R&amp;D innovation!
        </p>
        <div class="example-box" style="border-left-color:var(--green); color:#bbf7d0;">
          <strong style="color:var(--green)">Final Policy Scorecard</strong>
          Final Score: ${this.sim.score.toLocaleString()} &bull; Policy Funds: $${this.sim.funds.toLocaleString()}M &bull; Concepts Mastered: ${this.sim.seenConcepts.size} / ${Object.keys(CONCEPTS).length}
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" id="m-replay" type="button">Play Again</button>
        </div>
      `);
      document.getElementById('m-replay')?.addEventListener('click', () => this.sim.startNewGame(false));
      return true;
    }

    if (this.sim.screen === 'gameover') {
      this.showModal(`
        <div class="modal-kicker" style="color:var(--red)">Policy Funds Depleted</div>
        <h2 class="modal-title">Market Confidence Lost</h2>
        <p class="modal-body">
          Repeated failed antitrust rulings drained your Policy Funds to $0M. Review the Antitrust Checklist factors—Market Share, Consumer Surplus, and R&amp;D Incentives—and try again!
        </p>
        <div class="modal-footer">
          <button class="btn btn-primary" id="m-restart" type="button">Restart Campaign</button>
        </div>
      `);
      document.getElementById('m-restart')?.addEventListener('click', () => this.sim.startNewGame(false));
      return true;
    }

    if (this.sim.sectorClearedModal !== null) {
      const id = this.sim.sectorClearedModal;
      const sec = SECTORS[id];
      const hasNext = id < 4;
      this.showModal(`
        <div class="modal-kicker" style="color:var(--green)">Sector ${id} Cleared!</div>
        <h2 class="modal-title">${sec.title} Balanced</h2>
        <p class="modal-body">
          You reached both the Consumer Surplus (${sec.targetSurplus}%+) and R&amp;D Innovation (${sec.targetRd}%+) targets and earned <strong>+$${sec.rewardFunds}M Policy Funds</strong> and <strong>+${sec.rewardScore} Score</strong>.
        </p>
        <div class="example-box" style="border-left-color:var(--cyan); color:#bae6fd;">
          <strong style="color:var(--cyan)">${hasNext ? 'Next Sector Unlocked' : 'Final Milestone Reached'}</strong>
          ${hasNext ? `Sector ${id + 1}: ${SECTORS[(id + 1) as SectorId].title} is now open on the treaty table.` : 'All 4 sectors are complete—view your Chief Economist scorecard!'}
        </div>
        <div class="modal-footer">
          <button class="btn btn-success" id="m-next-sector" type="button">${hasNext ? `Enter Sector ${id + 1}` : 'View Final Results'}</button>
        </div>
      `);
      document.getElementById('m-next-sector')?.addEventListener('click', () => this.sim.dismissModal());
      return true;
    }

    if (this.sim.activeConceptId !== null && this.sim.screen === 'playing') {
      const c = CONCEPTS[this.sim.activeConceptId];
      if (c) {
        this.showModal(`
          <div class="modal-kicker">${c.kicker} &bull; Concept Briefing</div>
          <h2 class="modal-title">${c.title}</h2>
          <p class="modal-body">${c.plainDefinition}</p>
          <div class="example-box">
            <strong>Real-World Example</strong>
            ${c.realWorldExample}
          </div>
          <div class="modal-footer">
            <span style="font-size:12px; color:var(--text-muted);">Saved to your ? Concepts glossary</span>
            <button class="btn btn-primary" id="m-got-it" type="button">Got It!</button>
          </div>
        `);
        document.getElementById('m-got-it')?.addEventListener('click', () => this.sim.dismissModal());
        return true;
      }
    }

    if (this.sim.glossaryOpen) {
      const itemsHtml = Object.values(CONCEPTS)
        .map(
          (c) => `
          <div class="glossary-item">
            <h4>${c.title}</h4>
            <p>${c.plainDefinition}</p>
          </div>
        `
        )
        .join('');
      this.showModal(`
        <div class="modal-kicker">K–12 Plain-English Reference</div>
        <h2 class="modal-title">Economics Concept Glossary</h2>
        <div class="glossary-list">${itemsHtml}</div>
        <div class="modal-footer">
          <button class="btn btn-primary" id="m-close-gloss" type="button">Close</button>
        </div>
      `);
      document.getElementById('m-close-gloss')?.addEventListener('click', () => this.sim.toggleGlossary());
      return true;
    }

    this.modalOverlayEl.classList.remove('visible');
    return false;
  }

  private showModal(html: string): void {
    this.modalCardEl.innerHTML = html;
    this.modalOverlayEl.classList.add('visible');
  }
}
