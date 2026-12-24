import {
  CONCEPTS,
  ENVOYS,
  TREATY_CLAUSES,
  TUTORIAL_STEPS,
} from '../data/westphaliaData';
import { DiplomacyEngine } from '../systems/diplomacyEngine';
import { SoundSystem } from '../systems/sound';
import { ConceptId, EnvoyId, GameSnapshot } from '../types';

export class DiplomacyUI {
  private engine: DiplomacyEngine;
  private sound: SoundSystem;

  private titleOverlay = document.getElementById('title-overlay')!;
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private alertBanner = document.getElementById('alert-banner')!;
  private alertText = document.getElementById('alert-text')!;
  private alertActionBtn = document.getElementById('alert-action-btn') as HTMLButtonElement;

  private hudTurn = document.getElementById('hud-turn')!;
  private hudCapital = document.getElementById('hud-capital')!;
  private hudSealed = document.getElementById('hud-sealed')!;
  private hudThreatVal = document.getElementById('hud-threat-val')!;
  private hudThreatBar = document.getElementById('hud-threat-bar') as HTMLElement;
  private hudPeaceVal = document.getElementById('hud-peace-val')!;
  private hudPeaceBar = document.getElementById('hud-peace-bar') as HTMLElement;

  private btnStartGame = document.getElementById('btn-start-game') as HTMLButtonElement;
  private btnStartSkipTut = document.getElementById('btn-start-skip-tut') as HTMLButtonElement;
  private btnDraftTreaty = document.getElementById('btn-draft-treaty') as HTMLButtonElement;
  private btnMediation = document.getElementById('btn-mediation') as HTMLButtonElement;
  private btnInformants = document.getElementById('btn-informants') as HTMLButtonElement;
  private btnEmergencySession = document.getElementById('btn-emergency-session') as HTMLButtonElement;
  private btnNextTurn = document.getElementById('btn-next-turn') as HTMLButtonElement;
  private btnLexicon = document.getElementById('btn-lexicon') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private tutorialCard = document.getElementById('tutorial-card')!;
  private tutStepLabel = document.getElementById('tut-step-label')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutSkip = document.getElementById('tut-skip') as HTMLButtonElement;
  private tutNext = document.getElementById('tut-next') as HTMLButtonElement;

  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalContent = document.getElementById('modal-content')!;
  private conceptBackdrop = document.getElementById('concept-backdrop')!;
  private conceptContent = document.getElementById('concept-content')!;
  private toastFeed = document.getElementById('toast-feed')!;

  private activeModalKind: 'none' | 'treaty' | 'envoy' | 'mediation' | 'emergency' | 'lexicon' | 'end' = 'none';
  private activeEnvoyId: EnvoyId | null = null;
  private conceptQueue: ConceptId[] = [];
  private activeConceptId: ConceptId | null = null;

  constructor(engine: DiplomacyEngine, sound: SoundSystem) {
    this.engine = engine;
    this.sound = sound;
    this.bindEvents();
    this.renderState(this.engine.snapshot);
  }

  private bindEvents(): void {
    const startWithAudio = (skipTutorial: boolean) => {
      void this.sound.unlockAndStart();
      this.sound.play('parchment', 0.7);
      this.engine.startNewGame(skipTutorial);
    };

    this.btnStartGame.addEventListener('click', () => startWithAudio(false));
    this.btnStartSkipTut.addEventListener('click', () => startWithAudio(true));

    this.btnDraftTreaty.addEventListener('click', () => {
      this.sound.play('parchment', 0.65);
      this.openTreatyModal();
    });

    this.btnMediation.addEventListener('click', () => {
      this.sound.play('click', 0.6);
      this.openMediationModal();
    });

    this.btnInformants.addEventListener('click', () => {
      this.sound.play('quill', 0.65);
      this.engine.activateInformantNetwork();
    });

    this.btnEmergencySession.addEventListener('click', () => {
      this.sound.play('bell', 0.75);
      this.openEmergencySessionModal();
    });

    this.btnNextTurn.addEventListener('click', () => {
      this.sound.play('parchment', 0.6);
      this.closeModal();
      this.engine.endTurn();
    });

    this.btnLexicon.addEventListener('click', () => {
      this.sound.play('click', 0.6);
      this.openLexiconModal();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.btnMute.textContent = muted ? 'Audio: Off' : 'Audio: On';
    });

    this.tutSkip.addEventListener('click', () => {
      this.sound.play('click', 0.55);
      this.engine.skipTutorial();
    });

    this.tutNext.addEventListener('click', () => {
      this.sound.play('click', 0.6);
      this.engine.advanceTutorial();
    });

    this.modalBackdrop.addEventListener('click', (ev) => {
      if (ev.target === this.modalBackdrop && this.activeModalKind !== 'end') {
        this.closeModal();
      }
    });

    // Engine event subscriptions
    this.engine.on('stateChanged', (snap) => this.renderState(snap));
    this.engine.on('clauseSealed', () => this.sound.play('seal', 0.85));
    this.engine.on('crisisSound', () => this.sound.play('alert', 0.75));
    this.engine.on('bellSound', () => this.sound.play('bell', 0.8));
    this.engine.on('victorySound', () => this.sound.play('victory', 0.85));
    this.engine.on('toast', (msg) => this.pushToast(msg));
    this.engine.on('conceptExplain', (cid) => this.enqueueConceptPopup(cid));
  }

  public renderState(snap: GameSnapshot): void {
    const isTitle = snap.screen === 'title';
    const isPlaying = snap.screen === 'playing';
    const isGameOver = snap.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudTop.classList.toggle('hidden', isTitle);
    this.hudBottom.classList.toggle('hidden', !isPlaying);

    // Top HUD values
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const mName = monthNames[Math.min(snap.turn - 1, 11)] ?? 'Dec';
    this.hudTurn.textContent = `${mName} (${Math.min(snap.turn, snap.maxTurns)}/${snap.maxTurns})`;
    this.hudCapital.textContent = `${snap.capital} / ${snap.maxCapital}`;
    this.hudSealed.textContent = `${Object.keys(snap.sealedClauses).length} / ${TREATY_CLAUSES.length}`;

    this.hudThreatVal.textContent = `${snap.warThreat}%`;
    this.hudThreatBar.style.width = `${snap.warThreat}%`;
    this.hudThreatBar.style.backgroundColor =
      snap.warThreat >= 75 ? '#c62828' : snap.warThreat >= 50 ? '#d86c1c' : '#c89b3c';

    this.hudPeaceVal.textContent = `${snap.peaceStability}%`;
    this.hudPeaceBar.style.width = `${snap.peaceStability}%`;
    this.hudPeaceBar.style.backgroundColor = '#3a8f6a';

    this.btnMute.textContent = this.sound.isMuted() ? 'Audio: Off' : 'Audio: On';

    // Action dock dynamic states
    const hasDeadlock = this.engine.hasAnyDeadlock();
    this.btnMediation.disabled = snap.mediationCooldown > 0 || snap.capital < 1;
    this.btnMediation.classList.toggle('urgent', hasDeadlock && snap.mediationCooldown === 0);
    this.btnMediation.textContent =
      snap.mediationCooldown > 0
        ? `Mediation (${snap.mediationCooldown}m)`
        : hasDeadlock
        ? 'Mediation Summit!'
        : 'Mediation Summit';

    this.btnInformants.disabled = snap.capital < 2;
    this.btnInformants.textContent = snap.informantActive
      ? `Informants (${snap.informantTurnsLeft}m)`
      : 'Informant Network (2)';

    const showEmergency = Boolean(snap.activeConspiracyId && snap.conspiracyExposed);
    this.btnEmergencySession.classList.toggle('hidden', !showEmergency);
    this.btnEmergencySession.classList.toggle('urgent', showEmergency);

    // Crisis Alert Banner
    this.updateAlertBanner(snap, showEmergency, hasDeadlock);

    // Interactive Tutorial Card
    if (isPlaying && snap.tutorialActive) {
      const step = TUTORIAL_STEPS[snap.tutorialStep];
      if (step) {
        this.tutorialCard.classList.remove('hidden');
        this.tutStepLabel.textContent = `Guided Briefing ${snap.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
        this.tutTitle.textContent = step.title;
        this.tutBody.textContent = step.body;
        this.tutNext.textContent = snap.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Begin Diplomacy' : 'Next Step';
      }
    } else {
      this.tutorialCard.classList.add('hidden');
    }

    // Auto-refresh open modals if state changed underneath
    if (isPlaying) {
      if (this.activeModalKind === 'treaty') this.openTreatyModal();
      else if (this.activeModalKind === 'envoy' && this.activeEnvoyId) this.openEnvoyModal(this.activeEnvoyId);
      else if (this.activeModalKind === 'mediation') this.openMediationModal();
    }

    if (isGameOver && this.activeModalKind !== 'end') {
      this.openEndGameModal(snap);
    }
  }

  private updateAlertBanner(snap: GameSnapshot, showEmergency: boolean, hasDeadlock: boolean): void {
    if (snap.screen !== 'playing') {
      this.alertBanner.classList.add('hidden');
      return;
    }

    const walkoutEnvoy = ENVOYS.find((e) => snap.envoys[e.id]?.walkoutRisk);

    if (showEmergency) {
      const c = this.engine.getActiveConspiracy();
      this.alertText.textContent = `Conspiracy Exposed: ${c?.title ?? 'Secret Plot'}! Halt proceedings in an Emergency Session.`;
      this.alertActionBtn.textContent = 'Convene Session';
      this.alertActionBtn.onclick = () => {
        this.sound.play('bell', 0.75);
        this.openEmergencySessionModal();
      };
      this.alertBanner.classList.remove('hidden');
      return;
    }

    if (walkoutEnvoy) {
      this.alertText.textContent = `${walkoutEnvoy.name} (${walkoutEnvoy.faction}) threatens to walk out! Offer a Private Audience.`;
      this.alertActionBtn.textContent = 'Private Audience';
      this.alertActionBtn.onclick = () => {
        this.sound.play('click', 0.6);
        this.openEnvoyModal(walkoutEnvoy.id);
      };
      this.alertBanner.classList.remove('hidden');
      return;
    }

    if (hasDeadlock) {
      this.alertText.textContent = 'Deadlock at the table! Call a neutral Mediation Summit to break the impasse.';
      this.alertActionBtn.textContent = 'Call Mediation';
      this.alertActionBtn.onclick = () => {
        this.sound.play('click', 0.6);
        this.openMediationModal();
      };
      this.alertBanner.classList.remove('hidden');
      return;
    }

    this.alertBanner.classList.add('hidden');
  }

  public openTreatyModal(): void {
    const snap = this.engine.snapshot;
    this.activeModalKind = 'treaty';
    this.modalBackdrop.classList.remove('hidden');

    const sealedCount = Object.keys(snap.sealedClauses).length;
    let html = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">Pax Westphalica • Influence Available: ${snap.capital}</div>
          <h2 class="modal-title">Treaty Clause Drafting (${sealedCount} / ${TREATY_CLAUSES.length} Sealed)</h2>
        </div>
        <button class="close-x" id="modal-close-btn" type="button" aria-label="Close">×</button>
      </div>
      <p style="margin:0 0 12px;font-size:14.5px;color:#5a432d;">
        Choose one compromise per pillar to seal onto the treaty scroll. Balanced clauses cost 2 Influence and keep rival envoys cooperative; lopsided clauses cost 1 Influence but raise War Threat.
      </p>
    `;

    for (const clause of TREATY_CLAUSES) {
      const sealedVariantId = snap.sealedClauses[clause.id];
      const sealedVariant = clause.variants.find((v) => v.id === sealedVariantId);
      html += `
        <div style="margin-bottom:16px;padding-top:10px;border-top:1px solid rgba(139,104,59,0.28);">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;">
            <h3 style="margin:0;font-family:'MedievalSharp',serif;font-size:20px;">${clause.title}</h3>
            <span class="tag ${sealedVariant ? 'tag-pos' : 'tag-neu'}">${sealedVariant ? 'SEALED: ' + sealedVariant.title : 'UNSEALED'}</span>
          </div>
          <p style="margin:4px 0 8px;font-size:14px;color:#5a432d;">${clause.plainSummary}</p>
      `;

      if (!sealedVariant) {
        html += `<div class="card-grid">`;
        for (const v of clause.variants) {
          const canAfford = snap.capital >= v.cost;
          const threatTag =
            v.warThreatDelta <= 0
              ? `<span class="tag tag-pos">War Threat ${v.warThreatDelta}%</span>`
              : `<span class="tag tag-neg">War Threat +${v.warThreatDelta}%</span>`;
          html += `
            <div class="option-card">
              <div>
                <h4>${v.title}</h4>
                <p>${v.description}</p>
                <div class="impact-tags">
                  <span class="tag tag-neu">Cost: ${v.cost} Inf</span>
                  ${threatTag}
                  <span class="tag tag-pos">Peace +${v.peaceDelta}%</span>
                </div>
              </div>
              <button class="btn ${v.warThreatDelta <= 0 ? 'btn-primary' : 'btn-gold'} btn-sm"
                data-draft-clause="${clause.id}" data-draft-variant="${v.id}" ${canAfford ? '' : 'disabled'}>
                Seal Clause (${v.cost} Inf)
              </button>
            </div>
          `;
        }
        html += `</div>`;
      }
      html += `</div>`;
    }

    this.modalContent.innerHTML = html;
    this.wireModalClose();
    this.modalContent.querySelectorAll<HTMLButtonElement>('[data-draft-clause]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.draftClause!;
        const vid = btn.dataset.draftVariant!;
        this.sound.play('quill', 0.65);
        this.engine.draftClause(cid, vid);
      });
    });
  }

  public openEnvoyModal(envoyId: EnvoyId): void {
    const cfg = ENVOYS.find((e) => e.id === envoyId);
    const st = this.engine.snapshot.envoys[envoyId];
    const snap = this.engine.snapshot;
    if (!cfg || !st) return;

    this.activeModalKind = 'envoy';
    this.activeEnvoyId = envoyId;
    this.modalBackdrop.classList.remove('hidden');

    const statusBadge = st.walkedOut
      ? '<span class="tag tag-neg">WALKED OUT</span>'
      : st.walkoutRisk
      ? `<span class="tag tag-neg">WALKOUT RISK • Patience ${st.patience}%</span>`
      : st.deadlocked
      ? `<span class="tag tag-neg">DEADLOCKED • Patience ${st.patience}%</span>`
      : `<span class="tag tag-pos">COOPERATIVE • Patience ${st.patience}%</span>`;

    const canPrivate = !st.walkedOut && snap.capital >= 1 && (st.walkoutRisk || st.patience <= 48);

    let html = `
      <div class="modal-header">
        <div style="display:flex;align-items:center;gap:14px;">
          <img src="assets/sprites/${cfg.spriteKey}.png" alt="${cfg.name}" style="width:68px;height:68px;object-fit:contain;">
          <div>
            <div class="modal-kicker">${cfg.faction} • ${cfg.city}</div>
            <h2 class="modal-title">${cfg.name}</h2>
            <div style="margin-top:4px;">${statusBadge}</div>
          </div>
        </div>
        <button class="close-x" id="modal-close-btn" type="button" aria-label="Close">×</button>
      </div>
      <p style="margin:0 0 12px;font-size:14.5px;color:#3d2a1b;">
        <strong>Diplomatic Priorities:</strong> ${cfg.priorities}
      </p>
    `;

    if (st.walkedOut) {
      html += `<div class="concept-box"><strong>Delegation Departed:</strong> ${cfg.name} left the peace congress. Focus on keeping the remaining envoys united and sealing the treaty before war restarts.</div>`;
    } else {
      html += `<h3 style="margin:10px 0 6px;font-family:'MedievalSharp',serif;font-size:19px;">Persuasive Dialogue (Influence: ${snap.capital})</h3><div class="card-grid">`;
      for (const opt of cfg.persuasionOptions) {
        const disabled = st.persuadedThisTurn || snap.capital < opt.cost;
        html += `
          <div class="option-card">
            <div>
              <h4>${opt.label}</h4>
              <p>${opt.summary}</p>
              <div class="impact-tags">
                <span class="tag tag-neu">Cost: ${opt.cost} Inf</span>
                <span class="tag tag-pos">Patience +${opt.patienceDelta}%</span>
                <span class="tag tag-pos">War Threat ${opt.warThreatDelta}%</span>
              </div>
            </div>
            <button class="btn btn-primary btn-sm" data-persuade-opt="${opt.id}" ${disabled ? 'disabled' : ''}>
              ${st.persuadedThisTurn ? 'Met This Month' : `Speak (${opt.cost} Inf)`}
            </button>
          </div>
        `;
      }
      html += `</div>`;

      // Private Audience Section (Shipping & Mercantile Rights)
      html += `
        <div style="margin-top:16px;padding:13px;border-radius:8px;border:1.5px solid #9e2226;background:rgba(158,34,38,0.08);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <h3 style="margin:0;font-family:'MedievalSharp',serif;font-size:19px;color:#7e1b1b;">Private Audience: ${cfg.shippingOfferTitle}</h3>
            <span class="tag tag-neu">Exclusive Shipping &amp; Mercantile Rights</span>
          </div>
          <p style="margin:6px 0 10px;font-size:14px;color:#3d2a1b;">${cfg.shippingOfferDesc} Restores <strong>+34% Patience</strong> and lowers War Threat by <strong>-8%</strong> (available when Patience ≤ 48%).</p>
          <button class="btn btn-gold btn-sm" id="btn-private-audience" ${canPrivate ? '' : 'disabled'}>
            ${canPrivate ? 'Hold Private Audience (1 Inf)' : 'Available When Patience ≤ 48%'}
          </button>
        </div>
      `;
    }

    this.modalContent.innerHTML = html;
    this.wireModalClose();

    this.modalContent.querySelectorAll<HTMLButtonElement>('[data-persuade-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.play('quill', 0.65);
        this.engine.persuadeEnvoy(envoyId, btn.dataset.persuadeOpt!);
      });
    });

    const privBtn = document.getElementById('btn-private-audience') as HTMLButtonElement | null;
    if (privBtn) {
      privBtn.addEventListener('click', () => {
        this.sound.play('seal', 0.7);
        this.engine.holdPrivateAudience(envoyId);
      });
    }
  }

  public openMediationModal(): void {
    const snap = this.engine.snapshot;
    this.activeModalKind = 'mediation';
    this.modalBackdrop.classList.remove('hidden');

    const deadlockedNames = ENVOYS.filter((e) => snap.envoys[e.id].deadlocked).map((e) => e.faction);
    const canCall = snap.mediationCooldown === 0 && snap.capital >= 1;

    this.modalContent.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">Emergency Neutral Arbitration</div>
          <h2 class="modal-title">Mediation Summit</h2>
        </div>
        <button class="close-x" id="modal-close-btn" type="button" aria-label="Close">×</button>
      </div>
      <div class="concept-box">
        <strong>How Neutral Mediation Works:</strong> Invite neutral Venetian and Papal mediators to shuttle between Münster and Osnabrück. Breaks deadlocks, restores <strong>+22% Patience</strong> to struggling envoys (+8% to others), and drops War Threat by up to <strong>-14%</strong>.
      </div>
      <p style="font-size:14.5px;margin:0 0 14px;">
        <strong>Current Deadlocks:</strong> ${deadlockedNames.length > 0 ? deadlockedNames.join(', ') : 'None right now (still cools general tensions).'}
      </p>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button class="btn" id="btn-cancel-med" type="button">Cancel</button>
        <button class="btn btn-primary" id="btn-confirm-med" type="button" ${canCall ? '' : 'disabled'}>
          ${snap.mediationCooldown > 0 ? `Cooldown: ${snap.mediationCooldown} Month(s)` : 'Convene Mediation Summit (1 Inf)'}
        </button>
      </div>
    `;
    this.wireModalClose();
    document.getElementById('btn-cancel-med')?.addEventListener('click', () => this.closeModal());
    document.getElementById('btn-confirm-med')?.addEventListener('click', () => {
      if (this.engine.callMediationSummit()) {
        this.closeModal();
      }
    });
  }

  public openEmergencySessionModal(): void {
    const conspiracy = this.engine.getActiveConspiracy();
    if (!conspiracy || !this.engine.snapshot.conspiracyExposed) return;

    this.activeModalKind = 'emergency';
    this.modalBackdrop.classList.remove('hidden');

    let html = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">Council Bell Rung • Proceedings Halted</div>
          <h2 class="modal-title">Emergency Public Session: ${conspiracy.title}</h2>
        </div>
        <button class="close-x" id="modal-close-btn" type="button" aria-label="Close">×</button>
      </div>
      <div class="concept-box">
        <strong>Intercepted Intelligence:</strong> ${conspiracy.exposedText}
      </div>
      <p style="margin:0 0 10px;font-size:14.5px;">Choose how to confront the conspirators in front of the entire congress:</p>
      <div class="card-grid">
    `;

    for (const opt of conspiracy.confrontOptions) {
      html += `
        <div class="option-card">
          <div>
            <h4>${opt.label}</h4>
            <p>${opt.summary}</p>
            <div class="impact-tags">
              <span class="tag tag-pos">War Threat ${opt.warThreatDelta}%</span>
              <span class="tag tag-pos">Peace +${opt.peaceDelta}%</span>
            </div>
          </div>
          <button class="btn btn-primary btn-sm" data-confront-opt="${opt.id}" type="button">
            Enact Resolution
          </button>
        </div>
      `;
    }
    html += `</div>`;

    this.modalContent.innerHTML = html;
    this.wireModalClose();
    this.modalContent.querySelectorAll<HTMLButtonElement>('[data-confront-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.engine.resolveEmergencySession(btn.dataset.confrontOpt!)) {
          this.closeModal();
        }
      });
    });
  }

  public openLexiconModal(): void {
    this.activeModalKind = 'lexicon';
    this.modalBackdrop.classList.remove('hidden');

    let html = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">Plain-English Historical Guide</div>
          <h2 class="modal-title">Diplomatic Lexicon (1648)</h2>
        </div>
        <button class="close-x" id="modal-close-btn" type="button" aria-label="Close">×</button>
      </div>
      <p style="margin:0 0 12px;font-size:14.5px;color:#5a432d;">
        Clear, everyday explanations of the historical ideas invented or shaped at the Peace of Westphalia.
      </p>
    `;

    for (const def of Object.values(CONCEPTS)) {
      html += `
        <div class="concept-box">
          <div style="font-family:'MedievalSharp',serif;font-size:18px;color:#2a1d13;">${def.term} <span style="font-family:'Spectral',serif;font-size:13px;color:#8b683b;">— ${def.subtitle}</span></div>
          <div style="margin-top:4px;"><strong>What it means:</strong> ${def.plainMeaning}</div>
          <div style="margin-top:4px;"><strong>In 1648:</strong> ${def.history1648}</div>
        </div>
      `;
    }

    this.modalContent.innerHTML = html;
    this.wireModalClose();
  }

  private openEndGameModal(snap: GameSnapshot): void {
    this.activeModalKind = 'end';
    this.modalBackdrop.classList.remove('hidden');
    const isWin = snap.outcome === 'victory';

    this.modalContent.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">${isWin ? 'Peace of Westphalia Ratified' : 'Negotiations Collapsed'}</div>
          <h2 class="modal-title">${isWin ? 'A New Diplomatic Order!' : 'The War Resumes'}</h2>
        </div>
      </div>
      <div style="text-align:center;margin:10px 0 14px;">
        <img src="assets/sprites/wax_seal.png" alt="Wax Seal" style="width:72px;height:72px;object-fit:contain;opacity:${isWin ? 1 : 0.45};">
      </div>
      <p style="font-size:15.5px;line-height:1.5;margin:0 0 14px;text-align:center;">${snap.endReason}</p>
      <div class="card-grid" style="margin-bottom:16px;">
        <div class="option-card">
          <h4>Treaty Rating</h4>
          <p style="font-size:22px;font-weight:700;color:#2a1d13;">${snap.score} pts</p>
          <p>Best Record: ${snap.bestScore} pts</p>
        </div>
        <div class="option-card">
          <h4>Congress Summary</h4>
          <p>Clauses Sealed: <strong>${Object.keys(snap.sealedClauses).length} / ${TREATY_CLAUSES.length}</strong></p>
          <p>Peace Stability: <strong>${snap.peaceStability}%</strong> • War Threat: <strong>${snap.warThreat}%</strong></p>
        </div>
      </div>
      <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary" id="btn-play-again" type="button">Negotiate Again</button>
        <button class="btn" id="btn-end-lexicon" type="button">Review Lexicon</button>
      </div>
    `;

    document.getElementById('btn-play-again')?.addEventListener('click', () => {
      this.sound.play('parchment', 0.7);
      this.closeModal();
      this.engine.startNewGame(true);
    });
    document.getElementById('btn-end-lexicon')?.addEventListener('click', () => {
      this.sound.play('click', 0.6);
      this.openLexiconModal();
    });
  }

  private enqueueConceptPopup(conceptId: ConceptId): void {
    if (this.activeConceptId === conceptId || this.conceptQueue.includes(conceptId)) return;
    this.conceptQueue.push(conceptId);
    if (!this.activeConceptId) {
      this.showNextConceptPopup();
    }
  }

  private showNextConceptPopup(): void {
    const next = this.conceptQueue.shift();
    if (!next) {
      this.activeConceptId = null;
      this.conceptBackdrop.classList.add('hidden');
      return;
    }
    const def = CONCEPTS[next];
    if (!def) {
      this.showNextConceptPopup();
      return;
    }
    this.activeConceptId = next;
    this.conceptBackdrop.classList.remove('hidden');
    this.conceptContent.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="modal-kicker">New Diplomatic Concept Unlocked</div>
          <h2 class="modal-title">${def.term}</h2>
        </div>
      </div>
      <div class="concept-box"><strong>What it means:</strong> ${def.plainMeaning}</div>
      <div class="concept-box"><strong>Why it mattered in 1648:</strong> ${def.history1648}</div>
      <div class="concept-box"><strong>At the treaty table:</strong> ${def.tableTip}</div>
      <div style="display:flex;justify-content:flex-end;margin-top:12px;">
        <button class="btn btn-primary" id="btn-concept-ok" type="button">Understood</button>
      </div>
    `;
    document.getElementById('btn-concept-ok')?.addEventListener('click', () => {
      this.sound.play('click', 0.55);
      this.showNextConceptPopup();
    });
  }

  private wireModalClose(): void {
    document.getElementById('modal-close-btn')?.addEventListener('click', () => {
      this.sound.play('click', 0.55);
      this.closeModal();
    });
  }

  public closeModal(): void {
    this.activeModalKind = 'none';
    this.activeEnvoyId = null;
    this.modalBackdrop.classList.add('hidden');
  }

  private pushToast(message: string): void {
    const el = document.createElement('div');
    el.className = 'toast-item';
    el.textContent = message;
    this.toastFeed.prepend(el);
    while (this.toastFeed.children.length > 3) {
      this.toastFeed.lastElementChild?.remove();
    }
    window.setTimeout(() => {
      el.remove();
    }, 4200);
  }
}
