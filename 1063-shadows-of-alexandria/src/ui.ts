import { gameAudio } from './audio';
import { BADGES, CHAPTER_META, CONCEPTS, TUTORIAL_STEPS } from './content';
import { gameState } from './state';
import { BadgeId, ChapterId, ConceptCard } from './types';

class UIController {
  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private startBtn = document.getElementById('btn-start') as HTMLButtonElement;
  private hudBar = document.getElementById('hud-bar') as HTMLDivElement;
  private hudChapterTitle = document.getElementById('hud-chapter-title') as HTMLSpanElement;
  private bottomDock = document.getElementById('bottom-dock') as HTMLDivElement;
  private dockPanel = document.getElementById('dock-panel') as HTMLDivElement;
  private modalBackdrop = document.getElementById('modal-backdrop') as HTMLDivElement;
  private modalContent = document.getElementById('modal-content') as HTMLDivElement;
  private toastEl = document.getElementById('toast') as HTMLDivElement;
  private mapBtn = document.getElementById('btn-map') as HTMLButtonElement;
  private helpBtn = document.getElementById('btn-help') as HTMLButtonElement;
  private muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;

  private toastTimer: number | null = null;
  private onNavigateChapter: ((chapter: ChapterId) => void) | null = null;
  private onStartGame: (() => void) | null = null;
  private modalCloseCallback: (() => void) | null = null;

  constructor() {
    this.startBtn.addEventListener('click', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.play('click');
      this.onStartGame?.();
    });

    this.mapBtn.addEventListener('click', () => {
      gameAudio.play('click');
      this.openChapterMap();
    });

    this.helpBtn.addEventListener('click', () => {
      gameAudio.play('click');
      this.openCurrentChapterConcept();
    });

    this.muteBtn.addEventListener('click', () => {
      gameAudio.unlockAndStartBgm();
      const muted = gameAudio.toggleMute();
      this.updateMuteIcon(muted);
      if (!muted) gameAudio.play('click');
    });

    gameState.on('change', () => this.syncHud());
    gameState.on('chapter', (ch: ChapterId) => {
      this.hudChapterTitle.textContent = CHAPTER_META[ch].title;
    });
    gameState.on('badge', (badgeId: BadgeId) => {
      const info = BADGES.find((b) => b.id === badgeId);
      if (info) {
        this.showToast(`Scholar Badge Earned: ${info.icon} ${info.name}!`);
      }
    });

    this.updateMuteIcon(gameAudio.isMuted());
  }

  bindCallbacks(opts: { onStart: () => void; onNavigateChapter: (chapter: ChapterId) => void }): void {
    this.onStartGame = opts.onStart;
    this.onNavigateChapter = opts.onNavigateChapter;
  }

  setReady(): void {
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'Begin Expedition';
  }

  hideTitle(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.bottomDock.classList.remove('hidden');
    this.syncHud();
  }

  showTitle(): void {
    this.closeModal();
    this.titleOverlay.classList.remove('hidden');
    this.hudBar.classList.add('hidden');
    this.bottomDock.classList.add('hidden');
  }

  syncHud(): void {
    const ch = gameState.data.currentChapter;
    this.hudChapterTitle.textContent = CHAPTER_META[ch].title;
    for (const b of BADGES) {
      const el = document.getElementById(`badge-${b.id}`);
      if (el) {
        el.classList.toggle('earned', Boolean(gameState.data.badges[b.id]));
      }
    }
    this.updateMuteIcon(gameAudio.isMuted());
  }

  private updateMuteIcon(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute Sound' : 'Mute Sound');
  }

  setDockContent(html: string): void {
    this.dockPanel.innerHTML = html;
    this.bottomDock.classList.toggle('hidden', html.trim().length === 0 || gameState.screen === 'title' || this.isModalOpen());
  }

  getDockElement(): HTMLDivElement {
    return this.dockPanel;
  }

  showToast(message: string, durationMs = 2800): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('visible');
      this.toastTimer = null;
    }, durationMs);
  }

  isModalOpen(): boolean {
    return !this.modalBackdrop.classList.contains('hidden');
  }

  closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
    this.modalContent.innerHTML = '';
    if (gameState.screen !== 'title') {
      this.hudBar.classList.remove('hidden');
      this.bottomDock.classList.toggle('hidden', this.dockPanel.innerHTML.trim().length === 0);
    }
    const cb = this.modalCloseCallback;
    this.modalCloseCallback = null;
    cb?.();
  }

  private openModal(html: string, onClose?: () => void): void {
    this.modalCloseCallback = onClose ?? null;
    this.modalContent.innerHTML = html;
    this.hudBar.classList.add('hidden');
    this.bottomDock.classList.add('hidden');
    this.modalBackdrop.classList.remove('hidden');
  }

  /** Interactive 3-step Introductory Tutorial */
  openTutorial(onFinish: () => void): void {
    let stepIndex = 0;

    const renderStep = () => {
      const step = TUTORIAL_STEPS[stepIndex];
      const dots = TUTORIAL_STEPS.map(
        (_, i) => `<span class="step-dot ${i === stepIndex ? 'active' : ''}"></span>`
      ).join('');
      const isLast = stepIndex === TUTORIAL_STEPS.length - 1;

      this.openModal(
        `
        <div class="modal-header">
          <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Natural Philosopher" />
          <div>
            <div class="modal-tag">${step.tag} (${stepIndex + 1}/${TUTORIAL_STEPS.length})</div>
            <h2 class="modal-title">${step.title}</h2>
          </div>
        </div>
        <div class="modal-body">
          <p>${step.body}</p>
          <div class="vocab-box"><strong>Tip:</strong> ${step.tip}</div>
        </div>
        <div class="modal-footer">
          <button id="tut-skip" class="btn btn-compact" type="button">Skip</button>
          <div class="step-dots">${dots}</div>
          <button id="tut-next" class="btn btn-primary" type="button">${isLast ? 'Start Chapter 1' : 'Next →'}</button>
        </div>
      `
      );

      document.getElementById('tut-skip')?.addEventListener('click', () => {
        gameAudio.play('click');
        gameState.markTutorialSeen();
        this.closeModal();
        onFinish();
      });

      document.getElementById('tut-next')?.addEventListener('click', () => {
        gameAudio.play('click');
        if (isLast) {
          gameState.markTutorialSeen();
          this.closeModal();
          onFinish();
        } else {
          stepIndex++;
          renderStep();
        }
      });
    };

    renderStep();
  }

  /** Auto-triggered Concept Pop-up Dialogue */
  showConceptIfUnseen(conceptId: string, onClose?: () => void): boolean {
    if (gameState.hasSeenConcept(conceptId)) {
      onClose?.();
      return false;
    }
    gameState.markConceptSeen(conceptId);
    this.openConceptCard(CONCEPTS[conceptId], onClose);
    return true;
  }

  openConceptCard(concept: ConceptCard, onClose?: () => void): void {
    if (!concept) {
      onClose?.();
      return;
    }
    const paragraphs = concept.body.map((p) => `<p>${p}</p>`).join('');
    this.openModal(
      `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Natural Philosopher" />
        <div>
          <div class="modal-tag">${concept.tag}</div>
          <h2 class="modal-title">${concept.title}</h2>
        </div>
      </div>
      <div class="modal-body">
        ${paragraphs}
        <div class="vocab-box"><strong>Word to Know — ${concept.vocabTerm}:</strong> ${concept.vocabDef}</div>
        <div class="real-world-box"><strong>Real-World Connection:</strong> ${concept.realWorld}</div>
      </div>
      <div class="modal-footer">
        <span></span>
        <button id="concept-ok" class="btn btn-primary" type="button">Got It! Continue</button>
      </div>
    `,
      onClose
    );

    document.getElementById('concept-ok')?.addEventListener('click', () => {
      gameAudio.play('click');
      this.closeModal();
    });
  }

  openCurrentChapterConcept(): void {
    const ch = gameState.data.currentChapter;
    const id =
      ch === 'chapter1'
        ? 'shadow_angles'
        : ch === 'chapter2'
          ? 'buoyancy_displacement'
          : 'library_classification';
    this.openConceptCard(CONCEPTS[id]);
  }

  /** Chapter 1: Step-by-Step Circumference Geometry Wizard */
  openCircumferenceWizard(onComplete: () => void): void {
    let step = 1;
    let feedbackHtml = '';

    const render = () => {
      if (step === 1) {
        this.openModal(`
          <div class="modal-header">
            <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Scholar" />
            <div>
              <div class="modal-tag">Geometry Proof Wizard • Step 1 of 2</div>
              <h2 class="modal-title">Divide the Full 360° Circle</h2>
            </div>
          </div>
          <div class="modal-body">
            <div class="wedge-svg-wrap">
              <svg width="144" height="144" viewBox="0 0 144 144" aria-label="7.2 degree slice of a 360 degree circle">
                <circle cx="72" cy="72" r="62" fill="#e9f3f8" stroke="#22668d" stroke-width="3"/>
                <path d="M72 72 L72 10 A62 62 0 0 1 80 10.5 Z" fill="#cf5d40" stroke="#7d2c19" stroke-width="2"/>
                <circle cx="72" cy="72" r="4" fill="#2c2117"/>
                <text x="86" y="28" font-size="12" font-weight="bold" fill="#8f3520">7.2°</text>
                <text x="42" y="122" font-size="12" fill="#184a68">360° Earth</text>
              </svg>
            </div>
            <p>Great measurement! Alexandria's noon shadow angle is <strong>7.2°</strong>, while Syene's well has a <strong>0°</strong> shadow.</p>
            <p>How many <strong>7.2°</strong> slices fit into a full <strong>360°</strong> circle? (Calculate <strong>360 ÷ 7.2</strong>)</p>
            <div class="choice-grid">
              <button class="choice-btn" data-val="25" type="button">A) 25 slices (1/25 of Earth)</button>
              <button class="choice-btn" data-val="50" type="button">B) 50 slices (1/50 of Earth)</button>
              <button class="choice-btn" data-val="100" type="button">C) 100 slices (1/100 of Earth)</button>
            </div>
            ${feedbackHtml}
          </div>
        `);

        this.modalContent.querySelectorAll<HTMLButtonElement>('.choice-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const val = Number(btn.dataset.val);
            if (val === 50) {
              gameAudio.play('chime');
              step = 2;
              feedbackHtml = '';
              render();
            } else {
              gameAudio.play('wrong');
              feedbackHtml = `<div class="feedback-banner hint">Not quite! Hint: 7.2 × 10 = 72. How many 72s fit inside 360? (72 × 5 = 360!)</div>`;
              render();
            }
          });
        });
      } else if (step === 2) {
        this.openModal(`
          <div class="modal-header">
            <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Scholar" />
            <div>
              <div class="modal-tag">Geometry Proof Wizard • Step 2 of 2</div>
              <h2 class="modal-title">Multiply by the Walked Distance</h2>
            </div>
          </div>
          <div class="modal-body">
            <p><strong>Spot on!</strong> 360° ÷ 7.2° = <strong>50 slices</strong>. The road between Syene and Alexandria is exactly 1/50th of the way around Earth.</p>
            <p>Royal pacers walked the distance and measured <strong>5,000 stadia</strong>. Multiply <strong>50 × 5,000 stadia</strong> to find Earth's total circumference!</p>
            <div class="choice-grid">
              <button class="choice-btn" data-val="50000" type="button">A) 50,000 stadia</button>
              <button class="choice-btn" data-val="250000" type="button">B) 250,000 stadia</button>
              <button class="choice-btn" data-val="500000" type="button">C) 500,000 stadia</button>
            </div>
            ${feedbackHtml}
          </div>
        `);

        this.modalContent.querySelectorAll<HTMLButtonElement>('.choice-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const val = Number(btn.dataset.val);
            if (val === 250000) {
              gameAudio.play('badge');
              step = 3;
              onComplete();
              render();
            } else {
              gameAudio.play('wrong');
              feedbackHtml = `<div class="feedback-banner hint">Try again! Hint: 5 × 5 = 25, then keep all four zeros from 50 × 5,000!</div>`;
              render();
            }
          });
        });
      } else {
        this.openModal(`
          <div class="modal-header">
            <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Scholar" />
            <div>
              <div class="modal-tag">Scholar Badge Unlocked!</div>
              <h2 class="modal-title">☀ Earth Measurer</h2>
            </div>
          </div>
          <div class="modal-body">
            <div class="feedback-banner ok"><strong>250,000 stadia ≈ 40,000 km!</strong> Using only a sunny well, a stick's shadow, and walking paces, you measured Earth within 2% of its true size!</div>
            <div class="real-world-box"><strong>Real-World Connection:</strong> Eratosthenes' shadow geometry proved Earth is a measurable sphere over 1,700 years before Magellan's ships sailed around it.</div>
          </div>
          <div class="modal-footer">
            <button id="wiz-stay" class="btn" type="button">Keep Exploring</button>
            <button id="wiz-next" class="btn btn-primary" type="button">Chapter 2: Buoyancy Bath →</button>
          </div>
        `);

        document.getElementById('wiz-stay')?.addEventListener('click', () => {
          gameAudio.play('click');
          this.closeModal();
        });
        document.getElementById('wiz-next')?.addEventListener('click', () => {
          gameAudio.play('click');
          this.closeModal();
          this.onNavigateChapter?.('chapter2');
        });
      }
    };

    render();
  }

  /** Chapter 2: Archimedes' Crown Deduction Modal */
  openBuoyancyDeduction(onComplete: () => void): void {
    let solved = false;
    let feedbackHtml = '';

    const render = () => {
      if (!solved) {
        this.openModal(`
          <div class="modal-header">
            <img class="modal-portrait" src="assets/sprites/crown.png" alt="Golden Crown" />
            <div>
              <div class="modal-tag">Archimedes' Lab • Deduction</div>
              <h2 class="modal-title">Is the King's Crown Pure Gold?</h2>
            </div>
          </div>
          <div class="modal-body">
            <p>Both objects weigh the exact same <strong>1,000 grams</strong>:</p>
            <div class="vocab-box">
              • <strong>Pure Gold Bar:</strong> Water rose by <strong>+52 mL</strong> (small volume, high density)<br/>
              • <strong>Royal Crown:</strong> Water rose by <strong>+74 mL</strong> (larger volume, lower density)
            </div>
            <p>Since the crown pushed aside <strong>more water</strong> than an equal weight of pure gold, what did you prove?</p>
            <div class="choice-grid">
              <button class="choice-btn" data-ans="pure" type="button">A) The crown is 100% pure gold.</button>
              <button class="choice-btn" data-ans="mixed" type="button">B) The crown is mixed with a lighter, less dense metal like silver!</button>
              <button class="choice-btn" data-ans="water" type="button">C) Water became heavier inside Vessel B.</button>
            </div>
            ${feedbackHtml}
          </div>
          <div class="modal-footer">
            <button id="ded-back" class="btn" type="button">Back to Vessels</button>
            <span></span>
          </div>
        `);

        document.getElementById('ded-back')?.addEventListener('click', () => {
          gameAudio.play('click');
          this.closeModal();
        });

        this.modalContent.querySelectorAll<HTMLButtonElement>('.choice-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const ans = btn.dataset.ans;
            if (ans === 'mixed') {
              gameAudio.play('badge');
              solved = true;
              onComplete();
              render();
            } else if (ans === 'pure') {
              gameAudio.play('wrong');
              feedbackHtml = `<div class="feedback-banner hint">Not quite! If the crown were pure gold of the exact same weight (1,000 g), it would have the exact same volume and displace +52 mL.</div>`;
              render();
            } else {
              gameAudio.play('wrong');
              feedbackHtml = `<div class="feedback-banner hint">Both vessels hold identical water! The extra +22 mL came from the crown taking up more space.</div>`;
              render();
            }
          });
        });
      } else {
        this.openModal(`
          <div class="modal-header">
            <img class="modal-portrait" src="assets/sprites/crown.png" alt="Golden Crown" />
            <div>
              <div class="modal-tag">Scholar Badge Unlocked!</div>
              <h2 class="modal-title">♛ Crown Detective</h2>
            </div>
          </div>
          <div class="modal-body">
            <div class="feedback-banner ok"><strong>Eureka!</strong> Because silver is less dense than gold, mixing silver into the crown made it bulkier—so it displaced +74 mL of water instead of +52 mL!</div>
            <div class="real-world-box"><strong>Real-World Connection:</strong> Scientists and jewelers still use density (mass divided by volume) to test materials without scratching or melting them.</div>
          </div>
          <div class="modal-footer">
            <button id="ded-stay" class="btn" type="button">Keep Testing</button>
            <button id="ded-next" class="btn btn-primary" type="button">Chapter 3: Great Library →</button>
          </div>
        `);

        document.getElementById('ded-stay')?.addEventListener('click', () => {
          gameAudio.play('click');
          this.closeModal();
        });
        document.getElementById('ded-next')?.addEventListener('click', () => {
          gameAudio.play('click');
          this.closeModal();
          this.onNavigateChapter?.('chapter3');
        });
      }
    };

    render();
  }

  /** Chapter 3 Completion & Grand Folio */
  openLibraryComplete(): void {
    const allEarned = gameState.getBadgeCount() === BADGES.length;
    this.openModal(`
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/scroll_rolled.png" alt="Papyrus Scroll" />
        <div>
          <div class="modal-tag">Scholar Badge Unlocked!</div>
          <h2 class="modal-title">📜 Master Librarian</h2>
        </div>
      </div>
      <div class="modal-body">
        <div class="feedback-banner ok">
          <strong>All 6 Scrolls Cataloged!</strong> Every discovery in Astronomy, Physics, and Geography is now neatly indexed for future scholars of Alexandria.
        </div>
        ${
          allEarned
            ? `<p><strong>Grand Expedition Complete!</strong> You have earned all 3 Scholar Badges (${gameState.data.score} Scholar Points) and mastered ancient observation, geometry, buoyancy, and classification.</p>`
            : `<p>Open the <strong>Map</strong> anytime to revisit earlier labs and collect any remaining Scholar Badges!</p>`
        }
        <div class="real-world-box"><strong>Real-World Connection:</strong> Organizing evidence into clear categories lets scientists around the world verify experiments and build new discoveries.</div>
      </div>
      <div class="modal-footer">
        <button id="lib-map" class="btn" type="button">Open Expedition Map</button>
        <button id="lib-replay" class="btn btn-primary" type="button">Play Again</button>
      </div>
    `);

    document.getElementById('lib-map')?.addEventListener('click', () => {
      gameAudio.play('click');
      this.openChapterMap();
    });
    document.getElementById('lib-replay')?.addEventListener('click', () => {
      gameAudio.play('click');
      this.closeModal();
      this.onNavigateChapter?.('chapter1');
    });
  }

  /** Expedition Map / Chapter Selector */
  openChapterMap(): void {
    const chapters: ChapterId[] = ['chapter1', 'chapter2', 'chapter3'];
    const cards = chapters
      .map((ch) => {
        const meta = CHAPTER_META[ch];
        const badge = BADGES.find((b) => b.id === meta.badgeId)!;
        const earned = gameState.data.badges[meta.badgeId];
        const isCurrent = gameState.data.currentChapter === ch;
        return `
          <div class="chapter-card ${isCurrent ? 'active-ch' : ''}" data-chapter="${ch}">
            <div class="chapter-info">
              <h3>${meta.title}</h3>
              <p>${meta.subtitle}</p>
            </div>
            <span class="badge-chip ${earned ? 'earned' : ''}">${badge.icon} ${earned ? 'Earned' : 'Open'}</span>
          </div>
        `;
      })
      .join('');

    this.openModal(`
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/philosopher.png" alt="Expedition Map" />
        <div>
          <div class="modal-tag">Expedition Map • ${gameState.getBadgeCount()}/3 Badges • ${gameState.data.score} pts</div>
          <h2 class="modal-title">Syene &amp; Alexandria Labs</h2>
        </div>
      </div>
      <div class="modal-body">
        <p>Select any experiment below to explore or replay:</p>
        <div class="chapter-list">${cards}</div>
      </div>
      <div class="modal-footer">
        <button id="map-tutorial" class="btn btn-compact" type="button">Replay Tutorial</button>
        <button id="map-close" class="btn btn-primary" type="button">Resume</button>
      </div>
    `);

    this.modalContent.querySelectorAll<HTMLDivElement>('.chapter-card').forEach((card) => {
      card.addEventListener('click', () => {
        const ch = card.dataset.chapter as ChapterId;
        gameAudio.play('click');
        this.closeModal();
        this.onNavigateChapter?.(ch);
      });
    });

    document.getElementById('map-tutorial')?.addEventListener('click', () => {
      gameAudio.play('click');
      this.openTutorial(() => {});
    });

    document.getElementById('map-close')?.addEventListener('click', () => {
      gameAudio.play('click');
      this.closeModal();
    });
  }
}

export const ui = new UIController();
