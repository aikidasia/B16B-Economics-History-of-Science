import EventEmitter from 'eventemitter3';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import {
  BOOK_TYPES,
  CONCEPTS,
  CRESTS,
  PROOFREAD_PUZZLES,
  RUN_SIZES,
  TOWN_LIST,
  TOWNS,
} from './data';
import { gameAudio } from './audio';
import type {
  ActiveCaravan,
  ActivePrintJob,
  ApprenticeState,
  BookTypeId,
  ConceptEntry,
  FloatingToast,
  GameSnapshot,
  ProofreadPuzzle,
  ReadyStock,
  RunSizeId,
  ScreenMode,
  SupplyEvent,
  TownId,
  TownOrder,
} from './types';

export interface SimEvents {
  stateChanged: () => void;
  conceptPopup: (concept: ConceptEntry) => void;
  proofreadRequired: (jobTownId: TownId, puzzle: ProofreadPuzzle) => void;
  toast: (toast: FloatingToast) => void;
  victory: () => void;
}

interface PersistedMeta {
  highScore: number;
  bestBooksPrinted: number;
}

export class GameSimulation extends EventEmitter<SimEvents> {
  screen: ScreenMode = 'title';
  paused = false;

  florins = 140;
  paper = 35;
  ink = 25;
  literacy = 4; // %
  accuracy = 12; // %
  year = 1445;
  yearAccumulatorSec = 0;
  booksPrinted = 0;
  ordersCompleted = 0;
  victoryReached = false;
  endlessMode = false;

  selectedTown: TownId | null = null;
  cameraFocus = { x: 0.505, y: 0.415 };
  ownedShops = new Set<TownId>(['mainz']);
  unlockedCrests = new Set<string>();
  seenConcepts = new Set<string>();

  activeJobs = new Map<TownId, ActivePrintJob>();
  readyStock: ReadyStock[] = [];
  orders: TownOrder[] = [];
  caravans: ActiveCaravan[] = [];
  activeEvent: SupplyEvent | null = null;

  pendingProofreadTown: TownId | null = null;
  private proofreadCounter = 0;
  private nextEventCooldownSec = 34;
  private orderSpawnCooldownSec = 6;
  private idSeq = 1;

  // Tutorial: 0=select Mainz, 1=start print run, 2=ship books, 3=expand, 4=done
  tutorialStep = 0;

  apprentice: ApprenticeState = {
    status: 'working',
    workTimerSec: 42,
    restTimerSec: 0,
    speedMultiplier: 1.65,
  };

  highScore = 0;
  private unsubAutoSave: (() => void) | null = null;

  constructor() {
    super();
    this.seedInitialOrders();
    void this.hydrateMeta();
  }

  private async hydrateMeta(): Promise<void> {
    const saved = await loadState<PersistedMeta>('ink_type_trade_meta', {
      highScore: 0,
      bestBooksPrinted: 0,
    });
    if (saved && Number.isFinite(saved.highScore)) {
      this.highScore = saved.highScore;
    }
  }

  startNewGame(): void {
    this.screen = 'playing';
    this.paused = false;
    this.florins = 140;
    this.paper = 35;
    this.ink = 25;
    this.literacy = 4;
    this.accuracy = 12;
    this.year = 1445;
    this.yearAccumulatorSec = 0;
    this.booksPrinted = 0;
    this.ordersCompleted = 0;
    this.victoryReached = false;
    this.endlessMode = false;

    this.selectedTown = null;
    this.ownedShops = new Set<TownId>(['mainz']);
    this.unlockedCrests = new Set<string>();
    this.activeJobs.clear();
    this.readyStock = [];
    this.orders = [];
    this.caravans = [];
    this.activeEvent = null;
    this.pendingProofreadTown = null;
    this.proofreadCounter = 0;
    this.nextEventCooldownSec = 36;
    this.orderSpawnCooldownSec = 8;
    this.tutorialStep = 0;

    this.apprentice = {
      status: 'working',
      workTimerSec: 44,
      restTimerSec: 0,
      speedMultiplier: 1.65,
    };

    this.seedInitialOrders();

    if (!this.unsubAutoSave) {
      this.unsubAutoSave = registerAutoSave(
        () => ({
          ink_type_trade_meta: {
            highScore: Math.max(this.highScore, this.getScore()),
            bestBooksPrinted: this.booksPrinted,
          },
        }),
        { intervalMs: 15000 }
      );
    }

    this.emit('stateChanged');
  }

  private seedInitialOrders(): void {
    this.orders = [
      {
        id: `ord_${this.idSeq++}`,
        townId: 'strasbourg',
        bookType: 'pamphlet',
        urgent: false,
        bonusFlorins: 18,
        timeRemainingSec: 120,
        maxTimeSec: 120,
      },
      {
        id: `ord_${this.idSeq++}`,
        townId: 'nuremberg',
        bookType: 'treatise',
        urgent: false,
        bonusFlorins: 24,
        timeRemainingSec: 140,
        maxTimeSec: 140,
      },
      {
        id: `ord_${this.idSeq++}`,
        townId: 'antwerp',
        bookType: 'bible',
        urgent: false,
        bonusFlorins: 28,
        timeRemainingSec: 150,
        maxTimeSec: 150,
      },
    ];
  }

  getScore(): number {
    return Math.round(
      this.florins +
        this.literacy * 25 +
        this.accuracy * 25 +
        this.ordersCompleted * 60 +
        this.unlockedCrests.size * 250
    );
  }

  getPriceBonusMultiplier(): number {
    let pct = 0;
    for (const crest of CRESTS) {
      if (this.unlockedCrests.has(crest.id)) {
        pct += crest.priceBonusPct;
      }
    }
    return 1 + pct / 100;
  }

  getWasteDiscount(): number {
    return this.unlockedCrests.has('mark2') ? 0.85 : 1.0;
  }

  getTownPaperPrice(townId: TownId): { price: number; blocked: boolean; surcharge: boolean } {
    const base = TOWNS[townId].basePaperPrice;
    if (this.activeEvent?.kind === 'paper_strike' && this.activeEvent.affectedTown === townId) {
      return { price: base * 3, blocked: true, surcharge: true };
    }
    return { price: base, blocked: false, surcharge: false };
  }

  getTownInkPrice(townId: TownId): { price: number; blocked: boolean; surcharge: boolean } {
    const base = TOWNS[townId].baseInkPrice;
    if (this.activeEvent?.kind === 'ink_shortage' && this.activeEvent.affectedTown === townId) {
      return { price: Math.round(base * 2.4), blocked: false, surcharge: true };
    }
    return { price: base, blocked: false, surcharge: false };
  }

  getRunCosts(runSize: RunSizeId): { paper: number; ink: number; upkeep: number } {
    const cfg = RUN_SIZES[runSize];
    const disc = this.getWasteDiscount();
    return {
      paper: Math.max(2, Math.round(cfg.paperCost * disc)),
      ink: Math.max(2, Math.round(cfg.inkCost * disc)),
      upkeep: cfg.alloyUpkeepFlorins,
    };
  }

  selectTown(townId: TownId | null): void {
    this.selectedTown = townId;
    if (townId === 'mainz' && this.tutorialStep === 0) {
      this.tutorialStep = 1;
    }
    if (townId) {
      gameAudio.playSfx('parchment_rustle');
    }
    this.emit('stateChanged');
  }

  skipTutorial(): void {
    this.tutorialStep = 4;
    this.emit('stateChanged');
  }

  buySupply(townId: TownId, kind: 'paper' | 'ink', amount = 10): boolean {
    const info = kind === 'paper' ? this.getTownPaperPrice(townId) : this.getTownInkPrice(townId);
    if (info.blocked) return false;
    const cost = Math.round((info.price * amount) / 10);
    if (this.florins < cost) return false;

    this.florins -= cost;
    const isRemote = !this.ownedShops.has(townId);
    if (isRemote) {
      // Dispatch a fast supply caravan from that town back to Mainz (or nearest owned shop)
      const dest = Array.from(this.ownedShops)[0] ?? 'mainz';
      this.caravans.push({
        id: `car_${this.idSeq++}`,
        kind: 'supply',
        fromTown: townId,
        toTown: dest,
        progress: 0,
        durationSec: 4.0,
        supplyKind: kind,
        supplyAmount: amount,
      });
      this.emit('toast', {
        townId,
        text: `Supply Caravan: +${amount} ${kind === 'paper' ? 'Paper' : 'Ink'}`,
        color: '#2b6b57',
      });
    } else {
      if (kind === 'paper') this.paper += amount;
      else this.ink += amount;
      this.emit('toast', {
        townId,
        text: `+${amount} ${kind === 'paper' ? 'Paper' : 'Ink'}`,
        color: '#2b6b57',
      });
    }
    gameAudio.playSfx('coin_clink', 0.92);
    this.emit('stateChanged');
    return true;
  }

  establishPrintShop(townId: TownId): boolean {
    if (this.ownedShops.has(townId)) return false;
    const cost = TOWNS[townId].shopCost;
    if (this.florins < cost) return false;

    this.florins -= cost;
    this.ownedShops.add(townId);
    if (this.tutorialStep === 3) {
      this.tutorialStep = 4;
    }
    gameAudio.playSfx('bell_chime');
    this.emit('toast', {
      townId,
      text: `Print Shop Opened!`,
      color: '#9c2b22',
    });
    this.checkCrestsAndMilestones();
    this.emit('stateChanged');
    return true;
  }

  startPrintRun(townId: TownId, bookType: BookTypeId, runSize: RunSizeId): boolean {
    if (!this.ownedShops.has(townId)) return false;
    if (this.activeJobs.has(townId)) return false;

    const costs = this.getRunCosts(runSize);
    if (this.paper < costs.paper || this.ink < costs.ink || this.florins < costs.upkeep) {
      return false;
    }

    this.paper -= costs.paper;
    this.ink -= costs.ink;
    this.florins -= costs.upkeep;

    const runCfg = RUN_SIZES[runSize];
    this.proofreadCounter += 1;
    // Trigger dialect proofreading on the 1st run and every 2nd run thereafter (or any Mass Print Run)
    const needsProofread =
      this.proofreadCounter === 1 || this.proofreadCounter % 2 === 1 || runSize === 'mass';

    this.activeJobs.set(townId, {
      townId,
      bookType,
      runSize,
      progress: 0,
      durationSec: runCfg.durationSec,
      needsProofread,
      proofreadBonus: 1.0,
    });

    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
    }

    gameAudio.playSfx('press_clack');
    this.emit('toast', {
      townId,
      text: `Pressing ${runCfg.copies} ${BOOK_TYPES[bookType].shortName}s…`,
      color: '#755117',
    });

    if (this.proofreadCounter === 1) {
      this.triggerConceptOnce('movable_type');
    } else if (runSize === 'medium' || runSize === 'mass') {
      this.triggerConceptOnce('economies_of_scale');
    } else if (bookType === 'bible') {
      this.triggerConceptOnce('vernacular');
    }

    this.emit('stateChanged');
    return true;
  }

  resolveProofread(townId: TownId, isCorrect: boolean): void {
    const job = this.activeJobs.get(townId);
    if (!job) {
      this.pendingProofreadTown = null;
      this.paused = false;
      this.emit('stateChanged');
      return;
    }

    job.needsProofread = false;
    job.proofreadBonus = isCorrect ? 1.25 : 1.0;
    this.pendingProofreadTown = null;
    this.paused = false;

    if (isCorrect) {
      this.literacy = Math.min(100, this.literacy + 2.5);
      this.accuracy = Math.min(100, this.accuracy + 2.5);
      gameAudio.playSfx('proofread_ok');
      this.emit('toast', {
        townId,
        text: `Proofread +25% Quality!`,
        color: '#2b6b57',
      });
    } else {
      gameAudio.playSfx('parchment_rustle');
    }

    this.finishPrintJob(townId, job);
    this.emit('stateChanged');
  }

  private finishPrintJob(townId: TownId, job: ActivePrintJob): void {
    this.activeJobs.delete(townId);
    const runCfg = RUN_SIZES[job.runSize];
    this.readyStock.push({
      id: `stk_${this.idSeq++}`,
      townId,
      bookType: job.bookType,
      runSize: job.runSize,
      copies: runCfg.copies,
      qualityBonus: job.proofreadBonus,
    });
    gameAudio.playSfx('press_clack', 1.15);
    this.emit('toast', {
      townId,
      text: `${runCfg.copies} ${BOOK_TYPES[job.bookType].shortName}s Ready!`,
      color: '#2b6b57',
    });
  }

  shipStock(stockId: string, destTown: TownId, orderId?: string): boolean {
    const idx = this.readyStock.findIndex((s) => s.id === stockId);
    if (idx === -1) return false;
    const stock = this.readyStock[idx];
    this.readyStock.splice(idx, 1);

    const from = TOWNS[stock.townId];
    const to = TOWNS[destTown];
    const dist = Math.hypot(from.nx - to.nx, from.ny - to.ny);
    const durationSec = Math.max(2.6, Math.min(6.5, dist * 14));

    this.caravans.push({
      id: `car_${this.idSeq++}`,
      kind: 'books',
      fromTown: stock.townId,
      toTown: destTown,
      progress: 0,
      durationSec,
      bookType: stock.bookType,
      runSize: stock.runSize,
      copies: stock.copies,
      qualityBonus: stock.qualityBonus,
      orderId,
    });

    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
    }

    gameAudio.playSfx('parchment_rustle', 1.08);
    this.emit('toast', {
      townId: stock.townId,
      text: `Wagon -> ${TOWNS[destTown].name}`,
      color: '#755117',
    });
    this.emit('stateChanged');
    return true;
  }

  grantApprenticeBreak(): void {
    if (this.apprentice.status !== 'needs_break') return;
    this.apprentice.status = 'resting';
    this.apprentice.restTimerSec = 7;
    this.apprentice.speedMultiplier = 1.0;
    this.literacy = Math.min(100, this.literacy + 2);
    gameAudio.playSfx('proofread_ok');
    this.emit('toast', {
      townId: Array.from(this.ownedShops)[0] ?? 'mainz',
      text: `Lukas reading · +2% Literacy`,
      color: '#2b6b57',
    });
    this.emit('stateChanged');
  }

  nudgeApprentice(): void {
    if (this.apprentice.status !== 'needs_break') return;
    this.apprentice.status = 'working';
    this.apprentice.workTimerSec = 26;
    this.apprentice.speedMultiplier = 1.35;
    gameAudio.playSfx('parchment_rustle');
    this.emit('stateChanged');
  }

  continueEndless(): void {
    this.endlessMode = true;
    this.screen = 'playing';
    this.paused = false;
    this.emit('stateChanged');
  }

  step(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const dt = Math.min(0.25, Math.max(0, dtSeconds));
    if (dt <= 0) return;

    // Gentle historical year progression (1445 -> 1495)
    this.yearAccumulatorSec += dt;
    if (this.yearAccumulatorSec >= 18) {
      this.yearAccumulatorSec -= 18;
      this.year = Math.min(1495, this.year + 1);
    }

    // Apprentice scholar cycle
    if (this.apprentice.status === 'working') {
      if (this.activeJobs.size > 0) {
        this.apprentice.workTimerSec -= dt;
        if (this.apprentice.workTimerSec <= 0) {
          this.apprentice.status = 'needs_break';
          this.apprentice.speedMultiplier = 1.0;
          gameAudio.playSfx('parchment_rustle', 0.9);
          this.triggerConceptOnce('apprentice');
        }
      }
    } else if (this.apprentice.status === 'resting') {
      this.apprentice.restTimerSec -= dt;
      if (this.apprentice.restTimerSec <= 0) {
        this.apprentice.status = 'working';
        this.apprentice.workTimerSec = 48;
        this.apprentice.speedMultiplier = 1.65;
      }
    }

    // Active Print Jobs
    for (const [townId, job] of Array.from(this.activeJobs.entries())) {
      const speed = this.apprentice.speedMultiplier;
      job.progress = Math.min(1, job.progress + (dt * speed) / job.durationSec);
      if (job.progress >= 1) {
        if (job.needsProofread && !this.pendingProofreadTown) {
          this.pendingProofreadTown = townId;
          this.paused = true;
          const puzzle =
            PROOFREAD_PUZZLES[(this.proofreadCounter - 1) % PROOFREAD_PUZZLES.length];
          this.triggerConceptOnce('proofreading');
          this.emit('proofreadRequired', townId, puzzle);
        } else if (!job.needsProofread) {
          this.finishPrintJob(townId, job);
        }
      }
    }

    // Active Caravans
    for (let i = this.caravans.length - 1; i >= 0; i--) {
      const car = this.caravans[i];
      car.progress += dt / car.durationSec;
      if (car.progress >= 1) {
        this.caravans.splice(i, 1);
        this.completeCaravan(car);
      }
    }

    // Town Orders countdown & replenishment
    for (let i = this.orders.length - 1; i >= 0; i--) {
      this.orders[i].timeRemainingSec -= dt;
      if (this.orders[i].timeRemainingSec <= 0) {
        this.orders.splice(i, 1);
      }
    }
    this.orderSpawnCooldownSec -= dt;
    if (this.orders.length < 4 && this.orderSpawnCooldownSec <= 0) {
      this.spawnOrder(false);
      this.orderSpawnCooldownSec = 10;
    }

    // Dynamic Supply Events (Ink Shortage / Paper Mill Strike)
    if (this.activeEvent) {
      this.activeEvent.timeRemainingSec -= dt;
      if (this.activeEvent.timeRemainingSec <= 0) {
        this.activeEvent = null;
        this.nextEventCooldownSec = 38;
      }
    } else if (this.ordersCompleted >= 1 || this.booksPrinted > 0) {
      this.nextEventCooldownSec -= dt;
      if (this.nextEventCooldownSec <= 0) {
        this.triggerSupplyEvent();
      }
    }

    this.emit('stateChanged');
  }

  private completeCaravan(car: ActiveCaravan): void {
    if (car.kind === 'supply' && car.supplyKind && car.supplyAmount) {
      if (car.supplyKind === 'paper') this.paper += car.supplyAmount;
      else this.ink += car.supplyAmount;
      gameAudio.playSfx('parchment_rustle');
      this.emit('toast', {
        townId: car.toTown,
        text: `Arrived: +${car.supplyAmount} ${car.supplyKind === 'paper' ? 'Paper' : 'Ink'}`,
        color: '#2b6b57',
      });
      return;
    }

    if (car.kind === 'books' && car.bookType && car.runSize && car.copies) {
      const bookCfg = BOOK_TYPES[car.bookType];
      const runCfg = RUN_SIZES[car.runSize];
      const townCfg = TOWNS[car.toTown];

      let orderBonus = 0;
      if (car.orderId) {
        const ordIdx = this.orders.findIndex((o) => o.id === car.orderId);
        if (ordIdx !== -1) {
          orderBonus = this.orders[ordIdx].bonusFlorins;
          this.orders.splice(ordIdx, 1);
          this.ordersCompleted += 1;
        }
      } else {
        // Also fulfill matching order at destination if one exists
        const matchIdx = this.orders.findIndex(
          (o) => o.townId === car.toTown && o.bookType === car.bookType
        );
        if (matchIdx !== -1) {
          orderBonus = this.orders[matchIdx].bonusFlorins;
          this.orders.splice(matchIdx, 1);
          this.ordersCompleted += 1;
        }
      }

      const crestMult = this.getPriceBonusMultiplier();
      const quality = car.qualityBonus ?? 1.0;
      const earnedFlorins = Math.round(
        (bookCfg.basePricePerBatch * runCfg.revenueMultiplier * townCfg.payoutMultiplier +
          orderBonus) *
          crestMult *
          quality
      );

      // Exponential growth feel: network multiplier scales with owned print shops!
      const networkMult = 1 + (this.ownedShops.size - 1) * 0.45;
      const litGain = Math.min(
        26,
        bookCfg.literacyWeight * runCfg.impactMultiplier * 2.2 * networkMult * quality
      );
      const accGain = Math.min(
        26,
        bookCfg.accuracyWeight * runCfg.impactMultiplier * 2.1 * networkMult * quality
      );

      // Scaled historical book circulation count (reflecting European reprint ripple)
      const circulationRipple = Math.round(
        car.copies * (1 + this.ownedShops.size * 1.5) * (1 + this.literacy / 25)
      );

      this.florins += earnedFlorins;
      this.literacy = Math.min(100, +(this.literacy + litGain).toFixed(1));
      this.accuracy = Math.min(100, +(this.accuracy + accGain).toFixed(1));
      this.booksPrinted += circulationRipple;

      gameAudio.playSfx('coin_clink');
      this.emit('toast', {
        townId: car.toTown,
        text: `+${earnedFlorins} Fl · +${litGain.toFixed(1)}% Lit`,
        color: '#8c5a08',
      });

      this.checkCrestsAndMilestones();
    }
  }

  private spawnOrder(urgent: boolean): void {
    const candidates = TOWN_LIST.filter(
      (t) => !this.orders.some((o) => o.townId === t.id && o.urgent === urgent)
    );
    const pool = candidates.length > 0 ? candidates : TOWN_LIST;
    const town = pool[Math.floor(Math.random() * pool.length)];
    const bookType = town.demands[Math.floor(Math.random() * town.demands.length)];

    this.orders.push({
      id: `ord_${this.idSeq++}`,
      townId: town.id,
      bookType,
      urgent,
      bonusFlorins: urgent ? 48 : 22,
      timeRemainingSec: urgent ? 55 : 130,
      maxTimeSec: urgent ? 55 : 130,
    });
  }

  private triggerSupplyEvent(): void {
    const ownedArr = Array.from(this.ownedShops);
    const affectedTown = ownedArr[Math.floor(Math.random() * ownedArr.length)] ?? 'mainz';
    const kind = Math.random() < 0.5 ? 'ink_shortage' : 'paper_strike';

    if (kind === 'ink_shortage') {
      this.activeEvent = {
        id: `ev_${this.idSeq++}`,
        kind,
        affectedTown,
        title: `Ink & Alloy Shortage in ${TOWNS[affectedTown].name}!`,
        description: `Lampblack ink prices spiked in ${TOWNS[affectedTown].name}. Import ink from Nuremberg or another trade town to fill urgent orders!`,
        timeRemainingSec: 36,
      };
      this.spawnOrder(true);
      this.triggerConceptOnce('ink_shortage');
    } else {
      this.activeEvent = {
        id: `ev_${this.idSeq++}`,
        kind,
        affectedTown,
        title: `Paper Mill Strike in ${TOWNS[affectedTown].name}!`,
        description: `Local rag-paper mills shut down in ${TOWNS[affectedTown].name}. Order parchment & paper from Strasbourg or Venice!`,
        timeRemainingSec: 36,
      };
      this.triggerConceptOnce('paper_strike');
    }

    gameAudio.playSfx('alert_horn');
    this.emit('stateChanged');
  }

  private checkCrestsAndMilestones(): void {
    let newlyUnlocked = false;

    if (
      !this.unlockedCrests.has('mark1') &&
      (this.literacy >= 25 || this.ordersCompleted >= 3)
    ) {
      this.unlockedCrests.add('mark1');
      newlyUnlocked = true;
    }

    if (
      !this.unlockedCrests.has('mark2') &&
      this.accuracy >= 50 &&
      this.ownedShops.size >= 2
    ) {
      this.unlockedCrests.add('mark2');
      newlyUnlocked = true;
    }

    if (
      !this.unlockedCrests.has('royal') &&
      this.literacy >= 75 &&
      this.ownedShops.size >= 3
    ) {
      this.unlockedCrests.add('royal');
      newlyUnlocked = true;
    }

    if (newlyUnlocked) {
      gameAudio.playSfx('bell_chime', 1.1);
      this.triggerConceptOnce('press_marks');
    }

    const score = this.getScore();
    if (score > this.highScore) {
      this.highScore = score;
      void saveState('ink_type_trade_meta', {
        highScore: this.highScore,
        bestBooksPrinted: this.booksPrinted,
      });
    }

    if (!this.victoryReached && this.literacy >= 100 && this.accuracy >= 100) {
      this.victoryReached = true;
      this.paused = true;
      this.screen = 'gameover';
      gameAudio.playSfx('bell_chime', 1.25);
      this.emit('victory');
    }
  }

  triggerConceptOnce(conceptId: string): void {
    if (this.seenConcepts.has(conceptId)) return;
    const entry = CONCEPTS[conceptId];
    if (!entry) return;
    this.seenConcepts.add(conceptId);
    this.paused = true;
    this.emit('conceptPopup', entry);
  }

  dismissConceptPopup(): void {
    if (!this.pendingProofreadTown && this.screen === 'playing') {
      this.paused = false;
    }
    this.emit('stateChanged');
  }

  getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      score: this.getScore(),
      florins: this.florins,
      paper: this.paper,
      ink: this.ink,
      literacy: this.literacy,
      accuracy: this.accuracy,
      year: this.year,
      booksPrinted: this.booksPrinted,
      ordersCompleted: this.ordersCompleted,
      selectedTown: this.selectedTown,
      ownedShops: Array.from(this.ownedShops),
      unlockedCrests: Array.from(this.unlockedCrests),
      tutorialStep: this.tutorialStep,
      activeEvent: this.activeEvent ? { ...this.activeEvent } : null,
      apprentice: { ...this.apprentice },
      victoryReached: this.victoryReached,
      player: { x: this.cameraFocus.x, y: this.cameraFocus.y },
    };
  }
}
