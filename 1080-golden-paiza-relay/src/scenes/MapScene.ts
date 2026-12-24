import Phaser from 'phaser';
import {
  CITIES,
  CORRIDORS,
  STATION_COST,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../data/worldData';
import { CorridorProjection, GameSimulation } from '../sim/simulation';
import { ActiveRider, RegionId, YamStation } from '../types';

interface StationVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  frostRing: Phaser.GameObjects.Arc;
  badge: Phaser.GameObjects.Text;
}

interface RiderVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  aura: Phaser.GameObjects.Arc;
  statusTag: Phaser.GameObjects.Text;
}

interface SnowFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

export class MapScene extends Phaser.Scene {
  private sim!: GameSimulation;
  private onStationSelected?: (station: YamStation | null) => void;
  public placeMode = true;

  private mapImage!: Phaser.GameObjects.Image;
  private corridorGfx!: Phaser.GameObjects.Graphics;
  private guideGfx!: Phaser.GameObjects.Graphics;
  private previewGfx!: Phaser.GameObjects.Graphics;
  private snowGfx!: Phaser.GameObjects.Graphics;

  private previewGhost!: Phaser.GameObjects.Image;
  private previewLabel!: Phaser.GameObjects.Text;
  private currentProjection: CorridorProjection | null = null;

  private stationVisuals = new Map<string, StationVisual>();
  private riderVisuals = new Map<string, RiderVisual>();
  private cityPulseRings = new Map<string, Phaser.GameObjects.Arc>();
  private snowflakes: SnowFlake[] = [];

  private pulseTime = 0;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private camStartScrollX = 0;
  private camStartScrollY = 0;
  private dragMoved = false;

  private boundResize?: (gameSize: Phaser.Structs.Size) => void;
  private boundSimHandlers: Array<() => void> = [];

  constructor() {
    super({ key: 'MapScene' });
  }

  public bindSimulation(
    sim: GameSimulation,
    onStationSelected: (station: YamStation | null) => void
  ): void {
    this.sim = sim;
    this.onStationSelected = onStationSelected;
  }

  public preload(): void {
    this.load.image('eurasia_map', 'assets/backgrounds/eurasia_steppe_map.png');
    this.load.image('yam_station', 'assets/sprites/yam_station.png');
    this.load.image('yam_rider', 'assets/sprites/yam_rider.png');
    this.load.image('paiza_silver', 'assets/sprites/paiza_silver.png');
    this.load.image('paiza_gold', 'assets/sprites/paiza_gold.png');
  }

  public create(): void {
    this.stationVisuals.clear();
    this.riderVisuals.clear();
    this.cityPulseRings.clear();
    this.snowflakes = [];
    this.pulseTime = 0;
    this.isDragging = false;
    this.dragMoved = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.camStartScrollX = 0;
    this.camStartScrollY = 0;

    // 1. Sweeping Eurasia Steppe-Horizon Map
    this.mapImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 'eurasia_map');
    this.mapImage.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);
    this.mapImage.setDepth(0);

    // 2. Vector Corridors & Spacing Guides
    this.corridorGfx = this.add.graphics().setDepth(10);
    this.guideGfx = this.add.graphics().setDepth(12);
    this.previewGfx = this.add.graphics().setDepth(35);

    // 3. City Markers & Nameplates
    this.createCityMarkers();

    // 4. Placement Ghost & Distance Readout
    this.previewGhost = this.add.image(0, 0, 'yam_station')
      .setDisplaySize(44, 44)
      .setAlpha(0.75)
      .setDepth(36)
      .setVisible(false);

    this.previewLabel = this.add.text(0, 0, '', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '13px',
      color: '#fff9eb',
      backgroundColor: '#231c15',
      padding: { x: 8, y: 4 },
    })
      .setOrigin(0.5, 1)
      .setDepth(38)
      .setVisible(false);

    // 5. Blizzard Snow Layer
    this.snowGfx = this.add.graphics().setDepth(45);
    for (let i = 0; i < 95; i++) {
      this.snowflakes.push({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * WORLD_HEIGHT,
        vx: -70 - Math.random() * 85,
        vy: 45 + Math.random() * 65,
        r: 1.5 + Math.random() * 2.8,
        alpha: 0.45 + Math.random() * 0.45,
      });
    }

    // 6. Camera Framing & Responsive Resize
    this.cameras.main.setBackgroundColor('#24333b');
    this.cameras.main.setBounds(-140, -140, WORLD_WIDTH + 280, WORLD_HEIGHT + 280);
    this.applyCameraLayout(this.scale.width, this.scale.height);

    this.boundResize = (gameSize: Phaser.Structs.Size) => {
      if (!this.cameras?.main) return;
      this.applyCameraLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResize);

    // 7. Pointer Input (Placement, Station Selection, Pan & Zoom)
    this.setupInput();

    // 8. Bind Simulation Events
    this.bindEvents();

    // Initial sync
    this.syncAllStations();

    this.events.once('shutdown', () => {
      if (this.boundResize) {
        this.scale.off('resize', this.boundResize);
      }
      for (const off of this.boundSimHandlers) off();
      this.boundSimHandlers = [];
    });
  }

  private applyCameraLayout(viewW: number, viewH: number): void {
    const cam = this.cameras.main;
    cam.setViewport(0, 0, viewW, viewH);
    const isPortrait = viewH > viewW;
    if (isPortrait) {
      // Portrait phones: comfortable readable zoom centered on the heart of Eurasia; drag to pan
      const zoom = Math.max(0.62, Math.min(0.95, viewH / (WORLD_HEIGHT * 1.15)));
      cam.setZoom(zoom);
      cam.centerOn(WORLD_WIDTH * 0.54, WORLD_HEIGHT * 0.54);
    } else {
      // Landscape / desktop: cover viewport edge-to-edge so no dark margins appear
      const coverZoom = Math.max(viewW / WORLD_WIDTH, viewH / WORLD_HEIGHT);
      cam.setZoom(Math.max(0.55, Math.min(1.4, coverZoom)));
      cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
    }
  }

  private createCityMarkers(): void {
    for (const city of CITIES) {
      const pulse = this.add.circle(city.x, city.y, 18, 0xf4cd63, 0.25)
        .setDepth(14)
        .setVisible(false);
      this.cityPulseRings.set(city.id, pulse);

      // Outer brass ring + ivory hub dot
      this.add.circle(city.x, city.y, 12, 0x231c15, 0.92).setDepth(15);
      this.add.circle(city.x, city.y, 8.5, 0xf4cd63, 1).setDepth(16);
      this.add.circle(city.x, city.y, 4, 0x9e2a2b, 1).setDepth(17);

      // Crisp city nameplate
      const labelY = city.y + 16;
      const plate = this.add.text(city.x, labelY, city.name, {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '15px',
        color: '#fff8e8',
        backgroundColor: 'rgba(28, 21, 15, 0.86)',
        padding: { x: 7, y: 2 },
      })
        .setOrigin(0.5, 0)
        .setDepth(18);
      plate.setShadow(0, 1, '#000000', 2);

      this.add.text(city.x, labelY + 21, city.subtitle, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '10px',
        color: '#e5d4b1',
        backgroundColor: 'rgba(28, 21, 15, 0.72)',
        padding: { x: 5, y: 1 },
      })
        .setOrigin(0.5, 0)
        .setDepth(18);
    }
  }

  private setupInput(): void {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isDragging && pointer.isDown) {
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          this.dragMoved = true;
          const cam = this.cameras.main;
          cam.scrollX = this.camStartScrollX - dx / cam.zoom;
          cam.scrollY = this.camStartScrollY - dy / cam.zoom;
        }
        return;
      }

      if (this.sim.screen !== 'playing' || this.sim.activePopup) {
        this.hidePreview();
        return;
      }

      if (this.placeMode) {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const proj = this.sim.projectPointToCorridor(worldPt.x, worldPt.y, 46);
        this.updatePlacementPreview(proj);
      } else {
        this.hidePreview();
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.camStartScrollX = this.cameras.main.scrollX;
      this.camStartScrollY = this.cameras.main.scrollY;
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const wasDrag = this.dragMoved;
      this.isDragging = false;
      this.dragMoved = false;
      if (wasDrag) return;
      if (this.sim.screen !== 'playing' || this.sim.activePopup) return;

      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

      // First check if player tapped/clicked an existing Yam station
      for (const st of this.sim.stations) {
        if (Math.hypot(worldPt.x - st.x, worldPt.y - st.y) <= 28) {
          this.onStationSelected?.(st);
          return;
        }
      }

      // Otherwise try placing a Yam station along a corridor
      if (this.placeMode) {
        const proj = this.sim.projectPointToCorridor(worldPt.x, worldPt.y, 50);
        if (proj && !proj.tooClose) {
          if (this.sim.silver < STATION_COST) {
            this.spawnFloatingText(proj.x, proj.y - 20, `Need ${STATION_COST} Silver`, '#ff9494');
          } else {
            this.sim.placeStation(proj.corridor.id, proj.t);
            this.hidePreview();
            this.onStationSelected?.(null);
          }
        } else {
          this.onStationSelected?.(null);
        }
      } else {
        this.onStationSelected?.(null);
      }
    });

    // Smooth mouse-wheel zoom
    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gos: unknown, _dx: number, dy: number) => {
      const cam = this.cameras.main;
      const nextZoom = Phaser.Math.Clamp(cam.zoom - dy * 0.0008, 0.45, 1.55);
      cam.setZoom(nextZoom);
    });
  }

  private bindEvents(): void {
    const onBuilt = (st: YamStation) => this.addStationVisual(st);
    const onUpgraded = (st: YamStation) => this.updateStationVisual(st);
    const onState = () => this.syncAllStations();
    const onFloat = (x: number, y: number, text: string, color: string) =>
      this.spawnFloatingText(x, y, text, color);
    const onSwap = (_rider: ActiveRider, x: number, y: number) => this.spawnHoofBurst(x, y);

    this.sim.on('stationBuilt', onBuilt);
    this.sim.on('stationUpgraded', onUpgraded);
    this.sim.on('stateChanged', onState);
    this.sim.on('floatingText', onFloat);
    this.sim.on('horseSwapped', onSwap);

    this.boundSimHandlers.push(
      () => this.sim.off('stationBuilt', onBuilt),
      () => this.sim.off('stationUpgraded', onUpgraded),
      () => this.sim.off('stateChanged', onState),
      () => this.sim.off('floatingText', onFloat),
      () => this.sim.off('horseSwapped', onSwap)
    );
  }

  private syncAllStations(): void {
    const activeIds = new Set(this.sim.stations.map((s) => s.id));
    for (const [id, vis] of this.stationVisuals.entries()) {
      if (!activeIds.has(id)) {
        vis.container.destroy();
        this.stationVisuals.delete(id);
      }
    }
    for (const st of this.sim.stations) {
      if (!this.stationVisuals.has(st.id)) {
        this.addStationVisual(st);
      } else {
        this.updateStationVisual(st);
      }
    }
  }

  private addStationVisual(st: YamStation): void {
    const container = this.add.container(st.x, st.y).setDepth(22);

    const glow = this.add.circle(0, 2, 24, 0xffae33, 0.32).setVisible(st.warm);
    const frostRing = this.add.circle(0, 2, 25, 0x99dcff, 0.42).setVisible(false);
    const sprite = this.add.image(0, -2, 'yam_station').setDisplaySize(42, 42);
    const badge = this.add.text(14, -18, st.warm ? '🔥' : '', {
      fontSize: '14px',
    }).setOrigin(0.5);

    container.add([glow, frostRing, sprite, badge]);
    this.stationVisuals.set(st.id, { container, sprite, glow, frostRing, badge });

    // Pop-in animation
    container.setScale(0.2);
    this.tweens.add({
      targets: container,
      scaleX: 1,
      scaleY: 1,
      duration: 240,
      ease: 'Back.easeOut',
    });
  }

  private updateStationVisual(st: YamStation): void {
    const vis = this.stationVisuals.get(st.id);
    if (!vis) return;
    const corridor = this.sim.corridorMap.get(st.corridorId);
    const inBlizzard =
      this.sim.blizzard.active && corridor?.region === this.sim.blizzard.region;

    vis.glow.setVisible(st.warm);
    vis.frostRing.setVisible(inBlizzard && !st.warm);

    if (st.warm) {
      vis.badge.setText('🔥');
      vis.sprite.clearTint();
    } else if (inBlizzard) {
      vis.badge.setText('❄');
      vis.sprite.setTint(0xb5e6ff);
    } else {
      vis.badge.setText('');
      vis.sprite.clearTint();
    }
  }

  private updatePlacementPreview(proj: CorridorProjection | null): void {
    this.currentProjection = proj;
    this.previewGfx.clear();
    if (!proj) {
      this.hidePreview();
      return;
    }

    this.previewGhost.setPosition(proj.x, proj.y - 2).setVisible(true);
    const affordable = this.sim.silver >= STATION_COST;
    const ringColor = !affordable || proj.tooClose
      ? 0xd94343
      : proj.isOptimal
      ? 0x62c472
      : 0xf0b53e;

    this.previewGfx.lineStyle(3, ringColor, 0.9);
    this.previewGfx.strokeCircle(proj.x, proj.y, 23);

    const status = !affordable
      ? `Need ${STATION_COST} Silver`
      : proj.tooClose
      ? 'Too Close to Station'
      : proj.isOptimal
      ? `${proj.leftGapKm} km | ${proj.rightGapKm} km ✓ Optimal`
      : `${proj.leftGapKm} km | ${proj.rightGapKm} km (Aim ~40 km)`;

    this.previewLabel
      .setPosition(proj.x, proj.y - 30)
      .setText(status)
      .setColor(proj.isOptimal && affordable ? '#9be0a5' : !affordable || proj.tooClose ? '#ff9494' : '#f4cd63')
      .setVisible(true);
  }

  private hidePreview(): void {
    this.currentProjection = null;
    this.previewGfx.clear();
    this.previewGhost.setVisible(false);
    this.previewLabel.setVisible(false);
  }

  private spawnHoofBurst(x: number, y: number): void {
    const ring = this.add.circle(x, y, 8, 0xf4cd63, 0.55).setDepth(26);
    this.tweens.add({
      targets: ring,
      scaleX: 2.8,
      scaleY: 2.8,
      alpha: 0,
      duration: 380,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const txt = this.add.text(x, y, text, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color,
      stroke: '#1b140d',
      strokeThickness: 3,
    })
      .setOrigin(0.5)
      .setDepth(50);

    this.tweens.add({
      targets: txt,
      y: y - 34,
      alpha: 0,
      duration: 1350,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private drawCorridors(): void {
    this.corridorGfx.clear();
    this.guideGfx.clear();

    for (const corridor of CORRIDORS) {
      const legs = this.sim.getCorridorLegs(corridor, false);
      const isBlizzardCorridor =
        this.sim.blizzard.active && this.sim.blizzard.region === corridor.region;

      for (const leg of legs) {
        const steps = 18;
        const color = isBlizzardCorridor && !leg.warmProtected
          ? 0x7fd4ff
          : leg.isOptimalSpacing
          ? 0xe8b93e
          : 0x8f6b43;

        // Soft dark casing for crisp legibility over the map
        this.corridorGfx.lineStyle(8, 0x241a10, 0.52);
        this.strokeBezierSegment(this.corridorGfx, corridor, leg.startT, leg.endT, steps);

        // Inner colored relay line
        this.corridorGfx.lineStyle(leg.isOptimalSpacing ? 4.2 : 3.2, color, leg.isOptimalSpacing ? 0.96 : 0.82);
        this.strokeBezierSegment(this.corridorGfx, corridor, leg.startT, leg.endT, steps);
      }

      // Show subtle ~40 km spacing ticks when in Place Mode
      if (this.placeMode && this.sim.screen === 'playing') {
        const idealCount = Math.round(corridor.lengthKm / 40);
        for (let k = 1; k < idealCount; k++) {
          const t = k / idealCount;
          const pt = this.sim.evalCorridor(corridor, t);
          const alreadyNear = this.sim.getStationsOnCorridor(corridor.id).some(
            (s) => Math.abs(s.t - t) * corridor.lengthKm < 18
          );
          if (!alreadyNear) {
            this.guideGfx.fillStyle(0xfff1c1, 0.55);
            this.guideGfx.fillCircle(pt.x, pt.y, 4);
            this.guideGfx.lineStyle(1.5, 0x2b1e10, 0.65);
            this.guideGfx.strokeCircle(pt.x, pt.y, 4);
          }
        }
      }
    }

    // Tutorial Step 1 pulsing target indicator on Karakorum <-> Samarkand midpoint
    if (this.sim.tutorialStep === 1 && this.sim.screen === 'playing') {
      const tutCorridor = this.sim.corridorMap.get('karakorum_samarkand')!;
      const pt = this.sim.evalCorridor(tutCorridor, 0.5);
      const pulseR = 16 + Math.sin(this.pulseTime * 5) * 6;
      this.guideGfx.lineStyle(3, 0xffdf70, 0.95);
      this.guideGfx.strokeCircle(pt.x, pt.y, pulseR);
      this.guideGfx.fillStyle(0xffdf70, 0.25);
      this.guideGfx.fillCircle(pt.x, pt.y, 12);
    }
  }

  private strokeBezierSegment(
    gfx: Phaser.GameObjects.Graphics,
    corridor: (typeof CORRIDORS)[number],
    t0: number,
    t1: number,
    steps: number
  ): void {
    gfx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = t0 + ((t1 - t0) * i) / steps;
      const p = this.sim.evalCorridor(corridor, t);
      if (i === 0) gfx.moveTo(p.x, p.y);
      else gfx.lineTo(p.x, p.y);
    }
    gfx.strokePath();
  }

  private syncRiders(): void {
    const activeIds = new Set(this.sim.riders.map((r) => r.id));
    for (const [id, vis] of this.riderVisuals.entries()) {
      if (!activeIds.has(id)) {
        vis.container.destroy();
        this.riderVisuals.delete(id);
      }
    }

    for (const rider of this.sim.riders) {
      let vis = this.riderVisuals.get(rider.id);
      if (!vis) {
        const container = this.add.container(rider.x, rider.y).setDepth(30);
        const aura = this.add.circle(
          0,
          0,
          20,
          rider.paiza === 'gold' ? 0xf5cd64 : 0xdce6f0,
          rider.paiza === 'gold' ? 0.42 : 0.24
        );
        const sprite = this.add.image(0, -4, 'yam_rider').setDisplaySize(54, 34);
        const statusTag = this.add.text(0, -26, '', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '11px',
          color: '#ffffff',
          backgroundColor: 'rgba(24, 18, 12, 0.78)',
          padding: { x: 4, y: 1 },
        }).setOrigin(0.5);

        container.add([aura, sprite, statusTag]);
        vis = { container, sprite, aura, statusTag };
        this.riderVisuals.set(rider.id, vis);
      }

      // Subtle gallop bob
      const bob = Math.sin(this.pulseTime * 16 + rider.x * 0.05) * 2.2;
      vis.container.setPosition(rider.x, rider.y + bob);
      vis.sprite.setFlipX(rider.facingLeft);

      if (rider.inBlizzard) {
        vis.statusTag.setText('❄ Blizzard').setColor('#bceaff').setVisible(true);
      } else if (rider.exhausted) {
        vis.statusTag.setText('Slow: >48km').setColor('#ffb770').setVisible(true);
      } else if (rider.paiza === 'gold') {
        vis.statusTag.setText('★ Gold Express').setColor('#ffe388').setVisible(true);
      } else {
        vis.statusTag.setVisible(false);
      }
    }
  }

  private updateCityHighlights(): void {
    const highlighted = new Set<string>();
    for (const d of this.sim.dispatches) {
      highlighted.add(d.from);
      highlighted.add(d.to);
    }
    const pulseScale = 1 + Math.sin(this.pulseTime * 4) * 0.25;
    for (const [cityId, ring] of this.cityPulseRings.entries()) {
      const show = highlighted.has(cityId) && this.sim.screen === 'playing';
      ring.setVisible(show);
      if (show) ring.setScale(pulseScale);
    }
  }

  private updateBlizzardSnow(dt: number): void {
    this.snowGfx.clear();
    if (!this.sim.blizzard.active || this.sim.blizzard.intensity <= 0.02) return;

    const bounds = this.getRegionBounds(this.sim.blizzard.region);
    const alpha = this.sim.blizzard.intensity;

    // Soft icy frost wash over affected region
    this.snowGfx.fillStyle(0xb6e4fa, 0.16 * alpha);
    this.snowGfx.fillRoundedRect(bounds.x, bounds.y, bounds.w, bounds.h, 48);
    this.snowGfx.lineStyle(3, 0xd8f3ff, 0.35 * alpha);
    this.snowGfx.strokeRoundedRect(bounds.x, bounds.y, bounds.w, bounds.h, 48);

    // Swirling snow particles
    for (const flake of this.snowflakes) {
      flake.x += flake.vx * dt;
      flake.y += flake.vy * dt;
      if (flake.x < bounds.x) flake.x = bounds.x + bounds.w;
      if (flake.x > bounds.x + bounds.w) flake.x = bounds.x;
      if (flake.y > bounds.y + bounds.h) flake.y = bounds.y;
      if (flake.y < bounds.y) flake.y = bounds.y + bounds.h;

      this.snowGfx.fillStyle(0xf0fbff, flake.alpha * alpha);
      this.snowGfx.fillCircle(flake.x, flake.y, flake.r);
    }
  }

  private getRegionBounds(region: RegionId): { x: number; y: number; w: number; h: number } {
    if (region === 'west') return { x: 80, y: 230, w: 480, h: 420 };
    if (region === 'central') return { x: 480, y: 200, w: 620, h: 420 };
    return { x: 960, y: 250, w: 560, h: 360 };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.pulseTime += dt;

    if (this.sim) {
      this.sim.step(dt);
      this.drawCorridors();
      this.syncRiders();
      this.updateCityHighlights();
      this.updateBlizzardSnow(dt);

      // Update station frost/warm tint during active blizzards
      for (const st of this.sim.stations) {
        this.updateStationVisual(st);
      }
    }
  }
}
