import { CONCEPTS, LEVELS } from '../data/levels';
import type { ConceptEntry, LevelDef, SimulationMetrics } from '../types';

export interface OverlayCallbacks {
  onStartNew: () => void;
  onContinue: () => void;
  onSelectFormOption: (questionId: string, choiceId: string) => void;
  onSubmitLevel: () => void;
  onResetLevel: () => void;
  onNextLevel: () => void;
  onSelectLevel: (levelId: number) => void;
  onToggleMute: () => boolean;
  onSetComboTab: (tab: 'cafeteria' | 'form') => void;
  onDismissModal: () => void;
}

export class OverlayUI {
  private root: HTMLElement;
  private cb: OverlayCallbacks;

  private hudTop!: HTMLElement;
  private centerStage!: HTMLElement;
  private hudBottom!: HTMLElement;
  private tutorialBanner!: HTMLElement;
  private titleOverlay!: HTMLElement;
  private modalBackdrop!: HTMLElement;
  private toastEl!: HTMLElement;
  private toastTimer?: number;

  private activeModal: 'none' | 'concept' | 'celebration' | 'glossary' | 'levels' = 'none';

  constructor(root: HTMLElement, cb: OverlayCallbacks) {
    this.root = root;
    this.cb = cb;
    this.buildShell();
  }

  private buildShell(): void {
    this.root.innerHTML = `
      <div id="hud-top" class="hidden"></div>
      <div id="center-stage"></div>
      <div id="bottom-wrap">
        <div id="tutorial-banner" class="interactive hidden"></div>
        <div id="hud-bottom" class="hidden"></div>
      </div>
      <div id="title-overlay"></div>
      <div id="modal-backdrop" class="modal-backdrop hidden"></div>
      <div id="toast" class="hidden"></div>
    `;

    this.hudTop = this.root.querySelector('#hud-top') as HTMLElement;
    this.centerStage = this.root.querySelector('#center-stage') as HTMLElement;
    this.hudBottom = this.root.querySelector('#hud-bottom') as HTMLElement;
    this.tutorialBanner = this.root.querySelector('#tutorial-banner') as HTMLElement;
    this.titleOverlay = this.root.querySelector('#title-overlay') as HTMLElement;
    this.modalBackdrop = this.root.querySelector('#modal-backdrop') as HTMLElement;
    this.toastEl = this.root.querySelector('#toast') as HTMLElement;
  }

  renderTitle(unlockedLevel: number, badgeCount: number, isMuted: boolean): void {
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.tutorialBanner.classList.add('hidden');
    this.centerStage.innerHTML = '';
    this.titleOverlay.classList.remove('hidden');

    const hasProgress = unlockedLevel > 1 || badgeCount > 0;

    this.titleOverlay.innerHTML = `
      <div class="title-card">
        <div class="title-emblem">💡 Behavioral Economics &amp; Smart Nudges</div>
        <h1 class="title-h1">CHOICE ARCHITECT</h1>
        <p class="title-sub">
          Redesign school cafeterias &amp; savings forms with ethical nudges—helping people make healthier, smarter choices without banning freedom!
        </p>
        <div class="title-hero-row">
          <img class="title-avatar" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
          <div class="title-pillars">
            <div>🍎 <strong>Eye-Level Placement</strong> — Put fresh foods up front</div>
            <div>☑️ <strong>Smart Defaults</strong> — Swap Opt-In vs. Opt-Out</div>
            <div>🤝 <strong>Compromise Bundles</strong> — Win over tough clients</div>
          </div>
        </div>
        <div class="title-actions">
          ${
            hasProgress
              ? `<button id="btn-continue" class="btn btn-success">▶ Continue (Level ${unlockedLevel})</button>
                 <button id="btn-start" class="btn btn-secondary">Start Level 1</button>`
              : `<button id="btn-start" class="btn btn-primary" style="font-size:20px;padding:12px 28px;">▶ Start Game</button>`
          }
          <button id="btn-title-mute" class="btn btn-secondary btn-sm">${isMuted ? '🔇 Muted' : '🔊 Sound On'}</button>
        </div>
      </div>
    `;

    this.titleOverlay.querySelector('#btn-start')?.addEventListener('click', () => {
      this.cb.onStartNew();
    });
    this.titleOverlay.querySelector('#btn-continue')?.addEventListener('click', () => {
      this.cb.onContinue();
    });
    this.titleOverlay.querySelector('#btn-title-mute')?.addEventListener('click', (e) => {
      const muted = this.cb.onToggleMute();
      (e.currentTarget as HTMLElement).textContent = muted ? '🔇 Muted' : '🔊 Sound On';
    });
  }

  hideTitle(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
  }

  renderHUD(
    level: LevelDef,
    metrics: SimulationMetrics,
    score: number,
    isMuted: boolean,
    comboTab: 'cafeteria' | 'form'
  ): void {
    const meters: string[] = [];

    if (level.targetNutrition !== undefined) {
      const ok = metrics.nutritionRate >= level.targetNutrition;
      meters.push(this.meterHtml('Healthy Nutrition', metrics.nutritionRate, level.targetNutrition, ok ? '#2ECC71' : '#F5A623'));
    }
    if (level.targetSavings !== undefined) {
      const ok = metrics.savingsRate >= level.targetSavings;
      meters.push(this.meterHtml('Savings Rate', metrics.savingsRate, level.targetSavings, ok ? '#1EA896' : '#F5A623'));
    }
    if (level.targetHappiness !== undefined) {
      const ok = metrics.clientHappiness >= level.targetHappiness;
      meters.push(this.meterHtml('Client Happiness', metrics.clientHappiness, level.targetHappiness, ok ? '#2ECC71' : '#EE6C4D'));
    }

    const freedomOk = metrics.freedomScore >= 100;

    this.hudTop.innerHTML = `
      <div class="hud-pill interactive">
        <span class="level-badge">LVL ${level.id}/${LEVELS.length}</span>
        <span class="level-title">${level.title}</span>
      </div>
      <div class="meters-group">
        ${meters.join('')}
        <div class="freedom-chip ${freedomOk ? '' : 'warn'}" title="Ethical nudges never ban options or hide opt-out!">
          ${freedomOk ? '🛡️ Freedom 100%' : `⚠️ Freedom ${metrics.freedomScore}%`}
        </div>
      </div>
      <div class="hud-actions interactive">
        <button id="btn-guide" class="btn btn-secondary btn-sm">📘 Guide</button>
        <button id="btn-levels" class="btn btn-secondary btn-sm">🗺️ Levels</button>
        <button id="btn-mute" class="btn btn-secondary btn-sm" aria-label="Toggle Audio">${isMuted ? '🔇' : '🔊'}</button>
      </div>
    `;

    this.hudTop.querySelector('#btn-guide')?.addEventListener('click', () => this.openGlossaryModal());
    this.hudTop.querySelector('#btn-levels')?.addEventListener('click', () => this.openLevelsModal(level.id));
    this.hudTop.querySelector('#btn-mute')?.addEventListener('click', (e) => {
      const muted = this.cb.onToggleMute();
      (e.currentTarget as HTMLElement).textContent = muted ? '🔇' : '🔊';
    });

    // Bottom action bar
    const goalText = metrics.meetsTargets
      ? '✨ All targets met with 100% Freedom of Choice! Ready to launch!'
      : `🎯 Goal: ${level.goalSummary}`;

    this.hudBottom.innerHTML = `
      <div class="goal-summary interactive">
        <strong>Score: ${score}</strong> &nbsp;•&nbsp; ${goalText}
      </div>
      <div class="footer-btns interactive">
        ${
          level.mode === 'combo'
            ? `<button id="btn-tab-cafe" class="tab-btn ${comboTab === 'cafeteria' ? 'active' : ''}">🍽️ Cafeteria</button>
               <button id="btn-tab-form" class="tab-btn ${comboTab === 'form' ? 'active' : ''}">📋 Savings Form</button>`
            : ''
        }
        <button id="btn-reset" class="btn btn-secondary btn-sm">↺ Reset</button>
        <button id="btn-submit" class="btn ${metrics.meetsTargets ? 'btn-success pulse' : 'btn-primary'}">
          ${metrics.meetsTargets ? '🚀 Launch Redesign!' : '✓ Check Design'}
        </button>
      </div>
    `;

    this.hudBottom.querySelector('#btn-reset')?.addEventListener('click', () => this.cb.onResetLevel());
    this.hudBottom.querySelector('#btn-submit')?.addEventListener('click', () => this.cb.onSubmitLevel());
    this.hudBottom.querySelector('#btn-tab-cafe')?.addEventListener('click', () => this.cb.onSetComboTab('cafeteria'));
    this.hudBottom.querySelector('#btn-tab-form')?.addEventListener('click', () => this.cb.onSetComboTab('form'));
  }

  private meterHtml(label: string, value: number, target: number, color: string): string {
    return `
      <div class="meter-card">
        <div class="meter-header">
          <span class="meter-label">${label}</span>
          <span class="meter-val">${value}% <small style="font-family:var(--font-body);font-size:11px;color:#52636E;">/ ${target}%</small></span>
        </div>
        <div class="meter-track">
          <div class="meter-fill" style="width:${value}%;background:${color};"></div>
          <div class="meter-target" style="left:${target}%;" title="Target: ${target}%"></div>
        </div>
      </div>
    `;
  }

  renderTutorialStep(step: number, visible: boolean): void {
    if (!visible) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    this.tutorialBanner.classList.remove('hidden');

    const messages: Record<number, { tag: string; text: string }> = {
      1: {
        tag: 'STEP 1 OF 3:',
        text: 'Tap <strong>Fresh Fruit</strong> (Back Shelf) and tap <strong>Cookies</strong> (Eye-Level Front Row) to swap them! Notice Cookies stay on the menu.',
      },
      2: {
        tag: 'STEP 2 OF 3:',
        text: 'Awesome nudge! Now move <strong>Garden Salad</strong> and <strong>Cool Water</strong> into the golden Eye-Level Front Row to push Healthy Nutrition past 72%!',
      },
      3: {
        tag: 'STEP 3 OF 3:',
        text: 'You reached the target while keeping <strong>100% Freedom of Choice</strong>! Tap <strong>🚀 Launch Redesign!</strong> to celebrate!',
      },
    };

    const msg = messages[step] ?? messages[1];
    this.tutorialBanner.innerHTML = `
      <img class="coach-mini" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
      <div class="tutorial-text">
        <span class="tutorial-step-tag">${msg.tag}</span>${msg.text}
      </div>
    `;
  }

  renderFormPanel(
    level: LevelDef,
    selections: Record<string, string>,
    visible: boolean
  ): void {
    if (!visible || !level.questions) {
      this.centerStage.innerHTML = '';
      return;
    }

    const sectionsHtml = level.questions
      .map((q) => {
        const current = selections[q.id] ?? q.defaultChoiceId;
        const choicesHtml = q.choices
          .map((c) => {
            const isSel = current === c.id;
            const isUnethical = Boolean(c.freedomPenalty && c.freedomPenalty > 0);
            return `
              <button
                type="button"
                class="option-card ${isSel ? 'selected' : ''} ${isUnethical ? 'unethical' : ''}"
                data-qid="${q.id}"
                data-cid="${c.id}"
              >
                <div class="option-top">
                  <span class="option-check">${isSel ? '✓' : ''}</span>
                  <span>${c.label}</span>
                </div>
                <div class="option-desc">${c.description}</div>
              </button>
            `;
          })
          .join('');

        return `
          <div class="form-section">
            <div class="form-section-title">
              <span>${q.title}</span>
              <span class="concept-tag">${q.conceptTag}</span>
            </div>
            <div class="option-grid">${choicesHtml}</div>
          </div>
        `;
      })
      .join('');

    this.centerStage.innerHTML = `
      <div id="form-panel" class="interactive">
        <div class="clipboard-header">
          <div>
            <h2 class="clipboard-title">📋 ${level.formTitle ?? 'Form Redesign'}</h2>
            <p class="clipboard-sub">${level.formSubtitle ?? ''}</p>
          </div>
          ${level.toughClient ? '<span class="level-badge" style="background:var(--coral);">🔥 Tough Client</span>' : ''}
        </div>
        ${
          level.clientQuote
            ? `<div class="client-quote"><span>💬</span><span>${level.clientQuote}</span></div>`
            : ''
        }
        ${sectionsHtml}
      </div>
    `;

    this.centerStage.querySelectorAll<HTMLElement>('.option-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = btn.dataset.qid;
        const cid = btn.dataset.cid;
        if (qid && cid) {
          this.cb.onSelectFormOption(qid, cid);
        }
      });
    });
  }

  showConceptModal(concept: ConceptEntry, levelTitle: string): void {
    this.activeModal = 'concept';
    this.modalBackdrop.classList.remove('hidden');
    this.modalBackdrop.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <img class="modal-portrait" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
          <div>
            <div class="modal-kicker">Coach Maya • ${concept.kicker}</div>
            <h2 class="modal-title">${concept.term}</h2>
          </div>
        </div>
        <div class="modal-body">${concept.definition}</div>
        <div class="example-box">🌍 ${concept.realWorldExample}</div>
        <div class="modal-footer">
          <button id="btn-modal-ok" class="btn btn-primary">Got It — Start ${levelTitle}!</button>
        </div>
      </div>
    `;
    this.modalBackdrop.querySelector('#btn-modal-ok')?.addEventListener('click', () => {
      this.closeModal();
      this.cb.onDismissModal();
    });
  }

  showCelebrationModal(level: LevelDef, metrics: SimulationMetrics, isFinalLevel: boolean): void {
    this.activeModal = 'celebration';
    this.modalBackdrop.classList.remove('hidden');

    const statPills: string[] = [];
    if (level.targetNutrition !== undefined) {
      statPills.push(`<span class="stat-pill">🥗 Healthy Rate: ${metrics.nutritionRate}%</span>`);
    }
    if (level.targetSavings !== undefined) {
      statPills.push(`<span class="stat-pill">💰 Savings Rate: ${metrics.savingsRate}%</span>`);
    }
    if (level.targetHappiness !== undefined) {
      statPills.push(`<span class="stat-pill">😊 Client Mood: ${metrics.clientHappiness}%</span>`);
    }
    statPills.push(`<span class="stat-pill">🛡️ Freedom: ${metrics.freedomScore}%</span>`);

    this.modalBackdrop.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <img class="modal-portrait" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
          <div>
            <div class="modal-kicker">${isFinalLevel ? 'All Challenges Mastered!' : 'Milestone Unlocked!'}</div>
            <h2 class="modal-title">🎉 Redesign Launched!</h2>
          </div>
        </div>
        <div class="badge-showcase">
          <div class="badge-icon">${level.badge.icon}</div>
          <div class="badge-name">Badge Earned: ${level.badge.name}</div>
          <div style="font-size:13.5px;color:#52636E;margin-top:4px;">${level.badge.description}</div>
        </div>
        <div class="stats-row">${statPills.join('')}</div>
        <div class="example-box">💡 <strong>Takeaway:</strong> ${level.takeaway}</div>
        <div class="modal-footer">
          <button id="btn-next-level" class="btn btn-success">
            ${isFinalLevel ? '🏆 Play Again from Level 1' : `Next: Level ${level.id + 1} →`}
          </button>
        </div>
      </div>
    `;

    this.modalBackdrop.querySelector('#btn-next-level')?.addEventListener('click', () => {
      this.closeModal();
      this.cb.onNextLevel();
    });
  }

  private openGlossaryModal(): void {
    this.activeModal = 'glossary';
    this.modalBackdrop.classList.remove('hidden');
    const items = Object.values(CONCEPTS)
      .map(
        (c) => `
        <div class="glossary-item">
          <h4>${c.term}</h4>
          <p>${c.definition}</p>
        </div>
      `
      )
      .join('');

    this.modalBackdrop.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <img class="modal-portrait" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
          <div>
            <div class="modal-kicker">Plain-Language Dictionary</div>
            <h2 class="modal-title">📘 Nudge Field Guide</h2>
          </div>
        </div>
        <div>${items}</div>
        <div class="modal-footer" style="margin-top:12px;">
          <button id="btn-close-glossary" class="btn btn-primary">Back to Designing</button>
        </div>
      </div>
    `;
    this.modalBackdrop.querySelector('#btn-close-glossary')?.addEventListener('click', () => {
      this.closeModal();
      this.cb.onDismissModal();
    });
  }

  private openLevelsModal(currentLevelId: number): void {
    this.activeModal = 'levels';
    this.modalBackdrop.classList.remove('hidden');
    const items = LEVELS.map(
      (lvl) => `
      <button
        type="button"
        class="option-card ${lvl.id === currentLevelId ? 'selected' : ''}"
        data-level="${lvl.id}"
        style="width:100%;margin-bottom:8px;"
      >
        <div class="option-top">
          <span>${lvl.badge.icon}</span>
          <span>Level ${lvl.id}: ${lvl.title}</span>
        </div>
        <div class="option-desc">${lvl.subtitle}</div>
      </button>
    `
    ).join('');

    this.modalBackdrop.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <img class="modal-portrait" src="assets/sprites/coach_maya.png" alt="Coach Maya" />
          <div>
            <div class="modal-kicker">Jump to Any Scenario</div>
            <h2 class="modal-title">🗺️ Choose a Challenge</h2>
          </div>
        </div>
        <div>${items}</div>
        <div class="modal-footer" style="margin-top:10px;">
          <button id="btn-close-levels" class="btn btn-secondary">Close</button>
        </div>
      </div>
    `;

    this.modalBackdrop.querySelectorAll<HTMLElement>('[data-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.level);
        this.closeModal();
        this.cb.onSelectLevel(id);
      });
    });
    this.modalBackdrop.querySelector('#btn-close-levels')?.addEventListener('click', () => {
      this.closeModal();
      this.cb.onDismissModal();
    });
  }

  closeModal(): void {
    this.activeModal = 'none';
    this.modalBackdrop.classList.add('hidden');
    this.modalBackdrop.innerHTML = '';
  }

  isModalOpen(): boolean {
    return this.activeModal !== 'none';
  }

  showToast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.remove('hidden');
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 2600);
  }
}
