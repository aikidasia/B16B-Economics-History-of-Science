import type { AtlasAudio } from './audio';
import { END_YEAR, GLOSSARY, IDEOLOGY_COLORS, START_YEAR } from './data/eras';
import { REGION_MAP } from './data/regions';
import type { AtlasSimulation } from './simulation';
import type { ToolId } from './types';

export class AtlasUI {
  private sim: AtlasSimulation;
  private audio: AtlasAudio;
  private toastTimer: number | null = null;

  private hudYear = document.getElementById('hud-year')!;
  private hudEraName = document.getElementById('hud-era-name')!;
  private valFreedom = document.getElementById('val-freedom')!;
  private valEconomy = document.getElementById('val-economy')!;
  private valReform = document.getElementById('val-reform')!;
  private valInfluence = document.getElementById('val-influence')!;
  private metricFreedom = document.getElementById('metric-freedom')!;
  private metricEconomy = document.getElementById('metric-economy')!;

  private btnPlay = document.getElementById('btn-play') as HTMLButtonElement;
  private btnStep = document.getElementById('btn-step') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private timelineFill = document.getElementById('timeline-fill')!;
  private timelineMarkers = document.getElementById('timeline-markers')!;

  private tutBanner = document.getElementById('tutorial-banner')!;
  private tutBadge = document.getElementById('tut-step-badge')!;
  private tutText = document.getElementById('tut-step-text')!;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  private dossierPanel = document.getElementById('dossier-panel')!;
  private dossierName = document.getElementById('dossier-name')!;
  private dossierCapital = document.getElementById('dossier-capital')!;
  private dossierBody = document.getElementById('dossier-body')!;
  private btnCloseDossier = document.getElementById('btn-close-dossier') as HTMLButtonElement;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private popupModal = document.getElementById('popup-modal')!;
  private popupEyebrow = document.getElementById('popup-eyebrow')!;
  private popupTitle = document.getElementById('popup-title')!;
  private popupBody = document.getElementById('popup-body')!;
  private popupCallout = document.getElementById('popup-callout')!;
  private btnPopupOk = document.getElementById('btn-popup-ok') as HTMLButtonElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  private summaryModal = document.getElementById('summary-modal')!;
  private summaryEyebrow = document.getElementById('summary-eyebrow')!;
  private summaryTitle = document.getElementById('summary-title')!;
  private summaryGrid = document.getElementById('summary-grid')!;
  private summaryReflection = document.getElementById('summary-reflection')!;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private toastEl = document.getElementById('event-toast')!;

  constructor(sim: AtlasSimulation, audio: AtlasAudio) {
    this.sim = sim;
    this.audio = audio;
    this.populateGlossary();
    this.bindEvents();
    this.sync();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.startGame();
    });

    this.btnPlay.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.togglePlay();
    });

    this.btnStep.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.stepYear();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'Sound On';
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.glossaryModal.classList.add('open');
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.play('click');
      this.glossaryModal.classList.remove('open');
    });

    this.btnCloseDossier.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.selectRegion(null);
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.sim.skipTutorial();
    });

    this.btnPopupOk.addEventListener('click', () => {
      this.sim.dismissPopup();
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.startGame();
    });
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of Object.values(GLOSSARY)) {
      const div = document.createElement('div');
      div.className = 'term-card';
      div.innerHTML = `<strong>${entry.term}:</strong> ${entry.definition}`;
      this.glossaryList.appendChild(div);
    }
  }

  showToast(msg: string): void {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('visible');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('visible');
    }, 3200);
  }

  sync(): void {
    const snap = this.sim.getSnapshot();

    // Title overlay
    this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');

    // Top HUD
    this.hudYear.textContent = String(snap.year);
    this.hudEraName.textContent = snap.eraName;
    this.valFreedom.textContent = `${snap.avgFreedom}%`;
    this.valEconomy.textContent = `${snap.avgEconomy}%`;
    this.valReform.textContent = `${snap.reformGoalYears}/${snap.reformGoalTarget} yrs`;
    this.valInfluence.textContent = `${snap.influence}/${snap.maxInfluence}`;

    this.metricFreedom.classList.toggle('warn', snap.avgFreedom < 32);
    this.metricEconomy.classList.toggle('warn', snap.avgEconomy < 32);
    this.btnMute.textContent = this.audio.isMuted() ? 'Muted' : 'Sound On';

    // Bottom timeline bar
    this.btnPlay.textContent = snap.playing ? 'Pause' : 'Play';
    this.btnPlay.classList.toggle('playing', snap.playing);
    const pct = ((snap.year - START_YEAR) / (END_YEAR - START_YEAR)) * 100;
    this.timelineFill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    const spans = this.timelineMarkers.querySelectorAll('span');
    spans.forEach((sp) => {
      const yr = Number(sp.getAttribute('data-yr') || 1815);
      sp.classList.toggle('active', snap.year >= yr);
    });

    // Interactive 3-step tutorial banner
    const showTut = snap.screen === 'playing' && snap.tutorialStep < 3 && !snap.activePopup;
    this.tutBanner.classList.toggle('visible', showTut);
    if (showTut) {
      if (snap.tutorialStep === 0) {
        this.tutBadge.textContent = 'Step 1 of 3';
        this.tutText.textContent =
          'Click any European region (try Paris!) on the map to read its Historical Dossier.';
      } else if (snap.tutorialStep === 1) {
        this.tutBadge.textContent = 'Step 2 of 3';
        this.tutText.textContent =
          'Deploy "Printing Press" in the dossier to send a Liberalism ripple across borders!';
      } else {
        this.tutBadge.textContent = 'Step 3 of 3';
        this.tutText.textContent =
          'Press Play or +1 Yr at the bottom to advance history and watch ideological waves spread!';
      }
    }

    // Era / concept explanation popup
    if (snap.activePopup && snap.screen === 'playing') {
      this.popupEyebrow.textContent = snap.activePopup.eyebrow;
      this.popupTitle.textContent = snap.activePopup.title;
      this.popupBody.textContent = snap.activePopup.body;
      this.popupCallout.textContent = snap.activePopup.callout;
      this.popupModal.classList.add('open');
    } else {
      this.popupModal.classList.remove('open');
    }

    // End-of-game summary modal
    if (snap.screen === 'gameover') {
      this.summaryEyebrow.textContent =
        snap.outcome === 'victory' ? 'Historical Victory' : 'Historical Setback';
      this.summaryTitle.textContent = snap.outcomeTitle;
      this.summaryReflection.textContent = snap.outcomeReflection;
      this.summaryGrid.innerHTML = `
        <div class="summary-stat"><div class="k">Final Year</div><div class="v">${snap.year}</div></div>
        <div class="summary-stat"><div class="k">Reformed Target Capitals</div><div class="v">${snap.reformedTargetCount} / ${snap.targetCapitalTotal}</div></div>
        <div class="summary-stat"><div class="k">Avg Political Freedom</div><div class="v">${snap.avgFreedom}%</div></div>
        <div class="summary-stat"><div class="k">Avg Economic Growth</div><div class="v">${snap.avgEconomy}%</div></div>
      `;
      this.summaryModal.classList.add('open');
    } else {
      this.summaryModal.classList.remove('open');
    }

    // Region Dossier drawer
    if (snap.selectedRegion && snap.screen === 'playing') {
      this.renderDossier(snap.selectedRegion);
      this.dossierPanel.classList.add('open');
    } else {
      this.dossierPanel.classList.remove('open');
    }
  }

  private renderDossier(regionId: keyof typeof REGION_MAP): void {
    const def = REGION_MAP[regionId];
    const state = this.sim.regions[regionId];
    const unlocked = this.sim.getUnlockedTools();
    const nextRail = this.sim.getNextUnlinkedNeighbor(regionId);

    this.dossierName.textContent = def.name;
    this.dossierCapital.textContent = `Capital: ${def.capital} · Dominant: ${IDEOLOGY_COLORS[state.dominant].label}`;

    const chips: string[] = [];
    if (def.isTargetCapital) {
      chips.push('<span class="chip target">★ Target Capital</span>');
    }
    if (state.reformLocked) {
      chips.push('<span class="chip reformed">✓ Constitutional Reform Locked</span>');
    }
    if (state.crackdownTurns > 0) {
      chips.push(`<span class="chip crackdown">! Censorship (${state.crackdownTurns} yrs)</span>`);
    }
    if (state.agitation >= 45) {
      chips.push('<span class="chip agitation">High Agitation</span>');
    }

    const termsHtml = def.keyTerms
      .map((t) => {
        const entry = GLOSSARY[t];
        if (!entry) return '';
        return `<div class="term-card"><strong>${entry.term}:</strong> ${entry.definition}</div>`;
      })
      .join('');

    const canConvention =
      unlocked.convention && !state.reformLocked && state.liberal + state.nationalist >= 45;

    const toolSpecs: {
      id: ToolId;
      name: string;
      cost: number;
      desc: string;
      enabled: boolean;
      highlight?: boolean;
    }[] = [
      {
        id: 'press',
        name: 'Printing Press & Pamphlets',
        cost: 1,
        desc: 'Boosts Liberalism (+18), raises Freedom, and sends a ripple wave to neighboring capitals.',
        enabled: this.sim.influence >= 1,
        highlight: this.sim.tutorialStep === 1,
      },
      {
        id: 'rally',
        name: 'Nationalist Civic Coalition',
        cost: 1,
        desc: 'Boosts Nationalism (+19) and spreads self-determination momentum across borders.',
        enabled: this.sim.influence >= 1,
      },
      {
        id: 'rail',
        name: 'Rail & Telegraph Link',
        cost: 2,
        desc: !unlocked.rail
          ? 'Unlocks in 1830 (Age of Reform & Railways).'
          : nextRail
            ? `Connects ${def.capital} to ${REGION_MAP[nextRail].capital}: +60% ripple spread & Economic Growth.`
            : 'All neighboring rail lines already completed.',
        enabled: unlocked.rail && !!nextRail && this.sim.influence >= 2,
      },
      {
        id: 'convention',
        name: 'Constitutional Convention',
        cost: 2,
        desc: !unlocked.convention
          ? 'Unlocks in 1848 (Springtime of Nations).'
          : state.reformLocked
            ? 'Constitutional reform is already locked in here.'
            : 'Requires 45%+ Liberal + Nationalist support. Locks reform & shields against crackdowns.',
        enabled: canConvention && this.sim.influence >= 2,
      },
    ];

    const toolsHtml = toolSpecs
      .map(
        (t) => `
      <button
        type="button"
        class="tool-btn${t.highlight ? ' highlight-pulse' : ''}"
        data-tool="${t.id}"
        ${t.enabled ? '' : 'disabled'}
      >
        <div class="tool-top">
          <span>${t.name}</span>
          <span class="tool-cost">${t.cost} Inf</span>
        </div>
        <div class="tool-desc">${t.desc}</div>
      </button>
    `
      )
      .join('');

    this.dossierBody.innerHTML = `
      <div class="status-chips">${chips.join('')}</div>

      <div class="ideology-bars">
        <div class="bar-row">
          <span class="bar-label">Conservative</span>
          <div class="bar-track"><div class="bar-fill" style="width:${state.conservative}%;background:#5b4b7a"></div></div>
          <span class="bar-val">${state.conservative}%</span>
        </div>
        <div class="bar-row">
          <span class="bar-label">Liberal</span>
          <div class="bar-track"><div class="bar-fill" style="width:${state.liberal}%;background:#c88a1e"></div></div>
          <span class="bar-val">${state.liberal}%</span>
        </div>
        <div class="bar-row">
          <span class="bar-label">Nationalist</span>
          <div class="bar-track"><div class="bar-fill" style="width:${state.nationalist}%;background:#c24136"></div></div>
          <span class="bar-val">${state.nationalist}%</span>
        </div>
      </div>

      <div class="mini-stats">
        <div class="mini-stat-box"><div class="k">Political Freedom</div><div class="v">${Math.round(state.freedom)}%</div></div>
        <div class="mini-stat-box"><div class="k">Economic Growth</div><div class="v">${Math.round(state.economy)}%</div></div>
      </div>

      <div>
        <h3 class="dossier-section-title">Deploy Analyst Tool</h3>
        <div class="tool-list">${toolsHtml}</div>
      </div>

      <div>
        <h3 class="dossier-section-title">Historical Guide</h3>
        <p class="dossier-prose">${def.summary} ${def.eraNote}</p>
      </div>

      <div>
        <h3 class="dossier-section-title">Key Terms</h3>
        <div class="term-cards">${termsHtml}</div>
      </div>
    `;

    this.dossierBody.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const toolId = btn.getAttribute('data-tool') as ToolId;
        this.audio.unlockAndStartBgm();
        this.sim.deployTool(regionId, toolId);
      });
    });
  }
}
