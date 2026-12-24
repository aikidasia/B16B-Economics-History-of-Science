import EventEmitter from 'eventemitter3';
import {
  DISTRICT_MILESTONES,
  EDU_CARDS,
  TOOL_COSTS,
  TRADE_GOODS_CATALOG,
} from './education';
import type {
  CityStateSnapshot,
  EduCardDef,
  EduCardId,
  TileData,
  ToolId,
  TutorialStepDef,
  WeightChallenge,
} from './types';

export const GRID_ROWS = 12;
export const GRID_COLS = 12;

export interface SimEvents {
  stateChanged: (snapshot: CityStateSnapshot) => void;
  gridChanged: () => void;
  showEduCard: (card: EduCardDef) => void;
  openWeightCheck: (challenge: WeightChallenge) => void;
  toast: (message: string, tone?: 'info' | 'good' | 'warn') => void;
  sfx: (key: 'brick' | 'drain' | 'ripple' | 'alert' | 'celebrate' | 'weight_ok' | 'weight_err' | 'click') => void;
  tileEffect: (row: number, col: number, kind: 'place' | 'ripple' | 'celebrate' | 'seal' | 'warn') => void;
  tracePollution: (from: { row: number; col: number }, to: { row: number; col: number }) => void;
}

const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    stepIndex: 0,
    totalSteps: 5,
    title: 'Lay a Right-Angle Grid Street',
    body: 'Select Street below and tap the glowing plateau tile (Elevation 3) to extend Mohenjo-Daro’s neat grid.',
    requiredTool: 'street',
    highlightTile: { row: 2, col: 6 },
  },
  {
    stepIndex: 1,
    totalSteps: 5,
    title: 'Build a Mud-Brick House',
    body: 'Now select House and place a home next to your new street on the glowing tile.',
    requiredTool: 'house',
    highlightTile: { row: 2, col: 7 },
  },
  {
    stepIndex: 2,
    totalSteps: 5,
    title: 'Connect a Gravity-Fed Brick Drain',
    body: 'Water flows downhill from Elevation 3 -> 2 -> 1 -> 0! Select Brick Drain and tap the glowing tile to link your house downhill to the river.',
    requiredTool: 'drain',
    highlightTile: { row: 3, col: 7 },
  },
  {
    stepIndex: 3,
    totalSteps: 5,
    title: 'Clear a Silt Blockage',
    body: 'A junction box is steaming with trapped wastewater! Select Inspect / Clear and tap the steaming drain to scoop out the silt.',
    requiredTool: 'inspect',
    highlightTile: { row: 5, col: 7 },
  },
  {
    stepIndex: 4,
    totalSteps: 5,
    title: 'Verify Standardized Trade Weights',
    body: 'Tap the glowing Market Stall in the lower square to inspect the merchant’s cubical stone weights and earn Reputation!',
    requiredTool: 'inspect',
    highlightTile: { row: 6, col: 6 },
  },
];

export class CitySimulation extends EventEmitter<SimEvents> {
  public grid: TileData[][] = [];
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public selectedTool: ToolId = 'street';
  public showElevation = true;

  public civicHealth = 86;
  public reputation = 100;
  public population = 24;
  public bricks = 160;
  public districtIndex = 0;
  public celebrationTimer = 0;

  public tutorialActive = true;
  public tutorialStep = 0;

  public activeWeightChallenge: WeightChallenge | null = null;
  public lastFocusTile = { row: 4, col: 5 };

  private seenEduCards = new Set<EduCardId>();
  private siltTimer = 0;
  private incomeTimer = 0;
  private bathTimer = 0;
  private stallRefreshTimer = 0;
  private tradeCatalogCursor = 0;
  private paused = false;

  constructor() {
    super();
    this.resetWorld();
  }

  public resetWorld(): void {
    this.grid = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      const rowArr: TileData[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        const elevation = r <= 2 ? 3 : r <= 5 ? 2 : r <= 8 ? 1 : 0;
        const isRiver = r >= 10;
        rowArr.push({
          row: r,
          col: c,
          elevation,
          kind: isRiver ? 'river' : 'empty',
          hasDrain: false,
          isOutlet: false,
          siltBlocked: false,
          drainState: 'none',
          flowTarget: null,
          drained: false,
          hasCleanWater: false,
          wellContaminated: false,
          pollutionSource: null,
          bathQueue: 0,
          bathClean: false,
          stallNeedsCheck: false,
          stallVerified: false,
          stallChallengeTarget: 6,
          stallGoodsName: 'Barley Sack',
        });
      }
      this.grid.push(rowArr);
    }

    // Central Civic Square
    this.grid[4][5].kind = 'central_square';

    // Starter Main Grid Streets (right-angle Mohenjo-Daro grid)
    for (let r = 1; r <= 9; r++) {
      if (r !== 4) this.grid[r][5].kind = 'street';
    }
    for (let c = 2; c <= 8; c++) {
      if (c !== 5) this.grid[4][c].kind = 'street';
    }

    // Starter Mud-Brick Houses on upper-left terrace
    this.grid[2][4].kind = 'house';
    this.grid[3][4].kind = 'house';

    // Starter Covered Brick Drain along col 4 down to riverbank outlet (9,4)
    for (let r = 2; r <= 9; r++) {
      this.grid[r][4].hasDrain = true;
      if (r === 9) this.grid[r][4].isOutlet = true;
    }

    // Starter lower drain line along col 7 (rows 4..9) ready for tutorial house at (2,7)
    for (let r = 4; r <= 9; r++) {
      this.grid[r][7].hasDrain = true;
      if (r === 9) this.grid[r][7].isOutlet = true;
    }

    // Starter Residential Well at (3,6)
    this.grid[3][6].kind = 'well';

    // Starter Market Stall at (6,6)
    this.seedMarketStall(6, 6, true);

    // Decorative riverside & plateau Date Palms
    const palmCoords: Array<[number, number]> = [
      [9, 1],
      [9, 2],
      [9, 9],
      [9, 10],
      [0, 1],
      [0, 10],
    ];
    for (const [pr, pc] of palmCoords) {
      if (this.grid[pr][pc].kind === 'empty') {
        this.grid[pr][pc].kind = 'palm';
      }
    }

    this.civicHealth = 86;
    this.reputation = 100;
    this.bricks = 160;
    this.districtIndex = 0;
    this.celebrationTimer = 0;
    this.tutorialActive = true;
    this.tutorialStep = 0;
    this.selectedTool = 'street';
    this.activeWeightChallenge = null;
    this.seenEduCards.clear();
    this.siltTimer = 0;
    this.incomeTimer = 0;
    this.bathTimer = 0;
    this.stallRefreshTimer = 0;
    this.tradeCatalogCursor = 1;

    this.recomputeSanitation();
    this.emit('gridChanged');
    this.emit('stateChanged', this.getSnapshot());
  }

  private seedMarketStall(r: number, c: number, needsCheck: boolean): void {
    const tile = this.grid[r][c];
    const item = TRADE_GOODS_CATALOG[this.tradeCatalogCursor % TRADE_GOODS_CATALOG.length];
    this.tradeCatalogCursor++;
    tile.kind = 'market_stall';
    tile.stallNeedsCheck = needsCheck;
    tile.stallVerified = !needsCheck;
    tile.stallChallengeTarget = item.target;
    tile.stallGoodsName = item.name;
  }

  public startGame(): void {
    this.screen = 'playing';
    this.emit('stateChanged', this.getSnapshot());
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public setTool(tool: ToolId): void {
    this.selectedTool = tool;
    this.emit('sfx', 'click');
    this.emit('stateChanged', this.getSnapshot());
  }

  public toggleElevation(): boolean {
    this.showElevation = !this.showElevation;
    this.emit('sfx', 'click');
    this.emit('gridChanged');
    this.emit('stateChanged', this.getSnapshot());
    return this.showElevation;
  }

  public skipTutorial(): void {
    if (!this.tutorialActive) return;
    this.tutorialActive = false;
    this.emit('sfx', 'click');
    this.emit('toast', 'Tutorial skipped — build and expand Mohenjo-Daro freely!', 'info');
    this.emit('stateChanged', this.getSnapshot());
  }

  public getCurrentTutorialStep(): TutorialStepDef | null {
    if (!this.tutorialActive || this.tutorialStep >= TUTORIAL_STEPS.length) {
      return null;
    }
    return TUTORIAL_STEPS[this.tutorialStep];
  }

  public triggerEduCardOnce(id: EduCardId): void {
    if (this.seenEduCards.has(id)) return;
    this.seenEduCards.add(id);
    this.emit('showEduCard', EDU_CARDS[id]);
  }

  public getTile(row: number, col: number): TileData | null {
    if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return null;
    return this.grid[row][col];
  }

  public getNeighbors(row: number, col: number): TileData[] {
    const out: TileData[] = [];
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    for (const [dr, dc] of dirs) {
      const n = this.getTile(row + dr, col + dc);
      if (n) out.push(n);
    }
    return out;
  }

  public interactTile(row: number, col: number): boolean {
    const tile = this.getTile(row, col);
    if (!tile || this.screen !== 'playing') return false;
    this.lastFocusTile = { row, col };

    if (tile.kind === 'river') {
      this.emit('toast', 'That is the indigo Indus River! Place drain outlets on the Riverbank (Elevation 0).', 'info');
      return false;
    }

    // Convenience: clicking a steaming blocked drain always clears it if not demolishing
    if (tile.siltBlocked && this.selectedTool !== 'demolish') {
      return this.clearSilt(tile);
    }

    // Convenience: clicking a market stall needing weight inspection opens the scale check
    if (tile.kind === 'market_stall' && tile.stallNeedsCheck && this.selectedTool !== 'demolish') {
      this.openStallInspection(tile);
      return true;
    }

    switch (this.selectedTool) {
      case 'inspect':
        return this.inspectTile(tile);
      case 'street':
        return this.placeStreet(tile);
      case 'house':
        return this.placeHouse(tile);
      case 'drain':
        return this.placeDrain(tile);
      case 'well':
        return this.placeWell(tile);
      case 'great_bath':
        return this.placeGreatBath(tile);
      case 'demolish':
        return this.demolishTile(tile);
    }
  }

  private spendBricks(cost: number): boolean {
    if (this.bricks < cost) {
      this.emit('toast', `Need ${cost} Clay Bricks! Verified stalls and drained houses earn bricks.`, 'warn');
      this.emit('sfx', 'weight_err');
      return false;
    }
    this.bricks -= cost;
    return true;
  }

  private placeStreet(tile: TileData): boolean {
    if (tile.kind !== 'empty' && tile.kind !== 'palm') {
      this.emit('toast', 'Choose an open tile for a mud-brick grid street.', 'info');
      return false;
    }
    if (!this.spendBricks(TOOL_COSTS.street)) return false;
    tile.kind = 'street';
    this.recomputeSanitation();
    this.emit('sfx', 'brick');
    this.emit('tileEffect', tile.row, tile.col, 'place');

    if (this.tutorialActive && this.tutorialStep === 0) {
      this.advanceTutorial();
    }
    this.emit('gridChanged');
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  private placeHouse(tile: TileData): boolean {
    if (tile.kind !== 'empty' && tile.kind !== 'palm') {
      this.emit('toast', 'Build houses on open earthen tiles.', 'info');
      return false;
    }
    if (tile.row === 9) {
      this.emit('toast', 'Keep the Riverbank (Elevation 0) clear for streets and drain outlets!', 'warn');
      return false;
    }
    if (!this.spendBricks(TOOL_COSTS.house)) return false;
    tile.kind = 'house';
    this.recomputeSanitation();
    this.emit('sfx', 'brick');
    this.emit('tileEffect', tile.row, tile.col, 'place');

    if (!tile.drained) {
      this.emit('toast', 'House built! Connect a downhill Covered Brick Drain to keep it spotless.', 'info');
    } else {
      this.emit('toast', 'House built and connected to flowing drainage!', 'good');
    }

    if (this.tutorialActive && this.tutorialStep === 1) {
      this.advanceTutorial();
    }

    this.checkMilestones();
    this.emit('gridChanged');
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  private placeDrain(tile: TileData): boolean {
    if (tile.hasDrain) {
      this.emit('toast', 'A covered brick drain is already built here.', 'info');
      return false;
    }
    if (tile.kind === 'central_square') {
      this.emit('toast', 'Route drains around the Central Civic Square.', 'info');
      return false;
    }
    if (!this.spendBricks(TOOL_COSTS.drain)) return false;

    tile.hasDrain = true;
    tile.isOutlet = tile.row === 9;
    this.recomputeSanitation();
    this.emit('sfx', 'drain');
    this.emit('tileEffect', tile.row, tile.col, tile.drainState === 'flowing' ? 'ripple' : 'place');

    if (tile.drainState === 'flowing') {
      this.emit('sfx', 'ripple');
      this.emit('toast', 'Clean downhill flow connected to the Indus River!', 'good');
    } else {
      this.emit('toast', 'Drain placed! Extend it downhill to Elevation 0 (Riverbank) so water flows.', 'info');
    }

    this.triggerEduCardOnce('elevation_drains');

    if (this.tutorialActive && this.tutorialStep === 2) {
      // Advance once player places a flowing drain (or on the highlighted tile)
      if (tile.drainState === 'flowing' || (tile.row === 3 && tile.col === 7)) {
        this.advanceTutorial();
        // Trigger guided silt blockage at (5,7) for Step 3
        const blockageTile = this.grid[5][7];
        if (blockageTile.hasDrain) {
          blockageTile.siltBlocked = true;
          this.recomputeSanitation();
          this.emit('sfx', 'alert');
          this.triggerEduCardOnce('silt_blockage');
        }
      }
    }

    this.checkMilestones();
    this.emit('gridChanged');
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  private placeWell(tile: TileData): boolean {
    if (tile.kind !== 'empty' && tile.kind !== 'palm') {
      this.emit('toast', 'Place residential wells on open earthen tiles.', 'info');
      return false;
    }
    if (tile.row === 9) {
      this.emit('toast', 'Build wells on higher terraces (Elevation 1–3) for clean groundwater.', 'info');
      return false;
    }
    if (!this.spendBricks(TOOL_COSTS.well)) return false;
    tile.kind = 'well';
    this.recomputeSanitation();
    this.emit('sfx', 'brick');
    this.emit('tileEffect', tile.row, tile.col, 'ripple');
    this.emit('toast', 'Residential Well dug! Supplies fresh water to nearby homes & baths.', 'good');
    this.emit('gridChanged');
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  private placeGreatBath(tile: TileData): boolean {
    if (tile.kind !== 'empty' && tile.kind !== 'palm') {
      this.emit('toast', 'Choose an open earthen tile for the communal Great Bath.', 'info');
      return false;
    }
    if (tile.row === 9) {
      this.emit('toast', 'Build the Great Bath on Elevation 1–3 so wastewater can drain downhill.', 'warn');
      return false;
    }
    if (!this.spendBricks(TOOL_COSTS.great_bath)) return false;
    tile.kind = 'great_bath';
    tile.bathQueue = 2;
    this.recomputeSanitation();
    this.emit('sfx', 'brick');
    this.emit('tileEffect', tile.row, tile.col, 'place');
    this.triggerEduCardOnce('great_bath');

    if (tile.bathClean) {
      this.emit('toast', 'Great Bath opened! Clean water & drains keep citizens thriving.', 'good');
    } else {
      this.emit('toast', 'Great Bath built! Connect a flowing drain & nearby clean well to serve visitors.', 'warn');
    }

    this.checkMilestones();
    this.emit('gridChanged');
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  private demolishTile(tile: TileData): boolean {
    if (tile.kind === 'central_square' || tile.kind === 'market_stall') {
      this.emit('toast', 'Civic landmarks and market stalls cannot be demolished.', 'warn');
      return false;
    }
    let changed = false;
    if (tile.kind !== 'empty') {
      const refund = Math.floor((TOOL_COSTS[tile.kind] ?? 6) * 0.5);
      tile.kind = 'empty';
      tile.bathQueue = 0;
      this.bricks += refund;
      changed = true;
    } else if (tile.hasDrain) {
      tile.hasDrain = false;
      tile.isOutlet = false;
      tile.siltBlocked = false;
      this.bricks += 4;
      changed = true;
    }
    if (!changed) return false;
    this.recomputeSanitation();
    this.emit('sfx', 'brick');
    this.emit('gridChanged');
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  private clearSilt(tile: TileData): boolean {
    tile.siltBlocked = false;
    const prevContaminated = this.countContaminatedWells();
    this.recomputeSanitation();
    const newContaminated = this.countContaminatedWells();

    this.reputation += 15;
    this.bricks += 10;
    this.emit('sfx', 'ripple');
    this.emit('tileEffect', tile.row, tile.col, 'ripple');

    if (newContaminated < prevContaminated) {
      this.reputation += 20;
      this.emit('toast', 'Upstream blockage cleared! Polluted well water is clean again (+35 Rep)!', 'good');
    } else {
      this.emit('toast', 'Silt cleared! Clean indigo water ripples downhill (+15 Rep).', 'good');
    }

    if (this.tutorialActive && this.tutorialStep === 3) {
      this.advanceTutorial();
      this.triggerEduCardOnce('trade_weights');
    }

    this.checkMilestones();
    this.emit('gridChanged');
    this.emit('stateChanged', this.getSnapshot());
    return true;
  }

  private inspectTile(tile: TileData): boolean {
    if (tile.siltBlocked) {
      return this.clearSilt(tile);
    }
    if (tile.kind === 'market_stall') {
      if (tile.stallNeedsCheck) {
        this.openStallInspection(tile);
      } else {
        this.emit('toast', 'This merchant stall carries the golden Harappan weight seal!', 'good');
      }
      return true;
    }
    if (tile.kind === 'well') {
      if (tile.wellContaminated && tile.pollutionSource) {
        this.emit('tracePollution', { row: tile.row, col: tile.col }, tile.pollutionSource);
        this.emit(
          'toast',
          `Contaminated Well! Follow the dashed trace upstream to clear the blocked drain!`,
          'warn'
        );
        this.emit('sfx', 'alert');
      } else {
        this.emit('toast', 'Clean Residential Well — supplying fresh water to nearby homes.', 'good');
        this.emit('sfx', 'click');
      }
      return true;
    }
    if (tile.kind === 'great_bath') {
      if (tile.bathClean) {
        this.emit('toast', `Great Bath is spotless! ${tile.bathQueue} citizens enjoying clean water.`, 'good');
      } else {
        const missing = !tile.drained ? 'a flowing downhill drain' : 'a clean nearby well';
        this.emit('toast', `Great Bath needs ${missing} to clear the visitor queue (${tile.bathQueue} waiting).`, 'warn');
      }
      this.emit('sfx', 'click');
      return true;
    }
    if (tile.kind === 'house') {
      const status = tile.drained ? 'Connected to flowing drain' : 'Needs a downhill Brick Drain!';
      this.emit('toast', `Mud-Brick House (Elev ${tile.elevation}): ${status}`, tile.drained ? 'good' : 'warn');
      this.emit('sfx', 'click');
      return true;
    }
    this.emit('toast', `Elevation Tier ${tile.elevation} — water flows from higher numbers to 0 (Riverbank).`, 'info');
    this.emit('sfx', 'click');
    return true;
  }

  private openStallInspection(tile: TileData): void {
    this.triggerEduCardOnce('trade_weights');
    this.activeWeightChallenge = {
      row: tile.row,
      col: tile.col,
      goodsName: tile.stallGoodsName,
      targetUnits: tile.stallChallengeTarget,
      currentUnits: 0,
    };
    this.emit('sfx', 'click');
    this.emit('openWeightCheck', { ...this.activeWeightChallenge });
  }

  public addWeightToScale(units: number): { status: 'under' | 'exact' | 'over'; challenge: WeightChallenge | null } {
    const ch = this.activeWeightChallenge;
    if (!ch) return { status: 'under', challenge: null };
    ch.currentUnits += units;

    if (ch.currentUnits === ch.targetUnits) {
      const tile = this.getTile(ch.row, ch.col);
      if (tile && tile.kind === 'market_stall') {
        tile.stallNeedsCheck = false;
        tile.stallVerified = true;
      }
      this.reputation += 25;
      this.bricks += 30;
      this.emit('sfx', 'weight_ok');
      this.emit('tileEffect', ch.row, ch.col, 'seal');
      this.emit('toast', `Weights Verified (${ch.targetUnits} units)! +25 Reputation & +30 Bricks!`, 'good');

      if (this.tutorialActive && this.tutorialStep === 4) {
        this.advanceTutorial();
      }
      this.activeWeightChallenge = null;
      this.recomputeSanitation();
      this.checkMilestones();
      this.emit('gridChanged');
      this.emit('stateChanged', this.getSnapshot());
      return { status: 'exact', challenge: ch };
    }

    if (ch.currentUnits > ch.targetUnits) {
      this.emit('sfx', 'weight_err');
      return { status: 'over', challenge: { ...ch } };
    }

    this.emit('sfx', 'click');
    return { status: 'under', challenge: { ...ch } };
  }

  public resetWeightScale(): WeightChallenge | null {
    if (!this.activeWeightChallenge) return null;
    this.activeWeightChallenge.currentUnits = 0;
    this.emit('sfx', 'click');
    return { ...this.activeWeightChallenge };
  }

  public closeWeightScale(): void {
    this.activeWeightChallenge = null;
  }

  private advanceTutorial(): void {
    this.tutorialStep++;
    if (this.tutorialStep >= TUTORIAL_STEPS.length) {
      this.tutorialActive = false;
      this.reputation += 35;
      this.bricks += 35;
      this.emit('sfx', 'celebrate');
      this.emit('toast', 'Tutorial Complete! Expand Mohenjo-Daro to trigger a District Celebration!', 'good');
    } else {
      const next = TUTORIAL_STEPS[this.tutorialStep];
      if (next.requiredTool) {
        this.selectedTool = next.requiredTool;
      }
    }
    this.emit('stateChanged', this.getSnapshot());
  }

  public recomputeSanitation(): void {
    // 1. Reset drain states
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.grid[r][c];
        t.drainState = 'none';
        t.flowTarget = null;
        t.drained = false;
        t.hasCleanWater = false;
        t.wellContaminated = false;
        t.pollutionSource = null;
        t.bathClean = false;
      }
    }

    // 2. Backwards BFS from unobstructed riverbank outlets (row 9) along uphill-or-level links
    // Drain A can flow into neighbor B if B.elevation <= A.elevation and A is not siltBlocked.
    const queue: TileData[] = [];
    for (let c = 0; c < GRID_COLS; c++) {
      const outlet = this.grid[9][c];
      if (outlet.hasDrain) {
        outlet.isOutlet = true;
        if (outlet.siltBlocked) {
          outlet.drainState = 'blocked';
        } else {
          outlet.drainState = 'flowing';
          outlet.flowTarget = { row: 10, col: c };
          queue.push(outlet);
        }
      }
    }

    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const nb of this.getNeighbors(curr.row, curr.col)) {
        if (!nb.hasDrain || nb.drainState !== 'none') continue;
        // nb can flow into curr if curr.elevation <= nb.elevation (downhill or same terrace)
        if (curr.elevation <= nb.elevation) {
          if (nb.siltBlocked) {
            nb.drainState = 'blocked';
          } else {
            nb.drainState = 'flowing';
            nb.flowTarget = { row: curr.row, col: curr.col };
            queue.push(nb);
          }
        }
      }
    }

    // Mark remaining drains as blocked or backed_up
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.grid[r][c];
        if (!t.hasDrain) continue;
        if (t.siltBlocked) {
          t.drainState = 'blocked';
        } else if (t.drainState === 'none') {
          t.drainState = 'backed_up';
        }
      }
    }

    // 3. Check wells for upstream/nearby drain contamination
    const problemDrains: TileData[] = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.grid[r][c];
        if (t.drainState === 'blocked' || t.drainState === 'backed_up') {
          problemDrains.push(t);
        }
      }
    }

    const cleanWells: TileData[] = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.grid[r][c];
        if (t.kind !== 'well') continue;
        let nearestSource: TileData | null = null;
        let bestDist = 999;
        for (const d of problemDrains) {
          const dist = Math.abs(d.row - t.row) + Math.abs(d.col - t.col);
          if (dist <= 2 && d.elevation >= t.elevation - 1 && dist < bestDist) {
            bestDist = dist;
            nearestSource = d;
          }
        }
        if (nearestSource) {
          t.wellContaminated = true;
          t.pollutionSource = { row: nearestSource.row, col: nearestSource.col };
        } else {
          t.wellContaminated = false;
          t.pollutionSource = null;
          cleanWells.push(t);
        }
      }
    }

    // 4. Evaluate Houses and Great Baths
    let totalHouses = 0;
    let drainedHouses = 0;
    let totalBaths = 0;
    let cleanBaths = 0;
    let verifiedStalls = 0;
    let blockedCount = 0;
    let contaminatedWells = 0;

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.grid[r][c];
        if (t.drainState === 'blocked') blockedCount++;
        if (t.kind === 'well' && t.wellContaminated) contaminatedWells++;
        if (t.kind === 'market_stall' && t.stallVerified) verifiedStalls++;

        if (t.kind === 'house' || t.kind === 'great_bath') {
          // Check if adjacent to or on a flowing drain at <= elevation
          const candidates = [t, ...this.getNeighbors(r, c)];
          t.drained = candidates.some(
            (n) => n.hasDrain && n.drainState === 'flowing' && n.elevation <= t.elevation
          );
          t.hasCleanWater = cleanWells.some(
            (w) => Math.abs(w.row - r) + Math.abs(w.col - c) <= 3
          );
          if (t.kind === 'house') {
            totalHouses++;
            if (t.drained) drainedHouses++;
          } else {
            totalBaths++;
            t.bathClean = t.drained && t.hasCleanWater;
            if (t.bathClean) cleanBaths++;
          }
        }
      }
    }

    // 5. Compute Civic Health & Population
    const drainRatio = totalHouses > 0 ? drainedHouses / totalHouses : 1;
    let health = 60 + Math.round(drainRatio * 28);
    health += cleanBaths * 8;
    health += verifiedStalls * 4;
    health -= blockedCount * 10;
    health -= contaminatedWells * 14;
    if (totalBaths > cleanBaths) {
      health -= (totalBaths - cleanBaths) * 8;
    }
    this.civicHealth = Math.max(15, Math.min(100, health));
    this.population = totalHouses * 12 + cleanBaths * 18;
  }

  private countContaminatedWells(): number {
    let n = 0;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (this.grid[r][c].kind === 'well' && this.grid[r][c].wellContaminated) n++;
      }
    }
    return n;
  }

  private checkMilestones(): void {
    const milestone = DISTRICT_MILESTONES[this.districtIndex];
    if (!milestone) return;
    const snap = this.getSnapshot();
    const allHousesDrained = snap.housesBuilt >= milestone.targetHouses && snap.drainedHouses === snap.housesBuilt;
    const bathsOk = snap.bathsBuilt >= milestone.targetBaths;
    const stallsOk = snap.verifiedStalls >= milestone.targetVerifiedStalls;
    const cleanCity = snap.blockedDrains === 0 && snap.contaminatedWells === 0;

    if (allHousesDrained && bathsOk && stallsOk && cleanCity) {
      this.reputation += milestone.rewardRep;
      this.bricks += milestone.rewardBricks;
      this.celebrationTimer = 6.5;
      this.districtIndex = Math.min(DISTRICT_MILESTONES.length, this.districtIndex + 1);
      this.emit('sfx', 'celebrate');
      this.emit('tileEffect', 4, 5, 'celebrate');
      this.emit(
        'toast',
        `${milestone.name} Complete! Civic Celebration in Central Square (+${milestone.rewardRep} Rep)!`,
        'good'
      );
      this.triggerEduCardOnce('district_celebration');

      // Spawn additional market stalls for higher districts
      if (this.districtIndex === 1 && this.grid[6][3].kind === 'empty') {
        this.seedMarketStall(6, 3, true);
      } else if (this.districtIndex === 2 && this.grid[7][8].kind === 'empty') {
        this.seedMarketStall(7, 8, true);
      }
    }
  }

  public step(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.paused) return;

    if (this.celebrationTimer > 0) {
      this.celebrationTimer = Math.max(0, this.celebrationTimer - dtSeconds);
    }

    // Periodic brick income from thriving homes
    this.incomeTimer += dtSeconds;
    if (this.incomeTimer >= 6.0) {
      this.incomeTimer = 0;
      const snap = this.getSnapshot();
      const earned = Math.max(6, snap.drainedHouses * 3 + snap.verifiedStalls * 4);
      this.bricks += earned;
      this.emit('stateChanged', this.getSnapshot());
    }

    // Great Bath visitor queue simulation
    this.bathTimer += dtSeconds;
    if (this.bathTimer >= 4.0) {
      this.bathTimer = 0;
      let changed = false;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const t = this.grid[r][c];
          if (t.kind !== 'great_bath') continue;
          if (t.bathClean) {
            t.bathQueue = Math.max(1, Math.min(3, t.bathQueue + (Math.random() > 0.5 ? 1 : -1)));
            this.reputation += 2;
          } else {
            t.bathQueue = Math.min(6, t.bathQueue + 1);
          }
          changed = true;
        }
      }
      if (changed) {
        this.emit('gridChanged');
        this.emit('stateChanged', this.getSnapshot());
      }
    }

    // Periodic silt blockage after tutorial (keeps sanitation active & educational)
    if (!this.tutorialActive) {
      this.siltTimer += dtSeconds;
      if (this.siltTimer >= 26.0) {
        this.siltTimer = 0;
        this.spawnRandomSiltBlockage();
      }

      // Periodically invite a new weight inspection if all stalls are verified
      this.stallRefreshTimer += dtSeconds;
      if (this.stallRefreshTimer >= 34.0) {
        this.stallRefreshTimer = 0;
        const stalls: TileData[] = [];
        for (let r = 0; r < GRID_ROWS; r++) {
          for (let c = 0; c < GRID_COLS; c++) {
            const t = this.grid[r][c];
            if (t.kind === 'market_stall' && !t.stallNeedsCheck) stalls.push(t);
          }
        }
        if (stalls.length > 0) {
          const pick = stalls[Math.floor(Math.random() * stalls.length)];
          const item = TRADE_GOODS_CATALOG[this.tradeCatalogCursor % TRADE_GOODS_CATALOG.length];
          this.tradeCatalogCursor++;
          pick.stallNeedsCheck = true;
          pick.stallGoodsName = item.name;
          pick.stallChallengeTarget = item.target;
          this.emit('toast', `A merchant brought new ${item.name} — inspect their stone weights!`, 'info');
          this.emit('gridChanged');
        }
      }
    }
  }

  private spawnRandomSiltBlockage(): void {
    const candidates: TileData[] = [];
    let existingBlocked = 0;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.grid[r][c];
        if (t.siltBlocked) existingBlocked++;
        if (t.hasDrain && t.drainState === 'flowing' && r >= 2 && r <= 8) {
          candidates.push(t);
        }
      }
    }
    if (existingBlocked >= 2 || candidates.length === 0) return;

    // Prefer a drain near a well at least once so players experience upstream well tracing!
    let target = candidates[Math.floor(Math.random() * candidates.length)];
    if (!this.seenEduCards.has('well_contamination')) {
      const nearWell = candidates.find((d) =>
        this.grid.some((row) =>
          row.some(
            (w) =>
              w.kind === 'well' &&
              Math.abs(w.row - d.row) + Math.abs(w.col - d.col) <= 2 &&
              d.elevation >= w.elevation - 1
          )
        )
      );
      if (nearWell) target = nearWell;
    }

    target.siltBlocked = true;
    this.recomputeSanitation();
    this.emit('sfx', 'alert');
    this.emit('tileEffect', target.row, target.col, 'warn');

    if (this.countContaminatedWells() > 0) {
      this.triggerEduCardOnce('well_contamination');
      this.emit('toast', 'Warning: A backed-up drain contaminated a nearby Well! Trace upstream to clear it.', 'warn');
    } else {
      this.triggerEduCardOnce('silt_blockage');
      this.emit('toast', 'Silt clogged a brick junction box! Tap the steaming drain to clear it.', 'warn');
    }
    this.emit('gridChanged');
    this.emit('stateChanged', this.getSnapshot());
  }

  public getSnapshot(): CityStateSnapshot {
    let housesBuilt = 0;
    let drainedHouses = 0;
    let bathsBuilt = 0;
    let verifiedStalls = 0;
    let blockedDrains = 0;
    let contaminatedWells = 0;

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const t = this.grid[r][c];
        if (t.kind === 'house') {
          housesBuilt++;
          if (t.drained) drainedHouses++;
        } else if (t.kind === 'great_bath') {
          bathsBuilt++;
        } else if (t.kind === 'market_stall' && t.stallVerified) {
          verifiedStalls++;
        } else if (t.kind === 'well' && t.wellContaminated) {
          contaminatedWells++;
        }
        if (t.drainState === 'blocked') blockedDrains++;
      }
    }

    const milestone =
      DISTRICT_MILESTONES[Math.min(this.districtIndex, DISTRICT_MILESTONES.length - 1)];

    return {
      screen: this.screen,
      civicHealth: this.civicHealth,
      reputation: this.reputation,
      population: this.population,
      bricks: this.bricks,
      selectedTool: this.selectedTool,
      showElevation: this.showElevation,
      districtIndex: this.districtIndex,
      districtName:
        this.districtIndex >= DISTRICT_MILESTONES.length
          ? 'Master Planner of Mohenjo-Daro'
          : milestone.name,
      housesBuilt,
      drainedHouses,
      bathsBuilt,
      verifiedStalls,
      blockedDrains,
      contaminatedWells,
      celebrationTimer: this.celebrationTimer,
      tutorialActive: this.tutorialActive,
      tutorialStep: this.tutorialStep,
      score: this.reputation,
      lives: Math.max(1, Math.round(this.civicHealth / 25)),
      player: { ...this.lastFocusTile },
    };
  }
}
