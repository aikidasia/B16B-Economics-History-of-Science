import {
  ACTION_CARDS,
  ARBITRATION_CASES,
  CONCEPTS,
  MILESTONE_TARGET,
  NEIGHBORS,
} from '../data/content';
import { GameManager } from '../state/GameManager';
import { ConceptId, GameStateSnapshot } from '../types';

export class HudController {
  private root: HTMLElement;
  private manager: GameManager;
  private sceneReady = false;

  constructor(root: HTMLElement, manager: GameManager) {
    this.root = root;
    this.manager = manager;
    this.manager.on('state', (snap: GameStateSnapshot) => this.render(snap));
  }

  public setSceneReady(ready: boolean): void {
    this.sceneReady = ready;
    this.render(this.manager.getSnapshot());
  }

  public render(snap: GameStateSnapshot): void {
    if (snap.screen === 'title') {
      this.renderTitle(snap);
      return;
    }

    if (snap.screen === 'gameover') {
      this.renderGameOver(snap);
      return;
    }

    const tutorialStep = snap.tutorialActive ? this.manager.getTutorialStep() : null;
    const hasDispute = snap.provinces.some((p) => p.hasBorderDispute);
    const domesticCount = snap.routes.filter((r) => r.status === 'domestic').length;

    let selectionPrompt = '';
    if (snap.selectedCardId === 'domestic_rail') {
      selectionPrompt = 'Tap any dashed red Export Rail or dotted blueprint line on the map to build Domestic Rail.';
    } else if (snap.selectedCardId === 'build_university') {
      selectionPrompt = 'Tap any Province circle on the map to build a Public University.';
    } else if (snap.selectedCardId === 'build_clinic') {
      selectionPrompt = 'Tap any Province circle on the map to build a Health Clinic.';
    } else if (snap.selectedCardId === 'fund_archive') {
      selectionPrompt = 'Tap any Province circle on the map to fund a National Archive & Museum.';
    }

    const cardsHtml = ACTION_CARDS.map((card) => {
      const canAfford =
        snap.treasury >= card.treasuryCost && snap.diplomacy >= card.diplomacyCost;
      const disabled =
        !canAfford ||
        (card.id === 'bilateral_barter' && snap.barterUsedThisTurn) ||
        (card.id === 'regional_arbitration' && !hasDispute);
      const selected = snap.selectedCardId === card.id;
      const highlight =
        tutorialStep?.highlightCardId === card.id && !selected;

      return `
        <button
          class="action-card ${selected ? 'selected' : ''} ${highlight ? 'highlight-pulse' : ''}"
          data-action="card"
          data-card-id="${card.id}"
          ${disabled ? 'disabled' : ''}
        >
          <div class="card-title">${card.title}</div>
          <div class="card-effect">${card.shortEffect}</div>
          <div class="card-cost">${card.costLabel}</div>
        </button>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="hud-top">
        <div class="hud-bar ${snap.isBandungYear ? 'bandung-glow' : ''}">
          <div class="hud-era">
            <span class="year-badge">${snap.year}</span>
            <div class="era-text">
              <span class="era-name">${snap.eraLabel}</span>
              <span class="era-turn">Turn ${snap.turn + 1} / ${snap.maxTurns} • Domestic Rail ${domesticCount}/6</span>
            </div>
          </div>

          <div class="hud-resources">
            <span class="res-pill" title="National Treasury Funds">Treasury <strong>${snap.treasury}</strong></span>
            <span class="res-pill" title="Diplomatic Capital">Diplomacy <strong>${snap.diplomacy}</strong></span>
            <span class="res-pill ${snap.civicBondsTurns > 0 ? 'bonded' : ''}" title="Doctors, Teachers & Engineers">
              Skilled Corps <strong>${snap.skilledCorps}</strong>${snap.civicBondsTurns > 0 ? ` (Bonded ${snap.civicBondsTurns}t)` : ''}
            </span>
          </div>

          <div class="hud-controls">
            <button class="btn btn-ghost btn-icon" data-action="glossary" title="Accessible K-12 History Glossary">Glossary</button>
            <button class="btn btn-ghost btn-icon" data-action="mute" title="Toggle Audio">${snap.muted ? 'Unmute' : 'Audio'}</button>
          </div>
        </div>

        <div class="milestone-strip">
          ${this.renderMilestone('Education', snap.education, 'edu')}
          ${this.renderMilestone('Health', snap.health, 'health')}
          ${this.renderMilestone('Culture', snap.culture, 'culture')}
          ${this.renderMilestone('Sovereignty', snap.sovereignty, 'sov')}
        </div>

        ${
          tutorialStep
            ? `
          <div class="guide-banner">
            <div class="guide-copy">
              <span class="guide-tag">${tutorialStep.tag}</span>
              ${tutorialStep.instruction}
            </div>
            <div class="guide-actions">
              <button class="btn btn-ghost" style="min-height:36px;padding:4px 10px;font-size:12.5px;" data-action="skip-tutorial">Skip</button>
            </div>
          </div>
        `
            : ''
        }
      </div>

      <div class="hud-bottom">
        ${snap.toast && !selectionPrompt ? `<div class="toast-banner">${snap.toast}</div>` : ''}
        ${
          selectionPrompt
            ? `
          <div class="selection-hint">
            <span>${selectionPrompt}</span>
            <button class="btn btn-ghost" style="min-height:32px;padding:2px 10px;font-size:12px;" data-action="cancel-card">Cancel</button>
          </div>
        `
            : ''
        }

        <div class="dock-row">
          <div class="action-cards">${cardsHtml}</div>
          <button class="btn advance-btn ${tutorialStep && tutorialStep.index === 3 ? 'highlight-pulse' : ''}" data-action="advance">
            <span>${snap.turn >= snap.maxTurns - 1 ? 'Finish 1975' : 'Advance Year →'}</span>
            <span class="adv-sub">${snap.turn >= snap.maxTurns - 1 ? 'Final Report' : 'Collect Income'}</span>
          </button>
        </div>
      </div>

      ${this.renderModal(snap)}
    `;

    this.bindHandlers(snap);
  }

  private renderMilestone(label: string, value: number, cls: string): string {
    const reached = value >= MILESTONE_TARGET;
    return `
      <div class="ms-card ${reached ? 'reached' : ''}">
        <div class="ms-head">
          <span>${label}${reached ? ' ✓' : ''}</span>
          <span>${value} / ${MILESTONE_TARGET}</span>
        </div>
        <div class="ms-track">
          <div class="ms-fill ${cls}" style="width: ${value}%"></div>
          <div class="ms-target-tick" title="Target: 75"></div>
        </div>
      </div>
    `;
  }

  private renderTitle(_snap: GameStateSnapshot): void {
    const canContinue = this.manager.canContinueSavedRun();
    const best = this.manager.getBestScore();
    this.root.innerHTML = `
      <div class="title-overlay">
        <div class="title-plaque">
          <img class="title-seal" src="assets/sprites/token_diplomat_seal.png" alt="Bandung Diplomatic Seal" />
          <div class="title-eyebrow">World History • 1945–1975</div>
          <h1 class="title-heading">Bandung Treaty Table</h1>
          <p class="title-subtitle">
            Step into the role of a post-colonial diplomat in Asia &amp; Africa. Redesign colonial export railways, invest in universities, clinics, and national archives, and champion Non-Alignment at the 1955 Bandung Conference.
          </p>
          <div class="title-pillars">
            <div class="title-pillar">
              <strong>Domestic Infrastructure</strong>
              Convert colonial export rail into thriving domestic networks.
            </div>
            <div class="title-pillar">
              <strong>Public Education &amp; Health</strong>
              Build universities, clinics, and retain talent with Civic Service Bonds.
            </div>
            <div class="title-pillar">
              <strong>1955 Bandung Diplomacy</strong>
              Navigate Cold War pressures and resolve borders via Regional Arbitration.
            </div>
            <div class="title-pillar">
              <strong>Barter &amp; Cultural Identity</strong>
              Conduct bilateral barter trade and fund National Archives &amp; Museums.
            </div>
          </div>
          <div class="title-actions">
            <button class="btn btn-primary" data-action="start-new" ${this.sceneReady ? '' : 'disabled'}>
              ${this.sceneReady ? 'Begin Treaty Session' : 'Preparing Atlas…'}
            </button>
            ${
              canContinue
                ? `<button class="btn btn-secondary" data-action="continue-run" ${this.sceneReady ? '' : 'disabled'}>Continue Session</button>`
                : ''
            }
          </div>
          ${
            best > 0
              ? `<p style="margin:12px 0 0;font-size:13px;color:var(--ink-muted);">Best Diplomatic Legacy Score: <strong>${best}</strong></p>`
              : ''
          }
        </div>
      </div>
    `;
    this.bindHandlers(_snap);
  }

  private renderGameOver(snap: GameStateSnapshot): void {
    const badge =
      snap.outcome === 'renaissance'
        ? '★ Non-Aligned Renaissance ★'
        : snap.outcome === 'independent'
          ? 'Independent Republic'
          : 'Historical Reflection';
    this.root.innerHTML = `
      <div class="title-overlay">
        <div class="title-plaque">
          <img class="title-seal" src="assets/sprites/token_diplomat_seal.png" alt="Bandung Diplomatic Seal" />
          <div class="title-eyebrow">${badge} • ${snap.year}</div>
          <h1 class="title-heading">1975 Diplomatic Legacy</h1>
          <p class="title-subtitle">${snap.outcomeSummary}</p>
          <div class="title-pillars">
            <div class="title-pillar"><strong>Education Milestone</strong>${snap.education} / ${MILESTONE_TARGET}</div>
            <div class="title-pillar"><strong>Health Milestone</strong>${snap.health} / ${MILESTONE_TARGET}</div>
            <div class="title-pillar"><strong>Cultural Identity</strong>${snap.culture} / ${MILESTONE_TARGET}</div>
            <div class="title-pillar"><strong>Sovereignty</strong>${snap.sovereignty} / ${MILESTONE_TARGET}</div>
          </div>
          <p style="margin:0 0 14px;font-size:16px;font-weight:700;color:var(--navy);">
            Final Legacy Score: ${snap.score}
          </p>
          <div class="title-actions">
            <button class="btn btn-primary" data-action="start-new">New 1945 Treaty Session</button>
          </div>
        </div>
      </div>
    `;
    this.bindHandlers(snap);
  }

  private renderModal(snap: GameStateSnapshot): string {
    const modal = snap.activeModal;
    if (!modal) return '';

    if (modal.kind === 'concept' && modal.conceptId) {
      const c = CONCEPTS[modal.conceptId];
      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-eyebrow">Concept Guide • Plain English</div>
            <h2 class="modal-title">${c.title}</h2>
            <div class="concept-box">
              <strong>What It Means</strong>
              ${c.plainDefinition}
            </div>
            <div class="concept-box history">
              <strong>Real-World History (1945–1975)</strong>
              ${c.realWorldHistory}
            </div>
            <div class="concept-box tip">
              <strong>On the Treaty Table</strong>
              ${c.tableTip}
            </div>
            <div class="modal-footer">
              <button class="btn btn-primary" data-action="dismiss-modal">Got It — Continue</button>
            </div>
          </div>
        </div>
      `;
    }

    if (modal.kind === 'event' && modal.event) {
      const ev = modal.event;
      const choicesHtml = ev.choices
        .map((ch, idx) => {
          const canAfford =
            (!ch.treasuryCost || snap.treasury >= ch.treasuryCost) &&
            (!ch.diplomacyCost || snap.diplomacy >= ch.diplomacyCost);
          return `
            <button class="choice-btn" data-action="event-choice" data-choice-idx="${idx}" ${canAfford ? '' : 'disabled'}>
              <div class="choice-title">${ch.title}</div>
              <div class="choice-desc">${ch.description}</div>
              <div class="choice-impact">${ch.impactLabel}</div>
            </button>
          `;
        })
        .join('');

      return `
        <div class="modal-backdrop">
          <div class="modal-card ${ev.isBandungSummit ? 'bandung-modal' : ''}">
            <div class="modal-eyebrow ${ev.isBandungSummit ? 'bandung' : ''}">${ev.eyebrow}</div>
            <h2 class="modal-title">${ev.title}</h2>
            <p class="modal-body">${ev.body}</p>
            <div class="choice-list">${choicesHtml}</div>
          </div>
        </div>
      `;
    }

    if (modal.kind === 'barter') {
      const selectedNeighbor =
        NEIGHBORS.find((n) => n.id === modal.neighborId) ?? NEIGHBORS[0];
      const tabsHtml = NEIGHBORS.map(
        (n) => `
          <button
            class="btn ${n.id === selectedNeighbor.id ? 'btn-secondary' : 'btn-ghost'}"
            style="min-height:38px;padding:6px 10px;font-size:13px;"
            data-action="barter-tab"
            data-neighbor-id="${n.id}"
          >${n.name}</button>
        `
      ).join('');

      const offersHtml = selectedNeighbor.offers
        .map((o) => {
          const canAfford = snap.diplomacy >= o.diplomacyCost;
          return `
            <button
              class="choice-btn"
              data-action="barter-offer"
              data-neighbor-id="${selectedNeighbor.id}"
              data-offer-id="${o.id}"
              ${canAfford ? '' : 'disabled'}
            >
              <div class="choice-title">${o.title}</div>
              <div class="choice-desc">${o.description}</div>
              <div class="choice-impact">Cost: ${o.diplomacyCost} Diplomacy • ${o.impactSummary}</div>
            </button>
          `;
        })
        .join('');

      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-eyebrow">South–South Cooperation • Bilateral Barter</div>
            <h2 class="modal-title">Bilateral Barter Trade Table</h2>
            <p class="modal-body">
              Swap domestic goods directly with a newly independent neighbor without foreign loans. Select a partner delegation:
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">${tabsHtml}</div>
            <div style="font-size:13px;color:var(--ink-muted);margin-bottom:6px;">
              <strong>${selectedNeighbor.name}</strong> (${selectedNeighbor.region}) — Known for: ${selectedNeighbor.exportGood}
            </div>
            <div class="choice-list">${offersHtml}</div>
            <div class="modal-footer">
              <button class="btn btn-ghost" data-action="dismiss-modal">Close</button>
            </div>
          </div>
        </div>
      `;
    }

    if (modal.kind === 'arbitration') {
      const canAfford = snap.diplomacy >= 15;
      const casesHtml = ARBITRATION_CASES.map(
        (c) => `
          <button class="choice-btn" data-action="arb-choice" data-choice-id="${c.id}" ${canAfford ? '' : 'disabled'}>
            <div class="choice-title">${c.title}</div>
            <div class="choice-desc">${c.description}</div>
            <div class="choice-impact">Cost: 15 Diplomacy • ${c.impactLabel}</div>
          </button>
        `
      ).join('');

      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-eyebrow">Peaceful Diplomacy • Regional Arbitration</div>
            <h2 class="modal-title">Northern Frontier Border Arbitration</h2>
            <p class="modal-body">
              Colonial mapmakers drew a straight line through farms and river villages in the Northern Frontier. Choose a peaceful regional arbitration accord:
            </p>
            <div class="choice-list">${casesHtml}</div>
            <div class="modal-footer">
              <button class="btn btn-ghost" data-action="dismiss-modal">Later</button>
            </div>
          </div>
        </div>
      `;
    }

    if (modal.kind === 'glossary') {
      const itemsHtml = (Object.keys(CONCEPTS) as ConceptId[])
        .map((id) => {
          const c = CONCEPTS[id];
          return `
            <div class="glossary-item">
              <h4>${c.title}</h4>
              <p><strong>Plain Meaning:</strong> ${c.plainDefinition}</p>
              <p style="color:var(--ink-muted);"><strong>History:</strong> ${c.realWorldHistory}</p>
            </div>
          `;
        })
        .join('');

      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-eyebrow">K–12 Historical Reference</div>
            <h2 class="modal-title">Decolonization &amp; Bandung Glossary</h2>
            <div class="glossary-grid">${itemsHtml}</div>
            <div class="modal-footer">
              <button class="btn btn-primary" data-action="dismiss-modal">Return to Table</button>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  private bindHandlers(snap: GameStateSnapshot): void {
    this.root.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = el.dataset.action;
        if (action === 'start-new') {
          this.manager.startNewGame(true);
        } else if (action === 'continue-run') {
          this.manager.continueSavedGame();
        } else if (action === 'card') {
          const cardId = el.dataset.cardId as any;
          if (cardId) this.manager.selectActionCard(cardId);
        } else if (action === 'advance') {
          this.manager.advanceTurn();
        } else if (action === 'cancel-card') {
          this.manager.cancelSelection();
        } else if (action === 'glossary') {
          this.manager.openGlossary();
        } else if (action === 'mute') {
          this.manager.toggleMute();
        } else if (action === 'skip-tutorial') {
          this.manager.skipTutorial();
        } else if (action === 'dismiss-modal') {
          this.manager.dismissModal();
        } else if (action === 'event-choice') {
          const idx = Number(el.dataset.choiceIdx);
          const ch = snap.activeModal?.event?.choices[idx];
          if (ch) this.manager.resolveEventChoice(ch);
        } else if (action === 'barter-tab') {
          const nid = el.dataset.neighborId;
          if (nid && snap.activeModal?.kind === 'barter') {
            snap.activeModal.neighborId = nid;
            this.render(snap);
          }
        } else if (action === 'barter-offer') {
          const nid = el.dataset.neighborId;
          const oid = el.dataset.offerId;
          if (nid && oid) this.manager.executeBarterOffer(nid, oid);
        } else if (action === 'arb-choice') {
          const cid = el.dataset.choiceId;
          if (cid) this.manager.executeArbitrationChoice(cid);
        }
      });
    });
  }
}
