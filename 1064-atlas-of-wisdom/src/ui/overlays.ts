import { CONCEPT_CARDS, GLOSSARY, MISSIONS, TUTORIAL_STEPS } from '../data/missions';
import type { ConceptCard, MissionConfig } from '../types';

export interface OverlayCallbacks {
  onStartGame: (skipTutorial: boolean) => void;
  onFinishTutorial: () => void;
  onDismissModal: () => void;
  onNextMission: () => void;
  onReplayMission: () => void;
  onSelectMission: (index: number) => void;
}

export class OverlayManager {
  private container: HTMLElement;
  private toastEl: HTMLElement;
  private toastTimer: number | null = null;
  private tutorialStep = 0;
  private callbacks: OverlayCallbacks;

  constructor(callbacks: OverlayCallbacks) {
    this.container = document.getElementById('overlay-layer')!;
    this.toastEl = document.getElementById('toast-banner')!;
    this.callbacks = callbacks;
  }

  public isOpen(): boolean {
    return !this.container.classList.contains('hidden');
  }

  public hide(): void {
    this.container.classList.add('hidden');
    this.container.innerHTML = '';
  }

  public showToast(message: string, durationMs = 3400): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('show');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
    }, durationMs);
  }

  public showTitle(highScore: number, completedCount: number): void {
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="title-card" role="dialog" aria-labelledby="atlas-title">
        <div class="ornate-divider">House of Wisdom · Baghdad &amp; Cairo</div>
        <h1 class="game-title" id="atlas-title">Atlas of Wisdom</h1>
        <p class="game-subtitle">
          Race the setting sun as a medieval scholar! Master camera-obscura optics, calibrate brass astrolabes for starlight navigation, and solve geometric completing-the-square puzzles.
        </p>
        <div class="station-pills">
          <span class="station-pill">1 · Camera-Obscura Optics</span>
          <span class="station-pill">2 · Brass Astrolabe &amp; Stars</span>
          <span class="station-pill">3 · Completing the Square</span>
        </div>
        <div class="title-actions">
          <button class="primary-cta" id="btn-start-play" type="button">Begin Expedition</button>
          ${completedCount > 0 ? `<button class="action-btn secondary" id="btn-quick-start" type="button">Skip Intro</button>` : ''}
        </div>
        ${
          highScore > 0
            ? `<div style="margin-top:14px;font-family:'SpaceMono',monospace;font-size:12px;color:#F3D27A;">BEST SCHOLAR SCORE: ${highScore} · MISSIONS SEALED: ${completedCount}/${MISSIONS.length}</div>`
            : ''
        }
      </div>
    `;

    document.getElementById('btn-start-play')?.addEventListener('click', () => {
      this.callbacks.onStartGame(false);
    });
    document.getElementById('btn-quick-start')?.addEventListener('click', () => {
      this.callbacks.onStartGame(true);
    });
  }

  public showTutorial(stepIndex = 0): void {
    this.tutorialStep = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, stepIndex));
    const step = TUTORIAL_STEPS[this.tutorialStep];
    const isLast = this.tutorialStep === TUTORIAL_STEPS.length - 1;

    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="vellum-modal" role="dialog" aria-labelledby="tut-title">
        <div class="vellum-header">
          <img class="mentor-avatar" src="assets/sprites/mentor_scholar.png" alt="Master Zayd" />
          <div>
            <div class="vellum-kicker">${step.kicker}</div>
            <h2 class="vellum-title" id="tut-title">${step.title}</h2>
          </div>
        </div>
        <div class="vellum-body">
          <p>${step.body}</p>
          <div class="callout-box gold">
            <strong>Scholar's Tip:</strong> ${step.tip}
          </div>
        </div>
        <div class="vellum-footer">
          <span class="step-indicator">INTRO ${this.tutorialStep + 1} / ${TUTORIAL_STEPS.length}</span>
          <div style="display:flex;gap:8px;">
            <button class="action-btn secondary" id="btn-tut-skip" type="button">Skip</button>
            <button class="action-btn" id="btn-tut-next" type="button">${isLast ? 'Enter Observatory' : 'Next'}</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-tut-skip')?.addEventListener('click', () => {
      this.callbacks.onFinishTutorial();
    });
    document.getElementById('btn-tut-next')?.addEventListener('click', () => {
      if (isLast) {
        this.callbacks.onFinishTutorial();
      } else {
        this.showTutorial(this.tutorialStep + 1);
      }
    });
  }

  public showConcept(conceptId: string): void {
    const card: ConceptCard | undefined = CONCEPT_CARDS[conceptId];
    if (!card) return;
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="vellum-modal" role="dialog" aria-labelledby="concept-title">
        <div class="vellum-header">
          <img class="mentor-avatar" src="assets/sprites/mentor_scholar.png" alt="Master Zayd" />
          <div>
            <div class="vellum-kicker">${card.kicker}</div>
            <h2 class="vellum-title" id="concept-title">${card.title}</h2>
          </div>
        </div>
        <div class="vellum-body">
          <p>${card.summary}</p>
          <div class="callout-box">
            <strong>In Plain English:</strong> ${card.plainEnglish}
          </div>
          <div class="callout-box gold">
            <strong>Real-World Connection:</strong> ${card.realWorld}
          </div>
          <p style="margin-bottom:4px;"><strong>How to Complete This Station:</strong></p>
          ${card.steps.map((s) => `<p style="margin:0 0 4px 8px;">${s}</p>`).join('')}
        </div>
        <div class="vellum-footer">
          <span class="step-indicator">MASTER ZAYD'S FIELD GUIDE</span>
          <button class="action-btn" id="btn-concept-ok" type="button">Got It — Start Bench</button>
        </div>
      </div>
    `;

    document.getElementById('btn-concept-ok')?.addEventListener('click', () => {
      this.callbacks.onDismissModal();
    });
  }

  public showGlossary(): void {
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="vellum-modal" role="dialog" aria-labelledby="glossary-title">
        <div class="vellum-header">
          <img class="mentor-avatar" src="assets/sprites/mentor_scholar.png" alt="Master Zayd" />
          <div>
            <div class="vellum-kicker">House of Wisdom Reference</div>
            <h2 class="vellum-title" id="glossary-title">Scholar's Plain-English Glossary</h2>
          </div>
        </div>
        <div class="vellum-body">
          <div class="glossary-grid">
            ${GLOSSARY.map(
              (g) => `
              <div class="glossary-item">
                <div class="glossary-term">${g.term} <span style="font-size:11px;color:#8A6512;font-family:'SpaceMono',monospace;">(${g.station})</span></div>
                <div class="glossary-def">${g.definition}</div>
              </div>
            `,
            ).join('')}
          </div>
        </div>
        <div class="vellum-footer">
          <span class="step-indicator">${GLOSSARY.length} KEY TERMS</span>
          <button class="action-btn" id="btn-glossary-close" type="button">Return to Bench</button>
        </div>
      </div>
    `;

    document.getElementById('btn-glossary-close')?.addEventListener('click', () => {
      this.callbacks.onDismissModal();
    });
  }

  public showMissionComplete(
    mission: MissionConfig,
    missionIndex: number,
    score: number,
    sundownLeft: number,
    isGrandVictory: boolean,
  ): void {
    this.container.classList.remove('hidden');
    const hasNext = missionIndex < MISSIONS.length - 1;
    const mins = Math.floor(sundownLeft / 60);
    const secs = Math.floor(sundownLeft % 60);
    const timeStr = sundownLeft > 0 ? `${mins}:${secs.toString().padStart(2, '0')} left` : 'Starlight Finish';

    this.container.innerHTML = `
      <div class="vellum-modal" role="dialog" aria-labelledby="win-title">
        <div class="vellum-header">
          <img class="mentor-avatar" src="assets/sprites/mentor_scholar.png" alt="Master Zayd" />
          <div>
            <div class="vellum-kicker">${isGrandVictory ? 'GRAND ATLAS SEALED' : `MISSION ${mission.id} COMPLETE`}</div>
            <h2 class="vellum-title" id="win-title">${isGrandVictory ? 'Master Scholar of the House of Wisdom!' : mission.title}</h2>
          </div>
        </div>
        <div class="vellum-body">
          <p>
            ${
              isGrandVictory
                ? 'Magnificent! You united empirical optics, celestial astrolabe navigation, and geometric completing-the-square algebra across both Baghdad and Cairo.'
                : `Splendid work in ${mission.city}! All three bench stations are recorded in the golden atlas.`
            }
          </p>
          <div class="score-grid">
            <div class="score-card">
              <div class="score-card-label">Scholar Score</div>
              <div class="score-card-val">${score}</div>
            </div>
            <div class="score-card">
              <div class="score-card-label">Sundown Timing</div>
              <div class="score-card-val">${timeStr}</div>
            </div>
            <div class="score-card">
              <div class="score-card-label">Scale Spacing</div>
              <div class="score-card-val">x = ${mission.algebra.solutionX} mm</div>
            </div>
          </div>
          <div class="callout-box gold">
            <strong>Discoveries Logged:</strong> Straight-line inverted optics · ${mission.astrolabe.constellationName} coordinates · Geometric solution to x² + ${mission.algebra.b}x = ${mission.algebra.c}.
          </div>
        </div>
        <div class="vellum-footer">
          <button class="action-btn secondary" id="btn-replay-mission" type="button">Replay Mission</button>
          <div style="display:flex;gap:8px;">
            ${
              hasNext
                ? `<button class="action-btn" id="btn-next-mission" type="button">Next Mission →</button>`
                : `<button class="action-btn" id="btn-restart-atlas" type="button">Play Again from Mission 1</button>`
            }
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-replay-mission')?.addEventListener('click', () => {
      this.callbacks.onReplayMission();
    });
    document.getElementById('btn-next-mission')?.addEventListener('click', () => {
      this.callbacks.onNextMission();
    });
    document.getElementById('btn-restart-atlas')?.addEventListener('click', () => {
      this.callbacks.onSelectMission(0);
    });
  }
}
