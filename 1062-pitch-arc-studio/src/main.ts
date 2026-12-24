import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { initAudio, isMuted, playSfx, toggleMute, unlockAndStartBgm } from './audio';
import { CONCEPT_GUIDES, SCENARIOS, TUTORIAL_STEPS } from './scenarios';
import { computeRadarScores, evaluateEngagementCurve, evaluateSlide } from './scoring';
import { drawEngagementCurve, drawRadarPlotter, StageBackdropRenderer } from './stageRenderer';
import type {
  ConceptGuide,
  GamePhase,
  QAResponse,
  RadarScores,
  SavedProgress,
  Scenario,
} from './types';

const STORAGE_KEY = 'pitch_arc_studio_save_v1';

class PitchArcStudioApp {
  private appEl: HTMLElement;
  private backdrop: StageBackdropRenderer;

  private phase: GamePhase = 'title';
  private scenarioIndex = 0;
  private tutorialStep = 0;

  // Phase 1 state
  private beatOrder: string[] = [];
  private selectedBeatIndex: number | null = null;

  // Phase 2 state
  private slideIndex = 0;
  private keptChunksBySlide: Map<string, Set<string>> = new Map();
  private visualBySlide: Map<string, 'paragraph' | 'table' | 'callout'> = new Map();

  // Phase 3 state
  private qaIndex = 0;
  private shuffledResponseOrder: Map<string, QAResponse[]> = new Map();
  private chosenResponses: QAResponse[] = [];
  private activeQaFeedback: QAResponse | null = null;

  // Phase 4 state
  private finalRadar: RadarScores | null = null;
  private radarReveal = 0;

  // Concept guide modal state
  private activeConceptModal: ConceptGuide | null = null;
  private seenConcepts: Set<string> = new Set();

  // Saved lifetime records
  private saved: SavedProgress = {
    bestScores: {},
    completedScenarios: [],
    tutorialSeen: false,
  };

  // Loop state
  private paused = false;
  private animTime = 0;
  private lastTs = 0;
  private rafId = 0;
  private curveCanvas: HTMLCanvasElement | null = null;
  private radarCanvas: HTMLCanvasElement | null = null;

  constructor() {
    const appEl = document.getElementById('app');
    const stageCanvas = document.getElementById('stage-canvas') as HTMLCanvasElement | null;
    if (!appEl || !stageCanvas) {
      throw new Error('Missing #app or #stage-canvas in index.html');
    }
    this.appEl = appEl;
    this.backdrop = new StageBackdropRenderer(stageCanvas);

    this.resetScenarioRun(0);
    this.registerWindowGame();
    this.bindGlobalEvents();
    this.bootstrap();
  }

  private get scenario(): Scenario {
    return SCENARIOS[this.scenarioIndex] ?? SCENARIOS[0];
  }

  private async bootstrap(): Promise<void> {
    void initAudio();
    this.saved = await loadState<SavedProgress>(STORAGE_KEY, {
      bestScores: {},
      completedScenarios: [],
      tutorialSeen: false,
    });
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    this.renderUI();
    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  private bindGlobalEvents(): void {
    window.addEventListener('resize', () => {
      this.backdrop.resize();
      this.redrawInlineCanvases();
    });

    window.addEventListener(
      'pointerdown',
      () => {
        unlockAndStartBgm();
      },
      { once: true }
    );

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.activeConceptModal) {
        this.activeConceptModal = null;
        this.renderUI();
      }
    });
  }

  private resetScenarioRun(index: number): void {
    this.scenarioIndex = index;
    const sc = this.scenario;

    this.beatOrder = [...sc.initialOrder];
    this.selectedBeatIndex = null;

    this.slideIndex = 0;
    this.keptChunksBySlide.clear();
    this.visualBySlide.clear();
    for (const slide of sc.slides) {
      this.keptChunksBySlide.set(slide.id, new Set(slide.chunks.map((c) => c.id)));
      this.visualBySlide.set(slide.id, 'paragraph');
    }

    this.qaIndex = 0;
    this.chosenResponses = [];
    this.activeQaFeedback = null;
    this.shuffledResponseOrder.clear();
    for (let qi = 0; qi < sc.questions.length; qi++) {
      const q = sc.questions[qi];
      // Deterministic varied rotation so grounded is not always option #1
      const rotated = [...q.responses];
      const shift = (qi + 1) % rotated.length;
      const ordered = [...rotated.slice(shift), ...rotated.slice(0, shift)];
      this.shuffledResponseOrder.set(q.id, ordered);
    }

    this.finalRadar = null;
    this.radarReveal = 0;
  }

  private setPhase(next: GamePhase, showConceptIfNew = true): void {
    this.phase = next;
    this.backdrop.setPhase(next);
    this.activeConceptModal = null;

    if (showConceptIfNew && CONCEPT_GUIDES[next] && !this.seenConcepts.has(next)) {
      this.seenConcepts.add(next);
      this.activeConceptModal = CONCEPT_GUIDES[next];
    }

    if (next === 'phase4_results') {
      this.finalizeResults();
    }

    this.syncWindowState();
    this.renderUI();
  }

  private finalizeResults(): void {
    const sc = this.scenario;
    const curveEval = evaluateEngagementCurve(sc.beats, this.beatOrder);
    const slideEvals = sc.slides.map((s) =>
      evaluateSlide(
        s,
        this.keptChunksBySlide.get(s.id) ?? new Set(),
        this.visualBySlide.get(s.id) ?? 'paragraph'
      )
    );
    this.finalRadar = computeRadarScores({
      curveEval,
      slideEvals,
      qaResponses: this.chosenResponses,
    });
    this.radarReveal = 0.05;
    playSfx('radar');

    // Save lifetime best score
    const prevBest = this.saved.bestScores[sc.id] ?? 0;
    if (this.finalRadar.overall > prevBest) {
      this.saved.bestScores[sc.id] = this.finalRadar.overall;
    }
    if (!this.saved.completedScenarios.includes(sc.id)) {
      this.saved.completedScenarios.push(sc.id);
    }
    void saveState(STORAGE_KEY, this.saved);
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const sc = this.scenario;
    const curveEval = evaluateEngagementCurve(sc.beats, this.beatOrder);
    const currentSlide = sc.slides[this.slideIndex] ?? sc.slides[0];
    const slideEval = evaluateSlide(
      currentSlide,
      this.keptChunksBySlide.get(currentSlide.id) ?? new Set(),
      this.visualBySlide.get(currentSlide.id) ?? 'paragraph'
    );

    const screen: 'title' | 'playing' | 'gameover' =
      this.phase === 'title'
        ? 'title'
        : this.phase === 'phase4_results'
        ? 'gameover'
        : 'playing';

    window.game.state = {
      screen,
      phase: this.phase,
      scenarioId: sc.id,
      score: this.finalRadar ? this.finalRadar.overall : curveEval.storyArcScore,
      lives: 3,
      player: {
        storyArc: curveEval.storyArcScore,
        visualClarity: slideEval.clarityScore,
        qaIndex: this.qaIndex,
        slideIndex: this.slideIndex,
      },
    };
  }

  private registerWindowGame(): void {
    window.game = {
      state: {
        screen: 'title',
        phase: 'title',
        scenarioId: this.scenario.id,
        score: 0,
        lives: 3,
        player: {
          storyArc: 0,
          visualClarity: 0,
          qaIndex: 0,
          slideIndex: 0,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.backdrop.render();
        this.redrawInlineCanvases();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      jumpToPhase: (p: GamePhase) => {
        this.seenConcepts.add(p);
        this.setPhase(p, false);
      },
    };
    this.syncWindowState();
  }

  private step(dt: number): void {
    const clamped = Math.min(0.1, Math.max(0, dt));
    this.animTime += clamped;
    this.backdrop.update(clamped);
    if (this.phase === 'phase4_results' && this.radarReveal < 1) {
      this.radarReveal = Math.min(1, this.radarReveal + clamped * 1.35);
    }
  }

  private loop = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (!this.paused) {
      this.step(dt);
      this.backdrop.render();
      this.redrawInlineCanvases();
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private redrawInlineCanvases(): void {
    if (this.phase === 'phase1_beats' && this.curveCanvas) {
      const curveEval = evaluateEngagementCurve(this.scenario.beats, this.beatOrder);
      drawEngagementCurve(this.curveCanvas, curveEval, this.animTime);
    }
    if (this.phase === 'phase4_results' && this.radarCanvas && this.finalRadar) {
      drawRadarPlotter(this.radarCanvas, this.finalRadar, this.radarReveal);
    }
  }

  private renderUI(): void {
    this.curveCanvas = null;
    this.radarCanvas = null;

    let html = '';

    if (this.phase !== 'title') {
      html += this.renderHudBar();
    }

    html += '<div class="workspace">';
    if (this.phase === 'title') {
      html += this.renderTitleScreen();
    } else if (this.phase === 'tutorial') {
      html += this.renderTutorialScreen();
    } else if (this.phase === 'phase1_beats') {
      html += this.renderPhase1Beats();
    } else if (this.phase === 'phase2_slides') {
      html += this.renderPhase2Slides();
    } else if (this.phase === 'phase3_qa') {
      html += this.renderPhase3QA();
    } else if (this.phase === 'phase4_results') {
      html += this.renderPhase4Results();
    }
    html += '</div>';

    if (this.activeConceptModal) {
      html += this.renderConceptModal(this.activeConceptModal);
    }

    this.appEl.innerHTML = html;

    // Bind inline canvas references
    this.curveCanvas = document.getElementById('curve-canvas') as HTMLCanvasElement | null;
    this.radarCanvas = document.getElementById('radar-canvas') as HTMLCanvasElement | null;

    this.attachEventListeners();
    this.syncWindowState();
    this.redrawInlineCanvases();
  }

  private renderHudBar(): string {
    const phases: { id: GamePhase; label: string }[] = [
      { id: 'phase1_beats', label: '1. Story Arc' },
      { id: 'phase2_slides', label: '2. Trim Slides' },
      { id: 'phase3_qa', label: '3. Stage Q&A' },
      { id: 'phase4_results', label: '4. Radar' },
    ];
    const order = ['tutorial', 'phase1_beats', 'phase2_slides', 'phase3_qa', 'phase4_results'];
    const currIdx = order.indexOf(this.phase);

    const pills = phases
      .map((p) => {
        const idx = order.indexOf(p.id);
        const cls = idx === currIdx ? 'active' : idx < currIdx ? 'done' : '';
        return `<span class="phase-pill ${cls}">${p.label}</span>`;
      })
      .join('');

    const hasConcept = Boolean(CONCEPT_GUIDES[this.phase]);

    return `
      <header class="hud-bar interactive">
        <div class="hud-brand">
          <span class="hud-logo-dot"></span>
          <span class="hud-title">PITCH ARC STUDIO</span>
        </div>
        <div class="phase-pills">${pills}</div>
        <div class="hud-actions">
          ${
            hasConcept
              ? `<button class="icon-btn" data-action="open-concept" title="Concept Guide">? Guide</button>`
              : ''
          }
          <button class="icon-btn" data-action="toggle-mute" title="Toggle Audio">${
            isMuted() ? 'Muted' : 'Sound On'
          }</button>
          <button class="icon-btn" data-action="go-home" title="Main Menu">Menu</button>
        </div>
      </header>
    `;
  }

  private renderTitleScreen(): string {
    const scenarioCards = SCENARIOS.map((sc, idx) => {
      const selected = idx === this.scenarioIndex ? 'selected' : '';
      const best = this.saved.bestScores[sc.id];
      return `
        <button class="scenario-card ${selected}" data-action="pick-scenario" data-idx="${idx}">
          <div class="scenario-card-title">${sc.name}</div>
          <div class="scenario-card-desc">${sc.hookMetric} • ${sc.askSummary}</div>
          ${best ? `<div class="scenario-best">Best Radar: ${best}/100</div>` : ''}
        </button>
      `;
    }).join('');

    return `
      <section class="title-screen interactive">
        <div>
          <div class="title-badge">3-Minute Storytelling & Executive Presence</div>
          <h1 class="title-heading">PITCH ARC STUDIO</h1>
          <p class="title-subtitle">
            Data dumps put rooms to sleep. Shape a relatable story arc, trim cluttered 80-word slides, and handle tough auditorium Q&amp;A with calm honesty.
          </p>

          <div class="scenario-picker">
            <div class="scenario-label">Choose Your Pitch Scenario</div>
            <div class="scenario-grid">${scenarioCards}</div>
          </div>

          <div class="title-cta-row">
            <button class="btn btn-primary" data-action="start-tutorial">Start Pitch Studio</button>
            <button class="btn btn-secondary" data-action="skip-to-phase1">Skip Tutorial</button>
            <button class="icon-btn" data-action="toggle-mute">${
              isMuted() ? 'Muted' : 'Sound On'
            }</button>
          </div>
        </div>

        <div class="title-hero-frame">
          <img class="title-hero-img" src="assets/sprites/founder_presenter.png" alt="Founder Presenter" />
          <div class="title-stat-strip">
            <span class="mini-chip"><strong>3:00</strong> Pitch Clock</span>
            <span class="mini-chip"><strong>5-Axis</strong> Radar Score</span>
          </div>
        </div>
      </section>
    `;
  }

  private renderTutorialScreen(): string {
    const step = TUTORIAL_STEPS[this.tutorialStep] ?? TUTORIAL_STEPS[0];
    const dots = TUTORIAL_STEPS.map(
      (_, i) => `<span class="step-dot ${i === this.tutorialStep ? 'active' : ''}"></span>`
    ).join('');
    const isLast = this.tutorialStep === TUTORIAL_STEPS.length - 1;

    return `
      <div class="modal-backdrop">
        <div class="modal-card interactive">
          <div class="modal-header">
            <div class="modal-avatar">
              <img src="assets/sprites/founder_presenter.png" alt="Coach" />
            </div>
            <div>
              <div class="modal-kicker">${step.kicker}</div>
              <h2 class="modal-title">${step.title}</h2>
            </div>
          </div>
          <div class="modal-body">${step.body}</div>
          <div class="vocab-box">
            <strong>${step.vocabTerm}:</strong> ${step.vocabDefinition}
          </div>
          <div class="modal-footer">
            <div class="step-dots">${dots}</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-ghost" data-action="skip-to-phase1">Skip</button>
              ${
                this.tutorialStep > 0
                  ? `<button class="btn btn-secondary" data-action="tut-prev">Back</button>`
                  : ''
              }
              <button class="btn btn-primary" data-action="${isLast ? 'skip-to-phase1' : 'tut-next'}">
                ${isLast ? `Start ${this.scenario.name} →` : 'Next →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderPhase1Beats(): string {
    const sc = this.scenario;
    const evalRes = evaluateEngagementCurve(sc.beats, this.beatOrder);
    const beatMap = new Map(sc.beats.map((b) => [b.id, b]));
    const mins = Math.floor(evalRes.totalDurationSec / 60);
    const secs = String(evalRes.totalDurationSec % 60).padStart(2, '0');

    const arcClass =
      evalRes.storyArcScore >= 85 ? 'good' : evalRes.storyArcScore >= 60 ? 'warn' : 'bad';

    const cards = this.beatOrder
      .map((id, idx) => {
        const beat = beatMap.get(id);
        const pt = evalRes.points[idx];
        if (!beat || !pt) return '';
        const selected = this.selectedBeatIndex === idx ? 'selected' : '';
        const statusCls = `status-${pt.status}`;
        return `
          <div class="beat-card ${statusCls} ${selected}" data-action="select-beat" data-idx="${idx}" draggable="true" data-drag-idx="${idx}">
            <div>
              <div class="beat-top">
                <span class="beat-slot-num">Beat #${idx + 1}</span>
                <span class="beat-time">0:${String(beat.durationSec).padStart(2, '0')}</span>
              </div>
              <div class="beat-name">${beat.title}</div>
              <div class="beat-desc">${beat.summary}</div>
            </div>
            <div class="beat-footer">
              <span class="beat-tag ${pt.status}">${pt.tag}</span>
              <div class="nudge-btns">
                <button class="nudge-btn" data-action="move-beat" data-idx="${idx}" data-dir="-1" ${
                  idx === 0 ? 'disabled' : ''
                } title="Move Earlier">◀</button>
                <button class="nudge-btn" data-action="move-beat" data-idx="${idx}" data-dir="1" ${
                  idx === this.beatOrder.length - 1 ? 'disabled' : ''
                } title="Move Later">▶</button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="studio-panel interactive">
        <div class="panel-card">
          <div class="section-header">
            <div>
              <h2 class="section-title">Engagement Curve — ${sc.name}</h2>
              <p class="section-sub">${evalRes.headlineFeedback}</p>
            </div>
            <div class="metrics-row" style="margin-top:0;">
              <span class="metric-pill ${arcClass}">Story Arc: ${evalRes.storyArcScore}/100</span>
              <span class="metric-pill">Pitch Clock: ${mins}:${secs} / 3:00</span>
            </div>
          </div>
          <div class="curve-box">
            <canvas id="curve-canvas"></canvas>
          </div>
        </div>

        <div class="panel-card">
          <div class="section-header">
            <div>
              <h3 class="section-title" style="font-size:17px;">Slide Sorter (Tap 2 Cards to Swap, or Use ◀ ▶)</h3>
            </div>
            <button class="btn btn-primary" data-action="finish-phase1">
              Lock Arc → Trim Slides
            </button>
          </div>
          <div class="beat-grid">${cards}</div>
        </div>
      </div>
    `;
  }

  private renderPhase2Slides(): string {
    const sc = this.scenario;
    const slide = sc.slides[this.slideIndex] ?? sc.slides[0];
    const keptSet = this.keptChunksBySlide.get(slide.id) ?? new Set<string>();
    const visualId = this.visualBySlide.get(slide.id) ?? 'paragraph';
    const evalRes = evaluateSlide(slide, keptSet, visualId);
    const selectedVisual = slide.visuals.find((v) => v.id === visualId) ?? slide.visuals[0];

    const scoreColor =
      evalRes.clarityScore >= 85 ? '#34d399' : evalRes.clarityScore >= 60 ? '#fcd34d' : '#fb7185';
    const wordClass =
      evalRes.wordCount <= slide.targetMaxWords && !evalRes.missingCore
        ? 'good'
        : evalRes.wordCount <= slide.targetMaxWords + 15
        ? 'warn'
        : 'bad';

    const chunkHtml = slide.chunks
      .map((chunk) => {
        const isKept = keptSet.has(chunk.id);
        const coreWarning = !isKept && chunk.isCore ? 'core-warning' : '';
        const badge = isKept
          ? 'Snip ✂'
          : chunk.isCore
          ? 'Core Cut! Restore'
          : 'Trimmed ✓';
        return `
          <button class="chunk-btn ${isKept ? '' : 'trimmed'} ${coreWarning}" data-action="toggle-chunk" data-chunk-id="${chunk.id}">
            <span>${chunk.text}</span>
            <span class="chunk-badge">${badge}</span>
          </button>
        `;
      })
      .join('');

    const visualHtml = slide.visuals
      .map((v) => {
        const sel = v.id === visualId ? 'selected' : '';
        return `
          <button class="visual-opt ${sel}" data-action="pick-visual" data-visual-id="${v.id}">
            <span class="visual-opt-title">${v.label}</span>
            <span class="visual-opt-sub">${v.subtitle}</span>
          </button>
        `;
      })
      .join('');

    const activeTextPreview = slide.chunks
      .filter((c) => keptSet.has(c.id))
      .map((c) => c.text)
      .join(' ');

    const isLastSlide = this.slideIndex === sc.slides.length - 1;

    return `
      <div class="studio-panel interactive">
        <div class="panel-card">
          <div class="section-header">
            <div>
              <h2 class="section-title">Slide-Trimming Studio (${slide.slideNumber} of ${sc.slides.length})</h2>
              <p class="section-sub">${evalRes.feedback}</p>
            </div>
            <div class="metrics-row" style="margin-top:0;">
              <span class="metric-pill ${wordClass}">Words: ${evalRes.wordCount} (Target ≤ ${slide.targetMaxWords})</span>
              <span class="metric-pill ${evalRes.clarityScore >= 85 ? 'good' : 'warn'}">Clarity: ${evalRes.clarityScore}%</span>
            </div>
          </div>

          <div class="trim-layout">
            <div>
              <div class="scenario-label" style="margin-bottom:6px;">1. Tap Clutter Sentences to Snip Them Out</div>
              <div class="chunk-list">${chunkHtml}</div>

              <div class="scenario-label" style="margin-top:12px;">2. Pick a Back-Row Visual Layout</div>
              <div class="visual-picker">${visualHtml}</div>
            </div>

            <div>
              <div class="scenario-label" style="margin-bottom:6px;">Live Auditorium Screen Preview</div>
              <div class="slide-preview-screen">
                <div class="slide-preview-kicker">${slide.kicker}</div>
                <h3 class="slide-preview-headline">${slide.headline}</h3>
                ${
                  visualId === 'callout'
                    ? `<div class="slide-hero-stat">${selectedVisual.previewStat}</div>`
                    : `<div class="mini-chip" style="align-self:flex-start;">Layout: <strong>${selectedVisual.previewStat}</strong></div>`
                }
                <div class="slide-preview-body">
                  ${
                    activeTextPreview ||
                    '<em>Slide is empty—tap a core insight on the left to restore it!</em>'
                  }
                </div>
              </div>

              <div style="margin-top:12px;">
                <div style="display:flex; justify-content:space-between; font-family:var(--font-display); font-size:13px; margin-bottom:5px;">
                  <span>Visual Clarity Meter</span>
                  <span style="color:${scoreColor};">${evalRes.clarityScore}/100</span>
                </div>
                <div class="meter-track">
                  <div class="meter-fill" style="width:${evalRes.clarityScore}%; background:${scoreColor};"></div>
                </div>
              </div>

              <div class="action-footer" style="margin-top:14px;">
                ${
                  this.slideIndex > 0
                    ? `<button class="btn btn-secondary" data-action="prev-slide">← Prev Slide</button>`
                    : `<span></span>`
                }
                <button class="btn btn-primary" data-action="${isLastSlide ? 'finish-phase2' : 'next-slide'}">
                  ${isLastSlide ? 'Step Onto Stage →' : 'Next Slide →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderPhase3QA(): string {
    const sc = this.scenario;
    const q = sc.questions[this.qaIndex] ?? sc.questions[0];
    const options = this.shuffledResponseOrder.get(q.id) ?? q.responses;
    const isLastQ = this.qaIndex === sc.questions.length - 1;

    const choicesHtml = options
      .map((opt) => {
        let cls = '';
        if (this.activeQaFeedback) {
          if (opt.id === this.activeQaFeedback.id) {
            cls = opt.style === 'grounded' ? 'chosen-good' : 'chosen-bad';
          }
        }
        return `
          <button class="qa-choice ${cls}" data-action="choose-qa" data-resp-id="${opt.id}" ${
            this.activeQaFeedback ? 'disabled' : ''
          }>
            "${opt.text}"
          </button>
        `;
      })
      .join('');

    return `
      <div class="studio-panel interactive">
        <div class="panel-card">
          <div class="section-header">
            <div>
              <h2 class="section-title">Auditorium Stage — Tough Q&amp;A (${this.qaIndex + 1} of ${sc.questions.length})</h2>
              <p class="section-sub">Your 3:00 pitch is complete! Stay calm, honest, and grounded as panelists challenge your plan.</p>
            </div>
            <span class="metric-pill warn">Topic: ${q.topicTag}</span>
          </div>

          <div class="qa-layout">
            <div class="stage-cast-card">
              <div class="panelist-frame">
                <img src="assets/sprites/panelist_${q.panelistIndex}.png" alt="${q.panelistName}" />
              </div>
              <div>
                <div class="panelist-name">${q.panelistName}</div>
                <div class="panelist-role">${q.panelistRole}</div>
              </div>
              <div class="question-bubble">"${q.question}"</div>
            </div>

            <div>
              <div class="scenario-label" style="margin-bottom:8px;">Choose Your Stage Response</div>
              <div class="qa-options">${choicesHtml}</div>

              ${
                this.activeQaFeedback
                  ? `
                <div class="qa-feedback">
                  <div style="font-family:var(--font-display); color:${
                    this.activeQaFeedback.style === 'grounded'
                      ? 'var(--accent-emerald)'
                      : 'var(--accent-gold)'
                  }; margin-bottom:4px;">
                    ${this.activeQaFeedback.audienceReaction}
                  </div>
                  <div style="color:var(--text-muted);">${this.activeQaFeedback.coachNote}</div>
                  <div style="margin-top:10px; display:flex; justify-content:flex-end;">
                    <button class="btn btn-primary" data-action="next-qa">
                      ${isLastQ ? 'View Radar Score →' : 'Next Question →'}
                    </button>
                  </div>
                </div>
              `
                  : ''
              }
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderPhase4Results(): string {
    const sc = this.scenario;
    const r = this.finalRadar;
    if (!r) return '';

    const otherIdx = (this.scenarioIndex + 1) % SCENARIOS.length;
    const otherScenario = SCENARIOS[otherIdx];

    const axisRows = [
      { label: 'Story Arc', val: r.storyArc },
      { label: 'Visual Clarity', val: r.visualClarity },
      { label: 'Metric Credibility', val: r.metricCredibility },
      { label: 'Poise & Honesty', val: r.poiseHonesty },
      { label: 'Clear Ask', val: r.clearAsk },
    ]
      .map(
        (ax) => `
      <div class="axis-row">
        <span style="min-width:132px; font-family:var(--font-display);">${ax.label}</span>
        <div class="axis-bar-bg"><div class="axis-bar-fg" style="width:${ax.val}%;"></div></div>
        <span style="min-width:34px; text-align:right; font-family:var(--font-display); color:var(--accent-gold);">${ax.val}</span>
      </div>
    `
      )
      .join('');

    return `
      <div class="studio-panel interactive">
        <div class="panel-card">
          <div class="section-header">
            <div>
              <h2 class="section-title">Executive Presence Radar — ${sc.name}</h2>
              <p class="section-sub">Your 5-axis pitch performance plotted on the Coordinate Radar.</p>
            </div>
            <span class="metric-pill good">Overall Score: ${r.overall}/100</span>
          </div>

          <div class="results-layout">
            <div class="radar-wrap">
              <canvas id="radar-canvas"></canvas>
            </div>

            <div>
              <div class="grade-banner">
                <div class="grade-letter">${r.grade}</div>
                <div>
                  <div style="font-family:var(--font-display); font-size:20px; color:var(--text-main);">${r.gradeLabel}</div>
                  <div style="font-size:13px; color:var(--text-muted);">Best on ${sc.name}: ${
                    this.saved.bestScores[sc.id] ?? r.overall
                  }/100</div>
                </div>
              </div>

              <div class="axis-list">${axisRows}</div>

              <div class="coach-tip-box">
                <strong style="font-family:var(--font-display); color:var(--accent-teal);">Coach Next Step:</strong>
                ${r.coachingTip}
              </div>

              <div style="display:flex; gap:10px; flex-wrap:wrap;">
                <button class="btn btn-secondary" data-action="replay-same">Replay ${sc.name}</button>
                <button class="btn btn-primary" data-action="play-other" data-idx="${otherIdx}">
                  Try ${otherScenario.name} →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderConceptModal(guide: ConceptGuide): string {
    return `
      <div class="modal-backdrop" data-action="close-concept-backdrop">
        <div class="modal-card interactive">
          <div class="modal-header">
            <div class="modal-avatar">
              <img src="assets/sprites/founder_presenter.png" alt="Pitch Coach" />
            </div>
            <div>
              <div class="modal-kicker">${guide.kicker}</div>
              <h2 class="modal-title">${guide.title}</h2>
            </div>
          </div>
          <div class="modal-body">${guide.body}</div>
          <div class="vocab-box">
            <strong>${guide.vocabTerm}:</strong> ${guide.vocabDefinition}
          </div>
          <div class="modal-footer" style="justify-content:flex-end;">
            <button class="btn btn-primary" data-action="close-concept">Got It!</button>
          </div>
        </div>
      </div>
    `;
  }

  private attachEventListeners(): void {
    // Drag-and-drop support for Beat Sequencer on desktop
    let draggedIdx: number | null = null;
    this.appEl.querySelectorAll<HTMLElement>('[data-drag-idx]').forEach((el) => {
      el.addEventListener('dragstart', () => {
        draggedIdx = Number(el.dataset.dragIdx);
      });
      el.addEventListener('dragover', (e) => {
        e.preventDefault();
      });
      el.addEventListener('drop', (e) => {
        e.preventDefault();
        const targetIdx = Number(el.dataset.dragIdx);
        if (draggedIdx !== null && draggedIdx !== targetIdx) {
          this.swapBeats(draggedIdx, targetIdx);
        }
        draggedIdx = null;
      });
    });

    // Click / tap delegation
    this.appEl.onclick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-action]');
      if (!target) return;
      unlockAndStartBgm();

      const action = target.dataset.action;
      if (!action) return;

      if (action === 'toggle-mute') {
        toggleMute();
        this.renderUI();
        return;
      }

      if (action === 'go-home') {
        playSfx('click');
        this.setPhase('title', false);
        return;
      }

      if (action === 'open-concept') {
        playSfx('click');
        const guide = CONCEPT_GUIDES[this.phase];
        if (guide) {
          this.activeConceptModal = guide;
          this.renderUI();
        }
        return;
      }

      if (action === 'close-concept') {
        playSfx('click');
        this.activeConceptModal = null;
        this.renderUI();
        return;
      }

      if (action === 'close-concept-backdrop' && e.target === target) {
        playSfx('click');
        this.activeConceptModal = null;
        this.renderUI();
        return;
      }

      if (action === 'pick-scenario') {
        playSfx('click');
        const idx = Number(target.dataset.idx ?? 0);
        this.resetScenarioRun(idx);
        this.renderUI();
        return;
      }

      if (action === 'start-tutorial') {
        playSfx('chime');
        this.resetScenarioRun(this.scenarioIndex);
        this.tutorialStep = 0;
        this.setPhase('tutorial', false);
        return;
      }

      if (action === 'tut-prev') {
        playSfx('click');
        this.tutorialStep = Math.max(0, this.tutorialStep - 1);
        this.renderUI();
        return;
      }

      if (action === 'tut-next') {
        playSfx('click');
        this.tutorialStep = Math.min(TUTORIAL_STEPS.length - 1, this.tutorialStep + 1);
        this.renderUI();
        return;
      }

      if (action === 'skip-to-phase1') {
        playSfx('chime');
        this.saved.tutorialSeen = true;
        void saveState(STORAGE_KEY, this.saved);
        if (this.phase === 'title') {
          this.resetScenarioRun(this.scenarioIndex);
        }
        this.setPhase('phase1_beats', true);
        return;
      }

      if (action === 'move-beat') {
        e.stopPropagation();
        const idx = Number(target.dataset.idx ?? 0);
        const dir = Number(target.dataset.dir ?? 0);
        const nextIdx = idx + dir;
        if (nextIdx >= 0 && nextIdx < this.beatOrder.length) {
          this.swapBeats(idx, nextIdx);
        }
        return;
      }

      if (action === 'select-beat') {
        const idx = Number(target.dataset.idx ?? 0);
        if (this.selectedBeatIndex === null) {
          this.selectedBeatIndex = idx;
          playSfx('click');
          this.renderUI();
        } else if (this.selectedBeatIndex === idx) {
          this.selectedBeatIndex = null;
          playSfx('click');
          this.renderUI();
        } else {
          this.swapBeats(this.selectedBeatIndex, idx);
        }
        return;
      }

      if (action === 'finish-phase1') {
        playSfx('chime');
        this.slideIndex = 0;
        this.setPhase('phase2_slides', true);
        return;
      }

      if (action === 'toggle-chunk') {
        const chunkId = target.dataset.chunkId;
        if (!chunkId) return;
        const slide = this.scenario.slides[this.slideIndex];
        const kept = this.keptChunksBySlide.get(slide.id);
        if (!kept) return;
        const chunk = slide.chunks.find((c) => c.id === chunkId);
        if (kept.has(chunkId)) {
          kept.delete(chunkId);
          playSfx(chunk?.isCore ? 'dip' : 'snip');
        } else {
          kept.add(chunkId);
          playSfx('snap');
        }
        this.renderUI();
        return;
      }

      if (action === 'pick-visual') {
        const vid = target.dataset.visualId as 'paragraph' | 'table' | 'callout' | undefined;
        if (!vid) return;
        const slide = this.scenario.slides[this.slideIndex];
        this.visualBySlide.set(slide.id, vid);
        playSfx(vid === 'callout' ? 'chime' : 'click');
        this.renderUI();
        return;
      }

      if (action === 'prev-slide') {
        playSfx('click');
        this.slideIndex = Math.max(0, this.slideIndex - 1);
        this.renderUI();
        return;
      }

      if (action === 'next-slide') {
        playSfx('snap');
        this.slideIndex = Math.min(this.scenario.slides.length - 1, this.slideIndex + 1);
        this.renderUI();
        return;
      }

      if (action === 'finish-phase2') {
        playSfx('chime');
        this.qaIndex = 0;
        this.chosenResponses = [];
        this.activeQaFeedback = null;
        this.setPhase('phase3_qa', true);
        return;
      }

      if (action === 'choose-qa') {
        if (this.activeQaFeedback) return;
        const respId = target.dataset.respId;
        const q = this.scenario.questions[this.qaIndex];
        const resp = q.responses.find((r) => r.id === respId);
        if (!resp) return;
        this.activeQaFeedback = resp;
        this.chosenResponses.push(resp);
        playSfx(resp.style === 'grounded' ? 'applause' : 'dip');
        this.renderUI();
        return;
      }

      if (action === 'next-qa') {
        playSfx('click');
        this.activeQaFeedback = null;
        if (this.qaIndex < this.scenario.questions.length - 1) {
          this.qaIndex++;
          this.renderUI();
        } else {
          this.setPhase('phase4_results', true);
        }
        return;
      }

      if (action === 'replay-same') {
        playSfx('chime');
        this.resetScenarioRun(this.scenarioIndex);
        this.setPhase('phase1_beats', false);
        return;
      }

      if (action === 'play-other') {
        playSfx('chime');
        const idx = Number(target.dataset.idx ?? 0);
        this.resetScenarioRun(idx);
        this.setPhase('phase1_beats', false);
        return;
      }
    };
  }

  private swapBeats(a: number, b: number): void {
    const tmp = this.beatOrder[a];
    this.beatOrder[a] = this.beatOrder[b];
    this.beatOrder[b] = tmp;
    this.selectedBeatIndex = null;

    const evalRes = evaluateEngagementCurve(this.scenario.beats, this.beatOrder);
    playSfx(evalRes.hasDataDumpDip ? 'dip' : evalRes.storyArcScore >= 90 ? 'chime' : 'snap');
    this.renderUI();
  }
}

new PitchArcStudioApp();
