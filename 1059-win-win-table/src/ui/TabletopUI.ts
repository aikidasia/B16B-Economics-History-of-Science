import { GameAudio } from '../audio';
import { GLOSSARY_ENTRIES } from '../data/glossary';
import { SCENARIOS } from '../data/scenarios';
import { NegotiationEngine, TUTORIAL_STEPS } from '../engine/NegotiationEngine';

export class TabletopUI {
  private engine: NegotiationEngine;
  private audio: GameAudio;
  private activeMobileTab: 'player' | 'table' | 'counterpart' = 'player';
  private glossaryOpen = false;

  // Cached DOM references
  private titleScreen = document.getElementById('title-screen')!;
  private titleScenarioPicker = document.getElementById('title-scenario-picker')!;
  private btnStartGame = document.getElementById('btn-start-game') as HTMLButtonElement;

  private topHud = document.getElementById('top-hud')!;
  private hudScenario = document.getElementById('hud-scenario')!;
  private hudRound = document.getElementById('hud-round')!;
  private hudTrustBar = document.getElementById('hud-trust-bar')!;
  private hudTrustVal = document.getElementById('hud-trust-val')!;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnTutorial = document.getElementById('btn-tutorial') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnMenu = document.getElementById('btn-menu') as HTMLButtonElement;

  private mobileTabs = document.getElementById('mobile-tabs')!;
  private boardGrid = document.getElementById('board-grid')!;
  private panelPlayer = document.getElementById('panel-player')!;
  private panelTable = document.getElementById('panel-table')!;
  private panelCounterpart = document.getElementById('panel-counterpart')!;

  private playerBatnaScore = document.getElementById('player-batna-score')!;
  private playerBatnaDesc = document.getElementById('player-batna-desc')!;
  private questionsLeftLabel = document.getElementById('questions-left-label')!;
  private questionsList = document.getElementById('questions-list')!;

  private zopaBadge = document.getElementById('zopa-badge')!;
  private meterPlayer = document.getElementById('meter-player')!;
  private meterPlayerStatus = document.getElementById('meter-player-status')!;
  private meterPlayerFill = document.getElementById('meter-player-fill')!;
  private meterPlayerMarker = document.getElementById('meter-player-marker')!;
  private meterPlayerVal = document.getElementById('meter-player-val')!;
  private meterPlayerGoal = document.getElementById('meter-player-goal')!;

  private meterCp = document.getElementById('meter-cp')!;
  private meterCpName = document.getElementById('meter-cp-name')!;
  private meterCpStatus = document.getElementById('meter-cp-status')!;
  private meterCpFill = document.getElementById('meter-cp-fill')!;
  private meterCpMarker = document.getElementById('meter-cp-marker')!;
  private meterCpVal = document.getElementById('meter-cp-val')!;
  private meterCpGoal = document.getElementById('meter-cp-goal')!;

  private termsGrid = document.getElementById('terms-grid')!;
  private zopaHint = document.getElementById('zopa-hint')!;
  private btnPropose = document.getElementById('btn-propose') as HTMLButtonElement;

  private prioritiesCount = document.getElementById('priorities-count')!;
  private cpPortraitRing = document.getElementById('cp-portrait-ring')!;
  private cpPortrait = document.getElementById('cp-portrait') as HTMLImageElement;
  private cpName = document.getElementById('cp-name')!;
  private cpRole = document.getElementById('cp-role')!;
  private cpMood = document.getElementById('cp-mood')!;
  private cpDialogue = document.getElementById('cp-dialogue')!;
  private prioritiesList = document.getElementById('priorities-list')!;

  private tutorialModal = document.getElementById('tutorial-banner')!;
  private tutDots = document.getElementById('tut-dots')!;
  private tutEyebrow = document.getElementById('tut-eyebrow')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptEyebrow = document.getElementById('concept-eyebrow')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  private resultModal = document.getElementById('result-modal')!;
  private resultEyebrow = document.getElementById('result-eyebrow')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultSummary = document.getElementById('result-summary')!;
  private resPlayerBox = document.getElementById('res-player-box')!;
  private resPlayerVal = document.getElementById('res-player-val')!;
  private resPlayerNote = document.getElementById('res-player-note')!;
  private resCpBox = document.getElementById('res-cp-box')!;
  private resCpLabel = document.getElementById('res-cp-label')!;
  private resCpVal = document.getElementById('res-cp-val')!;
  private resCpNote = document.getElementById('res-cp-note')!;
  private resultLesson = document.getElementById('result-lesson')!;
  private resultActions = document.getElementById('result-actions')!;

  constructor(engine: NegotiationEngine, audio: GameAudio) {
    this.engine = engine;
    this.audio = audio;
    this.populateGlossary();
    this.bindEvents();
    this.render();
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const item of GLOSSARY_ENTRIES) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `
        <strong>${item.term} — ${item.shortName}</strong>
        <div class="g-plain">${item.plainDefinition}</div>
        <div class="g-ex">${item.example}</div>
      `;
      this.glossaryList.appendChild(div);
    }
  }

  private bindEvents(): void {
    const unlockAudio = () => this.audio.unlockAndStartBgm();

    this.btnStartGame.addEventListener('click', () => {
      unlockAudio();
      this.audio.playSfx('click');
      this.engine.startScenario(this.engine.selectedScenarioId, true);
    });

    this.btnGlossary.addEventListener('click', () => {
      unlockAudio();
      this.audio.playSfx('click');
      this.glossaryOpen = true;
      this.render();
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.glossaryOpen = false;
      this.render();
    });

    this.btnTutorial.addEventListener('click', () => {
      unlockAudio();
      this.audio.playSfx('click');
      this.engine.openTutorial();
    });

    this.btnMute.addEventListener('click', () => {
      unlockAudio();
      this.audio.toggleMute();
      this.renderMuteButton();
    });

    this.btnMenu.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.glossaryOpen = false;
      this.engine.returnToTitle();
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.engine.closeTutorial();
    });

    this.btnTutNext.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.engine.nextTutorialStep();
    });

    this.btnConceptOk.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.engine.dismissPopup();
    });

    this.btnPropose.addEventListener('click', () => {
      unlockAudio();
      const result = this.engine.proposeDeal();
      if (result) {
        this.audio.playSfx(result.outcome === 'win-win' ? 'deal_win' : 'deal_fail');
      }
    });

    // Mobile tab switching
    this.mobileTabs.querySelectorAll<HTMLButtonElement>('.mob-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab as 'player' | 'table' | 'counterpart';
        if (tab) {
          this.audio.playSfx('click');
          this.activeMobileTab = tab;
          this.renderMobileTabs();
        }
      });
    });

    // Engine SFX hooks
    this.engine.on('insight-unlocked', () => {
      this.audio.playSfx('insight');
    });
    this.engine.on('trust-changed', (e: { delta: number }) => {
      this.audio.playSfx(e.delta >= 0 ? 'trust_up' : 'trust_down');
    });
    this.engine.on('trust-dropped', () => {
      this.audio.playSfx('trust_down');
    });
    this.engine.on('state-changed', () => {
      this.render();
    });
  }

  private renderMuteButton(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Muted' : 'Sound On';
  }

  private renderMobileTabs(): void {
    this.mobileTabs.querySelectorAll<HTMLButtonElement>('.mob-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === this.activeMobileTab);
    });
    this.panelPlayer.classList.toggle('mob-active', this.activeMobileTab === 'player');
    this.panelTable.classList.toggle('mob-active', this.activeMobileTab === 'table');
    this.panelCounterpart.classList.toggle('mob-active', this.activeMobileTab === 'counterpart');
  }

  render(): void {
    const isTitle = this.engine.screen === 'title';

    this.titleScreen.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', isTitle);
    this.boardGrid.classList.toggle('hidden', isTitle);
    this.mobileTabs.classList.toggle('hidden', isTitle);

    this.renderMuteButton();

    if (isTitle) {
      this.renderTitleScenarios();
      this.tutorialModal.classList.add('hidden');
      this.conceptModal.classList.add('hidden');
      this.glossaryModal.classList.add('hidden');
      this.resultModal.classList.add('hidden');
      return;
    }

    this.renderHud();
    this.renderPlayerPanel();
    this.renderCenterZopaTable();
    this.renderCounterpartPanel();
    this.renderMobileTabs();
    this.renderModals();
  }

  private renderTitleScenarios(): void {
    this.titleScenarioPicker.innerHTML = '';
    for (const sc of SCENARIOS) {
      const unlocked = this.engine.isScenarioUnlocked(sc.id);
      const completed = this.engine.progress.completedScenarioIds.includes(sc.id);
      const selected = this.engine.selectedScenarioId === sc.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `scenario-pill${selected ? ' selected' : ''}${completed ? ' completed' : ''}`;
      btn.disabled = !unlocked;
      btn.textContent = completed
        ? `✓ ${sc.shortTitle}`
        : unlocked
          ? sc.shortTitle
          : `🔒 ${sc.shortTitle}`;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('click');
        this.engine.selectTitleScenario(sc.id);
      });
      this.titleScenarioPicker.appendChild(btn);
    }
  }

  private renderHud(): void {
    const sc = this.engine.scenario;
    this.hudScenario.textContent = sc.title;
    const displayTurn = Math.min(this.engine.turn, sc.maxTurns);
    this.hudRound.textContent =
      this.engine.turn > sc.maxTurns
        ? 'Final Deal Phase'
        : `Turn ${displayTurn} / ${sc.maxTurns}`;

    const trust = this.engine.trust;
    this.hudTrustBar.style.width = `${trust}%`;
    if (trust >= 70) {
      this.hudTrustBar.style.background = 'linear-gradient(90deg, #38d9c0, #34d399)';
      this.hudTrustVal.style.color = '#6ee7b7';
    } else if (trust >= 40) {
      this.hudTrustBar.style.background = 'linear-gradient(90deg, #eab75e, #38d9c0)';
      this.hudTrustVal.style.color = '#ffd98a';
    } else {
      this.hudTrustBar.style.background = 'linear-gradient(90deg, #f87171, #f59e0b)';
      this.hudTrustVal.style.color = '#fca5a5';
    }
    this.hudTrustVal.textContent = `${trust}%`;
  }

  private renderPlayerPanel(): void {
    const sc = this.engine.scenario;
    this.playerBatnaScore.textContent = `Beat ${sc.playerBatnaScore} pts`;
    this.playerBatnaDesc.textContent = sc.playerBatnaTitle;

    const remainingTurns = Math.max(0, sc.maxTurns - this.engine.turn + 1);
    this.questionsLeftLabel.textContent =
      remainingTurns > 0 ? `${remainingTurns} turns left` : 'Ready to close';

    this.questionsList.innerHTML = '';
    for (const q of sc.questions) {
      const asked = this.engine.askedQuestionIds.has(q.id);
      const outOfTurns = this.engine.turn > sc.maxTurns;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `question-card${q.kind === 'haggle' ? ' haggle' : ''}${asked ? ' asked' : ''}`;
      btn.disabled = asked || outOfTurns;

      const statusText = asked
        ? 'Asked ✓'
        : q.kind === 'haggle'
          ? 'Trust Risk'
          : '+Trust & Clue';

      btn.innerHTML = `
        <div class="q-meta">
          <span class="q-badge">${q.label}</span>
          <span style="color: var(--text-muted);">${statusText}</span>
        </div>
        <div class="q-text">${q.text}</div>
      `;

      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('card_flip');
        this.engine.askQuestion(q.id);
      });

      this.questionsList.appendChild(btn);
    }
  }

  private renderCenterZopaTable(): void {
    const sc = this.engine.scenario;
    const m = this.engine.getLiveDealMetrics();
    const maxScale = 115;

    // Player meter
    const pPct = Math.min(100, (m.playerValue / maxScale) * 100);
    const pMarkerPct = Math.min(96, (sc.playerBatnaScore / maxScale) * 100);
    this.meterPlayer.classList.toggle('beating', m.beatsPlayer);
    this.meterPlayerStatus.className = `meter-status ${m.beatsPlayer ? 'yes' : 'no'}`;
    this.meterPlayerStatus.textContent = m.beatsPlayer ? 'Beats BATNA ✓' : 'Below BATNA';
    this.meterPlayerFill.style.width = `${pPct}%`;
    this.meterPlayerFill.classList.toggle('win', m.beatsPlayer);
    this.meterPlayerMarker.style.left = `${pMarkerPct}%`;
    this.meterPlayerVal.textContent = `${m.playerValue} pts`;
    this.meterPlayerGoal.textContent = `BATNA: ${sc.playerBatnaScore}`;

    // Counterpart meter
    const cpFirstName = sc.counterpartName.split(' ')[0];
    const cPct = Math.min(100, (m.counterpartValue / maxScale) * 100);
    const cMarkerPct = Math.min(96, (sc.counterpartBatnaScore / maxScale) * 100);
    this.meterCpName.textContent = `${cpFirstName}'s Value`;
    this.meterCp.classList.toggle('beating', m.beatsCounterpart);
    this.meterCpStatus.className = `meter-status ${m.beatsCounterpart ? 'yes' : 'no'}`;
    this.meterCpStatus.textContent = m.beatsCounterpart ? 'Beats BATNA ✓' : 'Below BATNA';
    this.meterCpFill.style.width = `${cPct}%`;
    this.meterCpFill.classList.toggle('win', m.beatsCounterpart);
    this.meterCpMarker.style.left = `${cMarkerPct}%`;
    this.meterCpVal.textContent = `${m.counterpartValue} pts`;
    this.meterCpGoal.textContent = `Fallback: ${sc.counterpartBatnaScore}`;

    // ZOPA badge and hint
    if (m.inZopa) {
      this.zopaBadge.textContent = `IN ZOPA! Pie: ${m.pieScore}`;
      this.zopaBadge.style.color = '#6ee7b7';
      this.zopaHint.className = 'zopa-hint ready';
      this.zopaHint.textContent =
        'Win-Win Zone reached! Both sides beat their BATNAs. Propose Deal now or expand the pie further!';
    } else {
      this.zopaBadge.textContent = `Pie: ${m.pieScore} pts`;
      this.zopaBadge.style.color = 'var(--gold-bright)';
      this.zopaHint.className = 'zopa-hint';
      this.zopaHint.textContent =
        this.engine.unlockedTermIds.size <= 1
          ? 'Ask Curiosity Questions on the left to unlock Value Trade terms!'
          : 'Toggle unlocked terms above until BOTH bars pass their golden BATNA lines.';
    }

    // Deal Term Cards
    this.termsGrid.innerHTML = '';
    for (const term of sc.terms) {
      const unlocked = this.engine.unlockedTermIds.has(term.id);
      const selected = this.engine.selectedTermIds.has(term.id);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `term-card${selected ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
      card.disabled = !unlocked;

      if (!unlocked) {
        card.innerHTML = `
          <div class="term-head">
            <span class="term-name">Locked Term</span>
            <span class="term-check">Locked</span>
          </div>
          <div class="term-desc">${term.unlockedByHint ?? 'Ask a curiosity question to unlock.'}</div>
        `;
      } else {
        const pSign = term.playerValue >= 0 ? `+${term.playerValue}` : `${term.playerValue}`;
        const cSign =
          term.counterpartValue >= 0 ? `+${term.counterpartValue}` : `${term.counterpartValue}`;
        const pCls = term.playerValue > 0 ? 'pos' : term.playerValue < 0 ? 'neg' : 'neu';
        const cCls =
          term.counterpartValue > 0 ? 'pos' : term.counterpartValue < 0 ? 'neg' : 'neu';

        card.innerHTML = `
          <div class="term-head">
            <span class="term-name">${term.name}</span>
            <span class="term-check">${selected ? 'In Deal ✓' : 'Add +'}</span>
          </div>
          <div class="term-desc">${term.description}</div>
          <div class="term-impact">
            <span class="impact-pill ${pCls}">You ${pSign}</span>
            <span class="impact-pill ${cCls}">${cpFirstName} ${cSign}</span>
          </div>
        `;

        card.addEventListener('click', () => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx('card_flip');
          this.engine.toggleTerm(term.id);
        });
      }

      this.termsGrid.appendChild(card);
    }

    this.btnPropose.disabled = this.engine.selectedTermIds.size === 0;
  }

  private renderCounterpartPanel(): void {
    const sc = this.engine.scenario;
    this.cpName.textContent = sc.counterpartName;
    this.cpRole.textContent = sc.counterpartRole;
    if (this.cpPortrait.getAttribute('src') !== sc.counterpartPortrait) {
      this.cpPortrait.setAttribute('src', sc.counterpartPortrait);
    }

    const trust = this.engine.trust;
    this.cpPortraitRing.classList.toggle('low-trust', trust < 40);
    if (trust >= 75) {
      this.cpMood.textContent = 'High Trust & Collaborative';
    } else if (trust >= 50) {
      this.cpMood.textContent = 'Warm & Listening';
    } else if (trust >= 35) {
      this.cpMood.textContent = 'Guarded';
    } else {
      this.cpMood.textContent = 'Defensive (Low Trust)';
    }

    this.cpDialogue.textContent = this.engine.dialogue;
    this.prioritiesCount.textContent = `${this.engine.revealedPriorityIds.size} / ${sc.priorities.length} Uncovered`;

    this.prioritiesList.innerHTML = '';
    for (const p of sc.priorities) {
      const revealed = this.engine.revealedPriorityIds.has(p.id);
      const div = document.createElement('div');
      div.className = `priority-card${revealed ? ' revealed' : ''}`;
      div.innerHTML = revealed
        ? `
          <div class="priority-title">✦ ${p.title}</div>
          <div class="priority-body">${p.description}</div>
        `
        : `
          <div class="priority-title">? Hidden Priority</div>
          <div class="priority-body" style="color: var(--text-muted);">${p.hint}</div>
        `;
      this.prioritiesList.appendChild(div);
    }
  }

  private renderModals(): void {
    // 1. Glossary Modal
    this.glossaryModal.classList.toggle('hidden', !this.glossaryOpen);

    // 2. Tutorial Modal
    const showTut = this.engine.tutorialActive && !this.glossaryOpen;
    this.tutorialModal.classList.toggle('hidden', !showTut);
    if (showTut) {
      const step = TUTORIAL_STEPS[this.engine.tutorialStepIndex];
      this.tutEyebrow.textContent = step.eyebrow;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.body;
      this.btnTutNext.textContent =
        this.engine.tutorialStepIndex === TUTORIAL_STEPS.length - 1 ? "Let's Negotiate!" : 'Next';

      this.tutDots.innerHTML = '';
      for (let i = 0; i < TUTORIAL_STEPS.length; i++) {
        const dot = document.createElement('div');
        dot.className = `tut-dot${i === this.engine.tutorialStepIndex ? ' active' : i < this.engine.tutorialStepIndex ? ' done' : ''}`;
        this.tutDots.appendChild(dot);
      }
    }

    // 3. Contextual Concept Popup
    const showPopup = Boolean(this.engine.activePopup) && !showTut && !this.glossaryOpen && !this.engine.lastEvaluation;
    this.conceptModal.classList.toggle('hidden', !showPopup);
    if (showPopup && this.engine.activePopup) {
      this.conceptEyebrow.textContent = this.engine.activePopup.eyebrow;
      this.conceptTitle.textContent = this.engine.activePopup.title;
      this.conceptBody.textContent = this.engine.activePopup.body;
    }

    // 4. Deal Evaluation Result Modal
    const ev = this.engine.lastEvaluation;
    const showResult = Boolean(ev) && !this.glossaryOpen;
    this.resultModal.classList.toggle('hidden', !showResult);
    if (showResult && ev) {
      const cpFirstName = this.engine.scenario.counterpartName.split(' ')[0];
      this.resultEyebrow.textContent =
        ev.outcome === 'win-win' ? 'ZOPA Achieved — Expanding the Pie!' : 'Deal Feedback';
      this.resultTitle.textContent = ev.headline;
      this.resultSummary.textContent = ev.summary;

      this.resPlayerBox.className = `result-stat ${ev.beatsPlayerBatna ? 'pass' : 'fail'}`;
      this.resPlayerVal.textContent = `${ev.playerValue} vs ${ev.playerBatna}`;
      this.resPlayerNote.textContent = ev.beatsPlayerBatna
        ? 'Beats your BATNA ✓'
        : 'Below your BATNA';

      this.resCpBox.className = `result-stat ${ev.beatsCounterpartBatna ? 'pass' : 'fail'}`;
      this.resCpLabel.textContent = `${cpFirstName}'s Deal vs. BATNA`;
      this.resCpVal.textContent = `${ev.counterpartValue} vs ${ev.counterpartBatna}`;
      this.resCpNote.textContent = ev.beatsCounterpartBatna
        ? `Beats ${cpFirstName}'s BATNA ✓`
        : `Below ${cpFirstName}'s BATNA`;

      this.resultLesson.textContent = ev.lesson;

      this.resultActions.innerHTML = '';
      if (ev.outcome === 'win-win') {
        const btnReplay = document.createElement('button');
        btnReplay.type = 'button';
        btnReplay.className = 'btn-ghost';
        btnReplay.textContent = 'Play Again';
        btnReplay.addEventListener('click', () => {
          this.audio.playSfx('click');
          this.engine.startScenario(this.engine.scenario.id, false);
        });
        this.resultActions.appendChild(btnReplay);

        const nextSc = this.engine.getNextScenario();
        if (nextSc) {
          const btnNext = document.createElement('button');
          btnNext.type = 'button';
          btnNext.className = 'btn-primary';
          btnNext.textContent = `Next: ${nextSc.shortTitle}`;
          btnNext.addEventListener('click', () => {
            this.audio.playSfx('click');
            this.engine.startScenario(nextSc.id, false);
          });
          this.resultActions.appendChild(btnNext);
        } else {
          const btnMenu = document.createElement('button');
          btnMenu.type = 'button';
          btnMenu.className = 'btn-primary';
          btnMenu.textContent = 'All Scenarios Complete!';
          btnMenu.addEventListener('click', () => {
            this.audio.playSfx('click');
            this.engine.returnToTitle();
          });
          this.resultActions.appendChild(btnMenu);
        }
      } else {
        const btnAdjust = document.createElement('button');
        btnAdjust.type = 'button';
        btnAdjust.className = 'btn-primary';
        btnAdjust.textContent = 'Adjust Deal & Keep Talking';
        btnAdjust.addEventListener('click', () => {
          this.audio.playSfx('click');
          this.engine.dismissResultToContinue();
        });
        this.resultActions.appendChild(btnAdjust);
      }
    }
  }
}
