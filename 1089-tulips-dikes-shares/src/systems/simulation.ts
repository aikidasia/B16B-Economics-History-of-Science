import EventEmitter from 'eventemitter3';
import {
  ERAS,
  INITIAL_CONCEPTS,
  POLDER_BUILD_COST,
  POLDER_LV1_ACRES,
  POLDER_LV1_INCOME,
  POLDER_LV2_ACRES,
  POLDER_LV2_INCOME,
  POLDER_UPGRADE_COST,
  ROUTE_TEMPLATES,
  TULIP_TEMPLATES,
} from '../data/gameData';
import {
  ActiveVoyage,
  ConceptEntry,
  DashboardTab,
  GameScreen,
  GameSnapshot,
  PolderTile,
  StormDecision,
  TulipId,
  TulipState,
  VoyageOffer,
} from '../types';

export interface SimEvents {
  'state-changed': [GameSnapshot];
  'concept-popup': [ConceptEntry];
  'floating-text': [{ area: 'polder' | 'harbor'; tileId?: number; text: string; color: string }];
  'sfx': ['coin' | 'windmill' | 'bell' | 'storm' | 'bubble_pop' | 'click' | 'fanfare'];
  'toast': [string];
}

export class MarketSimulation extends EventEmitter<SimEvents> {
  private screen: GameScreen = 'title';
  private turn = 0;
  private treasury = 600;
  private activeTab: DashboardTab = 'exchange';
  private tutorialStep = 1; // 1..4, 0 = done
  private polders: PolderTile[] = [];
  private voyageOffers: VoyageOffer[] = [];
  private activeVoyages: ActiveVoyage[] = [];
  private pendingStorm: StormDecision | null = null;
  private tulips: TulipState[] = [];
  private concepts: ConceptEntry[] = [];
  private shownPopups = new Set<string>();
  private bubblePopped = false;
  private peakTulipProfit = 0;
  private realizedTulipProfit = 0;
  private crashLoss = 0;
  private totalDividendsEarned = 0;
  private totalPolderEarned = 0;
  private lastSeasonMessage = 'Spring 1602: The Amsterdam Exchange opens its doors.';
  private rngState = 1602;
  private offerCounter = 0;

  constructor() {
    super();
    this.reset('title');
  }

  private rand(): number {
    // Simple deterministic LCG so runs feel lively yet reproducible
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  public reset(initialScreen: GameScreen = 'playing'): void {
    this.screen = initialScreen;
    this.turn = 0;
    this.treasury = 600;
    this.activeTab = 'exchange';
    this.tutorialStep = 1;
    this.pendingStorm = null;
    this.activeVoyages = [];
    this.bubblePopped = false;
    this.peakTulipProfit = 0;
    this.realizedTulipProfit = 0;
    this.crashLoss = 0;
    this.totalDividendsEarned = 0;
    this.totalPolderEarned = 0;
    this.rngState = 1602;
    this.offerCounter = 0;
    this.shownPopups.clear();
    this.lastSeasonMessage = 'Spring 1602: Welcome to Amsterdam! Fund your first spice voyage.';

    // 3x3 polder grid; center tile (id=4) starts drained as the player's inherited family polder
    this.polders = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const id = r * 3 + c;
        const starter = id === 4;
        this.polders.push({
          id,
          row: r,
          col: c,
          level: starter ? 1 : 0,
          acres: starter ? POLDER_LV1_ACRES : 0,
          incomePerSeason: starter ? POLDER_LV1_INCOME : 0,
        });
      }
    }

    this.concepts = INITIAL_CONCEPTS.map((c) => ({ ...c }));
    this.tulips = TULIP_TEMPLATES.map((t) => ({
      id: t.id,
      name: t.name,
      subtitle: t.subtitle,
      fundamentalValue: t.fundamentalValue,
      price: t.fundamentalValue,
      owned: 0,
      avgCost: 0,
      priceHistory: [t.fundamentalValue],
      fundamentalHistory: [t.fundamentalValue],
    }));

    this.generateVoyageOffers();
    this.emitChange();
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.reset('playing');
    this.emit('sfx', 'bell');
  }

  public setTab(tab: DashboardTab): void {
    if (this.activeTab === tab) return;
    this.activeTab = tab;
    this.emit('sfx', 'click');

    if (tab === 'tulips') {
      this.unlockConcept('fundamental_value', false);
      if (this.tutorialStep === 4) {
        this.tutorialStep = 0;
        this.emit('toast', 'Orientation complete! Grow your polders, diversify voyages, and beat the 1637 Tulip Bubble.');
      }
    }
    this.emitChange();
  }

  public skipTutorial(): void {
    this.tutorialStep = 0;
    this.emit('sfx', 'click');
    this.emitChange();
  }

  private generateVoyageOffers(): void {
    this.voyageOffers = ROUTE_TEMPLATES.map((tpl) => {
      const idx = (this.turn + this.offerCounter++) % tpl.shipNames.length;
      const costJitter = this.turn === 0 ? 1 : 0.92 + this.rand() * 0.18;
      const totalCost = Math.round((tpl.baseCost * costJitter) / 20) * 20;
      return {
        id: `offer_${this.turn}_${tpl.routeId}_${this.offerCounter}`,
        routeId: tpl.routeId,
        shipName: tpl.shipNames[idx],
        routeName: tpl.routeName,
        totalCost,
        expectedReturnMult: tpl.expectedReturnMult,
        stormChance: tpl.stormChance,
        durationSeasons: tpl.durationSeasons,
        riskLabel: tpl.riskLabel,
        purchasedPct: 0,
      };
    });
  }

  public buyShare(offerId: string, pct: number): boolean {
    if (this.screen !== 'playing' || this.pendingStorm) return false;
    const offer = this.voyageOffers.find((o) => o.id === offerId);
    if (!offer) return false;
    const remainingPct = 100 - offer.purchasedPct;
    const actualPct = Math.min(pct, remainingPct);
    if (actualPct <= 0) return false;

    const cost = Math.round((offer.totalCost * actualPct) / 100);
    if (this.treasury < cost) {
      this.emit('toast', `Need ƒ${cost} to buy a ${actualPct}% share in ${offer.shipName}.`);
      return false;
    }

    this.treasury -= cost;
    offer.purchasedPct += actualPct;

    const existing = this.activeVoyages.find((v) => v.id === offer.id);
    if (existing) {
      existing.invested += cost;
      existing.sharePct += actualPct;
    } else {
      this.activeVoyages.push({
        id: offer.id,
        routeId: offer.routeId,
        shipName: offer.shipName,
        routeName: offer.routeName,
        invested: cost,
        sharePct: actualPct,
        expectedReturnMult: offer.expectedReturnMult,
        stormChance: offer.stormChance,
        seasonsLeft: offer.durationSeasons,
        totalSeasons: offer.durationSeasons,
        stormResolved: false,
        jettisoned: false,
        inStorm: false,
      });
    }

    this.emit('sfx', 'bell');
    this.emit('floating-text', {
      area: 'harbor',
      text: `-${cost}ƒ (${actualPct}% share)`,
      color: '#153457',
    });

    if (this.activeVoyages.length >= 2) {
      this.unlockConcept('diversification', true);
    }

    if (this.tutorialStep === 1 && offer.routeId === 'spice') {
      this.emit('toast', `Great! You bought a ${actualPct}% share in ${offer.shipName}. Now click "Next Season ▸"!`);
    }

    this.emitChange();
    return true;
  }

  public buildOrUpgradePolder(tileId: number): boolean {
    if (this.screen !== 'playing' || this.pendingStorm) return false;
    const tile = this.polders.find((p) => p.id === tileId);
    if (!tile) return false;

    if (tile.level === 0) {
      if (this.treasury < POLDER_BUILD_COST) {
        this.emit('toast', `Need ƒ${POLDER_BUILD_COST} to build a Windmill Pump.`);
        return false;
      }
      this.treasury -= POLDER_BUILD_COST;
      tile.level = 1;
      tile.acres = POLDER_LV1_ACRES;
      tile.incomePerSeason = POLDER_LV1_INCOME;
      this.emit('sfx', 'windmill');
      this.emit('floating-text', {
        area: 'polder',
        tileId,
        text: `+${POLDER_LV1_ACRES} ac!`,
        color: '#2e6b3e',
      });
      this.unlockConcept('polder', true);

      if (this.tutorialStep === 3) {
        this.tutorialStep = 4;
        this.emit('toast', 'Windmill built! Now open the "🌷 Tulips" tab to learn about Price vs. Fundamental Value.');
      }
      this.emitChange();
      return true;
    }

    if (tile.level === 1) {
      if (this.treasury < POLDER_UPGRADE_COST) {
        this.emit('toast', `Need ƒ${POLDER_UPGRADE_COST} to upgrade to a Twin-Pump Windmill.`);
        return false;
      }
      this.treasury -= POLDER_UPGRADE_COST;
      tile.level = 2;
      tile.acres = POLDER_LV2_ACRES;
      tile.incomePerSeason = POLDER_LV2_INCOME;
      this.emit('sfx', 'windmill');
      this.emit('floating-text', {
        area: 'polder',
        tileId,
        text: `Twin-Pump! +ƒ${POLDER_LV2_INCOME}/szn`,
        color: '#8f5c14',
      });
      this.emitChange();
      return true;
    }

    this.emit('toast', 'This polder is already at maximum Twin-Pump fertility!');
    return false;
  }

  public buyTulip(id: TulipId): boolean {
    if (this.screen !== 'playing' || this.pendingStorm) return false;
    const tulip = this.tulips.find((t) => t.id === id);
    if (!tulip) return false;
    if (this.treasury < tulip.price) {
      this.emit('toast', `Need ƒ${tulip.price} to buy 1 ${tulip.name} bulb.`);
      return false;
    }

    const totalCostBefore = tulip.avgCost * tulip.owned;
    this.treasury -= tulip.price;
    tulip.owned += 1;
    tulip.avgCost = Math.round((totalCostBefore + tulip.price) / tulip.owned);

    this.emit('sfx', 'coin');
    this.unlockConcept('fundamental_value', false);
    this.emitChange();
    return true;
  }

  public sellTulip(id: TulipId, sellAll = false): boolean {
    if (this.screen !== 'playing' || this.pendingStorm) return false;
    const tulip = this.tulips.find((t) => t.id === id);
    if (!tulip || tulip.owned <= 0) return false;

    const qty = sellAll ? tulip.owned : 1;
    const proceeds = qty * tulip.price;
    const costBasis = qty * tulip.avgCost;
    const profit = proceeds - costBasis;

    this.treasury += proceeds;
    tulip.owned -= qty;
    if (tulip.owned === 0) tulip.avgCost = 0;

    this.realizedTulipProfit += profit;
    if (this.realizedTulipProfit > this.peakTulipProfit) {
      this.peakTulipProfit = this.realizedTulipProfit;
    }

    this.emit('sfx', 'coin');
    this.emit(
      'toast',
      `Sold ${qty}× ${tulip.name} for ƒ${proceeds} (${profit >= 0 ? '+' : ''}ƒ${profit}).`
    );
    this.emitChange();
    return true;
  }

  public advanceSeason(): void {
    if (this.screen !== 'playing' || this.pendingStorm) return;

    // 1. Check if any active voyage hits a storm before returning
    for (const v of this.activeVoyages) {
      if (!v.stormResolved) {
        const forceTutorialStorm = this.tutorialStep === 1 && v.routeId === 'spice';
        const hitsStorm = forceTutorialStorm || this.rand() < v.stormChance;
        if (hitsStorm) {
          v.inStorm = true;
          const jettisonPayout = Math.round(v.invested * (1 + (v.expectedReturnMult - 1) * 0.35));
          const braveSuccessPayout = Math.round(v.invested * v.expectedReturnMult);
          this.pendingStorm = {
            voyageId: v.id,
            shipName: v.shipName,
            routeName: v.routeName,
            invested: v.invested,
            sharePct: v.sharePct,
            jettisonPayout,
            braveSuccessPayout,
            braveLossChance: v.routeId === 'spice' ? 0.55 : v.routeId === 'silk' ? 0.45 : 0.3,
          };
          if (this.tutorialStep === 1) {
            this.tutorialStep = 2;
          }
          this.emit('sfx', 'storm');
          this.emitChange();
          return;
        }
        v.stormResolved = true;
      }
    }

    // 2. No pending storms — resolve season!
    this.completeSeasonAdvance();
  }

  public resolveStorm(action: 'jettison' | 'brave'): void {
    if (!this.pendingStorm) return;
    const decision = this.pendingStorm;
    const voyage = this.activeVoyages.find((v) => v.id === decision.voyageId);
    this.pendingStorm = null;

    if (voyage) {
      voyage.stormResolved = true;
      voyage.inStorm = false;

      if (action === 'jettison') {
        voyage.jettisoned = true;
        this.unlockConcept('risk_management', true);
        this.emit('sfx', 'coin');
        this.emit('toast', `${voyage.shipName} jettisoned heavy cargo and rode out the gale safely!`);
      } else {
        const sank = this.rand() < decision.braveLossChance;
        if (sank) {
          // Hull lost at sea
          this.activeVoyages = this.activeVoyages.filter((v) => v.id !== voyage.id);
          this.emit('sfx', 'storm');
          this.emit('floating-text', {
            area: 'harbor',
            text: `${voyage.shipName} lost!`,
            color: '#a83232',
          });
          this.emit('toast', `Disaster! ${voyage.shipName} was lost in the gale (-ƒ${voyage.invested}).`);
          this.unlockConcept('risk_management', true);
        } else {
          this.emit('sfx', 'bell');
          this.emit('toast', `${voyage.shipName} braved the storm intact with full cargo!`);
        }
      }
    }

    // Check if another active voyage also hits a storm; if not, finish season
    this.advanceSeason();
  }

  private completeSeasonAdvance(): void {
    // Harvest polders
    const polderIncome = this.polders.reduce((sum, p) => sum + p.incomePerSeason, 0);
    if (polderIncome > 0) {
      this.treasury += polderIncome;
      this.totalPolderEarned += polderIncome;
      this.emit('floating-text', {
        area: 'polder',
        text: `+ƒ${polderIncome} Polders`,
        color: '#2e6b3e',
      });
    }

    // Resolve returning voyages & pay dividends
    let dividendTotal = 0;
    const stillAtSea: ActiveVoyage[] = [];
    for (const v of this.activeVoyages) {
      v.seasonsLeft -= 1;
      if (v.seasonsLeft <= 0) {
        const mult = v.jettisoned
          ? 1 + (v.expectedReturnMult - 1) * 0.35
          : v.expectedReturnMult * (0.94 + this.rand() * 0.14);
        const payout = Math.round(v.invested * mult);
        dividendTotal += payout;
      } else {
        stillAtSea.push(v);
      }
    }
    this.activeVoyages = stillAtSea;

    if (dividendTotal > 0) {
      this.treasury += dividendTotal;
      this.totalDividendsEarned += dividendTotal;
      this.emit('sfx', 'coin');
      this.emit('floating-text', {
        area: 'harbor',
        text: `+ƒ${dividendTotal} Dividends`,
        color: '#b87614',
      });
      this.unlockConcept('dividend', false);

      if (this.tutorialStep === 2) {
        this.tutorialStep = 3;
      }
    } else if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
    }

    // Advance turn & era
    this.turn = Math.min(this.turn + 1, ERAS.length - 1);
    const era = ERAS[this.turn];

    // Update tulip market prices vs. fundamental values
    const preCrashValue = this.getTulipPortfolioValue();
    for (const t of this.tulips) {
      const tpl = TULIP_TEMPLATES.find((x) => x.id === t.id)!;
      // Fundamental value grows only very slightly over 35 years
      const nextFund = Math.round(tpl.fundamentalValue * (1 + this.turn * 0.012));
      t.fundamentalValue = nextFund;

      let mult = era.tulipMultiplier;
      if (era.isCrash) {
        mult = 0.85 + this.rand() * 0.18;
      } else if (mult > 1.5) {
        mult = 1 + (mult - 1) * tpl.volatility * (0.95 + this.rand() * 0.12);
      } else {
        mult = mult * (0.96 + this.rand() * 0.08);
      }
      t.price = Math.max(12, Math.round(nextFund * mult));
      t.priceHistory.push(t.price);
      t.fundamentalHistory.push(nextFund);
    }

    if (era.isCrash) {
      this.bubblePopped = true;
      const postCrashValue = this.getTulipPortfolioValue();
      this.crashLoss = Math.max(0, preCrashValue - postCrashValue);
      this.emit('sfx', 'bubble_pop');
      this.unlockConcept('speculative_bubble', true);
    } else if (this.getBubbleRatio() >= 2.6 && !this.shownPopups.has('speculative_bubble')) {
      this.unlockConcept('speculative_bubble', true);
    }

    // Refresh voyage offers for the new season
    this.generateVoyageOffers();

    const parts: string[] = [`${era.season} ${era.year}: ${era.headline}.`];
    if (polderIncome > 0) parts.push(`Polders +ƒ${polderIncome}`);
    if (dividendTotal > 0) parts.push(`Dividends +ƒ${dividendTotal}`);
    this.lastSeasonMessage = parts.join(' • ');
    this.emit('toast', this.lastSeasonMessage);

    if (era.isFinal) {
      this.screen = 'gameover';
      this.emit('sfx', 'fanfare');
    }

    this.emitChange();
  }

  private unlockConcept(id: string, showPopup: boolean): void {
    const entry = this.concepts.find((c) => c.id === id);
    if (!entry) return;
    entry.unlocked = true;
    if (showPopup && !this.shownPopups.has(id)) {
      this.shownPopups.add(id);
      this.emit('concept-popup', entry);
    }
  }

  private getTulipPortfolioValue(): number {
    return this.tulips.reduce((sum, t) => sum + t.owned * t.price, 0);
  }

  private getPolderAssetValue(): number {
    return this.polders.reduce((sum, p) => {
      if (p.level === 1) return sum + POLDER_BUILD_COST;
      if (p.level === 2) return sum + POLDER_BUILD_COST + POLDER_UPGRADE_COST;
      return sum;
    }, 0);
  }

  private getActiveShipValue(): number {
    return this.activeVoyages.reduce((sum, v) => sum + v.invested, 0);
  }

  public getBubbleRatio(): number {
    const avgRatio =
      this.tulips.reduce((sum, t) => sum + t.price / Math.max(1, t.fundamentalValue), 0) /
      this.tulips.length;
    return Math.round(avgRatio * 10) / 10;
  }

  private computeDiversification(): { score: number; label: 'Concentrated' | 'Balanced' | 'Diversified' } {
    const polderVal = this.getPolderAssetValue();
    const shipVal = this.getActiveShipValue();
    const tulipVal = this.getTulipPortfolioValue();
    const total = Math.max(1, this.treasury + polderVal + shipVal + tulipVal);

    const drainedCount = this.polders.filter((p) => p.level > 0).length;
    const tulipShare = tulipVal / total;
    const polderShare = polderVal / total;

    let score = 45;
    score += Math.min(25, drainedCount * 7);
    score += Math.min(20, this.activeVoyages.length * 10);
    if (polderShare >= 0.2 && polderShare <= 0.65) score += 10;
    if (tulipShare > 0.45 && this.getBubbleRatio() > 2.2) score -= 35; // High bubble exposure penalty
    score = Math.max(10, Math.min(100, Math.round(score)));

    const label =
      score >= 72 ? 'Diversified' : score >= 45 ? 'Balanced' : 'Concentrated';
    return { score, label };
  }

  public getSnapshot(): GameSnapshot {
    const era = ERAS[this.turn];
    const polderVal = this.getPolderAssetValue();
    const shipVal = this.getActiveShipValue();
    const tulipVal = this.getTulipPortfolioValue();
    const netWorth = Math.round(this.treasury + polderVal + shipVal + tulipVal);
    const polderAcres = this.polders.reduce((sum, p) => sum + p.acres, 0);
    const polderIncome = this.polders.reduce((sum, p) => sum + p.incomePerSeason, 0);
    const div = this.computeDiversification();

    return {
      screen: this.screen,
      turn: this.turn,
      year: era.year,
      season: era.season,
      headline: era.headline,
      treasury: Math.round(this.treasury),
      netWorth,
      score: netWorth,
      polderAcres,
      polderIncome,
      diversificationScore: div.score,
      riskLabel: div.label,
      activeTab: this.activeTab,
      tutorialStep: this.tutorialStep,
      polders: this.polders.map((p) => ({ ...p })),
      voyageOffers: this.voyageOffers.map((o) => ({ ...o })),
      activeVoyages: this.activeVoyages.map((v) => ({ ...v })),
      pendingStorm: this.pendingStorm ? { ...this.pendingStorm } : null,
      tulips: this.tulips.map((t) => ({
        ...t,
        priceHistory: [...t.priceHistory],
        fundamentalHistory: [...t.fundamentalHistory],
      })),
      bubbleRatio: this.getBubbleRatio(),
      bubblePopped: this.bubblePopped,
      peakTulipProfit: Math.round(this.peakTulipProfit),
      crashLoss: Math.round(this.crashLoss),
      totalDividendsEarned: Math.round(this.totalDividendsEarned),
      totalPolderEarned: Math.round(this.totalPolderEarned),
      concepts: this.concepts.map((c) => ({ ...c })),
      lastSeasonMessage: this.lastSeasonMessage,
    };
  }

  private emitChange(): void {
    this.emit('state-changed', this.getSnapshot());
  }
}
