import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { computePriceMetrics, generateVehicle, getToolCost } from './data/vehicles';
import { PlazaScene } from './scenes/PlazaScene';
import { GameStateSnapshot, SaveRecord, ToolKey, VehicleData } from './types';
import { OutcomeDisplay, OverlayUI } from './ui/OverlayUI';

const DEFAULT_SAVE: SaveRecord = {
  schemaVersion: 1,
  bestTrust: 25,
  bestFunds: 320,
  totalPeachesCertified: 0,
  totalLemonsBlocked: 0,
  victories: 0,
};

const EXPANSION_COST = 420;
const EXPANSION_TRUST_REQ = 55;

class AutoTrustApp {
  private game!: Phaser.Game;
  private scene!: PlazaScene;
  private audio = new GameAudio();
  private ui!: OverlayUI;
  private saveRecord: SaveRecord = { ...DEFAULT_SAVE };
  private seenConcepts = new Set<string>();

  private state: GameStateSnapshot = this.createInitialState();
  private currentVehicle: VehicleData | null = null;
  private currentOutcome: OutcomeDisplay | null = null;
  private paused = false;

  private createInitialState(): GameStateSnapshot {
    return {
      screen: 'title',
      day: 1,
      vehicleIndexInDay: 0,
      vehiclesPerDay: 3,
      marketTrust: 28,
      funds: 320,
      reputation: 50,
      score: 0,
      lives: 3,
      warrantyUnlocked: false,
      escrowUnlocked: false,
      expansionUnlocked: false,
      warrantyActive: false,
      escrowActive: false,
      peachesCertified: 0,
      lemonsBlocked: 0,
      lemonsCertifiedMistakes: 0,
      endlessMode: false,
      tutorialStep: 0,
      player: { x: 400, y: 360 },
    };
  }

  async boot(): Promise<void> {
    // Hydrate lifetime records in the background so Start button is clickable immediately
    void loadState<Partial<SaveRecord>>('auto_trust_records', DEFAULT_SAVE).then((loaded) => {
      this.saveRecord = {
        ...DEFAULT_SAVE,
        ...loaded,
        bestTrust: Number.isFinite(loaded?.bestTrust) ? Number(loaded.bestTrust) : DEFAULT_SAVE.bestTrust,
        bestFunds: Number.isFinite(loaded?.bestFunds) ? Number(loaded.bestFunds) : DEFAULT_SAVE.bestFunds,
        totalPeachesCertified: Number.isFinite(loaded?.totalPeachesCertified)
          ? Number(loaded.totalPeachesCertified)
          : 0,
        totalLemonsBlocked: Number.isFinite(loaded?.totalLemonsBlocked)
          ? Number(loaded.totalLemonsBlocked)
          : 0,
        victories: Number.isFinite(loaded?.victories) ? Number(loaded.victories) : 0,
      };
    });

    registerAutoSave(() => ({ auto_trust_records: this.saveRecord }), { intervalMs: 15000 });

    this.ui = new OverlayUI({
      onStartGame: () => this.startNewGame(),
      onInspectTool: (tool) => this.inspectTool(tool),
      onToggleWarranty: () => this.toggleWarranty(),
      onToggleEscrow: () => this.toggleEscrow(),
      onUnlockExpansion: () => this.unlockExpansion(),
      onDecide: (decision) => this.decideVehicle(decision),
      onNextVehicle: () => this.nextVehicle(),
      onTutorialNext: () => this.advanceTutorialManual(),
      onTutorialSkip: () => this.skipTutorial(),
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        return muted;
      },
      onRestart: () => this.startNewGame(),
      onContinueEndless: () => this.continueEndless(),
      onUiClick: () => this.audio.playSfx('ui_click'),
    });

    this.ui.setMuteLabel(this.audio.isMuted());

    this.scene = new PlazaScene();
    this.scene.setOnReady(() => {
      this.syncPlayerPos();
      this.renderAll();
    });

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-root',
      backgroundColor: '#2b1d13',
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    });

    // Handle WebGL context loss gracefully
    this.game.canvas?.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });

    // Expose deterministic window.game handle
    window.game = {
      state: this.state,
      sim: (seconds: number) => this.sim(seconds),
      pause: () => this.pause(),
      resume: () => this.resume(),
      startNewGame: () => this.startNewGame(),
      inspectTool: (tool: ToolKey) => this.inspectTool(tool),
      decideVehicle: (decision: 'certify' | 'reject') => this.decideVehicle(decision),
      nextVehicle: () => this.nextVehicle(),
    };

    this.renderAll();
  }

  private syncPlayerPos(): void {
    if (this.scene) {
      const pos = this.scene.getVehiclePosition();
      this.state.player.x = pos.x;
      this.state.player.y = pos.y;
    }
  }

  private triggerConceptOnce(conceptId: string): void {
    if (this.seenConcepts.has(conceptId)) return;
    this.seenConcepts.add(conceptId);
    this.ui.queueConceptPopup(conceptId);
  }

  startNewGame(): void {
    void this.audio.initAndUnlock();
    this.audio.playSfx('ui_click');

    this.seenConcepts.clear();
    Object.assign(this.state, this.createInitialState());
    this.state.screen = 'playing';
    this.currentOutcome = null;

    this.scene?.setExpansionUnlocked(false);
    this.spawnCurrentVehicle(false);

    // Explain Asymmetric Information right as the player enters Day 1
    this.triggerConceptOnce('asymmetric_info');
    this.renderAll();
  }

  private spawnCurrentVehicle(instant: boolean): void {
    this.currentVehicle = generateVehicle(
      this.state.day,
      this.state.vehicleIndexInDay,
      this.state.marketTrust,
      this.state.expansionUnlocked,
      this.state.escrowUnlocked
    );
    this.currentOutcome = null;
    this.scene?.showVehicle(this.currentVehicle.spriteKey, instant);
    if (!instant) {
      this.audio.playSfx('car_arrive', { volume: 0.65 });
    }
    this.syncPlayerPos();
  }

  inspectTool(tool: ToolKey): boolean {
    if (this.state.screen !== 'playing' || !this.currentVehicle || this.currentOutcome) {
      return false;
    }
    if (this.currentVehicle.revealed[tool]) return false;

    const cost = getToolCost(tool, this.currentVehicle.isHeavy);
    if (this.state.funds < cost) return false;

    this.state.funds -= cost;
    this.currentVehicle.revealed[tool] = true;

    const rating = this.currentVehicle.attributes[tool].rating;
    this.audio.playSfx('scan_beep');
    this.scene?.playInspectionEffect(tool, rating);

    // Tutorial progression hooks
    if (this.state.tutorialStep === 0 && tool === 'scanner') {
      this.state.tutorialStep = 1;
    } else if (this.state.tutorialStep === 1 && tool === 'history') {
      this.state.tutorialStep = 2;
    }

    this.renderAll();
    return true;
  }

  private toggleWarranty(): void {
    if (!this.state.warrantyUnlocked || this.currentOutcome) return;
    this.state.warrantyActive = !this.state.warrantyActive;
    this.audio.playSfx('ui_click');
    this.renderAll();
  }

  private toggleEscrow(): void {
    if (!this.state.escrowUnlocked || this.currentOutcome) return;
    this.state.escrowActive = !this.state.escrowActive;
    this.audio.playSfx('ui_click');
    this.renderAll();
  }

  private unlockExpansion(): void {
    if (
      this.state.expansionUnlocked ||
      this.currentOutcome ||
      this.state.funds < EXPANSION_COST ||
      this.state.marketTrust < EXPANSION_TRUST_REQ
    ) {
      return;
    }
    this.state.funds -= EXPANSION_COST;
    this.state.expansionUnlocked = true;
    this.state.marketTrust = Math.min(100, this.state.marketTrust + 6);
    this.state.score += 350;
    this.scene?.setExpansionUnlocked(true);
    this.audio.playSfx('unlock_fanfare');
    this.checkWinOrLoss();
    this.renderAll();
  }

  private advanceTutorialManual(): void {
    if (this.state.tutorialStep === 2) {
      this.state.tutorialStep = 3;
      this.audio.playSfx('ui_click');
      this.renderAll();
    }
  }

  private skipTutorial(): void {
    this.state.tutorialStep = -1;
    this.audio.playSfx('ui_click');
    this.renderAll();
  }

  decideVehicle(decision: 'certify' | 'reject'): void {
    if (this.state.screen !== 'playing' || !this.currentVehicle || this.currentOutcome) {
      return;
    }

    const v = this.currentVehicle;
    const warrantyOn = this.state.warrantyUnlocked && this.state.warrantyActive;
    const escrowOn = this.state.escrowUnlocked && this.state.escrowActive;
    const metrics = computePriceMetrics(v, this.state.marketTrust, warrantyOn, escrowOn);

    // Complete tutorial on first decision
    if (this.state.tutorialStep >= 0) {
      this.state.tutorialStep = -1;
    }

    this.audio.playSfx('stamp_thud');

    if (decision === 'certify') {
      if (v.isLemon) {
        // Certified a Lemon! Buyer backlash + direct refund penalty
        const refundPenalty = warrantyOn
          ? v.isHeavy
            ? 340
            : 260
          : v.isHeavy
          ? 210
          : 150;
        const trustDrop = warrantyOn ? 16 : 12;
        const repDrop = 14;

        this.state.funds -= refundPenalty;
        this.state.marketTrust = Math.max(0, this.state.marketTrust - trustDrop);
        this.state.reputation = Math.max(0, this.state.reputation - repDrop);
        this.state.lemonsCertifiedMistakes += 1;
        this.state.lives = Math.max(0, this.state.lives - 1);

        this.scene?.playStampAnimation('verified', true);
        this.audio.playSfx('lemon_buzz');

        this.currentOutcome = {
          isGood: false,
          headline: 'Buyer Backlash — Hidden Lemon!',
          body: warrantyOn
            ? `Oh no! ${v.name} had hidden flaws! Because you backed it with a Money-Back Warranty, you had to refund the angry buyer and lost market trust.`
            : `Ouch! ${v.name} broke down right after sale! Buyers feel tricked, lowering market trust and costing you a penalty.`,
          deltas: [
            { label: `-$${refundPenalty} Refund`, positive: false },
            { label: `-${trustDrop}% Trust`, positive: false },
            { label: `-${repDrop} Rep`, positive: false },
          ],
        };
      } else if (v.hasMoralHazardTrap && !escrowOn) {
        // Seller pulled a post-inspection part swap (Moral Hazard!)
        const penalty = 110;
        const trustDrop = 8;
        this.state.funds -= penalty;
        this.state.marketTrust = Math.max(0, this.state.marketTrust - trustDrop);
        this.state.reputation = Math.max(0, this.state.reputation - 8);

        this.scene?.playStampAnimation('verified', true);
        this.audio.playSfx('lemon_buzz');

        this.currentOutcome = {
          isGood: false,
          headline: 'Moral Hazard! Post-Deal Swap',
          body: `The car passed inspection, but without Escrow Hold, ${v.sellerName} swapped out the new tires before delivery! Turn on Escrow Hold to prevent seller shortcuts.`,
          deltas: [
            { label: `-$${penalty} Dispute`, positive: false },
            { label: `-${trustDrop}% Trust`, positive: false },
          ],
        };
      } else {
        // Certified a genuine Peach!
        const trustGain = (v.isHeavy ? 12 : 9) + (warrantyOn ? 4 : 0) + (escrowOn ? 3 : 0);
        const repGain = v.isHeavy ? 10 : 7;

        this.state.funds += metrics.certFeeTotal;
        this.state.marketTrust = Math.min(100, this.state.marketTrust + trustGain);
        this.state.reputation = Math.min(100, this.state.reputation + repGain);
        this.state.peachesCertified += 1;
        this.state.score += metrics.certFeeTotal + trustGain * 15;

        this.scene?.playStampAnimation('verified', false);
        this.audio.playSfx('verify_chime');
        this.audio.playSfx('coin_clink', { volume: 0.55 });

        const escrowNote =
          v.hasMoralHazardTrap && escrowOn
            ? ' Escrow Hold also prevented a sneaky post-deal part swap!'
            : '';

        this.currentOutcome = {
          isGood: true,
          headline: 'Verified Seal Approved!',
          body: `${v.name} sold at the higher verified price ($${metrics.verifiedPrice.toLocaleString()})! Buyers trust your seal, bringing more good cars back to the plaza.${escrowNote}`,
          deltas: [
            { label: `+$${metrics.certFeeTotal} Fee`, positive: true },
            { label: `+${trustGain}% Trust`, positive: true },
            { label: `+${repGain} Rep`, positive: true },
          ],
        };

        this.triggerConceptOnce('quality_signaling');
      }
    } else {
      // Decision: REJECT LEMON
      if (v.isLemon) {
        const bounty = v.isHeavy ? 90 : 65;
        const trustGain = 5;
        const repGain = 6;

        this.state.funds += bounty;
        this.state.marketTrust = Math.min(100, this.state.marketTrust + trustGain);
        this.state.reputation = Math.min(100, this.state.reputation + repGain);
        this.state.lemonsBlocked += 1;
        this.state.score += 120;

        this.scene?.playStampAnimation('rejected', false);
        this.audio.playSfx('verify_chime', { rate: 1.08 });

        this.currentOutcome = {
          isGood: true,
          headline: 'Lemon Blocked — Buyers Protected!',
          body: `Sharp eyes! You stopped ${v.name} from fooling a buyer. The plaza's buyer-protection fund rewarded your honest inspection!`,
          deltas: [
            { label: `+$${bounty} Bounty`, positive: true },
            { label: `+${trustGain}% Trust`, positive: true },
            { label: `+${repGain} Rep`, positive: true },
          ],
        };

        this.triggerConceptOnce('adverse_selection');
      } else {
        // Mistakenly rejected a healthy Peach
        const trustDrop = 4;
        const repDrop = 5;
        this.state.marketTrust = Math.max(0, this.state.marketTrust - trustDrop);
        this.state.reputation = Math.max(0, this.state.reputation - repDrop);

        this.scene?.playStampAnimation('rejected', true);
        this.audio.playSfx('lemon_buzz', { volume: 0.55 });

        this.currentOutcome = {
          isGood: false,
          headline: 'Oops — That Was a Healthy Peach!',
          body: `${v.name} had no critical flaws! Turning away good cars discourages honest sellers from visiting your plaza.`,
          deltas: [
            { label: `-${trustDrop}% Trust`, positive: false },
            { label: `-${repDrop} Rep`, positive: false },
          ],
        };
      }
    }

    this.persistRecords();
    this.checkWinOrLoss();
    this.renderAll();
  }

  nextVehicle(): void {
    if (this.state.screen !== 'playing' || !this.currentOutcome) return;
    this.audio.playSfx('ui_click');

    this.state.vehicleIndexInDay += 1;
    if (this.state.vehicleIndexInDay >= this.state.vehiclesPerDay) {
      this.state.day += 1;
      this.state.vehicleIndexInDay = 0;

      // Unlock Money-Back Warranty on Day 2
      if (this.state.day >= 2 && !this.state.warrantyUnlocked) {
        this.state.warrantyUnlocked = true;
        this.state.warrantyActive = true;
        this.audio.playSfx('unlock_fanfare');
        this.triggerConceptOnce('warranty');
      }

      // Unlock Escrow Protection on Day 3
      if (this.state.day >= 3 && !this.state.escrowUnlocked) {
        this.state.escrowUnlocked = true;
        this.state.escrowActive = true;
        this.audio.playSfx('unlock_fanfare');
        this.triggerConceptOnce('escrow_moral_hazard');
      }
    }

    // Notify about Heavy Machinery Expansion Bay when player crosses 55% trust
    if (
      !this.state.expansionUnlocked &&
      this.state.day >= 2 &&
      this.state.marketTrust >= EXPANSION_TRUST_REQ
    ) {
      this.triggerConceptOnce('expansion_bay');
    }

    this.spawnCurrentVehicle(false);
    this.renderAll();
  }

  private checkWinOrLoss(): void {
    if (this.state.screen !== 'playing') return;

    if (this.state.funds < 0 || this.state.marketTrust <= 0) {
      this.state.screen = 'gameover';
      this.audio.playSfx('lemon_buzz');
      return;
    }

    if (!this.state.endlessMode && this.state.marketTrust >= 100) {
      this.state.screen = 'victory';
      this.saveRecord.victories += 1;
      this.persistRecords();
      this.audio.playSfx('unlock_fanfare');
    }
  }

  private continueEndless(): void {
    this.audio.playSfx('ui_click');
    this.state.endlessMode = true;
    this.state.screen = 'playing';
    this.renderAll();
  }

  private persistRecords(): void {
    this.saveRecord.bestTrust = Math.max(this.saveRecord.bestTrust, Math.round(this.state.marketTrust));
    this.saveRecord.bestFunds = Math.max(this.saveRecord.bestFunds, Math.round(this.state.funds));
    this.saveRecord.totalPeachesCertified = Math.max(
      this.saveRecord.totalPeachesCertified,
      this.state.peachesCertified
    );
    this.saveRecord.totalLemonsBlocked = Math.max(
      this.saveRecord.totalLemonsBlocked,
      this.state.lemonsBlocked
    );
    void saveState('auto_trust_records', this.saveRecord);
  }

  private renderAll(): void {
    this.ui.render(this.state, this.currentVehicle, this.currentOutcome);
  }

  sim(seconds: number): void {
    if (this.paused || !this.game) return;
    const stepMs = 16.666;
    const steps = Math.max(1, Math.round((seconds * 1000) / stepMs));
    for (let i = 0; i < steps; i++) {
      this.scene?.update(performance.now(), stepMs);
    }
  }

  pause(): void {
    this.paused = true;
    this.scene?.scene.pause();
  }

  resume(): void {
    this.paused = false;
    this.scene?.scene.resume();
  }
}

const app = new AutoTrustApp();
void app.boot();
