import { GLOSSARY_ENTRIES, LEVELS, TUTORIAL_TRY_CARDS } from '../data/curriculum';
import type { CharacterId, ExpressionIndex } from '../types';
import type { GameEngine } from '../game/GameEngine';
import type { StudioCanvas } from '../canvas/StudioCanvas';

const PORTRAIT_SHEET: Record<CharacterId, string> = {
  maya: 'assets/sprites/maya_sheet_4x1.png',
  leo: 'assets/sprites/leo_sheet_4x1.png',
  zoe: 'assets/sprites/zoe_sheet_4x1.png',
};

const EXPRESSION_BG_X: Record<ExpressionIndex, string> = {
  0: '0%',
  1: '33.3333%',
  2: '66.6667%',
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class StudioUI {
  private root: HTMLElement;
  private engine: GameEngine;
  private canvas: StudioCanvas;
  private onToggleMute: () => void;
  private onFirstGesture: () => void;

  constructor(
    root: HTMLElement,
    engine: GameEngine,
    canvas: StudioCanvas,
    onToggleMute: () => void,
    onFirstGesture: () => void,
  ) {
    this.root = root;
    this.engine = engine;
    this.canvas = canvas;
    this.onToggleMute = onToggleMute;
    this.onFirstGesture = onFirstGesture;

    this.root.addEventListener('click', (e) => {
      this.onFirstGesture();
      const target = (e.target as HTMLElement).closest<HTMLElement>('[data-action]');
      if (!target) return;
      this.handleAction(target.dataset.action || '', target.dataset.value || '');
    });
  }

  private handleAction(action: string, value: string): void {
    switch (action) {
      case 'start-game':
        this.engine.startFromTitle();
        break;
      case 'start-tutorial':
        this.engine.startTutorial();
        break;
      case 'try-tutorial':
        this.engine.tryTutorialCard(value);
        break;
      case 'next-tutorial':
        this.engine.nextTutorialStep();
        break;
      case 'open-levels':
        this.engine.openLevelSelect();
        break;
      case 'start-level':
        this.engine.startLevel(Number(value));
        break;
      case 'select-option':
        this.engine.selectOption(Number(value));
        break;
      case 'retry-round':
        this.engine.retryRound();
        break;
      case 'advance-round':
        this.engine.advanceRound();
        break;
      case 'dismiss-concept':
        this.engine.dismissConcept();
        break;
      case 'open-concept':
        this.engine.openConceptGuide();
        break;
      case 'toggle-glossary':
        this.engine.toggleGlossary();
        break;
      case 'close-glossary':
        this.engine.toggleGlossary(false);
        break;
      case 'milestone-next':
        this.engine.dismissMilestone(true);
        break;
      case 'milestone-levels':
        this.engine.dismissMilestone(false);
        break;
      case 'toggle-mute':
        this.onToggleMute();
        break;
      default:
        break;
    }
  }

  public render(): void {
    const e = this.engine;
    const isHeroScreen = e.screen === 'title' || e.screen === 'victory';
    this.canvas.setMetrics(e.safety, e.quality, isHeroScreen);

    let mainHtml = '';
    if (e.screen === 'title') {
      mainHtml = this.renderTitleScreen();
    } else if (e.screen === 'tutorial') {
      mainHtml = this.renderTutorialScreen();
    } else if (e.screen === 'playing') {
      mainHtml = this.renderPlayingScreen();
    } else if (e.screen === 'level_select') {
      mainHtml = this.renderLevelSelectScreen();
    } else if (e.screen === 'victory') {
      mainHtml = this.renderVictoryScreen();
    }

    const conceptHtml = this.renderConceptModal();
    const milestoneHtml = this.renderMilestoneModal();
    const glossaryHtml = this.renderGlossaryModal();

    this.root.innerHTML = `
      <div class="studio-shell">
        ${e.screen !== 'title' ? this.renderTopBar() : this.renderTitleTopControls()}
        <main class="studio-main ${e.screen === 'title' ? 'studio-main--title' : ''}">
          ${mainHtml}
        </main>
        ${conceptHtml}
        ${milestoneHtml}
        ${glossaryHtml}
      </div>
    `;

    // Re-attach the live HUD Balance Scale mini-canvas when present
    const hudScaleEl = this.root.querySelector<HTMLCanvasElement>('#hud-fulcrum-canvas');
    this.canvas.attachHudScaleCanvas(hudScaleEl);
  }

  private renderTitleTopControls(): string {
    const muted = this.engine.muted;
    return `
      <header class="title-corner-bar">
        <button class="pill-btn" data-action="toggle-glossary" aria-label="Open plain-language glossary">
          Glossary
        </button>
        <button class="pill-btn" data-action="toggle-mute" aria-label="Toggle sound">
          ${muted ? 'Sound: Off' : 'Sound: On'}
        </button>
      </header>
    `;
  }

  private renderTopBar(): string {
    const e = this.engine;
    const showGauges = e.screen === 'playing' || e.screen === 'tutorial';
    const balanceState =
      Math.abs(e.safety - e.quality) <= 14 && e.safety >= 72 && e.quality >= 72
        ? 'High-Trust Balance!'
        : e.safety < e.quality - 14
          ? 'Tilted: Too Harsh'
          : e.quality < e.safety - 14
            ? 'Tilted: Too Vague'
            : 'Finding Balance';

    return `
      <header class="hud-topbar">
        <div class="hud-brand-group">
          <button class="pill-btn pill-btn--soft" data-action="open-levels">
            Levels
          </button>
          <span class="hud-score-chip">Score: <strong>${e.score}</strong></span>
        </div>

        ${
          showGauges
            ? `
          <div class="hud-fulcrum-bar" aria-label="Trust and Clarity Gauges">
            <div class="gauge-col gauge-col--safety">
              <div class="gauge-header">
                <span class="gauge-name">Psychological Safety</span>
                <span class="gauge-val">${e.safety}%</span>
              </div>
              <div class="gauge-track">
                <div class="gauge-fill gauge-fill--safety" style="width:${e.safety}%"></div>
              </div>
            </div>

            <div class="hud-scale-center" title="${balanceState}">
              <canvas id="hud-fulcrum-canvas" class="hud-scale-canvas" width="96" height="58"></canvas>
              <span class="hud-scale-status">${balanceState}</span>
            </div>

            <div class="gauge-col gauge-col--quality">
              <div class="gauge-header">
                <span class="gauge-name">Project Quality</span>
                <span class="gauge-val">${e.quality}%</span>
              </div>
              <div class="gauge-track">
                <div class="gauge-fill gauge-fill--quality" style="width:${e.quality}%"></div>
              </div>
            </div>
          </div>
        `
            : `<div class="hud-title-center">Feedback Fulcrum</div>`
        }

        <div class="hud-actions-group">
          ${
            showGauges
              ? `<button class="pill-btn pill-btn--soft" data-action="open-concept">Guide</button>`
              : ''
          }
          <button class="pill-btn pill-btn--soft" data-action="toggle-glossary">Glossary</button>
          <button class="pill-btn pill-btn--soft" data-action="toggle-mute">
            ${e.muted ? 'Muted' : 'Sound'}
          </button>
        </div>
      </header>
    `;
  }

  private renderTitleScreen(): string {
    const hasProgress = this.engine.save.tutorialDone;
    return `
      <section class="title-card">
        <span class="eyebrow-tag">K–12 Teamwork &amp; Leadership Studio</span>
        <h1 class="game-title">Feedback Fulcrum</h1>
        <p class="title-subtitle">
          Care personally. Challenge directly. Transform vague or tense moments into clear
          <strong>Situation–Behavior–Impact (SBI)</strong> feedback so your whole team thrives.
        </p>

        <div class="title-pillars">
          <div class="pillar-chip pillar-chip--safety">
            <span class="pillar-dot"></span>
            <span>Psychological Safety</span>
          </div>
          <div class="pillar-chip pillar-chip--quality">
            <span class="pillar-dot"></span>
            <span>Project Quality</span>
          </div>
          <div class="pillar-chip pillar-chip--trophy">
            <span class="pillar-dot"></span>
            <span>${this.engine.save.trophiesEarned.length}/3 Trust Trophies</span>
          </div>
        </div>

        <div class="title-cta-row">
          <button class="primary-btn primary-btn--lg" data-action="start-game" id="start-btn">
            ${hasProgress ? 'Continue Studio' : 'Start Interactive Tutorial'}
          </button>
          ${
            hasProgress
              ? `<button class="secondary-btn" data-action="start-tutorial">Replay Tutorial</button>`
              : ''
          }
        </div>
      </section>
    `;
  }

  private renderTutorialScreen(): string {
    const step = this.engine.tutorialStep;
    const activeCard = this.engine.activeTutorialCard;
    const triedBalanced = this.engine.tutorialTriedIds.has('tut_balanced');

    if (step === 0) {
      return `
        <section class="studio-card tutorial-card">
          <div class="card-top-meta">
            <span class="step-pill">Interactive Tutorial • Step 1 of 3</span>
            <span class="hint-text">Plain-language leadership basics</span>
          </div>
          <div class="dialogue-row">
            ${this.renderPortrait('maya', 1, 'Maya', 'Robotics Club')}
            <div class="speech-bubble">
              <p class="speech-text">
                "Welcome to the Studio! Great teammates avoid both <strong>Harsh Attacks</strong>
                and <strong>Polite Silence</strong>. Watch the Balance Scale up top — your goal is
                to raise <strong>Psychological Safety</strong> and <strong>Project Quality</strong> together!"
              </p>
            </div>
          </div>
          <div class="tutorial-legend-grid">
            <div class="legend-box legend-box--safety">
              <strong>Psychological Safety</strong>
              <p>Teammates feel respected and safe to speak up, admit mistakes, and ask for help.</p>
            </div>
            <div class="legend-box legend-box--quality">
              <strong>Project Quality</strong>
              <p>The team's robot, slides, or showcase work is clear, tested, and ready to shine.</p>
            </div>
          </div>
          <div class="card-footer-actions">
            <button class="primary-btn" data-action="next-tutorial">
              Try the Balance Scale →
            </button>
          </div>
        </section>
      `;
    }

    if (step === 1) {
      return `
        <section class="studio-card tutorial-card">
          <div class="card-top-meta">
            <span class="step-pill">Interactive Tutorial • Step 2 of 3</span>
            <span class="hint-text">Tap each card to watch the fulcrum react!</span>
          </div>
          <h2 class="section-heading">Test 3 Ways to Reply to Maya</h2>
          <p class="section-sub">
            Maya forgot to test the robot's stop sensor before Friday's demo. Tap the cards below to see how each reply moves the scale:
          </p>

          <div class="dialogue-row dialogue-row--compact">
            ${this.renderPortrait('maya', this.engine.currentExpression, 'Maya', 'Robotics Club')}
            <div class="speech-bubble ${activeCard ? `speech-bubble--${activeCard.tone}` : ''}">
              ${
                activeCard
                  ? `
                    <strong class="bubble-result-title">${escapeHtml(activeCard.resultTitle)}</strong>
                    <p class="speech-text">${escapeHtml(activeCard.resultText)}</p>
                  `
                  : `<p class="speech-text">"Tap any reply card below to test how it feels — and try the Balanced SBI card to level the fulcrum!"</p>`
              }
            </div>
          </div>

          <div class="choice-grid">
            ${TUTORIAL_TRY_CARDS.map((card) => {
              const selected = activeCard?.id === card.id;
              const tried = this.engine.tutorialTriedIds.has(card.id);
              return `
                <button
                  class="choice-card ${selected ? 'choice-card--selected' : ''} ${tried ? `choice-card--tried-${card.tone}` : ''}"
                  data-action="try-tutorial"
                  data-value="${card.id}"
                >
                  <span class="choice-kicker">${escapeHtml(card.label)}</span>
                  <span class="choice-quote">${escapeHtml(card.quote)}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="card-footer-actions">
            <button
              class="primary-btn"
              data-action="next-tutorial"
              ${!triedBalanced ? '' : ''}
            >
              ${triedBalanced ? 'Awesome! Learn SBI + Questions →' : 'Continue to SBI Preview →'}
            </button>
          </div>
        </section>
      `;
    }

    return `
      <section class="studio-card tutorial-card">
        <div class="card-top-meta">
          <span class="step-pill">Interactive Tutorial • Step 3 of 3</span>
          <span class="hint-text">Your 4-part leadership toolkit</span>
        </div>
        <h2 class="section-heading">How Every Conversation Works</h2>
        <div class="sbi-roadmap">
          <div class="sbi-pill-card">
            <span class="sbi-letter">S</span>
            <div><strong>Situation</strong><p>Name when &amp; where it happened.</p></div>
          </div>
          <div class="sbi-pill-card">
            <span class="sbi-letter">B</span>
            <div><strong>Behavior</strong><p>Describe only clear, observable facts.</p></div>
          </div>
          <div class="sbi-pill-card">
            <span class="sbi-letter">I</span>
            <div><strong>Impact</strong><p>Explain how it affects the team or project.</p></div>
          </div>
          <div class="sbi-pill-card sbi-pill-card--q">
            <span class="sbi-letter">?</span>
            <div><strong>Open-Ended Question</strong><p>Ask "What..." or "How..." to solve it together.</p></div>
          </div>
        </div>
        <div class="card-footer-actions">
          <button class="primary-btn primary-btn--lg" data-action="next-tutorial">
            Enter Level 1: Robotics Club →
          </button>
        </div>
      </section>
    `;
  }

  private renderPlayingScreen(): string {
    const e = this.engine;
    const level = e.getCurrentLevel();
    const round = e.getCurrentRound();
    const feedback = e.roundFeedback;

    const workflowIcon =
      level.workflow.toolType === 'standup_board'
        ? '📋'
        : level.workflow.toolType === 'doc_comment'
          ? '📄'
          : '🧭';

    return `
      <section class="play-layout">
        <div class="play-primary-col">
          <div class="studio-card scenario-card">
            <div class="card-top-meta">
              <span class="step-pill">${escapeHtml(level.code)} • ${escapeHtml(round.stepBadge)}</span>
              <span class="hint-text">${escapeHtml(level.setting)}</span>
            </div>

            <div class="dialogue-row ${round.secondarySpeaker ? 'dialogue-row--dual' : ''}">
              ${this.renderPortrait(
                round.speaker,
                e.currentExpression,
                round.speakerName,
                round.speakerRole,
              )}

              <div class="speech-bubble ${feedback ? `speech-bubble--${feedback.option.tone}` : ''}">
                ${
                  feedback
                    ? `
                      <div class="feedback-badge-row">
                        <span class="tone-badge tone-badge--${feedback.option.tone}">
                          ${escapeHtml(feedback.option.styleLabel)}
                        </span>
                        <span class="delta-chip ${feedback.option.safetyDelta >= 0 ? 'delta-up' : 'delta-down'}">
                          Safety ${feedback.option.safetyDelta >= 0 ? '+' : ''}${feedback.option.safetyDelta}
                        </span>
                        <span class="delta-chip ${feedback.option.qualityDelta >= 0 ? 'delta-up' : 'delta-down'}">
                          Quality ${feedback.option.qualityDelta >= 0 ? '+' : ''}${feedback.option.qualityDelta}
                        </span>
                      </div>
                      <p class="speech-text">${escapeHtml(feedback.option.teammateReply)}</p>
                      <p class="coach-tip"><strong>Coach Note:</strong> ${escapeHtml(feedback.option.coachTip)}</p>
                    `
                    : `
                      <p class="speech-text">${escapeHtml(round.speakerLine)}</p>
                      ${
                        round.secondarySpeaker?.line
                          ? `<p class="speech-text speech-text--secondary"><strong>${escapeHtml(round.secondarySpeaker.name)}:</strong> ${escapeHtml(round.secondarySpeaker.line)}</p>`
                          : ''
                      }
                    `
                }
              </div>

              ${
                round.secondarySpeaker
                  ? this.renderPortrait(
                      round.secondarySpeaker.id,
                      e.secondaryExpression,
                      round.secondarySpeaker.name,
                      round.secondarySpeaker.role,
                    )
                  : ''
              }
            </div>

            ${
              !feedback
                ? `
                  <div class="transform-prompt-box">
                    <div class="rough-draft-strip">
                      <span class="draft-label">${escapeHtml(round.vagueDraftLabel)}:</span>
                      <span class="draft-strike">${escapeHtml(round.vagueDraftText)}</span>
                    </div>
                    <h2 class="prompt-heading">${escapeHtml(round.promptTitle)}</h2>
                  </div>

                  <div class="choice-grid">
                    ${round.options
                      .map(
                        (opt, idx) => `
                          <button
                            class="choice-card"
                            data-action="select-option"
                            data-value="${idx}"
                          >
                            <span class="choice-index">${idx + 1}</span>
                            <span class="choice-quote">${escapeHtml(opt.text)}</span>
                          </button>
                        `,
                      )
                      .join('')}
                  </div>
                `
                : `
                  <div class="card-footer-actions">
                    ${
                      feedback.canRetry
                        ? `<button class="secondary-btn" data-action="retry-round">↺ Try a Balanced Reply</button>`
                        : ''
                    }
                    <button class="primary-btn" data-action="advance-round">
                      ${
                        e.roundIndex + 1 < level.rounds.length
                          ? 'Next Step →'
                          : 'Complete Level & Claim Trophy ★'
                      }
                    </button>
                  </div>
                `
            }
          </div>
        </div>

        <aside class="play-side-col">
          <div class="studio-card workflow-card">
            <div class="workflow-header">
              <span class="workflow-icon" aria-hidden="true">${workflowIcon}</span>
              <div>
                <h3 class="workflow-title">${escapeHtml(level.workflow.title)}</h3>
                <p class="workflow-sub">${escapeHtml(level.workflow.subtitle)}</p>
              </div>
            </div>
            <ul class="workflow-list">
              ${e.currentWorkflowItems
                .map(
                  (item) => `
                    <li class="workflow-item workflow-item--${item.tone}">
                      <span class="wf-label">${escapeHtml(item.label)}</span>
                      <span class="wf-status">${escapeHtml(item.status)}</span>
                    </li>
                  `,
                )
                .join('')}
            </ul>
          </div>

          <div class="studio-card sbi-builder-card">
            <h3 class="workflow-title">Your Live SBI Feedback</h3>
            <p class="workflow-sub">Builds automatically as you choose balanced cards:</p>
            ${
              e.sbiParts.length === 0
                ? `<p class="sbi-empty">Choose a clear Situation + Behavior card to start building your statement.</p>`
                : `
                  <ul class="sbi-live-list">
                    ${e.sbiParts
                      .map(
                        (p) => `
                          <li class="sbi-live-item">
                            <span class="sbi-mini-tag sbi-mini-tag--${p.part}">${p.part === 'Q' ? '?' : p.part}</span>
                            <span>${escapeHtml(p.text)}</span>
                          </li>
                        `,
                      )
                      .join('')}
                  </ul>
                `
            }
          </div>
        </aside>
      </section>
    `;
  }

  private renderLevelSelectScreen(): string {
    const e = this.engine;
    return `
      <section class="studio-card level-select-card">
        <div class="card-top-meta">
          <span class="step-pill">Leadership Scenarios</span>
          <span class="hint-text">Trophies Earned: ${e.save.trophiesEarned.length} / ${LEVELS.length}</span>
        </div>
        <h2 class="section-heading">Choose a Studio Scenario</h2>
        <div class="level-grid">
          ${LEVELS.map((lvl) => {
            const unlocked = e.save.unlockedLevels.includes(lvl.id);
            const completed = e.save.completedLevels.includes(lvl.id);
            return `
              <div class="level-tile ${unlocked ? '' : 'level-tile--locked'}">
                <div class="level-tile-top">
                  <span class="step-pill">${escapeHtml(lvl.code)}</span>
                  ${
                    completed
                      ? `<span class="completed-badge">★ Mastered</span>`
                      : unlocked
                        ? `<span class="open-badge">Unlocked</span>`
                        : `<span class="locked-badge">Locked</span>`
                  }
                </div>
                <h3 class="level-tile-title">${escapeHtml(lvl.title)}</h3>
                <p class="level-tile-setting">${escapeHtml(lvl.setting)}</p>
                <p class="level-tile-focus"><strong>Focus:</strong> ${escapeHtml(lvl.skillFocus)}</p>
                <button
                  class="${unlocked ? 'primary-btn' : 'secondary-btn'}"
                  data-action="start-level"
                  data-value="${lvl.id}"
                  ${unlocked ? '' : 'disabled'}
                >
                  ${completed ? 'Replay Level' : unlocked ? 'Play Scenario' : `Complete Level ${lvl.id - 1} First`}
                </button>
              </div>
            `;
          }).join('')}
        </div>
        <div class="card-footer-actions">
          <button class="secondary-btn" data-action="start-tutorial">Replay Interactive Tutorial</button>
        </div>
      </section>
    `;
  }

  private renderVictoryScreen(): string {
    const e = this.engine;
    return `
      <section class="studio-card victory-card">
        <div class="trophy-glow-wrap">
          <div class="trophy-rays"></div>
          <img src="assets/sprites/trust_trophy.png" alt="Glowing Golden Trust Trophy" class="trophy-img" />
        </div>
        <span class="eyebrow-tag">Studio Mastery Achieved</span>
        <h1 class="game-title game-title--sm">High-Trust Team Leader!</h1>
        <p class="title-subtitle">
          You mastered clear <strong>Situation–Behavior–Impact</strong> feedback,
          <strong>Open-Ended Questions</strong>, and <strong>Creative Mediation</strong> — helping
          your teammates grow with both Psychological Safety and Project Quality!
        </p>
        <div class="milestone-stats-row">
          <div class="stat-pill"><span>Final Score</span><strong>${e.score}</strong></div>
          <div class="stat-pill"><span>Trust Trophies</span><strong>${e.save.trophiesEarned.length} / 3</strong></div>
          <div class="stat-pill"><span>Best Score</span><strong>${e.save.bestScore}</strong></div>
        </div>
        <div class="title-cta-row">
          <button class="primary-btn primary-btn--lg" data-action="open-levels">
            Replay Any Scenario
          </button>
          <button class="secondary-btn" data-action="toggle-glossary">
            Review Leadership Glossary
          </button>
        </div>
      </section>
    `;
  }

  private renderConceptModal(): string {
    const concept = this.engine.getConceptData();
    if (!concept) return '';

    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="${escapeHtml(concept.title)}">
        <div class="modal-card concept-modal">
          <span class="step-pill">${escapeHtml(concept.badge)}</span>
          <h2 class="modal-title">${escapeHtml(concept.title)}</h2>
          <p class="modal-summary">${escapeHtml(concept.summary)}</p>
          <ul class="concept-bullets">
            ${concept.bullets
              .map(
                (b) => `
                  <li>
                    <strong>${escapeHtml(b.label)}:</strong>
                    <span>${escapeHtml(b.text)}</span>
                  </li>
                `,
              )
              .join('')}
          </ul>
          <div class="modal-actions">
            <button class="primary-btn primary-btn--lg" data-action="dismiss-concept">
              ${escapeHtml(concept.buttonLabel)}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private renderMilestoneModal(): string {
    const m = this.engine.milestoneBanner;
    if (!m) return '';

    return `
      <div class="modal-backdrop modal-backdrop--warm" role="dialog" aria-modal="true" aria-label="${escapeHtml(m.trophyTitle)}">
        <div class="modal-card milestone-modal">
          <div class="milestone-ribbon">MILESTONE UNLOCKED</div>
          <div class="trophy-glow-wrap">
            <div class="trophy-rays"></div>
            <img src="assets/sprites/trust_trophy.png" alt="Glowing Golden Trust Trophy" class="trophy-img" />
          </div>
          <h2 class="modal-title">${escapeHtml(m.trophyTitle)}</h2>
          <p class="milestone-sub">${escapeHtml(m.subtitle)}</p>
          <p class="modal-summary">${escapeHtml(m.takeaway)}</p>

          <div class="milestone-stats-row">
            <div class="stat-pill stat-pill--safety">
              <span>Psychological Safety</span>
              <strong>${m.safety}%</strong>
            </div>
            <div class="stat-pill stat-pill--quality">
              <span>Project Quality</span>
              <strong>${m.quality}%</strong>
            </div>
            <div class="stat-pill">
              <span>Total Score</span>
              <strong>${m.score}</strong>
            </div>
          </div>

          <div class="modal-actions">
            <button class="primary-btn primary-btn--lg" data-action="milestone-next">
              ${m.isGrandVictory ? 'View Final Mastery Showcase ★' : `Advance to Level ${m.levelId + 1} →`}
            </button>
            <button class="secondary-btn" data-action="milestone-levels">
              All Levels
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private renderGlossaryModal(): string {
    if (!this.engine.glossaryOpen) return '';
    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Plain-Language Leadership Glossary">
        <div class="modal-card glossary-modal">
          <div class="glossary-header">
            <div>
              <span class="step-pill">For Students &amp; Parents</span>
              <h2 class="modal-title">Plain-Language Leadership Glossary</h2>
            </div>
            <button class="pill-btn" data-action="close-glossary" aria-label="Close glossary">Close ✕</button>
          </div>
          <div class="glossary-scroll">
            ${GLOSSARY_ENTRIES.map(
              (entry) => `
                <article class="glossary-item">
                  <div class="glossary-item-top">
                    <h3>${escapeHtml(entry.term)}</h3>
                    <span class="glossary-tag">${escapeHtml(entry.shortTag)}</span>
                  </div>
                  <p class="glossary-def">${escapeHtml(entry.definition)}</p>
                  <p class="glossary-ex"><em>Example:</em> ${escapeHtml(entry.example)}</p>
                </article>
              `,
            ).join('')}
          </div>
        </div>
      </div>
    `;
  }

  private renderPortrait(
    id: CharacterId,
    expr: ExpressionIndex,
    name: string,
    role: string,
  ): string {
    return `
      <div class="portrait-wrap">
        <div class="portrait-frame" role="img" aria-label="${escapeHtml(name)}">
          <div
            class="portrait-sprite"
            style="background-image:url('${PORTRAIT_SHEET[id]}');background-position:${EXPRESSION_BG_X[expr]} 0%;"
          ></div>
        </div>
        <div class="portrait-caption">
          <strong>${escapeHtml(name)}</strong>
          <span>${escapeHtml(role)}</span>
        </div>
      </div>
    `;
  }
}
