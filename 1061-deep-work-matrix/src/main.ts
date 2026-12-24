import { sound } from './audio';
import { DeskCanvasFX } from './canvasFx';
import {
  CONCEPTS,
  DAY_FULL_NAMES,
  DAY_NAMES,
  DAY_THEMES,
  METER_TOOLTIPS,
  QUADRANT_BY_ID,
  QUADRANT_LIST,
  TUTORIAL_CARDS,
  TUTORIAL_STEPS,
  WEEK_CARDS,
} from './data';
import { DEFAULT_PROFILE, loadProfile, saveProfile } from './storage';
import type {
  CalendarBlock,
  ConceptModal,
  EndReason,
  GamePublicState,
  QuadrantId,
  SaveProfile,
  ScreenState,
  TaskCard,
} from './types';

const MAX_CLOCK_MINUTES = 480; // 9:00 AM to 5:00 PM (8 hours = 480 mins)
const MAX_ENERGY = 100;
const MAX_COFFEE_CHARGES = 3;
const COFFEE_REFILL = 28;
const LAUNCH_TARGET = 100;

function formatClock(minutesFromNine: number): string {
  const clamped = Math.max(0, Math.min(600, Math.round(minutesFromNine)));
  const totalMinutes = 9 * 60 + clamped;
  const h24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 > 12 ? h24 - 12 : h24 === 0 ? 12 : h24;
  return `${h12}:${mins.toString().padStart(2, '0')} ${period}`;
}

class DeepWorkMatrixGame {
  private fx: DeskCanvasFX;
  private profile: SaveProfile = { ...DEFAULT_PROFILE };

  // Core state
  private screen: ScreenState = 'title';
  private paused = false;
  private dayIndex = 0; // 0..4 (Mon..Fri)
  private clockMinutes = 0;
  private energy = MAX_ENERGY;
  private launchProgress = 0;
  private score = 0;
  private coffeeCharges = 0;
  private deepWorkTotal = 0;
  private deepWorkTowardsCoffee = 0;
  private politeDeclines = 0;
  private correctSorts = 0;
  private wrongSorts = 0;
  private endReason: EndReason | null = null;

  // Tutorial & concepts
  private tutorialStep = 0;
  private shownConcepts = new Set<string>();
  private activeModalCallback: (() => void) | null = null;
  private modalOpen = false;

  // Cards & calendar
  private inboxCards: TaskCard[] = [];
  private selectedCardId: string | null = null;
  private sortedToday: Record<QuadrantId, TaskCard[]> = {
    do_now: [],
    schedule: [],
    delegate: [],
    decline: [],
  };
  private calendarBlocks: CalendarBlock[] = [];

  // Pointer drag state
  private draggingCardId: string | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;
  private hoveredQuadrant: QuadrantId | null = null;

  // Animation loop
  private rafId = 0;
  private lastTs = 0;

  // DOM refs
  private hudBar = document.getElementById('hud-bar') as HTMLElement;
  private plannerBoard = document.getElementById('planner-board') as HTMLElement;
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private modalOverlay = document.getElementById('modal-overlay') as HTMLElement;
  private tooltipEl = document.getElementById('tooltip-popover') as HTMLElement;
  private dragGhost = document.getElementById('drag-ghost') as HTMLElement;

  private hudDayPill = document.getElementById('hud-day-pill') as HTMLElement;
  private hudDayTitle = document.getElementById('hud-day-title') as HTMLElement;
  private hudScoreLabel = document.getElementById('hud-score-label') as HTMLElement;
  private launchValue = document.getElementById('launch-value') as HTMLElement;
  private launchFill = document.getElementById('launch-fill') as HTMLElement;
  private energyValue = document.getElementById('energy-value') as HTMLElement;
  private energyFill = document.getElementById('energy-fill') as HTMLElement;
  private clockCard = document.getElementById('clock-card') as HTMLElement;
  private clockValue = document.getElementById('clock-value') as HTMLElement;
  private clockFill = document.getElementById('clock-fill') as HTMLElement;
  private coffeeBtn = document.getElementById('coffee-btn') as HTMLButtonElement;
  private coffeeCount = document.getElementById('coffee-count') as HTMLElement;
  private muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
  private guideBtn = document.getElementById('guide-btn') as HTMLButtonElement;

  private inboxCount = document.getElementById('inbox-count') as HTMLElement;
  private controlHint = document.getElementById('control-hint') as HTMLElement;
  private tutorialBanner = document.getElementById('tutorial-banner') as HTMLElement;
  private tutStepNum = document.getElementById('tut-step-num') as HTMLElement;
  private tutLine = document.getElementById('tut-line') as HTMLElement;
  private inboxList = document.getElementById('inbox-list') as HTMLElement;
  private quadrantGrid = document.getElementById('quadrant-grid') as HTMLElement;
  private calendarGrid = document.getElementById('calendar-grid') as HTMLElement;
  private feedbackBox = document.getElementById('feedback-box') as HTMLElement;
  private feedbackLabel = document.getElementById('feedback-label') as HTMLElement;
  private feedbackText = document.getElementById('feedback-text') as HTMLElement;

  private profileStats = document.getElementById('profile-stats') as HTMLElement;
  private statBestScore = document.getElementById('stat-best-score') as HTMLElement;
  private statWeeks = document.getElementById('stat-weeks') as HTMLElement;
  private startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  private skipTutBtn = document.getElementById('skip-tut-btn') as HTMLButtonElement;

  private modalAvatar = document.getElementById('modal-avatar') as HTMLImageElement;
  private modalBadge = document.getElementById('modal-badge') as HTMLElement;
  private modalTitle = document.getElementById('modal-title') as HTMLElement;
  private modalBody = document.getElementById('modal-body') as HTMLElement;
  private modalTakeaway = document.getElementById('modal-takeaway') as HTMLElement;
  private modalExample = document.getElementById('modal-example') as HTMLElement;
  private modalStatsGrid = document.getElementById('modal-stats-grid') as HTMLElement;
  private modalPrimaryBtn = document.getElementById('modal-primary-btn') as HTMLButtonElement;
  private modalSecondaryBtn = document.getElementById('modal-secondary-btn') as HTMLButtonElement;

  constructor() {
    const bgCanvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    const fxCanvas = document.getElementById('fx-canvas') as HTMLCanvasElement;
    this.fx = new DeskCanvasFX(bgCanvas, fxCanvas);

    this.buildQuadrantSlots();
    this.bindEvents();
    this.updateDeviceHint();
    this.exposeWindowHandle();
    void this.hydrateProfile();

    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  private async hydrateProfile(): Promise<void> {
    this.profile = await loadProfile();
    if (this.profile.bestScore > 0 || this.profile.weeksShipped > 0) {
      this.statBestScore.textContent = `Best Score: ${this.profile.bestScore}`;
      this.statWeeks.textContent = `Weeks Shipped: ${this.profile.weeksShipped}`;
      this.profileStats.classList.remove('hidden');
    }
    if (this.profile.tutorialCompleted) {
      this.startBtn.textContent = 'Start New Week';
      this.skipTutBtn.textContent = 'Replay Guided Dry Run';
    }
  }

  private updateDeviceHint(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.controlHint.textContent = isCoarse
      ? 'Drag a card or tap a card, then tap a quadrant'
      : 'Drag a card or click a quadrant (Keys 1–4)';
  }

  private buildQuadrantSlots(): void {
    this.quadrantGrid.innerHTML = '';
    for (const q of QUADRANT_LIST) {
      const slot = document.createElement('div');
      slot.className = 'quadrant-slot';
      slot.dataset.quadrant = q.id;
      slot.style.setProperty('--q-accent', q.accent);
      slot.style.setProperty('--q-bg', q.bg);
      slot.style.setProperty('--q-border', q.border);
      slot.setAttribute('role', 'button');
      slot.setAttribute('tabindex', '0');
      slot.setAttribute('aria-label', `${q.title}: ${q.badge}`);

      slot.innerHTML = `
        <div class="q-header">
          <div class="q-title-wrap">
            <span class="q-badge">${q.badge}</span>
            <div class="q-title">${q.title}</div>
          </div>
          <div class="q-controls">
            <span class="q-key">${q.shortcut}</span>
            <button type="button" class="tip-btn" data-quadrant-tip="${q.id}" aria-label="${q.title} info">?</button>
          </div>
        </div>
        <div class="q-desc">${q.shortDesc}</div>
        <div class="q-chips" id="chips-${q.id}"></div>
      `;

      slot.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (target.closest('.tip-btn')) return;
        if (this.modalOpen || (this.screen !== 'playing' && this.screen !== 'tutorial')) return;
        if (this.selectedCardId) {
          const rect = slot.getBoundingClientRect();
          this.sortCard(this.selectedCardId, q.id, rect.left + rect.width * 0.5, rect.top + rect.height * 0.45);
        }
      });

      this.quadrantGrid.appendChild(slot);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.fx.resize();
      this.updateDeviceHint();
      this.hideTooltip();
    });

    // Title buttons
    this.startBtn.addEventListener('click', () => {
      void sound.initAndUnlock();
      sound.play('ui_click');
      const skip = this.profile.tutorialCompleted;
      this.startWeek(skip);
    });

    this.skipTutBtn.addEventListener('click', () => {
      void sound.initAndUnlock();
      sound.play('ui_click');
      const skip = !this.profile.tutorialCompleted;
      this.startWeek(skip);
    });

    // HUD buttons
    this.coffeeBtn.addEventListener('click', () => {
      void sound.initAndUnlock();
      this.useCoffeeBreak();
    });

    this.muteBtn.addEventListener('click', () => {
      void sound.initAndUnlock();
      const muted = sound.toggleMute();
      this.updateMuteIcon(muted);
      if (!muted) sound.play('ui_click');
      this.syncPublicState();
    });

    this.guideBtn.addEventListener('click', () => {
      void sound.initAndUnlock();
      sound.play('ui_click');
      this.showConceptModal({
        id: 'quick_guide',
        badge: 'Planner Quick Guide',
        title: 'How to Master the Matrix',
        body: 'Drag or tap each inbox card into the right Eisenhower Quadrant. Guarding "Schedule Deep Work" blocks fills your Flagship Launch Meter and earns Calm Coffee Breaks (+28 Energy)!',
        takeAway: 'Watch out for noisy "quick" pings — putting them in Do Now or Schedule wastes your Office Clock!',
        example: 'Shortcuts: Keys 1–4 sort the selected card · Press C for a Calm Coffee Break · Press M to mute.',
        buttonLabel: 'Back to Planner',
      });
    });

    // Modal primary button
    this.modalPrimaryBtn.addEventListener('click', () => {
      void sound.initAndUnlock();
      sound.play('ui_click');
      this.dismissModal();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.modalOpen) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          sound.play('ui_click');
          this.dismissModal();
        }
        return;
      }

      if (this.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          void sound.initAndUnlock();
          sound.play('ui_click');
          this.startWeek(this.profile.tutorialCompleted);
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        const muted = sound.toggleMute();
        this.muteBtn.textContent = muted ? '🔇' : '🔊';
        this.syncPublicState();
        return;
      }

      if (this.screen !== 'playing' && this.screen !== 'tutorial') return;

      const keyMap: Record<string, QuadrantId> = {
        '1': 'do_now',
        '2': 'schedule',
        '3': 'delegate',
        '4': 'decline',
      };
      if (keyMap[e.key] && this.selectedCardId) {
        e.preventDefault();
        const qId = keyMap[e.key];
        const slot = this.quadrantGrid.querySelector(`[data-quadrant="${qId}"]`) as HTMLElement | null;
        const rect = slot?.getBoundingClientRect();
        this.sortCard(
          this.selectedCardId,
          qId,
          rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5,
          rect ? rect.top + rect.height * 0.45 : window.innerHeight * 0.5,
        );
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        this.useCoffeeBreak();
      }
    });

    // Global pointer move / up for smooth drag-and-drop
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    window.addEventListener('pointercancel', () => this.cancelDrag());

    // Tooltips (hover + tap on `?` buttons)
    document.addEventListener('pointerover', (e) => {
      const target = e.target as HTMLElement;
      const tipTrigger = target.closest('[data-tooltip-key], [data-quadrant-tip]') as HTMLElement | null;
      if (!tipTrigger) return;
      if (e.pointerType === 'touch') return;
      this.showTooltipFor(tipTrigger);
    });

    document.addEventListener('pointerout', (e) => {
      const target = e.target as HTMLElement;
      if (target.closest('[data-tooltip-key], [data-quadrant-tip]')) {
        this.hideTooltip();
      }
    });

    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const btn = target.closest('.tip-btn') as HTMLElement | null;
      if (btn) {
        e.stopPropagation();
        sound.play('ui_click');
        this.showTooltipFor(btn);
      } else {
        this.hideTooltip();
      }
    });
  }

  private showTooltipFor(el: HTMLElement): void {
    const meterKey = el.dataset.tooltipKey as keyof typeof METER_TOOLTIPS | undefined;
    const quadKey = el.dataset.quadrantTip as QuadrantId | undefined;
    const text = meterKey ? METER_TOOLTIPS[meterKey] : quadKey ? QUADRANT_BY_ID[quadKey].tooltip : '';
    if (!text) return;

    this.tooltipEl.textContent = text;
    this.tooltipEl.classList.remove('hidden');

    const rect = el.getBoundingClientRect();
    const tipRect = this.tooltipEl.getBoundingClientRect();
    let left = rect.left + rect.width * 0.5 - tipRect.width * 0.5;
    let top = rect.bottom + 10;

    if (left < 12) left = 12;
    if (left + tipRect.width > window.innerWidth - 12) {
      left = window.innerWidth - tipRect.width - 12;
    }
    if (top + tipRect.height > window.innerHeight - 12) {
      top = rect.top - tipRect.height - 10;
    }

    this.tooltipEl.style.left = `${Math.round(left)}px`;
    this.tooltipEl.style.top = `${Math.round(Math.max(12, top))}px`;
  }

  private hideTooltip(): void {
    this.tooltipEl.classList.add('hidden');
  }

  // ================= GAME FLOW =================
  public startWeek(skipTutorial = false): void {
    this.titleOverlay.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.plannerBoard.classList.remove('hidden');

    this.score = 0;
    this.dayIndex = 0;
    this.clockMinutes = 0;
    this.energy = MAX_ENERGY;
    this.launchProgress = 0;
    this.coffeeCharges = 0;
    this.deepWorkTotal = 0;
    this.deepWorkTowardsCoffee = 0;
    this.politeDeclines = 0;
    this.correctSorts = 0;
    this.wrongSorts = 0;
    this.endReason = null;
    this.calendarBlocks = [];
    this.shownConcepts.clear();

    if (skipTutorial) {
      this.startDay(0, true);
    } else {
      this.startTutorial();
    }
  }

  private startTutorial(): void {
    this.screen = 'tutorial';
    this.tutorialStep = 0;
    this.clockMinutes = 0;
    this.energy = MAX_ENERGY;
    this.launchProgress = 0;
    this.clearSortedToday();
    this.inboxCards = [...TUTORIAL_CARDS];
    this.selectedCardId = this.inboxCards[0]?.id ?? null;

    this.setFeedback(
      'Coach Maya',
      'Try sorting these 4 warm-up emails! Follow the glowing quadrant highlight.',
      'neutral',
    );
    this.renderAll();
  }

  private startDay(dayIdx: number, showConcept = true): void {
    this.screen = 'playing';
    this.dayIndex = dayIdx;
    this.clockMinutes = 0;
    this.clearSortedToday();
    this.inboxCards = WEEK_CARDS.filter((c) => c.day === dayIdx);
    this.selectedCardId = this.inboxCards[0]?.id ?? null;

    this.setFeedback(
      'Coach Maya',
      `${DAY_FULL_NAMES[dayIdx]}: ${DAY_THEMES[dayIdx]}. Guard your Deep Work blocks!`,
      'neutral',
    );
    this.renderAll();

    if (showConcept) {
      const conceptKeys = [
        'eisenhower_matrix',
        'deep_work_blocks',
        'parkinsons_law',
        'saying_no',
        'launch_sprint',
      ];
      const key = conceptKeys[dayIdx];
      if (key && !this.shownConcepts.has(key)) {
        this.shownConcepts.add(key);
        this.showConceptModal(CONCEPTS[key]);
      }
    }
  }

  private retryCurrentDay(): void {
    this.energy = Math.max(60, this.energy + 35);
    this.clockMinutes = 0;
    // Remove calendar blocks added on the retried day so player can re-earn them fairly
    const removedBlocks = this.calendarBlocks.filter((b) => b.dayIndex === this.dayIndex);
    this.calendarBlocks = this.calendarBlocks.filter((b) => b.dayIndex !== this.dayIndex);
    this.launchProgress = Math.max(0, this.launchProgress - removedBlocks.length * 10);
    this.endReason = null;
    this.startDay(this.dayIndex, false);
  }

  private clearSortedToday(): void {
    this.sortedToday = {
      do_now: [],
      schedule: [],
      delegate: [],
      decline: [],
    };
  }

  // ================= CARD TRIAGE LOGIC =================
  public sortCard(
    cardId: string,
    quadrant: QuadrantId,
    fxX = window.innerWidth * 0.5,
    fxY = window.innerHeight * 0.45,
  ): boolean {
    if (this.screen !== 'playing' && this.screen !== 'tutorial') return false;
    const idx = this.inboxCards.findIndex((c) => c.id === cardId);
    if (idx === -1) return false;
    const card = this.inboxCards[idx];

    // Tutorial guided validation
    if (this.screen === 'tutorial') {
      const step = TUTORIAL_STEPS[this.tutorialStep];
      if (step && (card.id !== step.cardId || quadrant !== step.targetQuadrant)) {
        sound.play('wrong_buzz');
        this.shakeQuadrant(quadrant);
        this.setFeedback('Coach Maya', card.whyWrong, 'warn');
        this.fx.spawnFloatingBadge(fxX, fxY, 'Try the glowing box!', '#C95A5A', '#FFF1F0');
        return false;
      }

      sound.play(quadrant === 'schedule' ? 'deep_work_chime' : 'correct_chime');
      this.inboxCards.splice(idx, 1);
      this.sortedToday[quadrant].push(card);
      this.fx.spawnConfetti(fxX, fxY, 18);
      this.fx.spawnFloatingBadge(fxX, fxY, 'Great Sort!', '#3C8E68', '#EEF8F2');
      this.setFeedback('Coach Maya', card.whyCorrect, 'good');

      this.tutorialStep += 1;
      this.selectedCardId = this.inboxCards[0]?.id ?? null;
      this.renderAll();

      if (this.tutorialStep >= TUTORIAL_STEPS.length) {
        this.profile.tutorialCompleted = true;
        void saveProfile(this.profile);
        sound.play('day_complete');
        this.showConceptModal(
          {
            id: 'dry_run_complete',
            badge: 'Dry Run Complete 🎉',
            title: 'You’re Ready for Monday!',
            body: 'Awesome job! You just sorted your first email batch using the Eisenhower Matrix. Now let’s tackle Monday through Friday and reach 100% on the Flagship Launch Meter!',
            takeAway: 'Remember: Guard "Schedule Deep Work" blocks to fill the Launch Meter and unlock Calm Coffee Breaks!',
            buttonLabel: 'Begin Monday!',
          },
          () => this.startDay(0, true),
        );
      }
      return true;
    }

    // Normal Monday–Friday gameplay
    const isCorrect = card.correctQuadrant === quadrant;
    this.inboxCards.splice(idx, 1);
    this.sortedToday[quadrant].push(card);
    this.selectedCardId = this.inboxCards[0]?.id ?? null;

    if (isCorrect) {
      this.correctSorts += 1;
      this.clockMinutes += card.normalMinutes;
      this.energy = Math.max(0, this.energy - card.energyCost);
      this.score += quadrant === 'schedule' ? 150 : 100;

      if (card.launchValue > 0) {
        this.launchProgress = Math.min(LAUNCH_TARGET, this.launchProgress + card.launchValue);
      }

      if (quadrant === 'schedule') {
        sound.play('deep_work_chime');
        this.deepWorkTotal += 1;
        this.deepWorkTowardsCoffee += 1;
        this.calendarBlocks.push({
          id: `blk_${card.id}_${Date.now()}`,
          dayIndex: this.dayIndex,
          title: card.calendarTitle ?? card.title,
          hours: card.calendarHours ?? 1.5,
          cardId: card.id,
        });
        this.fx.spawnConfetti(fxX, fxY, 24);
        this.fx.spawnFloatingBadge(fxX, fxY, `+${card.launchValue}% Launch!`, '#357E5C', '#EEF8F2');

        if (this.deepWorkTowardsCoffee >= 2) {
          this.deepWorkTowardsCoffee = 0;
          if (this.coffeeCharges < MAX_COFFEE_CHARGES) {
            this.coffeeCharges += 1;
            const cRect = this.coffeeBtn.getBoundingClientRect();
            this.fx.spawnSteam(cRect.left + cRect.width * 0.5, cRect.top, 12);
            if (!this.shownConcepts.has('coffee_break')) {
              this.shownConcepts.add('coffee_break');
              this.showConceptModal(CONCEPTS.coffee_break);
            }
          }
        }
      } else {
        sound.play('correct_chime');
        if (quadrant === 'decline') {
          this.politeDeclines += 1;
        }
        this.fx.spawnFloatingBadge(
          fxX,
          fxY,
          quadrant === 'decline' ? 'Time Saved! ✨' : `+${card.launchValue}% Launch`,
          QUADRANT_BY_ID[quadrant].accent,
          QUADRANT_BY_ID[quadrant].bg,
        );
      }

      const praise = card.politeReply
        ? `${card.whyCorrect} Reply sent: ${card.politeReply}`
        : card.whyCorrect;
      this.setFeedback('Coach Maya', praise, 'good');
    } else {
      // Wrong triage — penalize Office Clock & Energy!
      this.wrongSorts += 1;
      sound.play('wrong_buzz');
      this.shakeQuadrant(quadrant);

      const wastedOnNoise =
        card.isTrivialPing && (quadrant === 'do_now' || quadrant === 'schedule');
      const clockJump = wastedOnNoise ? card.penaltyMinutes : Math.round(card.penaltyMinutes * 0.78);
      const extraEnergyDrain = wastedOnNoise ? 18 : 13;

      this.clockMinutes += clockJump;
      this.energy = Math.max(0, this.energy - extraEnergyDrain);
      this.score = Math.max(0, this.score - 25);

      this.fx.spawnFloatingBadge(
        fxX,
        fxY,
        `+${clockJump}m Clock · -${extraEnergyDrain} Energy`,
        '#C95252',
        '#FFF1F0',
      );
      this.setFeedback('Coach Maya', card.whyWrong, 'warn');
    }

    this.renderAll();
    this.checkRoundTransitions();
    return isCorrect;
  }

  public useCoffeeBreak(): boolean {
    if (this.coffeeCharges <= 0 || this.energy >= MAX_ENERGY) return false;
    if (this.screen !== 'playing') return false;

    this.coffeeCharges -= 1;
    const before = this.energy;
    this.energy = Math.min(MAX_ENERGY, this.energy + COFFEE_REFILL);
    const gained = this.energy - before;
    this.score += 30;

    sound.play('coffee_sip');
    const rect = this.coffeeBtn.getBoundingClientRect();
    this.fx.spawnSteam(rect.left + rect.width * 0.5, rect.top + 8, 16);
    this.fx.spawnFloatingBadge(
      rect.left + rect.width * 0.5,
      rect.bottom + 24,
      `+${gained} Energy ☕`,
      '#9B6321',
      '#FFF6E8',
    );
    this.setFeedback(
      'Calm Coffee Break ☕',
      `Deep breath! Restored +${gained} Energy so you stay calm and focused.`,
      'good',
    );
    this.renderAll();
    return true;
  }

  private checkRoundTransitions(): void {
    // 1. Burnout check
    if (this.energy <= 0) {
      this.triggerGameOver('burnout');
      return;
    }

    // 2. Office Clock passed 5:00 PM deadline with tasks still remaining
    if (this.clockMinutes > MAX_CLOCK_MINUTES && this.inboxCards.length > 0) {
      this.triggerGameOver('deadline');
      return;
    }

    // 3. All tasks for the day completed!
    if (this.inboxCards.length === 0) {
      if (this.dayIndex < 4) {
        this.screen = 'day_summary';
        sound.play('day_complete');
        const nextDay = this.dayIndex + 1;
        const blocksToday = this.calendarBlocks.filter((b) => b.dayIndex === this.dayIndex).length;
        const energyBefore = this.energy;
        this.energy = Math.min(MAX_ENERGY, this.energy + 15);
        const rested = this.energy - energyBefore;

        this.renderAll();
        this.showConceptModal(
          {
            id: `day_done_${this.dayIndex}`,
            badge: `${DAY_FULL_NAMES[this.dayIndex]} Complete ✨`,
            title: `Great Work on ${DAY_FULL_NAMES[this.dayIndex]}!`,
            body: `You wrapped up at ${formatClock(this.clockMinutes)} with ${blocksToday} Deep Work block${blocksToday === 1 ? '' : 's'} guarded on your calendar. Flagship Launch is now at ${this.launchProgress}%!`,
            takeAway: `Good night's rest restored +${rested} Energy. Ready for ${DAY_FULL_NAMES[nextDay]}?`,
            buttonLabel: `Start ${DAY_FULL_NAMES[nextDay]}`,
          },
          () => this.startDay(nextDay, true),
        );
      } else {
        // Finished Friday!
        if (this.launchProgress >= 85) {
          this.launchProgress = 100;
          this.triggerGameOver('launched');
        } else {
          this.triggerGameOver('incomplete');
        }
      }
    }
  }

  private triggerGameOver(reason: EndReason): void {
    this.screen = 'gameover';
    this.endReason = reason;
    this.renderAll();

    const isWin = reason === 'launched';
    if (isWin) {
      sound.play('launch_fanfare');
      this.fx.spawnConfetti(window.innerWidth * 0.3, window.innerHeight * 0.35, 36);
      this.fx.spawnConfetti(window.innerWidth * 0.7, window.innerHeight * 0.35, 36);
      this.score += this.energy * 3 + this.deepWorkTotal * 40;
      this.profile.weeksShipped += 1;
    } else {
      sound.play('wrong_buzz');
    }

    if (this.score > this.profile.bestScore) {
      this.profile.bestScore = this.score;
    }
    void saveProfile(this.profile);

    const modalMap: Record<EndReason, { badge: string; title: string; body: string; takeAway: string }> = {
      launched: {
        badge: 'Flagship Launch Shipped! 🚀',
        title: 'Calm, Focused & On Time!',
        body: 'You protected your Monday–Friday Deep Work calendar, dodged noisy time traps, and shipped the Flagship Launch before 5:00 PM without burning out!',
        takeAway: 'Real-world skill unlocked: Guarding Quadrant 2 Deep Work is the secret to finishing big projects calmly.',
      },
      burnout: {
        badge: 'Energy Depleted · Friendly Debrief',
        title: 'Whoa — Burnout Alert!',
        body: 'Your Energy Bar ran dry! Chasing noisy pings drains energy fast. Try delegating logistics, politely declining distractions, and clicking your Calm Coffee Breaks!',
        takeAway: 'Tip: Every 2 Deep Work blocks you guard unlocks a Calm Coffee Break (+28 Energy).',
      },
      deadline: {
        badge: '5:00 PM Passed · Friendly Debrief',
        title: 'The Office Clock Ran Out!',
        body: 'It hit 5:00 PM with urgent work still in your inbox. Trivial "quick" chats and misplaced tasks jump the clock forward fast—just like Parkinson\'s Law warns!',
        takeAway: 'Tip: Put noisy chats in Politely Decline and logistics in Delegate to save hours each day.',
      },
      incomplete: {
        badge: 'Friday Wrapped · Almost There!',
        title: 'Launch Needed More Deep Work',
        body: `You made it to Friday, but your Flagship Launch Meter reached ${this.launchProgress}%. Try guarding more Schedule Deep Work blocks earlier in the week!`,
        takeAway: 'Tip: High-impact planning, building, and rehearsal tasks belong in Schedule Deep Work.',
      },
    };

    const copy = modalMap[reason];
    this.modalAvatar.src = isWin
      ? 'assets/sprites/rocket_badge.png'
      : 'assets/sprites/mentor_portrait.png';
    this.modalBadge.textContent = copy.badge;
    this.modalTitle.textContent = copy.title;
    this.modalBody.textContent = copy.body;
    this.modalTakeaway.textContent = copy.takeAway;
    this.modalExample.classList.add('hidden');

    this.modalStatsGrid.innerHTML = `
      <div class="stat-tile"><div class="stat-tile-val">${this.score}</div><div class="stat-tile-lbl">Focus Score</div></div>
      <div class="stat-tile"><div class="stat-tile-val">${this.launchProgress}%</div><div class="stat-tile-lbl">Launch Meter</div></div>
      <div class="stat-tile"><div class="stat-tile-val">${this.deepWorkTotal}</div><div class="stat-tile-lbl">Deep Work Blocks</div></div>
      <div class="stat-tile"><div class="stat-tile-val">${this.politeDeclines}</div><div class="stat-tile-lbl">Polite Declines</div></div>
    `;
    this.modalStatsGrid.classList.remove('hidden');

    this.modalPrimaryBtn.textContent = isWin ? 'Play Another Week' : `Retry ${DAY_FULL_NAMES[this.dayIndex]}`;
    this.activeModalCallback = isWin ? () => this.startWeek(true) : () => this.retryCurrentDay();

    if (!isWin) {
      this.modalSecondaryBtn.textContent = 'Restart Monday';
      this.modalSecondaryBtn.classList.remove('hidden');
      this.modalSecondaryBtn.onclick = () => {
        sound.play('ui_click');
        this.modalOpen = false;
        this.modalOverlay.classList.add('hidden');
        this.startWeek(true);
      };
    } else {
      this.modalSecondaryBtn.classList.add('hidden');
    }

    this.modalOpen = true;
    this.modalOverlay.classList.remove('hidden');
    this.syncPublicState();
  }

  private showConceptModal(modal: ConceptModal, onClose?: () => void): void {
    this.modalAvatar.src =
      modal.id === 'coffee_break'
        ? 'assets/sprites/coffee_mug.png'
        : modal.id === 'launch_sprint'
          ? 'assets/sprites/rocket_badge.png'
          : 'assets/sprites/mentor_portrait.png';
    this.modalBadge.textContent = modal.badge;
    this.modalTitle.textContent = modal.title;
    this.modalBody.textContent = modal.body;
    this.modalTakeaway.textContent = modal.takeAway;

    if (modal.example) {
      this.modalExample.textContent = modal.example;
      this.modalExample.classList.remove('hidden');
    } else {
      this.modalExample.classList.add('hidden');
    }

    this.modalStatsGrid.classList.add('hidden');
    this.modalSecondaryBtn.classList.add('hidden');
    this.modalPrimaryBtn.textContent = modal.buttonLabel;
    this.activeModalCallback = onClose ?? null;
    this.modalOpen = true;
    this.modalOverlay.classList.remove('hidden');
  }

  public dismissModal(): void {
    if (!this.modalOpen) return;
    this.modalOpen = false;
    this.modalOverlay.classList.add('hidden');
    const cb = this.activeModalCallback;
    this.activeModalCallback = null;
    if (cb) cb();
    this.syncPublicState();
  }

  // ================= POINTER DRAG & DROP =================
  private startCardPointerDown(e: PointerEvent, card: TaskCard, cardEl: HTMLElement): void {
    if (this.modalOpen || (this.screen !== 'playing' && this.screen !== 'tutorial')) return;
    void sound.initAndUnlock();

    this.selectedCardId = card.id;
    this.draggingCardId = card.id;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragMoved = false;

    cardEl.classList.add('selected');
    this.renderInboxSelectionOnly();
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.draggingCardId) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;

    if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
      this.dragMoved = true;
      sound.play('card_pickup');
      const card = this.inboxCards.find((c) => c.id === this.draggingCardId);
      if (card) {
        this.dragGhost.innerHTML = `
          <div class="task-meta-row">
            <span class="task-tag">${card.tag}</span>
            <span class="task-duration">${card.durationLabel}</span>
          </div>
          <div class="task-title">${card.title}</div>
          <div class="task-sender">${card.sender}</div>
        `;
        this.dragGhost.classList.remove('hidden');
      }
      const el = this.inboxList.querySelector(`[data-card-id="${this.draggingCardId}"]`);
      el?.classList.add('dragging');
    }

    if (this.dragMoved) {
      this.dragGhost.style.left = `${e.clientX}px`;
      this.dragGhost.style.top = `${e.clientY}px`;
      this.updateHoveredQuadrant(e.clientX, e.clientY);
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.draggingCardId) return;
    const cardId = this.draggingCardId;
    const wasDrag = this.dragMoved;
    const targetQ = this.hoveredQuadrant;

    this.cancelDrag();

    if (wasDrag && targetQ) {
      sound.play('card_drop');
      this.sortCard(cardId, targetQ, e.clientX, e.clientY);
    }
  }

  private cancelDrag(): void {
    if (this.draggingCardId) {
      const el = this.inboxList.querySelector(`[data-card-id="${this.draggingCardId}"]`);
      el?.classList.remove('dragging');
    }
    this.draggingCardId = null;
    this.dragMoved = false;
    this.dragGhost.classList.add('hidden');
    this.setHoveredQuadrant(null);
  }

  private updateHoveredQuadrant(x: number, y: number): void {
    let found: QuadrantId | null = null;
    const slots = this.quadrantGrid.querySelectorAll('.quadrant-slot');
    slots.forEach((slot) => {
      const r = slot.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        found = (slot as HTMLElement).dataset.quadrant as QuadrantId;
      }
    });
    this.setHoveredQuadrant(found);
  }

  private setHoveredQuadrant(qId: QuadrantId | null): void {
    if (this.hoveredQuadrant === qId) return;
    this.hoveredQuadrant = qId;
    const slots = this.quadrantGrid.querySelectorAll('.quadrant-slot');
    slots.forEach((slot) => {
      const id = (slot as HTMLElement).dataset.quadrant;
      slot.classList.toggle('drop-hover', id === qId);
    });
  }

  private shakeQuadrant(qId: QuadrantId): void {
    const slot = this.quadrantGrid.querySelector(`[data-quadrant="${qId}"]`) as HTMLElement | null;
    if (!slot) return;
    slot.classList.remove('shake');
    void slot.offsetWidth;
    slot.classList.add('shake');
  }

  private setFeedback(label: string, text: string, mood: 'neutral' | 'good' | 'warn'): void {
    this.feedbackLabel.textContent = label;
    this.feedbackText.textContent = text;
    this.feedbackBox.classList.remove('good', 'warn');
    if (mood !== 'neutral') this.feedbackBox.classList.add(mood);
  }

  // ================= RENDERING =================
  private renderAll(): void {
    this.renderHud();
    this.renderInbox();
    this.renderQuadrants();
    this.renderCalendar();
    this.syncPublicState();
  }

  private renderHud(): void {
    if (this.screen === 'tutorial') {
      this.hudDayPill.textContent = 'DRY RUN';
      this.hudDayPill.classList.add('is-tutorial');
      this.hudDayTitle.textContent = 'Guided Tutorial · First Email Batch';
    } else {
      this.hudDayPill.textContent = DAY_NAMES[this.dayIndex].toUpperCase();
      this.hudDayPill.classList.remove('is-tutorial');
      this.hudDayTitle.textContent = DAY_THEMES[this.dayIndex];
    }

    this.hudScoreLabel.textContent = `Focus Score: ${this.score}`;

    this.launchValue.textContent = `${this.launchProgress}%`;
    this.launchFill.style.width = `${Math.min(100, this.launchProgress)}%`;

    this.energyValue.textContent = `${this.energy}`;
    this.energyFill.style.width = `${Math.max(0, Math.min(100, this.energy))}%`;
    this.energyFill.classList.toggle('low', this.energy <= 35);

    this.clockValue.textContent = formatClock(this.clockMinutes);
    const clockPct = Math.min(100, (this.clockMinutes / MAX_CLOCK_MINUTES) * 100);
    this.clockFill.style.width = `${clockPct}%`;
    this.clockCard.classList.toggle('clock-warn', this.clockMinutes >= 360);

    this.coffeeCount.textContent = `${this.coffeeCharges}`;
    const canDrink = this.coffeeCharges > 0 && this.energy < MAX_ENERGY && this.screen === 'playing';
    this.coffeeBtn.disabled = !canDrink;
    this.coffeeBtn.classList.toggle('ready', canDrink);
  }

  private renderInboxSelectionOnly(): void {
    const cards = this.inboxList.querySelectorAll('.task-card');
    cards.forEach((el) => {
      const id = (el as HTMLElement).dataset.cardId;
      el.classList.toggle('selected', id === this.selectedCardId);
    });
  }

  private renderInbox(): void {
    this.inboxCount.textContent = `${this.inboxCards.length} left`;

    if (this.screen === 'tutorial' && this.tutorialStep < TUTORIAL_STEPS.length) {
      this.tutorialBanner.classList.remove('hidden');
      this.tutStepNum.textContent = `${this.tutorialStep + 1}/${TUTORIAL_STEPS.length}`;
      this.tutLine.textContent = TUTORIAL_STEPS[this.tutorialStep].mentorLine;
    } else {
      this.tutorialBanner.classList.add('hidden');
    }

    this.inboxList.innerHTML = '';
    if (this.inboxCards.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inbox-empty';
      empty.textContent = 'Inbox Zero! All tasks triaged.';
      this.inboxList.appendChild(empty);
      return;
    }

    for (const card of this.inboxCards) {
      const el = document.createElement('div');
      el.className = `task-card${card.id === this.selectedCardId ? ' selected' : ''}`;
      el.dataset.cardId = card.id;
      el.innerHTML = `
        <div class="task-meta-row">
          <span class="task-tag">${card.tag}</span>
          <span class="task-duration">${card.durationLabel}</span>
        </div>
        <div class="task-title">${card.title}</div>
        <div class="task-sender">${card.sender}</div>
      `;
      el.addEventListener('pointerdown', (e) => this.startCardPointerDown(e, card, el));
      this.inboxList.appendChild(el);
    }
  }

  private renderQuadrants(): void {
    const targetQ =
      this.screen === 'tutorial' && this.tutorialStep < TUTORIAL_STEPS.length
        ? TUTORIAL_STEPS[this.tutorialStep].targetQuadrant
        : null;

    for (const q of QUADRANT_LIST) {
      const slot = this.quadrantGrid.querySelector(`[data-quadrant="${q.id}"]`) as HTMLElement | null;
      slot?.classList.toggle('tutorial-target', targetQ === q.id);

      const chipWrap = document.getElementById(`chips-${q.id}`);
      if (!chipWrap) continue;
      chipWrap.innerHTML = '';
      for (const item of this.sortedToday[q.id]) {
        const chip = document.createElement('div');
        chip.className = 'q-chip';
        chip.textContent = item.title;
        chipWrap.appendChild(chip);
      }
    }
  }

  private updateMuteIcon(muted: boolean): void {
    const onIcon = document.getElementById('mute-icon-on');
    const offIcon = document.getElementById('mute-icon-off');
    onIcon?.classList.toggle('hidden', muted);
    offIcon?.classList.toggle('hidden', !muted);
  }

  private renderCalendar(): void {
    this.calendarGrid.innerHTML = '';
    for (let d = 0; d < 5; d++) {
      const col = document.createElement('div');
      col.className = `cal-day-col${
        this.screen !== 'tutorial' && d === this.dayIndex
          ? ' active-day'
          : this.screen !== 'tutorial' && d < this.dayIndex
            ? ' done-day'
            : ''
      }`;
      const head = document.createElement('div');
      head.className = 'cal-day-head';
      head.textContent = DAY_NAMES[d];
      col.appendChild(head);

      const wrap = document.createElement('div');
      wrap.className = 'cal-blocks-wrap';

      const blocks = this.calendarBlocks.filter((b) => b.dayIndex === d);
      if (blocks.length === 0) {
        const empty = document.createElement('span');
        empty.className = 'cal-empty-slot';
        empty.textContent = d === this.dayIndex && this.screen === 'playing' ? 'Open focus slot' : '—';
        wrap.appendChild(empty);
      } else {
        for (const blk of blocks) {
          const bEl = document.createElement('div');
          bEl.className = 'cal-block';
          bEl.innerHTML = `${blk.title}<span class="cal-block-hrs">${blk.hours}h</span>`;
          wrap.appendChild(bEl);
        }
      }
      col.appendChild(wrap);
      this.calendarGrid.appendChild(col);
    }
  }

  // ================= LOOP & PUBLIC HANDLE =================
  private loop = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    if (!this.paused) {
      this.fx.update(dt);
      this.fx.render();
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  private buildPublicState(): GamePublicState {
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.max(0, Math.ceil(this.energy / 25)),
      dayIndex: this.dayIndex,
      dayName: this.screen === 'tutorial' ? 'Dry Run' : DAY_FULL_NAMES[this.dayIndex],
      clockMinutes: this.clockMinutes,
      energy: this.energy,
      launchProgress: this.launchProgress,
      coffeeCharges: this.coffeeCharges,
      deepWorkCount: this.deepWorkTotal,
      remainingCards: this.inboxCards.length,
      tutorialStep: this.tutorialStep,
      muted: sound.isMuted(),
      endReason: this.endReason,
      player: {
        selectedCardId: this.selectedCardId,
        energy: this.energy,
        coffeeCharges: this.coffeeCharges,
      },
    };
  }

  private syncPublicState(): void {
    if (window.game) {
      window.game.state = this.buildPublicState();
    }
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: this.buildPublicState(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.fx.update(stepDt);
        }
        this.fx.render();
        this.syncPublicState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startWeek: (skipTutorial = false) => this.startWeek(skipTutorial),
      sortCard: (cardId: string, quadrant: QuadrantId) => this.sortCard(cardId, quadrant),
      useCoffeeBreak: () => this.useCoffeeBreak(),
      dismissModal: () => this.dismissModal(),
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {
  void document.fonts?.ready.finally(() => {
    new DeepWorkMatrixGame();
  });
});
