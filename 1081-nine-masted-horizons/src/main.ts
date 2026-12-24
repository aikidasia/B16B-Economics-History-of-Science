import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { ChartScene, ChartSceneEvents } from './scenes/ChartScene';
import { HudController } from './ui/HudController';
import { getNeighbors, laneKey, PORTS, TRIBUTES, VOYAGES } from './data';
import { ConceptKey, GameState, PortId } from './types';
import { sound } from './audio';

const HIGH_SCORE_KEY = 'nine_masted_best_score';

function createInitialState(bestScore: number, muted: boolean): GameState {
  const v1 = VOYAGES[0];
  return {
    screen: 'title',
    voyage: 1,
    currentPort: 'liujiagang',
    sailing: false,
    silver: 180,
    prestige: 25,
    happiness: 75,
    frontier: 70,
    cargo: 4,
    maxCargo: 4,
    hull: 100,
    diplomacyBonus: 0,
    visitedThisVoyage: ['liujiagang'],
    tradedThisVoyage: [],
    collectedTributes: [],
    activeRebellions: v1.rebellionPort ? [v1.rebellionPort] : [],
    activeMonsoons: v1.monsoonLanes.map(([a, b]) => laneKey(a, b)),
    seenConcepts: [],
    tutorialActive: true,
    tutorialStep: 0,
    score: 25,
    bestScore,
    gameOverReason: '',
    muted,
  };
}

class NineMastedGame {
  private bus = new EventEmitter<ChartSceneEvents>();
  private state: GameState;
  private hud: HudController;
  private phaserGame: Phaser.Game;
  private chartScene: ChartScene | null = null;
  private pendingMonsoonDest: PortId | null = null;
  private paused = false;

  constructor() {
    this.state = createInitialState(0, sound.isMuted());

    this.hud = new HudController({
      onStartGame: () => this.startGame(),
      onTradeAtPort: (portId) => this.handleTrade(portId),
      onRepairHull: () => this.handleRepairHull(),
      onRestockCargo: () => this.handleRestockCargo(),
      onApplyBudget: (fleetSilver, frontierSilver, upgrade) =>
        this.handleApplyBudget(fleetSilver, frontierSilver, upgrade),
      onLevyTax: () => this.handleLevyTax(),
      onResolveRebellion: (portId, method) => this.handleResolveRebellion(portId, method),
      onMonsoonResult: (success) => this.handleMonsoonResult(success),
      onTutorialStep: (step) => this.handleTutorialStep(step),
      onToggleMute: () => this.handleToggleMute(),
      onRestart: () => this.restartGame(),
      onOpenCurrentPort: () => this.openCurrentPortModal(),
    });

    this.bus.on('scene-ready', () => {
      this.chartScene = this.phaserGame.scene.getScene('ChartScene') as ChartScene;
      this.chartScene.snapShipToPort(this.state.currentPort);
      this.syncAll();
    });

    this.bus.on('port-clicked', (portId) => this.handlePortClick(portId));
    this.bus.on('sail-arrived', (portId) => this.handleSailArrived(portId));

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-root',
      backgroundColor: '#F7F4EB',
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [ChartScene],
    };

    this.phaserGame = new Phaser.Game(config);
    this.phaserGame.scene.start('ChartScene', {
      bus: this.bus,
      getState: () => this.state,
    });

    this.exposeWindowHandle();
    this.hydrateStorage();
    sound.init();
  }

  private async hydrateStorage(): Promise<void> {
    const best = await loadState<number>(HIGH_SCORE_KEY, 0);
    if (Number.isFinite(best) && best > this.state.bestScore) {
      this.state.bestScore = best;
    }
    registerAutoSave(() => ({ [HIGH_SCORE_KEY]: this.state.bestScore }), { intervalMs: 15000 });
  }

  private computeScore(): number {
    return (
      this.state.prestige +
      this.state.collectedTributes.length * 30 +
      Math.max(0, this.state.voyage - 1) * 20 +
      Math.round((this.state.happiness + this.state.frontier) * 0.4)
    );
  }

  private syncAll(): void {
    this.state.score = this.computeScore();
    if (this.state.score > this.state.bestScore) {
      this.state.bestScore = this.state.score;
    }
    this.hud.sync(this.state);
    this.chartScene?.refreshMapVisuals();
    this.updateWindowHandleState();
  }

  private maybeShowConcept(key: ConceptKey, after?: () => void): boolean {
    if (this.state.seenConcepts.includes(key)) {
      after?.();
      return false;
    }
    this.state.seenConcepts.push(key);
    this.hud.showConceptModal(key, after);
    return true;
  }

  public startGame(): void {
    if (this.state.screen !== 'title') return;
    this.state.screen = 'playing';
    this.state.tutorialActive = true;
    this.state.tutorialStep = 0;
    this.syncAll();
    this.hud.showToast('Voyage I begins! Follow the briefing or click Champa to sail.');
  }

  public restartGame(): void {
    const best = this.state.bestScore;
    const muted = this.state.muted;
    this.state = createInitialState(best, muted);
    this.state.screen = 'playing';
    this.state.tutorialActive = false;
    this.pendingMonsoonDest = null;
    this.chartScene?.snapShipToPort('liujiagang');
    this.syncAll();
    this.hud.showToast('New Ming Treasure Fleet expedition launched!');
  }

  private handleTutorialStep(step: number | 'done'): void {
    if (step === 'done') {
      this.state.tutorialActive = false;
      this.hud.showToast('Click or tap Champa (southeast of Liujiagang) to set sail!');
    } else {
      this.state.tutorialStep = step;
    }
    this.syncAll();
  }

  private handleToggleMute(): void {
    this.state.muted = sound.toggleMute();
    this.syncAll();
  }

  private openCurrentPortModal(): void {
    if (this.state.screen !== 'playing' || this.state.sailing) return;
    this.hud.showPortModal(this.state, this.state.currentPort);
  }

  public handlePortClick(portId: PortId): void {
    if (this.state.screen !== 'playing' || this.state.sailing || this.hud.isModalOpen()) return;

    // Auto-dismiss tutorial if player actively clicks a port to sail
    if (this.state.tutorialActive) {
      this.state.tutorialActive = false;
    }

    if (portId === this.state.currentPort) {
      sound.playSfx('compass_click');
      this.openCurrentPortModal();
      return;
    }

    const neighbors = getNeighbors(this.state.currentPort, this.state.voyage);
    if (!neighbors.includes(portId)) {
      sound.playSfx('compass_click', 0.4);
      this.hud.showToast(`Chart a step-by-step route! Click a port connected by a dark blue lane.`);
      return;
    }

    // Check monsoon storm on this sea lane
    const lk = laneKey(this.state.currentPort, portId);
    if (this.state.activeMonsoons.includes(lk)) {
      this.pendingMonsoonDest = portId;
      this.maybeShowConcept('monsoon', () => {
        this.hud.showMonsoonMinigame(portId);
      });
      return;
    }

    this.beginSailingTo(portId);
  }

  private beginSailingTo(portId: PortId): void {
    const from = this.state.currentPort;
    this.state.sailing = true;
    sound.playSfx('sail_whoosh');
    this.chartScene?.startSailing(from, portId);
    this.syncAll();
  }

  private handleMonsoonResult(success: boolean): void {
    const dest = this.pendingMonsoonDest;
    this.pendingMonsoonDest = null;
    if (!dest) return;

    const lk = laneKey(this.state.currentPort, dest);
    this.state.activeMonsoons = this.state.activeMonsoons.filter((k) => k !== lk);

    if (success) {
      this.state.prestige += 8;
      this.hud.showToast('Star-chart aligned! Steered cleanly through the monsoon (+8 Prestige).');
    } else {
      this.state.hull = Math.max(0, this.state.hull - 20);
      this.state.cargo = Math.max(0, this.state.cargo - 1);
      this.hud.showToast('Monsoon battered the fleet! (-20% Hull, -1 Cargo)');
      if (this.checkDefeat()) return;
    }

    this.beginSailingTo(dest);
  }

  private handleSailArrived(portId: PortId): void {
    this.state.sailing = false;
    this.state.currentPort = portId;
    if (!this.state.visitedThisVoyage.includes(portId)) {
      this.state.visitedThisVoyage.push(portId);
    }

    // Small sailing hull wear
    this.state.hull = Math.max(0, this.state.hull - 4);
    if (this.checkDefeat()) return;

    this.syncAll();

    // Check if returning to Liujiagang with voyage target(s) completed
    const vDef = VOYAGES[this.state.voyage - 1];
    const allTargetsVisited = vDef.targetPorts.every((tp) => this.state.visitedThisVoyage.includes(tp));

    if (portId === 'liujiagang' && allTargetsVisited) {
      this.completeCurrentVoyage();
      return;
    }

    // Check if port has an active rebellion
    if (this.state.activeRebellions.includes(portId)) {
      sound.playSfx('rebellion_horn');
      this.maybeShowConcept('rebellion', () => {
        this.hud.showRebellionModal(this.state, portId);
      });
      return;
    }

    // Otherwise open port diplomacy modal (introducing tribute concept on first foreign port)
    if (portId !== 'liujiagang') {
      this.maybeShowConcept('tribute', () => {
        this.hud.showPortModal(this.state, portId);
      });
    } else {
      this.hud.showPortModal(this.state, portId);
    }
  }

  private handleTrade(portId: PortId): void {
    const port = PORTS[portId];
    if (this.state.tradedThisVoyage.includes(portId) || this.state.cargo < port.cargoCost) return;

    sound.playSfx('silver_clink');
    this.state.cargo -= port.cargoCost;
    this.state.prestige += port.prestigeReward + this.state.diplomacyBonus;
    this.state.silver += port.silverReward;
    this.state.tradedThisVoyage.push(portId);

    let msg = `Exchanged gifts at ${port.name}: +${port.prestigeReward + this.state.diplomacyBonus} Prestige, +${port.silverReward} Silver!`;

    if (port.tributeId && !this.state.collectedTributes.includes(port.tributeId)) {
      const trib = TRIBUTES[port.tributeId];
      this.state.collectedTributes.push(port.tributeId);
      this.state.prestige += trib.prestigeBonus;
      this.state.happiness = Math.min(100, this.state.happiness + trib.happinessBonus);
      sound.playSfx('seal_stamp');
      msg = `Acquired ${trib.name}! (+${trib.prestigeBonus} Prestige, +${trib.happinessBonus}% Happiness)`;
    }

    this.syncAll();
    this.hud.showPortModal(this.state, portId);
    this.hud.showToast(msg, 3200);
  }

  private handleRepairHull(): void {
    const cost = Math.max(10, Math.ceil((100 - this.state.hull) * 0.45));
    if (this.state.hull >= 100 || this.state.silver < cost) return;
    sound.playSfx('silver_clink');
    this.state.silver -= cost;
    this.state.hull = 100;
    this.syncAll();
    this.hud.showPortModal(this.state, this.state.currentPort);
    this.hud.showToast('Treasure fleet hull repaired to 100%!');
  }

  private handleRestockCargo(): void {
    const cost = Math.max(10, (this.state.maxCargo - this.state.cargo) * 10);
    if (this.state.cargo >= this.state.maxCargo || this.state.silver < cost) return;
    sound.playSfx('silver_clink');
    this.state.silver -= cost;
    this.state.cargo = this.state.maxCargo;
    this.syncAll();
    this.hud.showPortModal(this.state, this.state.currentPort);
    this.hud.showToast('Cargo hold refilled with Ming porcelain & silk!');
  }

  private handleResolveRebellion(portId: PortId, method: 'mediate' | 'wait' | 'reroute'): void {
    if (method === 'reroute') {
      this.hud.showToast(`Rerouting away from ${PORTS[portId].name}. Select another connected port.`);
      return;
    }

    if (method === 'mediate') {
      if (this.state.cargo < 1 || this.state.silver < 10) return;
      sound.playSfx('seal_stamp');
      this.state.cargo -= 1;
      this.state.silver -= 10;
      this.state.prestige += 12;
      this.state.activeRebellions = this.state.activeRebellions.filter((p) => p !== portId);
      this.hud.showToast(`Peace mediated at ${PORTS[portId].name}! (+12 Prestige)`);
    } else if (method === 'wait') {
      if (this.state.silver < 15) return;
      sound.playSfx('sail_whoosh');
      this.state.silver -= 15;
      this.state.frontier = Math.max(0, this.state.frontier - 5);
      this.state.activeRebellions = this.state.activeRebellions.filter((p) => p !== portId);
      this.hud.showToast(`Unrest subsided at ${PORTS[portId].name}. Harbor reopened.`);
      if (this.checkDefeat()) return;
    }

    this.syncAll();
    this.hud.showPortModal(this.state, portId);
  }

  private handleLevyTax(): void {
    const triggerTax = () => {
      sound.playSfx('silver_clink');
      this.state.silver += 75;
      this.state.happiness = Math.max(0, this.state.happiness - 18);
      this.syncAll();
      if (!this.checkDefeat()) {
        this.hud.showToast('Emergency Tax levied: +75 Silver, -18% Public Happiness.');
      }
    };

    if (!this.state.seenConcepts.includes('taxation')) {
      this.maybeShowConcept('taxation', triggerTax);
    } else {
      triggerTax();
    }
  }

  private completeCurrentVoyage(): void {
    // Check if Voyage 7 is finished!
    if (this.state.voyage >= 7) {
      this.state.screen = 'victory';
      this.state.score = this.computeScore() + 50;
      if (this.state.score > this.state.bestScore) {
        this.state.bestScore = this.state.score;
        saveState(HIGH_SCORE_KEY, this.state.bestScore);
      }
      this.syncAll();
      this.hud.showVictoryModal(this.state);
      return;
    }

    const nextVoyageNum = this.state.voyage + 1;
    const nextDef = VOYAGES[nextVoyageNum - 1];
    this.state.silver += nextDef.silverGrant;
    this.state.happiness = Math.min(100, this.state.happiness + 4);
    this.syncAll();

    const openBudget = () => {
      this.hud.showBudgetModal(this.state, nextVoyageNum);
    };

    if (this.state.frontier <= 40 && !this.state.seenConcepts.includes('frontier_crisis')) {
      this.maybeShowConcept('frontier_crisis', openBudget);
    } else {
      this.maybeShowConcept('budget', openBudget);
    }
  }

  private handleApplyBudget(
    fleetSilver: number,
    frontierSilver: number,
    upgrade: 'cargo' | 'diplomacy' | 'hull'
  ): void {
    const nextVoyageNum = this.state.voyage + 1;
    const nextDef = VOYAGES[nextVoyageNum - 1];

    this.state.silver = Math.max(0, this.state.silver - fleetSilver - frontierSilver);
    const frontierGain = Math.round(frontierSilver * 0.45);
    this.state.frontier = Math.min(100, Math.max(0, this.state.frontier - nextDef.frontierDrain + frontierGain));

    if (fleetSilver >= 35) {
      if (upgrade === 'cargo') {
        this.state.maxCargo += 1;
      } else if (upgrade === 'diplomacy') {
        this.state.diplomacyBonus += 5;
      } else if (upgrade === 'hull') {
        this.state.hull = 100;
      }
    }

    // Advance to next voyage
    this.state.voyage = nextVoyageNum;
    this.state.cargo = this.state.maxCargo;
    this.state.hull = Math.min(100, this.state.hull + 20);
    this.state.visitedThisVoyage = ['liujiagang'];
    this.state.tradedThisVoyage = [];
    this.state.activeMonsoons = nextDef.monsoonLanes.map(([a, b]) => laneKey(a, b));
    this.state.activeRebellions = nextDef.rebellionPort ? [nextDef.rebellionPort] : [];

    saveState(HIGH_SCORE_KEY, this.state.bestScore);
    this.syncAll();

    if (!this.checkDefeat()) {
      this.hud.showToast(`${nextDef.title} launched! Cargo hold refilled.`);
    }
  }

  private checkDefeat(): boolean {
    if (this.state.screen !== 'playing') return false;
    let reason = '';
    if (this.state.happiness <= 0) {
      reason =
        'Public Happiness collapsed to 0%. Heavy taxation and domestic strain forced the Ming Court to recall the Treasure Fleet.';
    } else if (this.state.frontier <= 0) {
      reason =
        'Northern-Frontier Defense collapsed to 0%. Urgent steppe border crises forced the empire to divert all silver away from the sea.';
    } else if (this.state.hull <= 0) {
      reason =
        'The nine-masted flagship suffered critical hull damage at sea and could not continue the expedition.';
    }

    if (reason) {
      this.state.screen = 'gameover';
      this.state.gameOverReason = reason;
      this.syncAll();
      this.hud.showGameOverModal(this.state);
      return true;
    }
    return false;
  }

  private exposeWindowHandle(): void {
    const self = this;
    window.game = {
      state: {
        screen: this.state.screen,
        score: this.state.score,
        lives: this.state.hull,
        voyage: this.state.voyage,
        silver: this.state.silver,
        prestige: this.state.prestige,
        happiness: this.state.happiness,
        frontier: this.state.frontier,
        hull: this.state.hull,
        cargo: this.state.cargo,
        currentPort: this.state.currentPort,
        sailing: this.state.sailing,
        player: { x: 0, y: 0, port: this.state.currentPort },
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.chartScene?.stepSimulation(dt);
        }
        self.updateWindowHandleState();
      },
      pause(): void {
        self.paused = true;
        self.phaserGame.scene.pause('ChartScene');
      },
      resume(): void {
        self.paused = false;
        self.phaserGame.scene.resume('ChartScene');
      },
      startGame(): void {
        self.startGame();
      },
      sailTo(portId: PortId): void {
        self.handlePortClick(portId);
      },
    };
  }

  private updateWindowHandleState(): void {
    if (!window.game) return;
    const pos = this.chartScene?.getShipPosition() ?? { x: 0, y: 0 };
    window.game.state.screen = this.state.screen === 'victory' ? 'gameover' : this.state.screen;
    window.game.state.actualScreen = this.state.screen;
    window.game.state.score = this.state.score;
    window.game.state.lives = this.state.hull;
    window.game.state.voyage = this.state.voyage;
    window.game.state.silver = this.state.silver;
    window.game.state.prestige = this.state.prestige;
    window.game.state.happiness = this.state.happiness;
    window.game.state.frontier = this.state.frontier;
    window.game.state.hull = this.state.hull;
    window.game.state.cargo = this.state.cargo;
    window.game.state.currentPort = this.state.currentPort;
    window.game.state.sailing = this.state.sailing;
    window.game.state.player = { x: pos.x, y: pos.y, port: this.state.currentPort };
    window.game.state.paused = this.paused;
  }
}

// Wait for custom OFL fonts before booting Phaser so Canvas text renders with Spectral
document.fonts.ready.then(() => {
  new NineMastedGame();
});
