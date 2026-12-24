import {
  CHAPTER_ORDER,
  CHAPTERS,
  CONCEPT_WIZARDS,
  GLOSSARY_ENTRIES,
  KEPLER_PRESETS,
  TUTORIAL_STEPS,
  TYCHO_MARS_TABLE,
  VENUS_PHASES,
} from '../data/curriculum';
import { computeJupiterMoons, computeVenusObservation } from '../renderer/OrbitalCanvas';
import type { ChapterId, OrbitModelMode, SimulationState } from '../types';

export interface UIActions {
  onStartNew(): void;
  onContinueSaved(): void;
  onSelectChapter(ch: ChapterId): void;
  onTogglePlay(): void;
  onCycleSpeed(): void;
  onStepTime(): void;
  onToggleMute(): void;
  onSetModelMode(mode: OrbitModelMode): void;
  onSelectTychoRow(idx: number): void;
  onLogTychoError(): void;
  onSetMarsEccentricity(e: number): void;
  onToggleEqualAreas(): void;
  onSetKeplerSemiMajor(aAU: number): void;
  onLogKeplerProof(): void;
  onSketchJupiterNight(): void;
  onLogJupiterEclipse(): void;
  onSetVenusModelMode(mode: OrbitModelMode): void;
  onLogVenusPhase(): void;
  onFinishTutorial(): void;
  onOpenWizard(ch: ChapterId): void;
  onRestartRun(): void;
}

export class UIController {
  private actions: UIActions;
  private logbookVisible = true;
  private tutorialStep = 0;
  private tutorialActive = false;
  private toastTimer = 0;

  // Cached elements
  private topBar = document.getElementById('top-bar')!;
  private workspaceShell = document.getElementById('workspace-shell')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnContinue = document.getElementById('btn-continue-game') as HTMLButtonElement;
  private chapterTabsEl = document.getElementById('chapter-tabs')!;
  private toolkitBadge = document.getElementById('toolkit-badge')!;
  private scoreBadge = document.getElementById('score-badge')!;
  private skyBanner = document.getElementById('sky-banner')!;
  private logbookPanel = document.getElementById('logbook-panel')!;
  private logbookTitle = document.getElementById('logbook-title')!;
  private logbookSubtitle = document.getElementById('logbook-subtitle')!;
  private logbookContent = document.getElementById('logbook-content')!;
  private btnPlayPause = document.getElementById('btn-play-pause') as HTMLButtonElement;
  private btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
  private btnStepFwd = document.getElementById('btn-step-fwd') as HTMLButtonElement;
  private timeReadout = document.getElementById('time-readout')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnToggleLog = document.getElementById('btn-toggle-log') as HTMLButtonElement;

  private tutorialCoach = document.getElementById('tutorial-coach')!;
  private coachStep = document.getElementById('coach-step')!;
  private coachTitle = document.getElementById('coach-title')!;
  private coachBody = document.getElementById('coach-body')!;
  private coachHint = document.getElementById('coach-hint')!;
  private btnNextTutorial = document.getElementById('btn-next-tutorial') as HTMLButtonElement;

  private wizardModal = document.getElementById('wizard-modal')!;
  private wizardTitle = document.getElementById('wizard-title')!;
  private wizardBody = document.getElementById('wizard-body')!;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryBody = document.getElementById('glossary-body')!;

  private victoryModal = document.getElementById('victory-modal')!;
  private victoryBody = document.getElementById('victory-body')!;

  private toastBanner = document.getElementById('toast-banner')!;

  private currentChapterRendered: ChapterId | null = null;

  constructor(actions: UIActions) {
    this.actions = actions;
    this.bindStaticEvents();
    this.populateGlossary();
  }

  public isLogbookVisible(): boolean {
    return this.logbookVisible;
  }

  private bindStaticEvents(): void {
    document.getElementById('btn-start-game')?.addEventListener('click', () => this.actions.onStartNew());
    this.btnContinue.addEventListener('click', () => this.actions.onContinueSaved());

    this.btnPlayPause.addEventListener('click', () => this.actions.onTogglePlay());
    this.btnSpeed.addEventListener('click', () => this.actions.onCycleSpeed());
    this.btnStepFwd.addEventListener('click', () => this.actions.onStepTime());
    this.btnMute.addEventListener('click', () => this.actions.onToggleMute());

    this.btnToggleLog.addEventListener('click', () => {
      this.logbookVisible = !this.logbookVisible;
      this.logbookPanel.classList.toggle('collapsed', !this.logbookVisible);
      this.btnToggleLog.textContent = this.logbookVisible ? 'Hide Log' : 'Logbook';
    });

    document.getElementById('btn-concept-help')?.addEventListener('click', () => {
      if (this.currentChapterRendered) {
        this.actions.onOpenWizard(this.currentChapterRendered);
      }
    });

    // Tutorial navigation
    document.getElementById('btn-skip-tutorial')?.addEventListener('click', () => {
      this.hideTutorial();
      this.actions.onFinishTutorial();
    });
    this.btnNextTutorial.addEventListener('click', () => {
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep++;
        this.renderTutorialStep();
      } else {
        this.hideTutorial();
        this.actions.onFinishTutorial();
      }
    });

    // Modals close
    const closeWizard = () => this.wizardModal.classList.remove('open');
    document.getElementById('btn-wizard-close')?.addEventListener('click', closeWizard);
    document.getElementById('btn-wizard-ok')?.addEventListener('click', closeWizard);

    const openGlossary = () => this.glossaryModal.classList.add('open');
    const closeGlossary = () => this.glossaryModal.classList.remove('open');
    document.getElementById('btn-glossary')?.addEventListener('click', openGlossary);
    document.getElementById('btn-glossary-close')?.addEventListener('click', closeGlossary);
    document.getElementById('btn-glossary-ok')?.addEventListener('click', closeGlossary);

    const closeVictory = () => this.victoryModal.classList.remove('open');
    document.getElementById('btn-victory-close')?.addEventListener('click', closeVictory);
    document.getElementById('btn-sandbox-continue')?.addEventListener('click', closeVictory);
    document.getElementById('btn-restart-sim')?.addEventListener('click', () => {
      closeVictory();
      this.actions.onRestartRun();
    });
  }

  private populateGlossary(): void {
    this.glossaryBody.innerHTML = GLOSSARY_ENTRIES.map(
      (g) => `
        <div class="glossary-item">
          <div class="glossary-term">${g.term}</div>
          <div class="glossary-def">${g.def}</div>
        </div>
      `,
    ).join('');
  }

  public setHasSavedJournal(hasSave: boolean): void {
    this.btnContinue.style.display = hasSave ? 'inline-flex' : 'none';
  }

  public setMutedIcon(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public showTitle(show: boolean): void {
    this.titleOverlay.classList.toggle('hidden', !show);
    this.topBar.style.display = show ? 'none' : 'flex';
    this.workspaceShell.style.display = show ? 'none' : 'flex';
  }

  public startTutorial(): void {
    this.tutorialStep = 0;
    this.tutorialActive = true;
    this.tutorialCoach.classList.add('visible');
    this.renderTutorialStep();
  }

  public hideTutorial(): void {
    this.tutorialActive = false;
    this.tutorialCoach.classList.remove('visible');
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialStep];
    this.coachStep.textContent = `Interactive Guide • Step ${this.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
    this.coachTitle.textContent = step.title;
    this.coachBody.textContent = step.body;
    this.coachHint.textContent = step.hint;
    this.btnNextTutorial.textContent =
      this.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Observing ✓' : 'Next →';
  }

  public showConceptWizard(chapter: ChapterId): void {
    const wiz = CONCEPT_WIZARDS[chapter];
    this.wizardTitle.textContent = wiz.title;
    this.wizardBody.innerHTML = `
      <div class="plain-words-box">
        <strong>In Plain Words</strong>
        ${wiz.plainWords}
      </div>
      <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;">
        ${wiz.bullets.map((b) => `<li>${b}</li>`).join('')}
      </ul>
      <div class="real-world-box">${wiz.realWorld}</div>
    `;
    this.wizardModal.classList.add('open');
  }

  public showVictoryModal(score: number): void {
    this.victoryBody.innerHTML = `
      <div class="plain-words-box">
        <strong>Royal Academy of Astronomy — Proof Accepted!</strong>
        You overturned 1,400 years of geocentrism using real historical workflows: Tycho Brahe’s precision star tables, Kepler’s elliptical law (T² = a³), Galileo’s nightly Jupiter moon sketches, and the full phases of Venus!
      </div>
      <p style="margin:0;">
        <strong>Final Discovery Score:</strong> ★ ${score} / 1000<br/>
        All four observatory instruments are now unlocked in <strong>Free Sandbox Mode</strong> so you can continue experimenting with orbits, eclipses, and planetary phases anytime.
      </p>
      <div class="real-world-box">
        <strong>Scientific Legacy:</strong> Every modern space mission—from Mars rovers to exoplanet telescopes—still rests on the mathematical and observational methods you just practiced.
      </div>
    `;
    this.victoryModal.classList.add('open');
  }

  public showToast(message: string): void {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('show');
    }, 3200);
  }

  public syncAll(state: SimulationState): void {
    const meta = CHAPTERS[state.chapter];
    this.toolkitBadge.textContent = `Toolkit: ${meta.toolkit}`;
    this.scoreBadge.textContent = `★ ${state.score}`;
    this.skyBanner.innerHTML = meta.bannerText;
    this.logbookTitle.textContent = meta.title;
    this.logbookSubtitle.textContent = meta.subtitle;

    // Chapter tabs
    this.chapterTabsEl.innerHTML = '';
    for (const chId of CHAPTER_ORDER) {
      const ch = CHAPTERS[chId];
      const unlocked = state.unlockedChapters.includes(chId);
      const completed = state.completedChapters.includes(chId);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chapter-tab${state.chapter === chId ? ' active' : ''}${completed ? ' completed' : ''}`;
      btn.disabled = !unlocked;
      btn.textContent = `${completed ? '✓ ' : unlocked ? '' : '🔒 '}${ch.shortLabel}`;
      btn.addEventListener('click', () => this.actions.onSelectChapter(chId));
      this.chapterTabsEl.appendChild(btn);
    }

    // Time controls
    this.btnPlayPause.textContent = state.paused ? '▶ Play' : '⏸ Pause';
    this.btnSpeed.textContent = `${state.speedMultiplier}×`;
    if (state.chapter === 'jupiter') {
      this.btnStepFwd.style.display = 'inline-flex';
      this.btnStepFwd.textContent = '+1 Night';
    } else if (state.chapter === 'venus') {
      this.btnStepFwd.style.display = 'inline-flex';
      this.btnStepFwd.textContent = '+45 Days';
    } else {
      this.btnStepFwd.style.display = 'none';
    }

    this.currentChapterRendered = state.chapter;
    this.renderChapterLogbook(state);
    this.updateLiveReadouts(state);
  }

  public updateLiveReadouts(state: SimulationState): void {
    if (state.chapter === 'jupiter') {
      const night = Math.floor(state.jupiterTimeDays) + 1;
      const hr = Math.floor((state.jupiterTimeDays % 1) * 24);
      this.timeReadout.textContent = `Night ${night} • ${String(hr).padStart(2, '0')}:00h`;

      const eclipseBtn = document.getElementById('btn-log-eclipse') as HTMLButtonElement | null;
      const statusEl = document.getElementById('jupiter-live-status');
      const moons = computeJupiterMoons(state.jupiterTimeDays);
      const eclipsed = moons.find((m) => m.eclipsed);
      if (statusEl) {
        statusEl.textContent = eclipsed
          ? `★ ${eclipsed.name} is eclipsed inside Jupiter’s shadow right now!`
          : 'Watch Io (yellow) pass behind Jupiter every ~1.8 nights to catch an eclipse.';
      }
      if (eclipseBtn && !state.progress.loggedJupiterEclipse) {
        eclipseBtn.disabled = !eclipsed;
        eclipseBtn.textContent = eclipsed
          ? `Log ${eclipsed.name} Eclipse!`
          : 'Waiting for Eclipse...';
      }
    } else if (state.chapter === 'venus') {
      this.timeReadout.textContent = `Day ${Math.floor(state.venusOrbitDays)}`;
      const obs = computeVenusObservation(state.venusOrbitDays, state.venusModelMode);
      const venusStatus = document.getElementById('venus-live-status');
      const logBtn = document.getElementById('btn-log-venus-phase') as HTMLButtonElement | null;
      if (venusStatus) {
        venusStatus.textContent = `Current View: ${obs.phaseLabel} (${Math.round(obs.illuminatedFraction * 100)}% lit)`;
      }
      if (logBtn) {
        const already = state.progress.loggedVenusPhases.includes(obs.phaseId);
        if (state.venusModelMode === 'ptolemaic') {
          logBtn.textContent = 'Switch to Heliocentric to Log Full Cycle';
          logBtn.disabled = true;
        } else {
          logBtn.disabled = already;
          logBtn.textContent = already ? `${obs.phaseLabel} Logged ✓` : `Log "${obs.phaseLabel}"`;
        }
      }
    } else {
      this.timeReadout.textContent = `Year ${(state.simTimeDays / 365.25).toFixed(2)}`;
    }
  }

  private renderChapterLogbook(state: SimulationState): void {
    const c = this.logbookContent;
    c.innerHTML = '';

    if (state.chapter === 'epicycles') {
      this.renderEpicyclesPanel(c, state);
    } else if (state.chapter === 'kepler') {
      this.renderKeplerPanel(c, state);
    } else if (state.chapter === 'jupiter') {
      this.renderJupiterPanel(c, state);
    } else {
      this.renderVenusPanel(c, state);
    }
  }

  private renderEpicyclesPanel(container: HTMLElement, state: SimulationState): void {
    const p = state.progress;
    container.innerHTML = `
      <div class="folio-card">
        <h3>Cosmic Model Switch</h3>
        <div class="toggle-group">
          <button class="toggle-pill ${state.modelMode === 'ptolemaic' ? 'active' : ''}" id="btn-mode-ptolemy" type="button">Earth-Centered<br/><small>Ptolemy Epicycles</small></button>
          <button class="toggle-pill ${state.modelMode === 'heliocentric' ? 'active' : ''}" id="btn-mode-helio" type="button">Sun-Centered<br/><small>Copernicus Circles</small></button>
        </div>
        <button class="brass-btn ${p.loggedTychoError ? 'success' : ''}" id="btn-log-tycho" type="button" ${
          p.loggedTychoError ? 'disabled' : ''
        }>
          ${p.loggedTychoError ? '✓ 8\' Discrepancy Logged' : "Log Tycho's 8' Discrepancy"}
        </button>
        <p>${
          state.modelMode === 'ptolemaic'
            ? 'Mars rides a spinning epicycle wheel to force retrograde loops around Earth.'
            : 'Retrograde happens naturally as Earth overtakes Mars—yet Tycho’s table shows an 8\' circular error!'
        }</p>
      </div>

      <div class="folio-card">
        <h3>Chapter I Objectives</h3>
        <ul class="objective-list">
          <li class="objective-item ${p.comparedModels ? 'done' : ''}">
            <span>${p.comparedModels ? '☑' : '☐'}</span>
            <span>Compare Ptolemaic vs. Heliocentric models.</span>
          </li>
          <li class="objective-item ${p.loggedTychoError ? 'done' : ''}">
            <span>${p.loggedTychoError ? '☑' : '☐'}</span>
            <span>Log Tycho Brahe’s 8-arcminute circular error.</span>
          </li>
        </ul>
      </div>

      <div class="folio-card">
        <h3>Tycho Brahe’s Mars Star Table</h3>
        <table class="star-table">
          <thead>
            <tr><th>Date</th><th>Observed</th><th>Circle</th><th>Error</th></tr>
          </thead>
          <tbody>
            ${TYCHO_MARS_TABLE.map(
              (row, i) => `
              <tr data-row="${i}" class="${row.errorArcmin >= 7 ? 'error-row' : ''}" style="cursor:pointer;${
                state.selectedTychoRow === i ? 'background:rgba(200,155,68,0.28);' : ''
              }">
                <td>${row.date}</td>
                <td>${row.observedLonDeg.toFixed(1)}°</td>
                <td>${row.circularPredDeg.toFixed(1)}°</td>
                <td class="err-val">${row.errorArcmin.toFixed(1)}'</td>
              </tr>`,
            ).join('')}
          </tbody>
        </table>
      </div>
    `;

    container.querySelector('#btn-mode-ptolemy')?.addEventListener('click', () => this.actions.onSetModelMode('ptolemaic'));
    container.querySelector('#btn-mode-helio')?.addEventListener('click', () => this.actions.onSetModelMode('heliocentric'));
    container.querySelectorAll('tr[data-row]').forEach((tr) => {
      tr.addEventListener('click', () => {
        const idx = Number(tr.getAttribute('data-row'));
        this.actions.onSelectTychoRow(idx);
      });
    });
    container.querySelector('#btn-log-tycho')?.addEventListener('click', () => this.actions.onLogTychoError());
  }

  private renderKeplerPanel(container: HTMLElement, state: SimulationState): void {
    const p = state.progress;
    const e = state.marsEccentricity;
    const errArcmin = Math.abs(e - 0.093) * 90.3;
    const ellipseMatched = Math.abs(e - 0.093) <= 0.012;

    const a = state.keplerSemiMajorAU;
    const T = Math.pow(a, 1.5);
    const aCubed = a * a * a;
    const tSquared = T * T;
    const mysterySolved = Math.abs(a - 4.0) <= 0.15;

    container.innerHTML = `
      <div class="folio-card">
        <h3>Chapter II Objectives</h3>
        <ul class="objective-list">
          <li class="objective-item ${p.matchedMarsEllipse ? 'done' : ''}">
            <span>${p.matchedMarsEllipse ? '☑' : '☐'}</span>
            <span>Stretch Mars’s eccentricity (e ≈ 0.093) until Tycho’s 5 pins turn green (0' error).</span>
          </li>
          <li class="objective-item ${p.solvedKeplerLaw ? 'done' : ''}">
            <span>${p.solvedKeplerLaw ? '☑' : '☐'}</span>
            <span>Use T² = a³ to find the distance (a) of a planet with an 8.0-year orbit (a = 4.0 AU).</span>
          </li>
        </ul>
      </div>

      <div class="folio-card">
        <h3>1. Mars Elliptical Orbit Fit</h3>
        <div class="slider-row">
          <div class="slider-label">
            <span>Eccentricity (e)</span>
            <span class="mono" id="ecc-val">${e.toFixed(3)} • Err: ${errArcmin.toFixed(1)}'</span>
          </div>
          <input type="range" class="brass-slider" id="slider-ecc" min="0" max="0.22" step="0.003" value="${e}" />
        </div>
        <button class="brass-btn secondary small" id="btn-equal-areas" type="button">
          ${state.showEqualAreas ? '✓ Equal-Area Sweeps Shown' : 'Show Equal-Area Sweeps (2nd Law)'}
        </button>
        <div class="feedback-note ${ellipseMatched ? 'good' : ''}">
          ${
            ellipseMatched
              ? 'Perfect elliptical fit! With e ≈ 0.093, Tycho Brahe’s 8-arcminute error disappears completely.'
              : 'Slide eccentricity away from 0.000 (circle) until Mars’s gold oval passes through all 5 red pins.'
          }
        </div>
      </div>

      <div class="folio-card">
        <h3>2. Kepler’s Third Law (T² = a³)</h3>
        <div class="slider-row">
          <div class="slider-label">
            <span>Distance from Sun (a)</span>
            <span class="mono" id="au-val">${a.toFixed(2)} AU</span>
          </div>
          <input type="range" class="brass-slider" id="slider-au" min="0.4" max="5.2" step="0.05" value="${a}" />
        </div>
        <div class="law-readout-grid">
          <div class="law-box"><span class="lbl">Period (T)</span><span class="val">${T.toFixed(2)} yr</span></div>
          <div class="law-box"><span class="lbl">T² = a³</span><span class="val">${tSquared.toFixed(1)} = ${aCubed.toFixed(1)}</span></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:5px;">
          ${KEPLER_PRESETS.slice(0, 4)
            .map(
              (pr) =>
                `<button class="brass-btn secondary small" data-preset-au="${pr.aAU}" type="button">${pr.name}</button>`,
            )
            .join('')}
        </div>
        <button class="brass-btn ${p.solvedKeplerLaw ? 'success' : ''}" id="btn-log-kepler" type="button" ${
          p.solvedKeplerLaw || !mysterySolved ? 'disabled' : ''
        }>
          ${
            p.solvedKeplerLaw
              ? '✓ T² = a³ Proof Logged'
              : mysterySolved
                ? 'Log Proof: 4.0³ = 8.0² = 64!'
                : 'Tune Slider to T = 8.00 yr (a = 4.00 AU)'
          }
        </button>
      </div>
    `;

    const eccSlider = container.querySelector('#slider-ecc') as HTMLInputElement | null;
    eccSlider?.addEventListener('input', () => this.actions.onSetMarsEccentricity(parseFloat(eccSlider.value)));
    container.querySelector('#btn-equal-areas')?.addEventListener('click', () => this.actions.onToggleEqualAreas());

    const auSlider = container.querySelector('#slider-au') as HTMLInputElement | null;
    auSlider?.addEventListener('input', () => this.actions.onSetKeplerSemiMajor(parseFloat(auSlider.value)));
    container.querySelectorAll('button[data-preset-au]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = parseFloat(btn.getAttribute('data-preset-au') || '1.0');
        this.actions.onSetKeplerSemiMajor(val);
      });
    });
    container.querySelector('#btn-log-kepler')?.addEventListener('click', () => this.actions.onLogKeplerProof());
  }

  private renderJupiterPanel(container: HTMLElement, state: SimulationState): void {
    const p = state.progress;
    const sketchCount = p.jupiterSketches.length;
    container.innerHTML = `
      <div class="folio-card">
        <h3>Chapter III Objectives</h3>
        <ul class="objective-list">
          <li class="objective-item ${sketchCount >= 4 ? 'done' : ''}">
            <span>${sketchCount >= 4 ? '☑' : '☐'}</span>
            <span>Sketch Jupiter’s 4 moons across 4 different nights (${Math.min(4, sketchCount)}/4 logged).</span>
          </li>
          <li class="objective-item ${p.loggedJupiterEclipse ? 'done' : ''}">
            <span>${p.loggedJupiterEclipse ? '☑' : '☐'}</span>
            <span>Catch and log a moon passing into Jupiter’s shadow (Eclipse).</span>
          </li>
        </ul>
      </div>

      <div class="folio-card">
        <h3>Galileo’s Nightly Sketchbook</h3>
        <p id="jupiter-live-status">Watch Io (yellow) pass behind Jupiter every ~1.8 nights to catch an eclipse.</p>
        <button class="brass-btn" id="btn-sketch-jupiter" type="button">✒ Sketch Current Night</button>
        <button class="brass-btn ${p.loggedJupiterEclipse ? 'success' : 'secondary'}" id="btn-log-eclipse" type="button" ${
          p.loggedJupiterEclipse ? 'disabled' : ''
        }>
          ${p.loggedJupiterEclipse ? '✓ Moon Eclipse Logged' : 'Waiting for Eclipse...'}
        </button>
      </div>

      <div class="folio-card">
        <h3>Recorded Nightly Strips (${sketchCount})</h3>
        <div class="sketch-list">
          ${
            sketchCount === 0
              ? '<p style="font-style:italic;">No sketches yet. Press "Sketch Current Night", then advance time with "+1 Night" or Play!</p>'
              : p.jupiterSketches
                  .slice(-5)
                  .map(
                    (sk) => `
                  <div class="sketch-strip">
                    <span>Night ${sk.night}</span>
                    <div class="sketch-dots">
                      <span style="width:10px;height:10px;border-radius:50%;background:#d8a26a;display:inline-block;"></span>
                      ${sk.positions
                        .filter((m) => !m.eclipsed)
                        .map(
                          (m) =>
                            `<span title="${m.name}" style="position:absolute;left:${50 + m.xNorm * 44}%;width:6px;height:6px;border-radius:50%;background:${m.color};transform:translateX(-50%);"></span>`,
                        )
                        .join('')}
                    </div>
                    <span>${sk.eclipseDetected ? '★Ecl' : '4 vis'}</span>
                  </div>`,
                  )
                  .join('')
          }
        </div>
      </div>
    `;

    container.querySelector('#btn-sketch-jupiter')?.addEventListener('click', () => this.actions.onSketchJupiterNight());
    container.querySelector('#btn-log-eclipse')?.addEventListener('click', () => this.actions.onLogJupiterEclipse());
  }

  private renderVenusPanel(container: HTMLElement, state: SimulationState): void {
    const p = state.progress;
    const count = p.loggedVenusPhases.length;
    container.innerHTML = `
      <div class="folio-card">
        <h3>Chapter IV Objectives</h3>
        <ul class="objective-list">
          <li class="objective-item ${p.comparedVenusModels ? 'done' : ''}">
            <span>${p.comparedVenusModels ? '☑' : '☐'}</span>
            <span>Compare Venus under Earth-centered vs. Sun-centered models.</span>
          </li>
          <li class="objective-item ${count >= 4 ? 'done' : ''}">
            <span>${count >= 4 ? '☑' : '☐'}</span>
            <span>Log all 4 phases of Venus through the telescope (${count}/4 logged).</span>
          </li>
        </ul>
      </div>

      <div class="folio-card">
        <h3>Model Comparison</h3>
        <div class="toggle-group">
          <button class="toggle-pill ${state.venusModelMode === 'heliocentric' ? 'active' : ''}" id="btn-venus-helio" type="button">Sun-Centered<br/><small>Full Cycle</small></button>
          <button class="toggle-pill ${state.venusModelMode === 'ptolemaic' ? 'active' : ''}" id="btn-venus-ptolemy" type="button">Earth-Centered<br/><small>Crescents Only</small></button>
        </div>
        <p id="venus-live-status">Observe Venus as it orbits the Sun and changes both phase and apparent size.</p>
        <button class="brass-btn" id="btn-log-venus-phase" type="button">Log Current Phase</button>
      </div>

      <div class="folio-card">
        <h3>Venus Phase Logbook (${count}/4)</h3>
        <div class="phase-grid">
          ${VENUS_PHASES.map((ph) => {
            const done = p.loggedVenusPhases.includes(ph.id);
            return `
              <div class="phase-chip ${done ? 'logged' : ''}">
                <div>
                  <div>${done ? '✓ ' : ''}${ph.label}</div>
                  <div style="font-size:11px;opacity:0.78;">${ph.desc}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelector('#btn-venus-helio')?.addEventListener('click', () => this.actions.onSetVenusModelMode('heliocentric'));
    container.querySelector('#btn-venus-ptolemy')?.addEventListener('click', () => this.actions.onSetVenusModelMode('ptolemaic'));
    container.querySelector('#btn-log-venus-phase')?.addEventListener('click', () => this.actions.onLogVenusPhase());
  }
}
