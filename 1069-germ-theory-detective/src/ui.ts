import { GLOSSARY, KOCH_POSTULATES, MICROBE_OPTIONS } from './data';
import { GameAudio } from './audio';
import { GameScene } from './scenes/GameScene';
import { GameStateSnapshot, MentorMessage } from './types';

function getSpecimenSvg(id: string): string {
  if (id === 'coccus') {
    return `<svg viewBox="0 0 80 50" aria-hidden="true">
      <circle cx="28" cy="24" r="6" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <circle cx="40" cy="18" r="6" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <circle cx="42" cy="31" r="6" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <circle cx="52" cy="24" r="6" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <circle cx="31" cy="35" r="5.5" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
    </svg>`;
  }
  if (id === 'bacillus') {
    return `<svg viewBox="0 0 80 50" aria-hidden="true">
      <rect x="10" y="19" width="18" height="10" rx="3" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <rect x="31" y="19" width="18" height="10" rx="3" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
      <rect x="52" y="19" width="18" height="10" rx="3" fill="#2d6f7a" stroke="#1b444b" stroke-width="1.5"/>
    </svg>`;
  }
  if (id === 'vibrio') {
    return `<svg viewBox="0 0 80 50" aria-hidden="true">
      <path d="M 38 30 Q 48 15 62 21" fill="none" stroke="#1d5b66" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M 35 31 Q 24 38 14 27 Q 10 23 6 26" fill="none" stroke="#3b8691" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }
  // spirillum
  return `<svg viewBox="0 0 80 50" aria-hidden="true">
    <path d="M 8 26 Q 16 10 24 26 T 40 26 T 56 26 T 72 26" fill="none" stroke="#2d6f7a" stroke-width="4.5" stroke-linecap="round"/>
  </svg>`;
}

export class UIController {
  private scene: GameScene;
  private audio: GameAudio;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private topHud = document.getElementById('top-hud')!;
  private hudScore = document.getElementById('hud-score')!;
  private phasePills = document.getElementById('phase-pills')!;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private bottomDrawer = document.getElementById('bottom-drawer')!;
  private drawerContent = document.getElementById('drawer-content')!;

  private mentorModal = document.getElementById('mentor-modal')!;
  private mentorTitle = document.getElementById('mentor-title')!;
  private mentorBody = document.getElementById('mentor-body')!;
  private mentorTip = document.getElementById('mentor-tip')!;
  private btnMentorNext = document.getElementById('btn-mentor-next') as HTMLButtonElement;
  private currentMentorDismiss?: () => void;

  private vocabPopover = document.getElementById('vocab-popover')!;
  private vocabTitle = document.getElementById('vocab-title')!;
  private vocabList = document.getElementById('vocab-list')!;
  private btnVocabClose = document.getElementById('btn-vocab-close') as HTMLButtonElement;

  private victoryModal = document.getElementById('victory-modal')!;
  private victoryScore = document.getElementById('victory-score')!;
  private btnVictoryGlossary = document.getElementById('btn-victory-glossary') as HTMLButtonElement;
  private btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  private toastBanner = document.getElementById('toast-banner')!;
  private toastTimeout: number | null = null;

  constructor(scene: GameScene, audio: GameAudio) {
    this.scene = scene;
    this.audio = audio;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (!this.scene.isReady()) return;
      this.scene.startGame();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.play('page_turn');
      this.openGlossary();
    });

    this.btnVictoryGlossary.addEventListener('click', () => {
      this.audio.play('page_turn');
      this.openGlossary();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
    });

    this.btnMentorNext.addEventListener('click', () => {
      this.audio.play('page_turn');
      this.mentorModal.classList.add('hidden');
      const cb = this.currentMentorDismiss;
      this.currentMentorDismiss = undefined;
      if (cb) cb();
    });

    this.btnVocabClose.addEventListener('click', () => {
      this.audio.play('page_turn');
      this.vocabPopover.classList.add('hidden');
    });

    this.vocabPopover.addEventListener('click', (e) => {
      if (e.target === this.vocabPopover) {
        this.vocabPopover.classList.add('hidden');
      }
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.victoryModal.classList.add('hidden');
      this.scene.startGame();
    });

    // Delegate clicks on any .vocab-term span anywhere in the UI
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      const vocabEl = target?.closest?.('.vocab-term') as HTMLElement | null;
      if (vocabEl) {
        const term = vocabEl.getAttribute('data-term');
        if (term) {
          this.audio.play('page_turn');
          this.openGlossary(term);
        }
      }
    });

    // Subscribe to GameScene events
    this.scene.eventsBus.on('ready', () => {
      this.btnStart.disabled = false;
      this.btnStart.textContent = 'Begin Investigation';
      this.btnMute.textContent = this.audio.isMuted() ? 'Sound: Off' : 'Sound: On';
    });

    this.scene.eventsBus.on('state', (snap: GameStateSnapshot) => {
      this.renderState(snap);
    });

    this.scene.eventsBus.on('mentor', (msg: MentorMessage) => {
      this.showMentor(msg);
    });

    this.scene.eventsBus.on('toast', (text: string) => {
      this.showToast(text);
    });
  }

  private showMentor(msg: MentorMessage): void {
    this.mentorTitle.textContent = msg.title;
    this.mentorBody.innerHTML = msg.bodyHtml;
    this.mentorTip.innerHTML = msg.tipHtml;
    this.btnMentorNext.textContent = msg.buttonLabel;
    this.currentMentorDismiss = msg.onDismiss;
    this.mentorModal.classList.remove('hidden');
  }

  private showToast(text: string): void {
    this.toastBanner.textContent = text;
    this.toastBanner.classList.add('visible');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastBanner.classList.remove('visible');
    }, 3400);
  }

  private openGlossary(highlightTerm?: string): void {
    if (highlightTerm) {
      const found = GLOSSARY.find((g) => g.term.toLowerCase() === highlightTerm.toLowerCase());
      if (found) {
        this.vocabTitle.textContent = `Term: ${found.term}`;
        this.vocabList.innerHTML = `
          <div class="vocab-entry">
            <div class="vocab-entry-word">${found.term}</div>
            <div class="vocab-entry-def">${found.plain}</div>
            <div class="vocab-entry-def" style="margin-top:8px; color: var(--ink-muted);"><strong>1854 Example:</strong> ${found.example}</div>
          </div>
          <div style="margin-top:12px;">
            <button id="btn-show-all-vocab" class="btn btn-sm btn-teal" type="button">View Full Glossary (${GLOSSARY.length} Terms)</button>
          </div>
        `;
        const btnAll = document.getElementById('btn-show-all-vocab');
        btnAll?.addEventListener('click', () => this.openGlossary());
        this.vocabPopover.classList.remove('hidden');
        return;
      }
    }

    this.vocabTitle.textContent = 'Victorian Science Glossary';
    this.vocabList.innerHTML = GLOSSARY.map(
      (g) => `
      <div class="vocab-entry">
        <div class="vocab-entry-word">${g.term}</div>
        <div class="vocab-entry-def">${g.plain}</div>
      </div>`
    ).join('');
    this.vocabPopover.classList.remove('hidden');
  }

  private renderState(snap: GameStateSnapshot): void {
    this.hudScore.textContent = String(snap.score);

    const isTitle = snap.phase === 'title';
    const isVictory = snap.phase === 'victory';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', isTitle);
    this.bottomDrawer.classList.toggle('hidden', isTitle || isVictory);
    this.victoryModal.classList.toggle('hidden', !isVictory);

    if (isVictory) {
      this.victoryScore.textContent = String(snap.score);
      this.mentorModal.classList.add('hidden');
    }

    // Update phase breadcrumb pills
    const order = ['map', 'flask', 'microscope'];
    const currentIdx = isVictory ? 3 : order.indexOf(snap.phase);
    this.phasePills.querySelectorAll('.phase-pill').forEach((el) => {
      const p = el.getAttribute('data-phase') || '';
      const idx = order.indexOf(p);
      el.classList.toggle('active', idx === currentIdx);
      el.classList.toggle('done', idx < currentIdx);
    });

    if (snap.phase === 'map') {
      this.renderMapDrawer(snap);
    } else if (snap.phase === 'flask') {
      this.renderFlaskDrawer(snap);
    } else if (snap.phase === 'microscope') {
      this.renderMicroscopeDrawer(snap);
    }
  }

  private renderMapDrawer(snap: GameStateSnapshot): void {
    if (snap.mapSubStep === 'pinning') {
      const active = this.scene.getActiveCase();
      if (!active) return;
      const isCoarse = window.matchMedia('(pointer: coarse)').matches;
      const actionVerb = isCoarse ? 'Tap' : 'Click';
      this.drawerContent.innerHTML = `
        <div class="drawer-row">
          <div style="flex:1; min-width:220px;">
            <div class="drawer-title">Case #${active.number} of ${snap.totalCases}: ${active.title}</div>
            <p class="drawer-text">${active.clue}</p>
            <div class="drawer-meta">Location: ${active.address} • ${actionVerb} the pulsing target on the map to pin!</div>
          </div>
          <div class="drawer-buttons">
            <button id="btn-pin-assist" class="btn btn-primary" type="button">Pin Case #${active.number}</button>
          </div>
        </div>
      `;
      document.getElementById('btn-pin-assist')?.addEventListener('click', () => this.scene.pinActiveCase());
    } else if (snap.mapSubStep === 'sampling') {
      const pumps = this.scene.getPumps();
      const broadDone = Boolean(pumps.find((p) => p.id === 'pump_broad')?.sampled);
      const cleanDone = pumps.some((p) => !p.contaminated && p.sampled);
      this.drawerContent.innerHTML = `
        <div class="drawer-row">
          <div style="flex:1; min-width:220px;">
            <div class="drawer-title">Step 2: Collect Water Samples (${snap.sampledPumps}/2 Needed)</div>
            <p class="drawer-text">Tap the <strong>Broad Street Pump</strong> and one clean pump (like Carnaby Street) on the map to compare their water for <span class="vocab-term" data-term="Pathogen">Pathogens</span>.</p>
            <div class="drawer-meta">Broad St. Pump: ${broadDone ? 'Sampled ✓' : 'Needed'} • Comparison Pump: ${cleanDone ? 'Sampled ✓' : 'Needed'}</div>
          </div>
          <div class="drawer-buttons">
            ${!broadDone ? '<button id="btn-sample-broad" class="btn btn-primary btn-sm" type="button">Sample Broad St.</button>' : ''}
            ${!cleanDone ? '<button id="btn-sample-clean" class="btn btn-teal btn-sm" type="button">Sample Carnaby St.</button>' : ''}
          </div>
        </div>
      `;
      document.getElementById('btn-sample-broad')?.addEventListener('click', () => this.scene.samplePumpById('pump_broad'));
      document.getElementById('btn-sample-clean')?.addEventListener('click', () => this.scene.samplePumpById('pump_carnaby'));
    } else if (snap.mapSubStep === 'handle') {
      this.drawerContent.innerHTML = `
        <div class="drawer-row">
          <div style="flex:1; min-width:220px;">
            <div class="drawer-title">Step 3: Stop the Soho Outbreak!</div>
            <p class="drawer-text">Your <span class="vocab-term" data-term="Epidemiology">Epidemiology</span> map &amp; water samples convinced the officials! Remove the Broad Street pump handle to halt the outbreak.</p>
          </div>
          <div class="drawer-buttons">
            <button id="btn-remove-handle" class="btn btn-primary" type="button">Remove Pump Handle</button>
          </div>
        </div>
      `;
      document.getElementById('btn-remove-handle')?.addEventListener('click', () => this.scene.removeBroadStreetHandle());
    } else {
      this.drawerContent.innerHTML = `
        <div class="drawer-row">
          <div class="drawer-title" style="color: var(--sage); margin:0;">Broad Street Pump Disabled! Advancing to Sterility Lab…</div>
        </div>
      `;
    }
  }

  private renderFlaskDrawer(snap: GameStateSnapshot): void {
    const step = snap.flaskSubStep;
    let desc = '';
    if (step === 'ready') {
      desc = 'First, boil both flasks of <span class="vocab-term" data-term="Nutrient Broth">Nutrient Broth</span> to make them completely <span class="vocab-term" data-term="Sterile">Sterile</span>.';
    } else if (step === 'boiled') {
      desc = 'Both flasks are now sterile! Let 48 hours pass to observe what happens as airborne dust drifts around the lab.';
    } else if (step === 'waited') {
      desc = 'The S-curve trapped dust in Flask B! Now snap the swan-neck open to prove airborne microbes cloud the sterile broth.';
    } else {
      desc = 'Experiment complete! Germs travel on airborne dust—disproving Spontaneous Generation.';
    }

    this.drawerContent.innerHTML = `
      <div class="drawer-row">
        <div style="flex:1; min-width:220px;">
          <div class="drawer-title">Pasteur’s Swan-Neck Sterility Experiment</div>
          <p class="drawer-text">${desc}</p>
        </div>
        <div class="drawer-buttons">
          <button id="btn-boil" class="btn ${step === 'ready' ? 'btn-primary' : ''}" type="button" ${step !== 'ready' ? 'disabled' : ''}>1. Boil Broth</button>
          <button id="btn-wait" class="btn ${step === 'boiled' ? 'btn-primary' : ''}" type="button" ${step !== 'boiled' ? 'disabled' : ''}>2. Wait 48 Hours</button>
          <button id="btn-snap" class="btn ${step === 'waited' ? 'btn-primary' : ''}" type="button" ${step !== 'waited' ? 'disabled' : ''}>3. Snap Swan-Neck</button>
        </div>
      </div>
    `;

    document.getElementById('btn-boil')?.addEventListener('click', () => this.scene.boilFlasks());
    document.getElementById('btn-wait')?.addEventListener('click', () => this.scene.waitFortyEightHours());
    document.getElementById('btn-snap')?.addEventListener('click', () => this.scene.snapSwanNeck());
  }

  private renderMicroscopeDrawer(snap: GameStateSnapshot): void {
    const postulatesHtml = KOCH_POSTULATES.map((label, idx) => {
      const done = idx < snap.postulatesCompleted;
      return `<span class="postulate-chip ${done ? 'checked' : ''}">${done ? '✓ ' : ''}${label}</span>`;
    }).join('');

    if (snap.microscopeSubStep === 'culture') {
      this.drawerContent.innerHTML = `
        <div class="postulates-bar">${postulatesHtml}</div>
        <div class="drawer-row">
          <div style="flex:1; min-width:220px;">
            <div class="drawer-title">Koch’s Postulates: Grow a Pure Culture</div>
            <p class="drawer-text">Inoculate sterile <span class="vocab-term" data-term="Nutrient Broth">Nutrient Broth</span> with a drop of Broad Street water to grow a <span class="vocab-term" data-term="Culture">Culture</span> for the microscope.</p>
          </div>
          <div class="drawer-buttons">
            <button id="btn-culture" class="btn btn-primary" type="button">Culture Water Sample</button>
          </div>
        </div>
      `;
      document.getElementById('btn-culture')?.addEventListener('click', () => this.scene.cultureSample());
      return;
    }

    const wrongSet = this.scene.getWrongMicrobeIds();
    const cardsHtml = MICROBE_OPTIONS.map((opt) => {
      const isWrong = wrongSet.has(opt.id);
      return `
        <button class="specimen-card ${isWrong ? 'wrong' : ''}" data-microbe="${opt.id}" type="button">
          ${getSpecimenSvg(opt.id)}
          <span class="specimen-name">${opt.name}</span>
          <span class="specimen-desc">${opt.shapeLabel}</span>
        </button>
      `;
    }).join('');

    this.drawerContent.innerHTML = `
      <div class="microscope-controls">
        <div class="postulates-bar">${postulatesHtml}</div>
        <div class="focus-row">
          <label for="focus-slider" style="font-weight:700; font-size:14px; white-space:nowrap;">
            Brass Focus Wheel: <span id="focus-status" style="color:${snap.inFocus ? 'var(--sage)' : 'var(--crimson)'};">${snap.inFocus ? 'SHARP FOCUS ✓' : `${snap.focusValue}% (Blurry)`}</span>
          </label>
          <input id="focus-slider" class="focus-slider" type="range" min="0" max="100" value="${snap.focusValue}" />
        </div>
        <div class="specimen-grid" id="specimen-grid">${cardsHtml}</div>
      </div>
    `;

    const slider = document.getElementById('focus-slider') as HTMLInputElement | null;
    const statusEl = document.getElementById('focus-status');
    slider?.addEventListener('input', () => {
      const val = Number(slider.value);
      this.scene.setMicroscopeFocus(val);
      const sharp = val >= 67 && val <= 85;
      if (statusEl) {
        statusEl.textContent = sharp ? 'SHARP FOCUS ✓' : `${val}% (Blurry)`;
        statusEl.style.color = sharp ? 'var(--sage)' : 'var(--crimson)';
      }
    });

    this.drawerContent.querySelectorAll('.specimen-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-microbe');
        if (id) this.scene.selectMicrobe(id);
      });
    });
  }
}
