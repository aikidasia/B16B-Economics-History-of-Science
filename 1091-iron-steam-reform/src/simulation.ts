import {
  COSTS,
  GOALS,
  GRID_COLS,
  GRID_ROWS,
  INITIAL_COAL_DEPOSITS,
  INITIAL_DISTRICTS,
  INITIAL_OUTFALLS,
  REFORMS,
  TUTORIAL_STEPS,
  isWaterTile,
} from './data';
import type {
  DistrictData,
  GameStateSnapshot,
  RailPath,
  ReformId,
  ScreenState,
  SimEvent,
  TileData,
  ToolId,
} from './types';

const DIRS = [
  { dx: 1, dy: 0 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: 0, dy: -1 },
];

export class TownSimulation {
  public screen: ScreenState = 'title';
  public tiles: TileData[][] = [];
  public districts: DistrictData[] = [];
  public railPaths: RailPath[] = [];

  public funds = 260;
  public coal = 0;
  public industrialOutput = 0;
  public livingStandards = 34;
  public publicHealth = 66;
  public airQuality = 78;
  public sunlightFactor = 0.25;

  public enactedReforms = new Set<ReformId>();
  public shownPopups = new Set<string>();
  public tutorialStep = 0;
  public tutorialComplete = false;
  public paused = false;
  public victoryAcknowledged = false;

  public activeTool: ToolId = 'coal_mine';
  public sewerOverlay = false;

  public elapsed = 0;
  private economyTimer = 0;
  private bankruptcyTimer = 0;
  private pendingEvents: SimEvent[] = [];

  constructor() {
    this.reset('title');
  }

  public reset(initialScreen: ScreenState = 'playing'): void {
    this.screen = initialScreen;
    this.funds = 260;
    this.coal = 0;
    this.industrialOutput = 0;
    this.livingStandards = 34;
    this.publicHealth = 66;
    this.airQuality = 78;
    this.sunlightFactor = 0.25;
    this.enactedReforms.clear();
    this.shownPopups.clear();
    this.tutorialStep = 0;
    this.tutorialComplete = false;
    this.paused = false;
    this.victoryAcknowledged = false;
    this.activeTool = 'coal_mine';
    this.sewerOverlay = false;
    this.elapsed = 0;
    this.economyTimer = 0;
    this.bankruptcyTimer = 0;
    this.pendingEvents = [];
    this.railPaths = [];

    this.tiles = [];
    for (let y = 0; y < GRID_ROWS; y++) {
      const row: TileData[] = [];
      for (let x = 0; x < GRID_COLS; x++) {
        row.push({
          x,
          y,
          terrain: isWaterTile(x, y) ? 'water' : 'land',
          building: 'none',
          hasRail: false,
          hasSewer: false,
        });
      }
      this.tiles.push(row);
    }

    for (const dep of INITIAL_COAL_DEPOSITS) {
      this.tiles[dep.y][dep.x].terrain = 'coal_deposit';
    }

    for (const out of INITIAL_OUTFALLS) {
      this.tiles[out.y][out.x].building = 'outfall';
      this.tiles[out.y][out.x].hasSewer = true;
    }

    this.districts = INITIAL_DISTRICTS.map((d) => {
      this.tiles[d.y][d.x].building = 'town_district';
      this.tiles[d.y][d.x].districtId = d.id;
      return {
        id: d.id,
        name: d.name,
        x: d.x,
        y: d.y,
        population: d.population,
        hygiene: d.initialHygiene,
        sewerConnected: false,
        clinicCount: 0,
        railConnected: false,
        status: 'healthy',
        outbreakRisk: 0,
        cureProgress: 0,
      };
    });

    this.recomputeNetworks();
  }

  public drainEvents(): SimEvent[] {
    if (this.pendingEvents.length === 0) return [];
    const copy = this.pendingEvents.slice();
    this.pendingEvents.length = 0;
    return copy;
  }

  public inBounds(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < GRID_COLS && y < GRID_ROWS;
  }

  public getTile(x: number, y: number): TileData | null {
    if (!this.inBounds(x, y)) return null;
    return this.tiles[y][x];
  }

  public getDistrictAt(x: number, y: number): DistrictData | undefined {
    return this.districts.find((d) => d.x === x && d.y === y);
  }

  public canPlace(x: number, y: number, tool: ToolId = this.activeTool): { ok: boolean; reason?: string } {
    const tile = this.getTile(x, y);
    if (!tile) return { ok: false, reason: 'Out of bounds' };

    if (tool === 'pan') return { ok: true };

    if (tool === 'bulldoze') {
      if (tile.building === 'town_district' || tile.building === 'outfall') {
        return { ok: false, reason: 'Cannot demolish town blocks or river outfalls' };
      }
      if (tile.building !== 'none' || tile.hasRail || tile.hasSewer) {
        return { ok: true };
      }
      return { ok: false, reason: 'Nothing to clear here' };
    }

    const cost = COSTS[tool];
    if (this.funds < cost) {
      return { ok: false, reason: `Need £${cost}` };
    }

    if (tool === 'coal_mine') {
      if (tile.terrain !== 'coal_deposit') return { ok: false, reason: 'Must place on a Coal Deposit' };
      if (tile.building !== 'none') return { ok: false, reason: 'Tile occupied' };
      return { ok: true };
    }

    if (tool === 'textile_mill' || tool === 'clinic') {
      if (tile.terrain !== 'land') return { ok: false, reason: 'Must place on open land' };
      if (tile.building !== 'none') return { ok: false, reason: 'Tile occupied' };
      if (tile.hasRail) return { ok: false, reason: 'Clear rail first' };
      return { ok: true };
    }

    if (tool === 'rail') {
      if (tile.terrain === 'water') return { ok: false, reason: 'Cannot lay rail on water' };
      if (tile.building !== 'none') return { ok: false, reason: 'Place rail adjacent to buildings' };
      if (tile.hasRail) return { ok: false, reason: 'Rail already laid' };
      return { ok: true };
    }

    if (tool === 'sewer') {
      if (tile.terrain === 'water') return { ok: false, reason: 'Connect to the River Outfall on the bank' };
      if (tile.hasSewer) return { ok: false, reason: 'Sewer pipe already laid' };
      return { ok: true };
    }

    return { ok: false };
  }

  public place(x: number, y: number, tool: ToolId = this.activeTool): boolean {
    if (this.screen !== 'playing') return false;
    const check = this.canPlace(x, y, tool);
    if (!check.ok) return false;

    const tile = this.tiles[y][x];

    if (tool === 'pan') return false;

    if (tool === 'bulldoze') {
      let refund = 0;
      if (tile.building === 'coal_mine') {
        tile.building = 'none';
        refund = Math.round(COSTS.coal_mine * 0.5);
      } else if (tile.building === 'textile_mill') {
        tile.building = 'none';
        refund = Math.round(COSTS.textile_mill * 0.5);
      } else if (tile.building === 'clinic') {
        tile.building = 'none';
        refund = Math.round(COSTS.clinic * 0.5);
      } else if (tile.hasRail) {
        tile.hasRail = false;
        refund = Math.round(COSTS.rail * 0.5);
      } else if (tile.hasSewer) {
        tile.hasSewer = false;
        refund = Math.round(COSTS.sewer * 0.5);
      }
      if (refund > 0) {
        this.funds += refund;
        this.recomputeNetworks();
        return true;
      }
      return false;
    }

    const cost = COSTS[tool];
    this.funds -= cost;

    if (tool === 'coal_mine') {
      tile.building = 'coal_mine';
    } else if (tool === 'textile_mill') {
      tile.building = 'textile_mill';
    } else if (tool === 'clinic') {
      tile.building = 'clinic';
    } else if (tool === 'rail') {
      tile.hasRail = true;
    } else if (tool === 'sewer') {
      tile.hasSewer = true;
    }

    this.recomputeNetworks();
    this.checkTutorialProgress();
    this.checkMilestonePopups();
    return true;
  }

  public enactReform(id: ReformId): boolean {
    if (this.screen !== 'playing') return false;
    if (this.enactedReforms.has(id)) return false;
    const def = REFORMS.find((r) => r.id === id);
    if (!def) return false;
    if (this.funds < def.cost) return false;

    this.funds -= def.cost;
    this.enactedReforms.add(id);

    this.pendingEvents.push({
      type: 'reform_enacted',
      text: `${def.name} enacted!`,
    });

    if (id === 'clean_air_act') {
      this.airQuality = Math.min(100, this.airQuality + 22);
      this.triggerPopupOnce('clean_air');
    } else if (id === 'public_health_act') {
      for (const d of this.districts) {
        d.hygiene = Math.min(100, d.hygiene + 12);
      }
    }

    this.recomputeMetrics();
    this.checkWinLoss();
    return true;
  }

  public skipTutorial(): void {
    this.tutorialComplete = true;
    this.tutorialStep = TUTORIAL_STEPS.length;
  }

  public grantEmergencyAid(): void {
    this.funds = Math.max(this.funds + 140, 140);
    this.bankruptcyTimer = 0;
    for (const d of this.districts) {
      d.hygiene = Math.max(d.hygiene, 45);
      if (d.status === 'cholera') {
        d.status = 'warning';
        d.outbreakRisk = 40;
      }
    }
    this.publicHealth = Math.max(this.publicHealth, 50);
    this.screen = 'playing';
    this.paused = false;
  }

  public recomputeNetworks(): void {
    // 1. Reset connection flags
    const mines: TileData[] = [];
    const mills: TileData[] = [];
    const outfalls: TileData[] = [];
    const clinics: TileData[] = [];

    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const t = this.tiles[y][x];
        t.mineConnected = false;
        t.millActive = false;
        t.sewerDrained = false;
        if (t.building === 'coal_mine') mines.push(t);
        if (t.building === 'textile_mill') mills.push(t);
        if (t.building === 'outfall') outfalls.push(t);
        if (t.building === 'clinic') clinics.push(t);
      }
    }

    // 2. Rail BFS from all mines across rail tiles (and directly adjacent buildings)
    const railVisited = new Set<string>();
    const railParent = new Map<string, string | null>();
    const railOriginMine = new Map<string, TileData>();
    const queue: Array<{ x: number; y: number; mine: TileData }> = [];

    const key = (x: number, y: number) => `${x},${y}`;

    for (const mine of mines) {
      const mk = key(mine.x, mine.y);
      railVisited.add(mk);
      railParent.set(mk, null);
      railOriginMine.set(mk, mine);
      queue.push({ x: mine.x, y: mine.y, mine });
    }

    while (queue.length > 0) {
      const cur = queue.shift()!;
      const ck = key(cur.x, cur.y);
      const curTile = this.tiles[cur.y][cur.x];

      for (const dir of DIRS) {
        const nx = cur.x + dir.dx;
        const ny = cur.y + dir.dy;
        if (!this.inBounds(nx, ny)) continue;
        const nt = this.tiles[ny][nx];
        const nk = key(nx, ny);

        // Buildings can connect via rail tiles (or directly if mine & mill touch rail)
        const canTraverse =
          nt.hasRail ||
          (curTile.hasRail && (nt.building === 'textile_mill' || nt.building === 'town_district')) ||
          (curTile.building === 'coal_mine' && nt.building === 'textile_mill');

        if (!canTraverse) continue;

        if (nt.building === 'textile_mill') {
          nt.millActive = true;
          cur.mine.mineConnected = true;
        }

        if (!railVisited.has(nk)) {
          railVisited.add(nk);
          railParent.set(nk, ck);
          railOriginMine.set(nk, cur.mine);
          // Only continue BFS through rail tiles (so a mill doesn't act as a rail bridge unless it shouldn't)
          if (nt.hasRail) {
            queue.push({ x: nx, y: ny, mine: cur.mine });
          }
        }
      }
    }

    // Build concrete rail paths for animated locomotives (mine -> mill)
    this.railPaths = [];
    for (const mill of mills) {
      if (!mill.millActive) continue;
      const mk = key(mill.x, mill.y);
      const originMine = railOriginMine.get(mk);
      if (!originMine) continue;
      const pts: Array<{ x: number; y: number }> = [];
      let trace: string | null | undefined = mk;
      let guard = 0;
      while (trace && guard < 120) {
        const [tx, ty] = trace.split(',').map(Number);
        pts.push({ x: tx, y: ty });
        trace = railParent.get(trace);
        guard++;
      }
      pts.reverse();
      if (pts.length >= 2) {
        this.railPaths.push({
          fromX: originMine.x,
          fromY: originMine.y,
          toX: mill.x,
          toY: mill.y,
          points: pts,
        });
      }
    }

    // 3. Sewer BFS from all river outfalls across hasSewer tiles
    const sewerVisited = new Set<string>();
    const sQueue: Array<{ x: number; y: number }> = [];
    for (const out of outfalls) {
      const ok = key(out.x, out.y);
      sewerVisited.add(ok);
      this.tiles[out.y][out.x].sewerDrained = true;
      sQueue.push({ x: out.x, y: out.y });
    }

    while (sQueue.length > 0) {
      const cur = sQueue.shift()!;
      for (const dir of DIRS) {
        const nx = cur.x + dir.dx;
        const ny = cur.y + dir.dy;
        if (!this.inBounds(nx, ny)) continue;
        const nt = this.tiles[ny][nx];
        const nk = key(nx, ny);
        if (sewerVisited.has(nk)) continue;
        if (nt.hasSewer) {
          sewerVisited.add(nk);
          nt.sewerDrained = true;
          sQueue.push({ x: nx, y: ny });
        }
      }
    }

    // 4. Update each District's sewer, rail, and clinic status
    for (const d of this.districts) {
      const dTile = this.tiles[d.y][d.x];
      let sewerOk = Boolean(dTile.sewerDrained);
      let railOk = railVisited.has(key(d.x, d.y));
      for (const dir of DIRS) {
        const nt = this.getTile(d.x + dir.dx, d.y + dir.dy);
        if (!nt) continue;
        if (nt.sewerDrained) sewerOk = true;
        if (railVisited.has(key(nt.x, nt.y)) && nt.hasRail) railOk = true;
      }
      d.sewerConnected = sewerOk;
      d.railConnected = railOk;

      let nearbyClinics = 0;
      for (const c of clinics) {
        const dist = Math.max(Math.abs(c.x - d.x), Math.abs(c.y - d.y));
        if (dist <= 2) nearbyClinics++;
      }
      d.clinicCount = nearbyClinics;
    }

    this.recomputeMetrics();
  }

  private checkTutorialProgress(): void {
    if (this.tutorialComplete) return;

    let hasMine = false;
    let hasMill = false;
    let hasActiveMill = false;
    let hasSeweredDistrict = false;

    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const t = this.tiles[y][x];
        if (t.building === 'coal_mine') hasMine = true;
        if (t.building === 'textile_mill') {
          hasMill = true;
          if (t.millActive) hasActiveMill = true;
        }
      }
    }
    for (const d of this.districts) {
      if (d.sewerConnected) hasSeweredDistrict = true;
    }

    if (this.tutorialStep === 0 && hasMine) {
      this.tutorialStep = 1;
      this.activeTool = 'textile_mill';
    }
    if (this.tutorialStep === 1 && hasMill) {
      this.tutorialStep = 2;
      this.activeTool = 'rail';
    }
    if (this.tutorialStep === 2 && hasActiveMill) {
      this.tutorialStep = 3;
      this.activeTool = 'sewer';
      this.sewerOverlay = true;
    }
    if (this.tutorialStep === 3 && hasSeweredDistrict) {
      this.tutorialStep = 4;
      this.tutorialComplete = true;
    }
  }

  private triggerPopupOnce(id: string): void {
    if (this.shownPopups.has(id)) return;
    this.shownPopups.add(id);
    this.pendingEvents.push({ type: 'edu_popup', popupId: id });
  }

  private checkMilestonePopups(): void {
    let anyActiveMill = false;
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (this.tiles[y][x].building === 'textile_mill' && this.tiles[y][x].millActive) {
          anyActiveMill = true;
        }
      }
    }
    if (anyActiveMill) {
      this.triggerPopupOnce('steam_rail');
    }

    if (this.districts.some((d) => d.sewerConnected)) {
      this.triggerPopupOnce('sanitation');
    }

    if (this.funds >= 140 && this.tutorialComplete && this.enactedReforms.size === 0) {
      this.triggerPopupOnce('reforms_unlocked');
    }
  }

  public step(dt: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const clampedDt = Math.min(Math.max(dt, 0), 0.25);
    this.elapsed += clampedDt;
    this.economyTimer += clampedDt;

    // Continuous hygiene, outbreak risk, and cure dynamics
    this.stepDistrictHealth(clampedDt);

    // Economy production tick every 2.0 seconds
    if (this.economyTimer >= 2.0) {
      this.economyTimer -= 2.0;
      this.stepEconomyTick();
    }

    // Check bankruptcy countdown
    if (this.funds < 10 && this.industrialOutput === 0) {
      this.bankruptcyTimer += clampedDt;
    } else {
      this.bankruptcyTimer = Math.max(0, this.bankruptcyTimer - clampedDt * 2);
    }

    this.recomputeMetrics();
    this.checkMilestonePopups();
    this.checkWinLoss();
  }

  private stepDistrictHealth(dt: number): void {
    const hasPublicHealthAct = this.enactedReforms.has('public_health_act');
    const hasLaborReform = this.enactedReforms.has('labor_protections');
    const hasCleanAir = this.enactedReforms.has('clean_air_act');

    let activeMills = 0;
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (this.tiles[y][x].building === 'textile_mill' && this.tiles[y][x].millActive) {
          activeMills++;
        }
      }
    }

    // Air quality drifts toward target based on active mills and Clean Air reform
    const sootPenalty = activeMills * (hasCleanAir ? 3 : 13);
    const targetAir = Math.max(18, Math.min(100, 96 - sootPenalty + (hasCleanAir ? 14 : 0)));
    this.airQuality += (targetAir - this.airQuality) * Math.min(1, dt * 0.55);

    const outbreaksAllowed = this.tutorialComplete || this.elapsed > 32;

    for (const d of this.districts) {
      const sewerBonus = d.sewerConnected ? (hasPublicHealthAct ? 56 : 44) : 0;
      const clinicBonus = Math.min(40, d.clinicCount * (hasPublicHealthAct ? 28 : 22));
      const laborBonus = hasLaborReform ? 10 : 0;
      const smogPenalty = Math.max(0, (70 - this.airQuality) * 0.22);
      const targetHygiene = Math.max(
        15,
        Math.min(100, 32 + sewerBonus + clinicBonus + laborBonus - smogPenalty),
      );

      // Smoothly move hygiene toward target
      const rate = d.hygiene < targetHygiene ? 5.5 : 2.6;
      d.hygiene += Math.sign(targetHygiene - d.hygiene) * Math.min(Math.abs(targetHygiene - d.hygiene), rate * dt);

      if (d.status === 'cholera') {
        // Cure if clinic nearby or sewer connected
        const cureSpeed =
          (d.clinicCount > 0 ? (hasPublicHealthAct ? 30 : 20) * d.clinicCount : 0) +
          (d.sewerConnected ? (hasPublicHealthAct ? 14 : 9) : 0);

        if (cureSpeed > 0) {
          d.cureProgress += cureSpeed * dt;
          if (d.cureProgress >= 100) {
            d.status = 'healthy';
            d.outbreakRisk = 0;
            d.cureProgress = 0;
            d.hygiene = Math.max(d.hygiene, 62);
            this.pendingEvents.push({
              type: 'outbreak_cured',
              x: d.x,
              y: d.y,
              text: `${d.name} cured!`,
            });
          }
        } else {
          d.cureProgress = Math.max(0, d.cureProgress - 3 * dt);
        }
      } else if (outbreaksAllowed && activeMills > 0) {
        if (d.hygiene < 48) {
          const riskRate = (50 - d.hygiene) * 0.28 + (d.sewerConnected ? 0 : 2.2);
          d.outbreakRisk = Math.min(100, d.outbreakRisk + riskRate * dt);
          if (d.outbreakRisk >= 100) {
            d.status = 'cholera';
            d.cureProgress = 0;
            this.pendingEvents.push({
              type: 'outbreak_start',
              x: d.x,
              y: d.y,
              text: `Cholera in ${d.name}!`,
            });
            this.triggerPopupOnce('cholera_outbreak');
          } else if (d.outbreakRisk >= 52 && d.status === 'healthy') {
            d.status = 'warning';
            this.pendingEvents.push({
              type: 'outbreak_warning',
              x: d.x,
              y: d.y,
              text: `Low hygiene in ${d.name}`,
            });
          }
        } else {
          d.outbreakRisk = Math.max(0, d.outbreakRisk - 10 * dt);
          if (d.outbreakRisk < 30 && d.status === 'warning') {
            d.status = 'healthy';
          }
        }
      }
    }
  }

  private stepEconomyTick(): void {
    let producedCoal = 0;
    const activeMills: TileData[] = [];

    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const t = this.tiles[y][x];
        if (t.building === 'coal_mine') {
          producedCoal += t.mineConnected ? 3 : 1;
        } else if (t.building === 'textile_mill' && t.millActive) {
          activeMills.push(t);
        }
      }
    }

    if (producedCoal > 0) {
      this.coal = Math.min(999, this.coal + producedCoal);
    }

    const activeOutbreaks = this.districts.filter((d) => d.status === 'cholera').length;
    const workforceFactor = activeOutbreaks > 0 ? Math.max(0.32, 1 - activeOutbreaks * 0.35) : 1.0;
    const schoolingMult = this.enactedReforms.has('child_schooling') ? 1.3 : 1.0;
    const laborMult = this.enactedReforms.has('labor_protections') ? 1.18 : 1.0;
    const railDistrictBonus = 1 + this.districts.filter((d) => d.railConnected).length * 0.12;

    let tickProfit = 0;
    let totalOutput = 0;

    for (const mill of activeMills) {
      if (this.coal >= 2) {
        this.coal -= 2;
        const millOutput = Math.round(28 * schoolingMult * laborMult * railDistrictBonus * workforceFactor);
        const millProfit = Math.round(18 * schoolingMult * laborMult * railDistrictBonus * workforceFactor);
        totalOutput += millOutput;
        tickProfit += millProfit;
        this.pendingEvents.push({
          type: 'profit',
          x: mill.x,
          y: mill.y,
          amount: millProfit,
          text: `+£${millProfit}`,
        });
      }
    }

    this.industrialOutput = totalOutput;
    this.funds += tickProfit;
  }

  private recomputeMetrics(): void {
    const activeOutbreaks = this.districts.filter((d) => d.status === 'cholera').length;
    const avgHygiene =
      this.districts.reduce((acc, d) => acc + d.hygiene, 0) / Math.max(1, this.districts.length);

    const rawHealth = avgHygiene * 0.85 + this.airQuality * 0.15 - activeOutbreaks * 22;
    this.publicHealth = Math.round(Math.max(0, Math.min(100, rawHealth)));

    let reformLivingBonus = 0;
    if (this.enactedReforms.has('public_health_act')) reformLivingBonus += 12;
    if (this.enactedReforms.has('child_schooling')) reformLivingBonus += 22;
    if (this.enactedReforms.has('clean_air_act')) reformLivingBonus += 20;
    if (this.enactedReforms.has('labor_protections')) reformLivingBonus += 22;

    const rawLiving =
      this.publicHealth * 0.42 +
      this.airQuality * 0.22 +
      reformLivingBonus * 0.52 +
      (this.industrialOutput >= 40 ? 6 : 0);
    this.livingStandards = Math.round(Math.max(0, Math.min(100, rawLiving)));

    // Sunlight factor drives visual transition from dark soot to sunlit golden rail town
    const cleanScore = (this.airQuality * 0.55 + this.livingStandards * 0.45) / 100;
    const targetSun = Math.max(0, Math.min(1, (cleanScore - 0.35) / 0.55));
    this.sunlightFactor = targetSun;
  }

  private checkWinLoss(): void {
    if (this.screen !== 'playing') return;
    const activeOutbreaks = this.districts.filter((d) => d.status === 'cholera').length;

    if (
      !this.victoryAcknowledged &&
      this.industrialOutput >= GOALS.industrialOutput &&
      this.livingStandards >= GOALS.livingStandards &&
      this.publicHealth >= GOALS.publicHealth &&
      this.enactedReforms.size >= GOALS.reformsRequired &&
      activeOutbreaks === 0
    ) {
      this.screen = 'victory';
      this.pendingEvents.push({ type: 'victory' });
      return;
    }

    if (this.publicHealth <= 0 || this.bankruptcyTimer >= 22) {
      this.screen = 'gameover';
      this.pendingEvents.push({ type: 'gameover' });
    }
  }

  public getSnapshot(): GameStateSnapshot {
    const activeOutbreaks = this.districts.filter((d) => d.status === 'cholera').length;
    const score = Math.round(
      this.industrialOutput * 5 +
        this.livingStandards * 10 +
        this.publicHealth * 8 +
        this.enactedReforms.size * 250,
    );
    return {
      screen: this.screen,
      score,
      lives: Math.max(0, 3 - activeOutbreaks),
      funds: this.funds,
      coal: this.coal,
      industrialOutput: this.industrialOutput,
      livingStandards: this.livingStandards,
      publicHealth: this.publicHealth,
      airQuality: Math.round(this.airQuality),
      sunlightFactor: Number(this.sunlightFactor.toFixed(2)),
      enactedReforms: Array.from(this.enactedReforms),
      activeOutbreaks,
      tutorialStep: this.tutorialStep,
      tutorialComplete: this.tutorialComplete,
      paused: this.paused,
      player: {
        tool: this.activeTool,
        sewerOverlay: this.sewerOverlay,
      },
    };
  }
}
