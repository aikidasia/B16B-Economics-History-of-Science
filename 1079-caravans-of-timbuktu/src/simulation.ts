import EventEmitter from 'eventemitter3';
import {
  EDU_TOPICS,
  findEdge,
  LIBRARY_GRANT_BASE_COST,
  LIBRARY_GRANT_STEP_COST,
  LIBRARY_SCHOLARSHIP_REWARD,
  MAP_NODES,
  MAX_CARAVANS,
  NEW_CARAVAN_COST,
  ROUTE_EDGES,
  STAR_CHART_TIERS,
} from './data';
import type {
  Caravan,
  EduTopic,
  FloatingToast,
  GameScreen,
  GameSnapshot,
  LedgerEntry,
  NodeId,
  Sandstorm,
} from './types';

export interface SimEvents {
  stateChanged: () => void;
  toast: (toast: FloatingToast) => void;
  eduPopup: (topic: EduTopic) => void;
  sfx: (
    key: 'click' | 'coin' | 'caravan' | 'water' | 'sandstorm' | 'scroll' | 'alert' | 'victory'
  ) => void;
}

export class GameSimulation extends EventEmitter<SimEvents> {
  screen: GameScreen = 'title';
  gold = 120;
  waterReserves = 80;
  cairoGoldVault = 40;
  cairoInflation = 10; // 0..100
  score = 0;
  readonly goalScore = 100;
  year = 1324.0;
  readonly maxYear = 1330.0;

  starChartLevel = 0;
  librariesFunded = 0;
  selectedCaravanId = 1;
  paused = false;
  modalPaused = false;
  tutorialStep = 0; // 0..3, -1 when completed/skipped

  totalIncome = 0;
  totalExpenses = 0;
  ledger: LedgerEntry[] = [];
  caravans: Caravan[] = [];
  sandstorms: Sandstorm[] = [];

  private seenEduTopics = new Set<string>();
  private nextCaravanId = 1;
  private nextStormId = 1;
  private nextToastId = 1;
  private stormCooldown = 14;
  private oasisRegenTimer = 0;
  private endReason = '';

  constructor() {
    super();
    this.resetWorld();
  }

  getEndReason(): string {
    return this.endReason;
  }

  getCaravanSpeedMultiplier(): number {
    if (this.starChartLevel <= 0) return 1.0;
    const tier = STAR_CHART_TIERS[Math.min(this.starChartLevel, STAR_CHART_TIERS.length) - 1];
    return 1.0 + (tier ? tier.speedBonus : 0);
  }

  getNextLibraryCost(): number {
    return LIBRARY_GRANT_BASE_COST + this.librariesFunded * LIBRARY_GRANT_STEP_COST;
  }

  getCairoPriceIndex(): number {
    // 1.00x at 0-15% inflation, rising sharply above 40%
    return Number((1 + Math.pow(this.cairoInflation / 55, 1.5)).toFixed(2));
  }

  resetWorld(): void {
    this.gold = 120;
    this.waterReserves = 80;
    this.cairoGoldVault = 40;
    this.cairoInflation = 10;
    this.score = 0;
    this.year = 1324.0;
    this.starChartLevel = 0;
    this.librariesFunded = 0;
    this.paused = false;
    this.modalPaused = false;
    this.tutorialStep = 0;
    this.totalIncome = 120;
    this.totalExpenses = 0;
    this.endReason = '';
    this.seenEduTopics.clear();
    this.sandstorms = [];
    this.stormCooldown = 16;
    this.oasisRegenTimer = 0;
    this.nextCaravanId = 1;
    this.ledger = [
      {
        year: '1324',
        label: 'Royal Treasury Opening',
        category: 'income',
        goldDelta: 120,
        note: 'Initial Malian gold reserves & Cairo pilgrimage fund (40g)',
      },
    ];

    this.caravans = [
      this.createCaravan('oasis_west', 'salt', 20, false),
      this.createCaravan('timbuktu', 'gold', 30, false),
    ];
    this.selectedCaravanId = this.caravans[0].id;
    this.emit('stateChanged');
  }

  startGame(): void {
    this.resetWorld();
    this.screen = 'playing';
    this.emit('sfx', 'caravan');
    this.emit('stateChanged');
  }

  private createCaravan(
    startNode: NodeId,
    cargoType: 'none' | 'salt' | 'gold',
    cargoAmount: number,
    autoLoop: boolean
  ): Caravan {
    const id = this.nextCaravanId++;
    const node = MAP_NODES[startNode];
    return {
      id,
      name: `Caravan #${id}`,
      currentNode: startNode,
      targetNode: null,
      progress: 0,
      cargoType,
      cargoAmount,
      water: 100,
      maxWater: 100,
      autoLoop,
      shieldedTimer: 0,
      facingLeft: false,
      nx: node.nx,
      ny: node.ny,
    };
  }

  selectCaravan(id: number): void {
    if (this.caravans.some((c) => c.id === id)) {
      this.selectedCaravanId = id;
      this.emit('sfx', 'click');
      this.emit('stateChanged');
    }
  }

  toggleAutoLoop(caravanId = this.selectedCaravanId): void {
    const c = this.caravans.find((item) => item.id === caravanId);
    if (!c) return;
    c.autoLoop = !c.autoLoop;
    this.emit('sfx', 'click');
    if (c.autoLoop && !c.targetNode) {
      this.assignAutoNextStep(c);
    }
    this.emit('stateChanged');
  }

  buyWaterReserves(): boolean {
    if (this.screen !== 'playing' || this.gold < 15) return false;
    this.gold -= 15;
    this.totalExpenses += 15;
    this.waterReserves = Math.min(200, this.waterReserves + 25);
    this.recordLedger('Oasis Water Supply', 'expense', -15, '+25 Reserve Water');
    this.emit('sfx', 'water');
    this.emitToast(0.26, 0.42, '+25 Water', '#1d8bb8');
    this.emit('stateChanged');
    return true;
  }

  routeCaravan(caravanId: number, target: NodeId): boolean {
    if (this.screen !== 'playing') return false;
    const c = this.caravans.find((item) => item.id === caravanId);
    if (!c) return false;
    if (c.targetNode !== null) {
      // Allow reversing back to currentNode if clicked
      if (target === c.currentNode) {
        const oldTarget = c.targetNode;
        c.currentNode = oldTarget;
        c.targetNode = target;
        c.progress = 1 - c.progress;
        this.emit('sfx', 'caravan');
        this.emit('stateChanged');
        return true;
      }
      return false;
    }

    const fromNode = MAP_NODES[c.currentNode];
    if (!fromNode.neighbors.includes(target)) {
      // If not direct neighbor, find first hop via BFS!
      const nextHop = this.findNextHop(c.currentNode, target);
      if (!nextHop) return false;
      target = nextHop;
    }

    const targetNode = MAP_NODES[target];
    c.targetNode = target;
    c.progress = 0;
    c.facingLeft = targetNode.nx < fromNode.nx;
    this.emit('sfx', 'caravan');
    this.emit('stateChanged');
    return true;
  }

  private findNextHop(start: NodeId, goal: NodeId): NodeId | null {
    if (start === goal) return null;
    const queue: Array<{ node: NodeId; firstHop: NodeId | null }> = [{ node: start, firstHop: null }];
    const visited = new Set<NodeId>([start]);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const nb of MAP_NODES[cur.node].neighbors) {
        if (visited.has(nb)) continue;
        const firstHop = cur.firstHop ?? nb;
        if (nb === goal) return firstHop;
        visited.add(nb);
        queue.push({ node: nb, firstHop });
      }
    }
    return null;
  }

  shieldSandstorm(): boolean {
    if (this.screen !== 'playing') return false;
    const unshielded = this.sandstorms.find((s) => !s.shielded);
    if (!unshielded) return false;
    if (this.waterReserves < 15) {
      this.emit('sfx', 'alert');
      this.emitToast(0.5, 0.35, 'Need 15 Water!', '#b83227');
      return false;
    }
    this.waterReserves -= 15;
    unshielded.shielded = true;
    for (const c of this.caravans) {
      c.shieldedTimer = Math.max(c.shieldedTimer, unshielded.timeRemaining + 2);
      c.water = Math.min(c.maxWater, c.water + 25);
    }
    this.recordLedger('Sandstorm Water Shield', 'expense', 0, '-15 Water protected caravans');
    this.emit('sfx', 'water');
    const a = MAP_NODES[unshielded.from];
    const b = MAP_NODES[unshielded.to];
    this.emitToast((a.nx + b.nx) / 2, (a.ny + b.ny) / 2 - 0.04, 'Water Shield Active!', '#1d8bb8');
    this.emit('stateChanged');
    return true;
  }

  fundLibrary(): boolean {
    if (this.screen !== 'playing') return false;
    const cost = this.getNextLibraryCost();
    if (this.gold < cost) return false;
    this.gold -= cost;
    this.totalExpenses += cost;
    this.librariesFunded += 1;
    this.score = Math.min(this.goalScore, this.score + LIBRARY_SCHOLARSHIP_REWARD);
    this.recordLedger(
      `Sankore Library Grant #${this.librariesFunded}`,
      'scholarship',
      -cost,
      `+${LIBRARY_SCHOLARSHIP_REWARD} Scholarship`
    );
    this.emit('sfx', 'scroll');
    const tb = MAP_NODES.timbuktu;
    this.emitToast(tb.nx, tb.ny - 0.07, `+${LIBRARY_SCHOLARSHIP_REWARD} Scholarship!`, '#1a4b84');

    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
    }
    this.triggerEduOnce('sankore_astronomy');
    this.checkEndConditions();
    this.emit('stateChanged');
    return true;
  }

  upgradeStarChart(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.starChartLevel >= STAR_CHART_TIERS.length) return false;
    const tier = STAR_CHART_TIERS[this.starChartLevel];
    if (this.gold < tier.cost) return false;

    this.gold -= tier.cost;
    this.totalExpenses += tier.cost;
    this.starChartLevel += 1;
    this.score = Math.min(this.goalScore, this.score + tier.scholarshipReward);
    this.recordLedger(
      tier.name,
      'scholarship',
      -tier.cost,
      `+${Math.round(tier.speedBonus * 100)}% Speed, +${tier.scholarshipReward} Scholarship`
    );
    this.emit('sfx', 'scroll');
    const tb = MAP_NODES.timbuktu;
    this.emitToast(tb.nx, tb.ny - 0.09, `${tier.name}!`, '#d99b26');

    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
    }
    this.triggerEduOnce('sankore_astronomy');
    this.checkEndConditions();
    this.emit('stateChanged');
    return true;
  }

  recruitCaravan(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.caravans.length >= MAX_CARAVANS || this.gold < NEW_CARAVAN_COST) return false;
    this.gold -= NEW_CARAVAN_COST;
    this.totalExpenses += NEW_CARAVAN_COST;
    const c = this.createCaravan('timbuktu', 'none', 0, false);
    this.caravans.push(c);
    this.selectedCaravanId = c.id;
    this.recordLedger(`Recruited ${c.name}`, 'expense', -NEW_CARAVAN_COST, 'Expanded desert fleet');
    this.emit('sfx', 'caravan');
    const tb = MAP_NODES.timbuktu;
    this.emitToast(tb.nx, tb.ny - 0.06, `${c.name} Ready!`, '#2b7a4b');
    this.emit('stateChanged');
    return true;
  }

  disburseCairo(amount: number): boolean {
    if (this.screen !== 'playing') return false;
    if (amount <= 0 || this.cairoGoldVault < amount) return false;

    this.cairoGoldVault -= amount;

    // Pacing math: disbursing while inflation is low yields high prestige; dumping fast spikes inflation!
    const inflationSpike = amount * 0.48 + (amount >= 60 ? 12 : 0);
    const prevInflation = this.cairoInflation;
    this.cairoInflation = Math.min(100, this.cairoInflation + inflationSpike);

    // Efficiency drops when Cairo market is already overheated
    const stabilityFactor =
      prevInflation < 35 ? 1.0 : prevInflation < 60 ? 0.65 : prevInflation < 80 ? 0.35 : 0.15;
    const scholarshipGain = Math.max(2, Math.round(amount * 0.34 * stabilityFactor));
    this.score = Math.min(this.goalScore, this.score + scholarshipGain);

    this.recordLedger(
      `Cairo Disbursement (${amount}g)`,
      'cairo',
      0,
      `+${scholarshipGain} Prestige • Inflation ${Math.round(this.cairoInflation)}%`
    );

    const cairoNode = MAP_NODES.cairo;
    if (this.cairoInflation >= 40) {
      this.emit('sfx', 'alert');
      this.emitToast(
        cairoNode.nx,
        cairoNode.ny - 0.08,
        `+${scholarshipGain} Prestige (Inflation!)`,
        '#b83227'
      );
      this.triggerEduOnce('cairo_inflation');
    } else {
      this.emit('sfx', 'coin');
      this.emitToast(
        cairoNode.nx,
        cairoNode.ny - 0.08,
        `+${scholarshipGain} Prestige (Stable!)`,
        '#2b7a4b'
      );
    }

    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
    }
    this.checkEndConditions();
    this.emit('stateChanged');
    return true;
  }

  advanceTutorial(): void {
    if (this.tutorialStep < 0) return;
    if (this.tutorialStep >= 3) {
      this.tutorialStep = -1;
    } else {
      this.tutorialStep += 1;
    }
    this.emit('sfx', 'click');
    this.emit('stateChanged');
  }

  skipTutorial(): void {
    this.tutorialStep = -1;
    this.emit('sfx', 'click');
    this.emit('stateChanged');
  }

  setPaused(flag: boolean): void {
    this.paused = flag;
    this.emit('stateChanged');
  }

  setModalPaused(flag: boolean): void {
    this.modalPaused = flag;
    this.emit('stateChanged');
  }

  step(dt: number): void {
    if (this.screen !== 'playing' || this.paused || this.modalPaused) return;
    const clamped = Math.min(Math.max(dt, 0), 0.25);
    if (clamped <= 0) return;

    // 1. Advance historical calendar (~1 year per 42 seconds -> ~4.2 min full run)
    this.year += clamped / 42;

    // 2. Natural Cairo inflation cooling (rewards pacing!)
    const coolRate = this.cairoInflation > 55 ? 2.6 : 3.2;
    this.cairoInflation = Math.max(5, this.cairoInflation - coolRate * clamped);

    // 3. Natural Oasis water recharge
    this.oasisRegenTimer += clamped;
    if (this.oasisRegenTimer >= 4.0) {
      this.oasisRegenTimer -= 4.0;
      if (this.waterReserves < 120) {
        this.waterReserves = Math.min(120, this.waterReserves + 3);
      }
    }

    // 4. Sandstorm lifecycle
    this.updateSandstorms(clamped);

    // 5. Update caravans
    const speedMult = this.getCaravanSpeedMultiplier();
    for (const c of this.caravans) {
      if (c.shieldedTimer > 0) {
        c.shieldedTimer = Math.max(0, c.shieldedTimer - clamped);
      }

      if (!c.targetNode) {
        const node = MAP_NODES[c.currentNode];
        c.nx = node.nx;
        c.ny = node.ny;
        if (c.autoLoop) {
          this.assignAutoNextStep(c);
        }
        continue;
      }

      const edge = findEdge(c.currentNode, c.targetNode);
      if (!edge) {
        c.targetNode = null;
        continue;
      }

      const storm = this.sandstorms.find((s) => s.edgeId === edge.id);
      let effectiveSpeed = speedMult;
      let waterDrainRate = edge.waterCost / edge.distance;

      if (storm && !storm.shielded && c.shieldedTimer <= 0) {
        // Sandstorm slows caravans & drains extra water unless shielded!
        const astrolabeBonus = this.starChartLevel >= 2 ? 0.18 : 0;
        effectiveSpeed *= 0.34 + astrolabeBonus;
        waterDrainRate *= 1.85;
      }

      // Low water slows the caravan down
      if (c.water <= 0) {
        effectiveSpeed *= 0.45;
      }

      c.water = Math.max(0, c.water - waterDrainRate * clamped);
      c.progress += (clamped * effectiveSpeed) / edge.distance;

      const fromNode = MAP_NODES[c.currentNode];
      const toNode = MAP_NODES[c.targetNode];
      const t = Math.min(1, c.progress);
      // Slight gentle curve arc so routes feel organic
      const midX = (fromNode.nx + toNode.nx) * 0.5;
      const midY = (fromNode.ny + toNode.ny) * 0.5 - 0.025;
      const inv = 1 - t;
      c.nx = inv * inv * fromNode.nx + 2 * inv * t * midX + t * t * toNode.nx;
      c.ny = inv * inv * fromNode.ny + 2 * inv * t * midY + t * t * toNode.ny;

      if (c.progress >= 1) {
        this.handleArrival(c, c.targetNode);
      }
    }

    this.checkEndConditions();
    this.emit('stateChanged');
  }

  private updateSandstorms(dt: number): void {
    for (let i = this.sandstorms.length - 1; i >= 0; i--) {
      this.sandstorms[i].timeRemaining -= dt;
      if (this.sandstorms[i].timeRemaining <= 0) {
        this.sandstorms.splice(i, 1);
      }
    }

    this.stormCooldown -= dt;
    if (this.stormCooldown <= 0 && this.sandstorms.length === 0) {
      // Pick an active desert edge
      const candidates = ROUTE_EDGES.filter((e) => e.id !== 'bure-timbuktu');
      const activeCaravanEdge = this.caravans
        .filter((c) => c.targetNode !== null)
        .map((c) => findEdge(c.currentNode, c.targetNode!))
        .find((e) => e !== undefined);
      const chosen =
        activeCaravanEdge ??
        candidates[Math.floor((this.year * 100 + this.gold) % candidates.length)];

      const duration = 13;
      this.sandstorms.push({
        id: this.nextStormId++,
        edgeId: chosen.id,
        from: chosen.from,
        to: chosen.to,
        timeRemaining: duration,
        duration,
        shielded: false,
      });
      this.stormCooldown = 26;
      this.emit('sfx', 'sandstorm');
      this.triggerEduOnce('sandstorm_logistics');
    }
  }

  private handleArrival(c: Caravan, arrived: NodeId): void {
    c.currentNode = arrived;
    c.targetNode = null;
    c.progress = 0;
    const node = MAP_NODES[arrived];
    c.nx = node.nx;
    c.ny = node.ny;

    // Auto-refill water at Oases and Timbuktu
    if (arrived === 'oasis_west' || arrived === 'oasis_east' || arrived === 'timbuktu') {
      if (c.water < 100) {
        c.water = 100;
        this.emit('sfx', 'water');
        this.emitToast(node.nx, node.ny - 0.06, 'Water Refilled!', '#1d8bb8');
      }
    }

    if (arrived === 'taghaza') {
      // Load Salt Blocks!
      if (c.cargoType === 'none' || c.cargoType === 'salt') {
        c.cargoType = 'salt';
        c.cargoAmount = 20;
        this.emit('sfx', 'caravan');
        this.emitToast(node.nx, node.ny - 0.06, 'Loaded 20 Salt', '#6b5b47');
      }
    } else if (arrived === 'bure') {
      // Trade Salt for Gold at highest 4x rate!
      if (c.cargoType === 'salt' && c.cargoAmount > 0) {
        const goldEarned = c.cargoAmount * 4;
        c.cargoType = 'gold';
        c.cargoAmount = goldEarned;
        this.gold += Math.round(goldEarned * 0.5);
        this.totalIncome += Math.round(goldEarned * 0.5);
        // Caravan carries the remaining half or full gold back to Timbuktu/Cairo
        c.cargoAmount = Math.round(goldEarned * 0.5);
        this.recordLedger(
          `${c.name} Bure Salt Trade`,
          'income',
          Math.round(goldEarned * 0.5),
          `Traded 20 Salt -> ${goldEarned}g total (${c.cargoAmount}g loaded)`
        );
        this.emit('sfx', 'coin');
        this.emitToast(node.nx, node.ny - 0.06, `+${goldEarned}g Salt Trade!`, '#9c6508');

        if (this.tutorialStep === 0) {
          this.tutorialStep = 1;
        }
        this.triggerEduOnce('supply_demand');
      } else if (c.cargoType === 'none') {
        // Mine a smaller direct gold shipment
        c.cargoType = 'gold';
        c.cargoAmount = 35;
        this.emit('sfx', 'coin');
        this.emitToast(node.nx, node.ny - 0.06, 'Loaded 35 Gold', '#9c6508');
      }
    } else if (arrived === 'timbuktu') {
      if (c.cargoType === 'gold' && c.cargoAmount > 0) {
        const deposited = c.cargoAmount;
        this.gold += deposited;
        this.totalIncome += deposited;
        this.recordLedger(`${c.name} Gold Delivery`, 'income', deposited, 'Deposited in Timbuktu Treasury');
        this.emit('sfx', 'coin');
        this.emitToast(node.nx, node.ny - 0.06, `+${deposited}g to Treasury`, '#9c6508');
        // Keep 30g available for pilgrimage or clear cargo
        c.cargoType = 'none';
        c.cargoAmount = 0;
      } else if (c.cargoType === 'salt' && c.cargoAmount > 0) {
        const earned = c.cargoAmount * 2;
        this.gold += earned;
        this.totalIncome += earned;
        c.cargoType = 'none';
        c.cargoAmount = 0;
        this.recordLedger(`${c.name} Timbuktu Salt Sale`, 'income', earned, 'Local salt trade (Bure pays 2x more!)');
        this.emit('sfx', 'coin');
        this.emitToast(node.nx, node.ny - 0.06, `+${earned}g Salt Sale`, '#9c6508');
      }
    } else if (arrived === 'cairo') {
      // Deliver gold into Cairo Pilgrimage Vault (or trade salt for pilgrimage gold)
      let delivered = 0;
      if (c.cargoType === 'gold' && c.cargoAmount > 0) {
        delivered = c.cargoAmount;
      } else if (c.cargoType === 'salt' && c.cargoAmount > 0) {
        delivered = c.cargoAmount * 2;
      } else if (this.gold >= 30) {
        // Pull 30g from Royal Treasury to Cairo Vault
        this.gold -= 30;
        delivered = 30;
      }
      if (delivered > 0) {
        this.cairoGoldVault += delivered;
        c.cargoType = 'none';
        c.cargoAmount = 0;
        this.emit('sfx', 'coin');
        this.emitToast(node.nx, node.ny - 0.07, `+${delivered}g to Cairo Vault`, '#1a4b84');
      }
    }

    if (c.autoLoop) {
      this.assignAutoNextStep(c);
    }
  }

  private assignAutoNextStep(c: Caravan): void {
    // Classic profitable Salt -> Bure -> Timbuktu -> Oasis -> Taghaza loop
    switch (c.currentNode) {
      case 'taghaza':
        this.routeCaravan(c.id, 'oasis_west');
        break;
      case 'oasis_west':
        if (c.cargoType === 'salt') {
          this.routeCaravan(c.id, 'bure');
        } else {
          this.routeCaravan(c.id, 'taghaza');
        }
        break;
      case 'bure':
        this.routeCaravan(c.id, 'timbuktu');
        break;
      case 'timbuktu':
        this.routeCaravan(c.id, 'oasis_west');
        break;
      case 'oasis_east':
        this.routeCaravan(c.id, 'timbuktu');
        break;
      case 'cairo':
        this.routeCaravan(c.id, 'oasis_east');
        break;
    }
  }

  private triggerEduOnce(topicId: string): void {
    if (this.seenEduTopics.has(topicId)) return;
    const topic = EDU_TOPICS[topicId];
    if (!topic) return;
    this.seenEduTopics.add(topicId);
    this.emit('eduPopup', topic);
  }

  private recordLedger(
    label: string,
    category: LedgerEntry['category'],
    goldDelta: number,
    note: string
  ): void {
    this.ledger.unshift({
      year: Math.floor(this.year).toString(),
      label,
      category,
      goldDelta,
      note,
    });
    if (this.ledger.length > 24) {
      this.ledger.pop();
    }
  }

  private emitToast(nx: number, ny: number, text: string, color: string): void {
    this.emit('toast', {
      id: this.nextToastId++,
      nx,
      ny,
      text,
      color,
    });
  }

  private checkEndConditions(): void {
    if (this.screen !== 'playing') return;

    if (this.score >= this.goalScore) {
      this.screen = 'victory';
      this.endReason =
        'Timbuktu’s Sankore libraries flourish and Cairo’s market stayed prosperous through wise pacing!';
      this.emit('sfx', 'victory');
      return;
    }

    if (this.cairoInflation >= 100) {
      this.screen = 'gameover';
      this.endReason =
        'Cairo’s Inflation Meter hit 100%! Too much gold flooded the market at once, destabilizing local prices.';
      this.emit('sfx', 'alert');
      return;
    }

    if (this.year >= this.maxYear) {
      this.screen = 'gameover';
      this.endReason = `The year 1330 arrived with ${this.score} / ${this.goalScore} Scholarship Points. Expand caravans and sponsor Star Charts earlier to reach 100!`;
      this.emit('sfx', 'alert');
    }
  }

  getSnapshot(): GameSnapshot {
    const selected = this.caravans.find((c) => c.id === this.selectedCaravanId) ?? this.caravans[0];
    return {
      screen: this.screen,
      score: this.score,
      goalScore: this.goalScore,
      gold: this.gold,
      waterReserves: this.waterReserves,
      cairoGoldVault: this.cairoGoldVault,
      cairoInflation: Math.round(this.cairoInflation),
      cairoPriceIndex: this.getCairoPriceIndex(),
      year: Number(this.year.toFixed(1)),
      maxYear: this.maxYear,
      starChartLevel: this.starChartLevel,
      librariesFunded: this.librariesFunded,
      caravanSpeedMultiplier: Number(this.getCaravanSpeedMultiplier().toFixed(2)),
      selectedCaravanId: this.selectedCaravanId,
      paused: this.paused || this.modalPaused,
      tutorialStep: this.tutorialStep,
      activeStormCount: this.sandstorms.length,
      totalIncome: this.totalIncome,
      totalExpenses: this.totalExpenses,
      caravans: this.caravans.map((c) => ({
        id: c.id,
        name: c.name,
        currentNode: c.currentNode,
        targetNode: c.targetNode,
        cargoType: c.cargoType,
        cargoAmount: c.cargoAmount,
        water: Math.round(c.water),
        autoLoop: c.autoLoop,
      })),
      lives: Math.max(0, Math.round(100 - this.cairoInflation)),
      player: {
        x: selected ? Number(selected.nx.toFixed(3)) : 0.5,
        y: selected ? Number(selected.ny.toFixed(3)) : 0.5,
      },
    };
  }
}
