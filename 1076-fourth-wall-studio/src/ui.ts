import { GLOSSARY, TUTORIAL_STEPS } from './data';
import type {
  BlockingSpread,
  CameraPreset,
  EvaluationResult,
  GlossaryTerm,
  Philosophy,
  Scenario,
  StageConfig,
} from './types';

export interface UICallbacks {
  onStartStudio: () => void;
  onWarmLightChange: (val: number) => void;
  onCoolLightChange: (val: number) => void;
  onGelPreset: (preset: 'warm' | 'natural' | 'stark' | 'cool') => void;
  onSetModeChange: (mode: 'realism' | 'minimalist') => void;
  onVisibleRigToggle: (val: boolean) => void;
  onProjectedStatsToggle: (val: boolean) => void;
  onSelectActor: (id: 'maya' | 'leo' | 'jordan') => void;
  onActorFacingChange: (facing: 'partner' | 'audience') => void;
  onAllActorsFacing: (facing: 'partner' | 'audience') => void;
  onBlockingSpreadChange: (spread: BlockingSpread) => void;
  onRunScene: () => void;
  onSkipPerformance: () => void;
  onNextScenario: () => void;
  onRetryScenario: () => void;
  onToggleMute: () => void;
  onCameraPreset: (preset: CameraPreset) => void;
  onSkipTutorial: () => void;
  onReplayAll: () => void;
  onEnterSandbox: () => void;
}

export class StudioUI {
  private cb: UICallbacks;
  private drawerOpen = false;
  private seenConcepts = new Set<string>();

  // Cached DOM references
  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private hudRoot: HTMLElement;
  private scenarioBadge: HTMLElement;
  private targetPill: HTMLElement;
  private briefText: HTMLElement;
  private consolePanel: HTMLElement;
  private consoleToggleBtn: HTMLButtonElement;

  private warmSlider: HTMLInputElement;
  private coolSlider: HTMLInputElement;
  private warmValEl: HTMLElement;
  private coolValEl: HTMLElement;
  private setRealismBtn: HTMLButtonElement;
  private setMinimalBtn: HTMLButtonElement;
  private rigToggleBtn: HTMLButtonElement;
  private statsToggleBtn: HTMLButtonElement;
  private actorTabsEl: HTMLElement;
  private facingPartnerBtn: HTMLButtonElement;
  private facingAudienceBtn: HTMLButtonElement;
  private runSceneBtn: HTMLButtonElement;

  private tutorialCard: HTMLElement;
  private tutorialStepBadge: HTMLElement;
  private tutorialTitle: HTMLElement;
  private tutorialText: HTMLElement;

  private conceptToast: HTMLElement;
  private conceptTag: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptDef: HTMLElement;
  private conceptRealWorld: HTMLElement;

  private perfOverlay: HTMLElement;
  private perfProgressFill: HTMLElement;
  private perfStyleTag: HTMLElement;
  private speechBubble: HTMLElement;
  private speechSpeaker: HTMLElement;
  private speechText: HTMLElement;

  private reviewModal: HTMLElement;
  private reviewHeadline: HTMLElement;
  private reviewScoreBadge: HTMLElement;
  private reviewSummary: HTMLElement;
  private reviewBarsEl: HTMLElement;
  private reviewSkillEl: HTMLElement;
  private reviewFeedEl: HTMLElement;
  private reviewNextBtn: HTMLButtonElement;

  private glossaryModal: HTMLElement;
  private glossaryListEl: HTMLElement;

  private completeModal: HTMLElement;
  private completeScoreEl: HTMLElement;

  private muteBtn: HTMLButtonElement;

  constructor(callbacks: UICallbacks) {
    this.cb = callbacks;

    this.titleOverlay = this.el('title-overlay');
    this.startBtn = this.el('start-studio-btn') as HTMLButtonElement;
    this.hudRoot = this.el('hud-root');
    this.scenarioBadge = this.el('scenario-badge');
    this.targetPill = this.el('target-pill');
    this.briefText = this.el('brief-text');
    this.consolePanel = this.el('director-console');
    this.consoleToggleBtn = this.el('console-toggle-btn') as HTMLButtonElement;

    this.warmSlider = this.el('warm-slider') as HTMLInputElement;
    this.coolSlider = this.el('cool-slider') as HTMLInputElement;
    this.warmValEl = this.el('warm-val');
    this.coolValEl = this.el('cool-val');
    this.setRealismBtn = this.el('set-realism-btn') as HTMLButtonElement;
    this.setMinimalBtn = this.el('set-minimal-btn') as HTMLButtonElement;
    this.rigToggleBtn = this.el('rig-toggle-btn') as HTMLButtonElement;
    this.statsToggleBtn = this.el('stats-toggle-btn') as HTMLButtonElement;
    this.actorTabsEl = this.el('actor-tabs');
    this.facingPartnerBtn = this.el('facing-partner-btn') as HTMLButtonElement;
    this.facingAudienceBtn = this.el('facing-audience-btn') as HTMLButtonElement;
    this.runSceneBtn = this.el('run-scene-btn') as HTMLButtonElement;

    this.tutorialCard = this.el('tutorial-card');
    this.tutorialStepBadge = this.el('tutorial-step-badge');
    this.tutorialTitle = this.el('tutorial-title');
    this.tutorialText = this.el('tutorial-text');

    this.conceptToast = this.el('concept-toast');
    this.conceptTag = this.el('concept-tag');
    this.conceptTitle = this.el('concept-title');
    this.conceptDef = this.el('concept-def');
    this.conceptRealWorld = this.el('concept-realworld');

    this.perfOverlay = this.el('performance-overlay');
    this.perfProgressFill = this.el('perf-progress-fill');
    this.perfStyleTag = this.el('perf-style-tag');
    this.speechBubble = this.el('speech-bubble');
    this.speechSpeaker = this.el('speech-speaker');
    this.speechText = this.el('speech-text');

    this.reviewModal = this.el('review-modal');
    this.reviewHeadline = this.el('review-headline');
    this.reviewScoreBadge = this.el('review-score-badge');
    this.reviewSummary = this.el('review-summary');
    this.reviewBarsEl = this.el('review-bars');
    this.reviewSkillEl = this.el('review-skill');
    this.reviewFeedEl = this.el('review-feed');
    this.reviewNextBtn = this.el('review-next-btn') as HTMLButtonElement;

    this.glossaryModal = this.el('glossary-modal');
    this.glossaryListEl = this.el('glossary-list');

    this.completeModal = this.el('complete-modal');
    this.completeScoreEl = this.el('complete-score');

    this.muteBtn = this.el('mute-btn') as HTMLButtonElement;

    this.populateGlossary();
    this.bindEvents();
  }

  private el(id: string): HTMLElement {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing UI element #${id}`);
    return node;
  }

  public setReady(ready: boolean): void {
    this.startBtn.dataset.gate = ready ? 'ready' : 'loading';
    this.startBtn.disabled = !ready;
    this.startBtn.textContent = ready ? 'Enter Studio' : 'Preparing Stage…';
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => this.cb.onStartStudio());

    this.warmSlider.addEventListener('input', () => {
      this.cb.onWarmLightChange(Number(this.warmSlider.value));
    });
    this.coolSlider.addEventListener('input', () => {
      this.cb.onCoolLightChange(Number(this.coolSlider.value));
    });

    document.querySelectorAll<HTMLButtonElement>('[data-gel-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.gelPreset as 'warm' | 'natural' | 'stark' | 'cool';
        this.cb.onGelPreset(preset);
      });
    });

    this.setRealismBtn.addEventListener('click', () => this.cb.onSetModeChange('realism'));
    this.setMinimalBtn.addEventListener('click', () => this.cb.onSetModeChange('minimalist'));
    this.rigToggleBtn.addEventListener('click', () => {
      const next = this.rigToggleBtn.getAttribute('aria-pressed') !== 'true';
      this.cb.onVisibleRigToggle(next);
    });
    this.statsToggleBtn.addEventListener('click', () => {
      const next = this.statsToggleBtn.getAttribute('aria-pressed') !== 'true';
      this.cb.onProjectedStatsToggle(next);
    });

    this.facingPartnerBtn.addEventListener('click', () => this.cb.onActorFacingChange('partner'));
    this.facingAudienceBtn.addEventListener('click', () => this.cb.onActorFacingChange('audience'));
    this.el('all-partner-btn').addEventListener('click', () => this.cb.onAllActorsFacing('partner'));
    this.el('all-audience-btn').addEventListener('click', () => this.cb.onAllActorsFacing('audience'));

    document.querySelectorAll<HTMLButtonElement>('[data-spread]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onBlockingSpreadChange(btn.dataset.spread as BlockingSpread);
      });
    });

    this.runSceneBtn.addEventListener('click', () => this.cb.onRunScene());
    this.el('skip-perf-btn').addEventListener('click', () => this.cb.onSkipPerformance());
    this.reviewNextBtn.addEventListener('click', () => this.cb.onNextScenario());
    this.el('review-retry-btn').addEventListener('click', () => this.cb.onRetryScenario());

    this.muteBtn.addEventListener('click', () => this.cb.onToggleMute());
    this.el('glossary-btn').addEventListener('click', () => this.toggleGlossary(true));
    this.el('glossary-close-btn').addEventListener('click', () => this.toggleGlossary(false));

    document.querySelectorAll<HTMLButtonElement>('[data-cam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.cam as CameraPreset;
        document.querySelectorAll<HTMLButtonElement>('[data-cam]').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        this.cb.onCameraPreset(preset);
      });
    });

    this.el('tutorial-skip-btn').addEventListener('click', () => this.cb.onSkipTutorial());
    this.el('concept-close-btn').addEventListener('click', () => {
      this.conceptToast.classList.add('hidden');
    });

    this.consoleToggleBtn.addEventListener('click', () => {
      this.drawerOpen = !this.drawerOpen;
      this.consolePanel.classList.toggle('drawer-open', this.drawerOpen);
      this.consoleToggleBtn.textContent = this.drawerOpen ? 'Hide Controls' : 'Stage Controls';
    });

    this.el('replay-all-btn').addEventListener('click', () => this.cb.onReplayAll());
    this.el('enter-sandbox-btn').addEventListener('click', () => this.cb.onEnterSandbox());
  }

  public showTitle(visible: boolean): void {
    this.titleOverlay.classList.toggle('hidden', !visible);
    this.hudRoot.classList.toggle('hidden', visible);
  }

  public syncState(
    config: StageConfig,
    scenario: Scenario,
    totalScenarios: number,
    effectiveTarget: Philosophy,
    dualActPhase: 'A' | 'B' | null,
    sandboxMode: boolean
  ): void {
    const phaseLabel = dualActPhase ? ` • Act ${dualActPhase}` : '';
    this.scenarioBadge.textContent = sandboxMode
      ? 'Free Sandbox Studio'
      : `Scene ${scenario.index + 1}/${totalScenarios}${phaseLabel}`;

    const isRealism = effectiveTarget === 'stanislavski';
    this.targetPill.textContent = sandboxMode
      ? 'Mode: Experiment Freely'
      : isRealism
        ? 'Target: Stanislavski (Realism)'
        : 'Target: Brecht (Epic Theater)';
    this.targetPill.classList.toggle('pill-warm', isRealism && !sandboxMode);
    this.targetPill.classList.toggle('pill-cool', !isRealism && !sandboxMode);

    this.briefText.textContent =
      dualActPhase === 'B'
        ? 'Act B Remix! Restage the same rumor scene using Brechtian Epic Theater (cool light, visible rig, projected stats, direct address) to expose viral algorithms.'
        : scenario.brief;

    // Sliders
    this.warmSlider.value = String(config.warmLight);
    this.coolSlider.value = String(config.coolLight);
    this.warmValEl.textContent = `${config.warmLight}%`;
    this.coolValEl.textContent = `${config.coolLight}%`;

    // Stage toggles
    this.setRealismBtn.classList.toggle('active', config.setMode === 'realism');
    this.setMinimalBtn.classList.toggle('active', config.setMode === 'minimalist');

    this.rigToggleBtn.setAttribute('aria-pressed', String(config.visibleRig));
    this.rigToggleBtn.classList.toggle('active', config.visibleRig);
    this.rigToggleBtn.textContent = config.visibleRig ? 'Light Rig: Exposed' : 'Light Rig: Hidden';

    this.statsToggleBtn.setAttribute('aria-pressed', String(config.projectedStats));
    this.statsToggleBtn.classList.toggle('active', config.projectedStats);
    this.statsToggleBtn.textContent = config.projectedStats ? 'Projected Stats: ON' : 'Projected Stats: OFF';

    // Actor tabs
    this.actorTabsEl.innerHTML = '';
    for (const actor of config.actors) {
      if (!actor.active) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `actor-tab ${actor.id === config.selectedActorId ? 'active' : ''}`;
      btn.textContent = actor.name;
      btn.addEventListener('click', () => this.cb.onSelectActor(actor.id));
      this.actorTabsEl.appendChild(btn);
    }

    const selected = config.actors.find((a) => a.id === config.selectedActorId);
    if (selected) {
      this.facingPartnerBtn.classList.toggle('active', selected.facing === 'partner');
      this.facingAudienceBtn.classList.toggle('active', selected.facing === 'audience');
    }

    document.querySelectorAll<HTMLButtonElement>('[data-spread]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.spread === config.blockingSpread);
    });
  }

  public updateTutorial(stepIndex: number, active: boolean): void {
    document.querySelectorAll('.tutorial-highlight').forEach((n) =>
      n.classList.remove('tutorial-highlight')
    );

    if (!active || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialCard.classList.add('hidden');
      return;
    }

    const step = TUTORIAL_STEPS[stepIndex];
    this.tutorialCard.classList.remove('hidden');
    this.tutorialStepBadge.textContent = `GUIDE ${stepIndex + 1}/${TUTORIAL_STEPS.length}`;
    this.tutorialTitle.textContent = step.title;
    this.tutorialText.textContent = step.instruction;

    const target = document.getElementById(step.highlightTarget);
    if (target) target.classList.add('tutorial-highlight');
  }

  public triggerConceptPopup(conceptId: string, force = false): void {
    if (!force && this.seenConcepts.has(conceptId)) return;
    const term: GlossaryTerm | undefined = GLOSSARY[conceptId];
    if (!term) return;
    this.seenConcepts.add(conceptId);

    this.conceptTag.textContent = term.shortTag;
    this.conceptTitle.textContent = term.term;
    this.conceptDef.textContent = term.plainDefinition;
    this.conceptRealWorld.textContent = `Real-World Link: ${term.realWorldLink}`;
    this.conceptToast.classList.remove('hidden');
  }

  public setPerformanceMode(active: boolean, styleLabel = ''): void {
    this.perfOverlay.classList.toggle('hidden', !active);
    this.consolePanel.classList.toggle('hidden', active);
    this.consoleToggleBtn.classList.toggle('hidden', active);
    this.briefText.classList.toggle('hidden', active);
    if (active) {
      this.conceptToast.classList.add('hidden');
      this.perfStyleTag.textContent = styleLabel;
    } else {
      this.speechBubble.classList.add('hidden');
    }
  }

  public updatePerformanceOverlay(
    progress01: number,
    speakerName: string | null,
    lineText: string | null,
    screenPos: { x: number; y: number; visible: boolean } | null
  ): void {
    this.perfProgressFill.style.width = `${Math.round(progress01 * 100)}%`;

    if (speakerName && lineText && screenPos && screenPos.visible) {
      this.speechBubble.classList.remove('hidden');
      this.speechSpeaker.textContent = speakerName;
      this.speechText.textContent = lineText;
      const clampedX = Math.max(150, Math.min(window.innerWidth - 150, screenPos.x));
      const clampedY = Math.max(96, Math.min(window.innerHeight - 130, screenPos.y));
      this.speechBubble.style.left = `${clampedX}px`;
      this.speechBubble.style.top = `${clampedY}px`;
    } else {
      this.speechBubble.classList.add('hidden');
    }
  }

  public showReviewModal(
    result: EvaluationResult,
    scenario: Scenario,
    nextLabel: string
  ): void {
    this.reviewModal.classList.remove('hidden');
    this.reviewHeadline.textContent = result.headline;
    this.reviewScoreBadge.textContent = `${result.totalScore}% Match`;
    this.reviewScoreBadge.className = `score-badge ${result.matchedTarget ? 'score-pass' : 'score-mixed'}`;
    this.reviewSummary.textContent = result.summary;

    const bars = [
      { label: 'Lighting Mood', val: result.lightingScore },
      { label: 'Set & Placards', val: result.setScore },
      { label: 'Actor Blocking', val: result.blockingScore },
    ];
    this.reviewBarsEl.innerHTML = bars
      .map(
        (b) => `
        <div class="metric-row">
          <div class="metric-head"><span>${b.label}</span><span>${b.val}%</span></div>
          <div class="metric-track"><div class="metric-fill" style="width:${b.val}%"></div></div>
        </div>`
      )
      .join('');

    this.reviewSkillEl.innerHTML = `
      <strong>Real-World Skill • ${scenario.realWorldSkill}:</strong>
      <span>${scenario.realWorldNote}</span>
      <div class="tip-line">💡 Director Tip: ${result.tips[0]}</div>
    `;

    this.reviewFeedEl.innerHTML = result.reviews
      .map(
        (post) => `
        <article class="feed-card sentiment-${post.sentiment}">
          <div class="feed-head">
            <div class="feed-avatar" style="background:${post.avatarColor}">${post.avatarInitials}</div>
            <div class="feed-meta">
              <div class="feed-name">${post.displayName} <span class="feed-handle">${post.handle}</span></div>
              <div class="feed-role">${post.roleTag}</div>
            </div>
            <span class="feed-tag">${post.tag}</span>
          </div>
          <p class="feed-body">${post.text}</p>
          <div class="feed-foot">♥ ${post.likes} likes • Live Audience Feed</div>
        </article>`
      )
      .join('');

    this.reviewNextBtn.textContent = nextLabel;
  }

  public hideReviewModal(): void {
    this.reviewModal.classList.add('hidden');
  }

  public showCompleteModal(averageScore: number): void {
    this.completeScoreEl.textContent = `${averageScore}%`;
    this.completeModal.classList.remove('hidden');
  }

  public hideCompleteModal(): void {
    this.completeModal.classList.add('hidden');
  }

  public setMuted(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Sound';
  }

  public toggleGlossary(open: boolean): void {
    this.glossaryModal.classList.toggle('hidden', !open);
  }

  private populateGlossary(): void {
    this.glossaryListEl.innerHTML = Object.values(GLOSSARY)
      .map(
        (item) => `
        <div class="glossary-item">
          <div class="glossary-head">
            <h4>${item.term}</h4>
            <span class="glossary-tag">${item.shortTag}</span>
          </div>
          <p>${item.plainDefinition}</p>
          <p class="glossary-real"><strong>In Real Life:</strong> ${item.realWorldLink}</p>
        </div>`
      )
      .join('');
  }
}
