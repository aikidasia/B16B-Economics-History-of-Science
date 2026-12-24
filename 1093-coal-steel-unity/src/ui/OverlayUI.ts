import { CAMPAIGN_CHAPTERS, GLOSSARY_TERMS, NATIONS } from '../data/campaignData';
import { gameState } from '../gameState';
import { sound } from '../audio';
import type { CompromiseScenario, ConceptWizard } from '../types';

export class OverlayUI {
  private titleOverlay: HTMLElement;
  private topHud: HTMLElement;
  private plannerPanel: HTMLElement;
  private mapBanner: HTMLElement;
  private mapBannerText: HTMLElement;

  private hudYear: HTMLElement;
  private hudPeaceBar: HTMLElement;
  private hudPeaceText: HTMLElement;
  private hudDp: HTMLElement;
  private hudPartners: HTMLElement;
  private btnMute: HTMLButtonElement;

  private plannerEra: HTMLElement;
  private plannerTitle: HTMLElement;
  private plannerBody: HTMLElement;
  private plannerFooter: HTMLElement;

  private conceptModal: HTMLElement;
  private conceptEyebrow: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptBody: HTMLElement;
  private conceptRealWorld: HTMLElement;

  private compromiseModal: HTMLElement;
  private compromiseTitle: HTMLElement;
  private compromiseDesc: HTMLElement;
  private compromiseBars: HTMLElement;
  private compromiseSlider: HTMLInputElement;
  private sliderLeftLabel: HTMLElement;
  private sliderRightLabel: HTMLElement;
  private compromiseDpBadge: HTMLElement;
  private compromiseTools: HTMLElement;
  private btnCompromiseConfirm: HTMLButtonElement;

  private glossaryModal: HTMLElement;
  private glossaryList: HTMLElement;

  private victoryModal: HTMLElement;
  private victorySummary: HTMLElement;
  private victoryStats: HTMLElement;

  private toastEl: HTMLElement;
  private toastTimeout: number | null = null;

  constructor() {
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.topHud = document.getElementById('top-hud')!;
    this.plannerPanel = document.getElementById('planner-panel')!;
    this.mapBanner = document.getElementById('map-banner')!;
    this.mapBannerText = document.getElementById('map-banner-text')!;

    this.hudYear = document.getElementById('hud-year')!;
    this.hudPeaceBar = document.getElementById('hud-peace-bar')!;
    this.hudPeaceText = document.getElementById('hud-peace-text')!;
    this.hudDp = document.getElementById('hud-dp')!;
    this.hudPartners = document.getElementById('hud-partners')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.plannerEra = document.getElementById('planner-era')!;
    this.plannerTitle = document.getElementById('planner-title')!;
    this.plannerBody = document.getElementById('planner-body')!;
    this.plannerFooter = document.getElementById('planner-footer')!;

    this.conceptModal = document.getElementById('concept-modal')!;
    this.conceptEyebrow = document.getElementById('concept-eyebrow')!;
    this.conceptTitle = document.getElementById('concept-title')!;
    this.conceptBody = document.getElementById('concept-body')!;
    this.conceptRealWorld = document.getElementById('concept-realworld')!;

    this.compromiseModal = document.getElementById('compromise-modal')!;
    this.compromiseTitle = document.getElementById('compromise-title')!;
    this.compromiseDesc = document.getElementById('compromise-desc')!;
    this.compromiseBars = document.getElementById('compromise-bars')!;
    this.compromiseSlider = document.getElementById('compromise-slider') as HTMLInputElement;
    this.sliderLeftLabel = document.getElementById('slider-left-label')!;
    this.sliderRightLabel = document.getElementById('slider-right-label')!;
    this.compromiseDpBadge = document.getElementById('compromise-dp-badge')!;
    this.compromiseTools = document.getElementById('compromise-tools')!;
    this.btnCompromiseConfirm = document.getElementById('btn-compromise-confirm') as HTMLButtonElement;

    this.glossaryModal = document.getElementById('glossary-modal')!;
    this.glossaryList = document.getElementById('glossary-list')!;

    this.victoryModal = document.getElementById('victory-modal')!;
    this.victorySummary = document.getElementById('victory-summary')!;
    this.victoryStats = document.getElementById('victory-stats')!;

    this.toastEl = document.getElementById('toast')!;

    this.bindControls();
    this.renderGlossary();

    gameState.on('change', () => this.render());
    gameState.on('conceptOpen', (concept) => this.showConcept(concept));
    gameState.on('compromiseOpen', (scenario) => this.showCompromise(scenario));
    gameState.on('toast', (msg) => this.showToast(msg));

    this.render();
  }

  private bindControls(): void {
    const startBtn = document.getElementById('btn-start-game')!;
    startBtn.addEventListener('click', () => {
      void sound.initAndUnlock();
      sound.playSfx('click');
      gameState.startGame();
    });

    // Tapping anywhere on title backdrop also starts smoothly
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        void sound.initAndUnlock();
        sound.playSfx('click');
        gameState.startGame();
      }
    });

    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      void sound.initAndUnlock();
      sound.playSfx('paper');
      this.glossaryModal.classList.remove('hidden');
    });

    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      sound.playSfx('click');
      this.glossaryModal.classList.add('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      void sound.initAndUnlock();
      const muted = sound.toggleMute();
      this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
    });

    document.getElementById('btn-concept-help')!.addEventListener('click', () => {
      sound.playSfx('paper');
      gameState.triggerChapterConcept(true);
    });

    document.getElementById('btn-concept-close')!.addEventListener('click', () => {
      sound.playSfx('click');
      this.conceptModal.classList.add('hidden');
      gameState.closeConcept();
    });

    // Clickable vocabulary chips inside concept modal open Glossary directly
    this.conceptBody.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('vocab-chip')) {
        sound.playSfx('paper');
        this.glossaryModal.classList.remove('hidden');
      }
    });

    this.compromiseSlider.addEventListener('input', () => {
      gameState.setCompromiseSlider(Number(this.compromiseSlider.value));
    });

    document.getElementById('btn-compromise-cancel')!.addEventListener('click', () => {
      sound.playSfx('click');
      this.compromiseModal.classList.add('hidden');
      gameState.closeCompromiseTable();
    });

    this.btnCompromiseConfirm.addEventListener('click', () => {
      if (gameState.confirmCompromise()) {
        sound.playSfx('chime', 1.1);
        this.compromiseModal.classList.add('hidden');
      }
    });

    document.getElementById('btn-play-again')!.addEventListener('click', () => {
      sound.playSfx('click');
      this.victoryModal.classList.add('hidden');
      gameState.reset(true);
    });

    // Keyboard shortcuts for desktop accessibility
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!this.glossaryModal.classList.contains('hidden')) {
          this.glossaryModal.classList.add('hidden');
        } else if (!this.conceptModal.classList.contains('hidden')) {
          this.conceptModal.classList.add('hidden');
          gameState.closeConcept();
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (gameState.screen === 'title') {
          e.preventDefault();
          void sound.initAndUnlock();
          sound.playSfx('click');
          gameState.startGame();
        } else if (!this.conceptModal.classList.contains('hidden')) {
          e.preventDefault();
          sound.playSfx('click');
          this.conceptModal.classList.add('hidden');
          gameState.closeConcept();
        }
      }
    });
  }

  private showConcept(concept: ConceptWizard): void {
    this.toastEl.classList.remove('show');
    this.conceptEyebrow.textContent = concept.eyebrow;
    this.conceptTitle.textContent = concept.title;
    this.conceptBody.innerHTML = concept.bodyHtml;
    this.conceptRealWorld.innerHTML = concept.realWorldHtml;
    this.conceptModal.classList.remove('hidden');
    sound.playSfx('paper');
  }

  private showCompromise(scenario: CompromiseScenario): void {
    this.toastEl.classList.remove('show');
    this.compromiseTitle.textContent = scenario.title;
    this.compromiseDesc.textContent = scenario.description;
    this.sliderLeftLabel.textContent = `Favor ${scenario.sideAName}`;
    this.sliderRightLabel.textContent = `Favor ${scenario.sideBName}`;
    this.compromiseSlider.value = String(gameState.compromiseSlider);
    this.compromiseModal.classList.remove('hidden');
    sound.playSfx('clash');
    this.renderCompromiseBody();
  }

  private renderCompromiseBody(): void {
    const scenario = gameState.currentChapter.compromise;
    if (!scenario) return;

    const { scoreA, scoreB, canAgree } = gameState.getCompromiseScores();
    this.compromiseDpBadge.textContent = `Available: ${gameState.diplomaticPoints} DP`;

    const colorFor = (v: number) => (v >= 75 ? '#2eb872' : v >= 58 ? '#eab954' : '#df454d');
    this.compromiseBars.innerHTML = `
      <div class="nation-bar-row">
        <div class="nation-bar-head">
          <span><strong>${scenario.sideAName}</strong> — <span style="color:#b8d7ff">${scenario.sideAConcern}</span></span>
          <strong style="color:${colorFor(scoreA)}">${scoreA}% ${scoreA >= 75 ? '✓' : '(Need 75%)'}</strong>
        </div>
        <div class="nation-bar-track">
          <div class="nation-bar-fill" style="width:${scoreA}%; background:${colorFor(scoreA)};"></div>
          <div class="threshold-marker"></div>
        </div>
      </div>
      <div class="nation-bar-row">
        <div class="nation-bar-head">
          <span><strong>${scenario.sideBName}</strong> — <span style="color:#b8d7ff">${scenario.sideBConcern}</span></span>
          <strong style="color:${colorFor(scoreB)}">${scoreB}% ${scoreB >= 75 ? '✓' : '(Need 75%)'}</strong>
        </div>
        <div class="nation-bar-track">
          <div class="nation-bar-fill" style="width:${scoreB}%; background:${colorFor(scoreB)};"></div>
          <div class="threshold-marker"></div>
        </div>
      </div>
    `;

    this.compromiseTools.innerHTML = '';
    for (const tool of scenario.tools) {
      const used = gameState.usedCompromiseTools.has(tool.id);
      const canAfford = gameState.diplomaticPoints >= tool.costDp;
      const btn = document.createElement('button');
      btn.className = `tool-btn${used ? ' used' : ''}`;
      btn.disabled = used || !canAfford;
      btn.innerHTML = `
        <div style="display:flex; justify-content:space-between; width:100%; align-items:center; gap:6px;">
          <strong style="color:var(--gold-bright); font-size:14px;">${tool.title}</strong>
          <span style="font-size:12px; font-weight:700; color:${used ? '#6ef2ae' : '#59c3ff'};">${used ? 'Applied ✓' : `${tool.costDp} DP`}</span>
        </div>
        <span style="font-size:12.5px; color:#dceaff; line-height:1.3;">${tool.description}</span>
      `;
      btn.addEventListener('click', () => {
        if (gameState.applyCompromiseTool(tool.id)) {
          sound.playSfx('spend');
        }
      });
      this.compromiseTools.appendChild(btn);
    }

    this.btnCompromiseConfirm.disabled = !canAgree;
    this.btnCompromiseConfirm.textContent = canAgree
      ? 'Reach Agreement & Return to Treaty!'
      : 'Reach Agreement (Need ≥ 75% Both)';
  }

  private renderGlossary(): void {
    this.glossaryList.innerHTML = GLOSSARY_TERMS.map(
      (item) => `
      <div class="glossary-item">
        <div class="glossary-term">${item.term}</div>
        <div style="font-size:14px; line-height:1.45;">${item.definition}</div>
        <div class="glossary-analogy">${item.everydayAnalogy}</div>
      </div>
    `
    ).join('');
  }

  private render(): void {
    const isTitle = gameState.screen === 'title';
    const isVictory = gameState.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', isTitle);
    this.plannerPanel.classList.toggle('hidden', isTitle || isVictory);
    this.mapBanner.classList.toggle('hidden', isTitle || isVictory);

    // Sync Top HUD
    this.hudYear.textContent = String(gameState.year);
    this.hudPeaceBar.style.width = `${gameState.peaceStability}%`;
    this.hudPeaceText.textContent = `${gameState.peaceStability}%`;
    this.hudDp.textContent = `${gameState.diplomaticPoints} DP`;
    this.hudPartners.textContent = `${gameState.unlockedNations.size} / 8`;
    this.btnMute.textContent = sound.isMuted() ? 'Sound: Off' : 'Sound: On';

    if (isVictory) {
      this.victorySummary.textContent =
        'From the ruins of 1945 to the 1993 Single Market, you linked all 8 European partner regions through reconstruction aid, shared Coal & Steel oversight, tariff-free trade, fair compromise, and Erasmus student exchange!';
      this.victoryStats.innerHTML = `
        <span class="title-badge">Peace Stability: ${gameState.peaceStability}%</span>
        <span class="title-badge">Treaties Sealed: ${gameState.signedChapters.size} / ${CAMPAIGN_CHAPTERS.length}</span>
        <span class="title-badge">Diplomatic Score: ${gameState.score}</span>
      `;
      this.victoryModal.classList.remove('hidden');
      return;
    }

    if (isTitle) return;

    this.renderPlanner();

    if (gameState.compromiseOpenFlag) {
      this.renderCompromiseBody();
    }
  }

  private renderPlanner(): void {
    const chapter = gameState.currentChapter;
    this.plannerEra.textContent = `Chapter ${chapter.index + 1} of ${CAMPAIGN_CHAPTERS.length} • ${chapter.year}`;
    this.plannerTitle.textContent = chapter.title;

    const linkedCount = chapter.requiredNations.filter((id) => gameState.linkedNations.has(id)).length;
    const reqTotal = chapter.requiredNations.length;
    const step1Done = linkedCount === reqTotal;
    const step2Done = Boolean(gameState.selectedPillarId);
    const hasCompromise = Boolean(chapter.compromise);
    const step3Done = !hasCompromise || gameState.compromiseResolved;

    const remainingNames = chapter.requiredNations
      .filter((id) => !gameState.linkedNations.has(id))
      .map((id) => NATIONS[id].shortName);

    // Update bottom map hint banner
    if (!step1Done) {
      this.mapBannerText.textContent = `Step 1: Tap ${remainingNames.join(', ')} on the blueprint map (${linkedCount}/${reqTotal} linked).`;
    } else if (!step2Done) {
      this.mapBannerText.textContent = 'Step 2: Choose a Treaty Plan card in the Guided Treaty Planner on the right.';
    } else if (hasCompromise && !step3Done) {
      this.mapBannerText.textContent = 'Step 3: Resolve the Quota Clash at the Compromise Table!';
    } else {
      this.mapBannerText.textContent = 'All terms agreed! Click "Stamp Wax Seal" to lock in peace and unlock new routes!';
    }

    // Build planner body
    let bodyHtml = `
      <div class="advisor-box">
        <div class="advisor-tag">Guided Treaty Advisor</div>
        <div>${chapter.advisorPrompt}</div>
      </div>
      <div class="step-list">
        <div class="step-item ${step1Done ? 'done' : 'active'}">
          <div class="step-num">${step1Done ? '✓' : '1'}</div>
          <div>
            <strong>Link Partner Nations (${linkedCount}/${reqTotal})</strong><br/>
            <span style="color:#c8e0ff; font-size:12.5px;">${
              step1Done
                ? chapter.requiredNations.map((id) => NATIONS[id].shortName).join(' • ')
                : `Tap pulsing gold nodes: ${remainingNames.join(', ')}`
            }</span>
          </div>
        </div>
        <div class="step-item ${step2Done ? 'done' : step1Done ? 'active' : ''}">
          <div class="step-num">${step2Done ? '✓' : '2'}</div>
          <div><strong>Select Treaty Institution</strong></div>
        </div>
        ${
          hasCompromise
            ? `<div class="step-item ${step3Done ? 'done' : step2Done ? 'active' : ''}">
                 <div class="step-num">${step3Done ? '✓' : '3'}</div>
                 <div><strong>Resolve Compromise Table</strong></div>
               </div>`
            : ''
        }
      </div>
    `;

    // Show pillar cards once Step 1 is done (or previewed softly before)
    bodyHtml += `<div class="pillar-grid" id="pillar-list"></div>`;
    this.plannerBody.innerHTML = bodyHtml;

    const pillarList = this.plannerBody.querySelector('#pillar-list')!;
    for (const pillar of chapter.pillars) {
      const selected = gameState.selectedPillarId === pillar.id;
      const card = document.createElement('button');
      card.className = `pillar-card${selected ? ' selected' : ''}`;
      card.disabled = !step1Done || gameState.step === 'stamping';
      card.innerHTML = `
        <img src="${pillar.iconPath}" alt="" />
        <div>
          <div class="pillar-name">${pillar.title}</div>
          <div class="pillar-desc">${pillar.subtitle}</div>
          <div style="font-size:11.5px; color:#6ef2ae; margin-top:3px;">+${pillar.bonusPeace}% Peace • +${pillar.bonusDp} DP</div>
        </div>
      `;
      card.addEventListener('click', () => {
        void sound.initAndUnlock();
        sound.playSfx('click');
        gameState.selectPillar(pillar.id);
      });
      pillarList.appendChild(card);
    }

    // Planner Footer Action Button
    this.plannerFooter.innerHTML = '';
    if (hasCompromise && step1Done && step2Done && !step3Done) {
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      btn.style.width = '100%';
      btn.textContent = 'Open Compromise Table';
      btn.addEventListener('click', () => {
        gameState.openCompromiseTable();
      });
      this.plannerFooter.appendChild(btn);
    } else if (gameState.step === 'ready_to_stamp') {
      const btn = document.createElement('button');
      btn.id = 'btn-stamp-treaty';
      btn.className = 'btn btn-stamp';
      btn.textContent = `Stamp Wax Seal (${chapter.year})`;
      btn.addEventListener('click', () => {
        void sound.initAndUnlock();
        gameState.beginStampTreaty();
      });
      this.plannerFooter.appendChild(btn);
    } else if (gameState.step === 'stamping') {
      const btn = document.createElement('button');
      btn.className = 'btn btn-secondary';
      btn.style.width = '100%';
      btn.disabled = true;
      btn.textContent = 'Sealing Treaty...';
      this.plannerFooter.appendChild(btn);
    } else {
      const hint = document.createElement('div');
      hint.style.fontSize = '12.5px';
      hint.style.color = '#b9d8ff';
      hint.style.textAlign = 'center';
      hint.textContent = !step1Done
        ? 'Tap glowing gold nations on the blueprint map to begin.'
        : 'Pick one Treaty Institution above to continue.';
      this.plannerFooter.appendChild(hint);
    }
  }

  private showToast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('show');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
    }, 3400);
  }
}
