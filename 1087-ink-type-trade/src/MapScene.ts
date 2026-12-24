import Phaser from 'phaser';
import { MAP_HEIGHT, MAP_WIDTH, TOWN_LIST, TOWNS, TRADE_ROUTES } from './data';
import type { GameSimulation } from './simulation';
import type { FloatingToast, TownId } from './types';

interface TownNodeVisual {
  container: Phaser.GameObjects.Container;
  townSprite: Phaser.GameObjects.Image;
  shopBadge: Phaser.GameObjects.Image;
  selectionRing: Phaser.GameObjects.Arc;
  pulseRing: Phaser.GameObjects.Arc;
  orderBadgeBg: Phaser.GameObjects.Arc;
  orderBadgeText: Phaser.GameObjects.Text;
  eventBadgeBg: Phaser.GameObjects.Arc;
  eventBadgeText: Phaser.GameObjects.Text;
  progressBg: Phaser.GameObjects.Rectangle;
  progressFill: Phaser.GameObjects.Rectangle;
}

export class MapScene extends Phaser.Scene {
  private sim!: GameSimulation;
  private routeGraphics!: Phaser.GameObjects.Graphics;
  private townVisuals = new Map<TownId, TownNodeVisual>();
  private wagonSprites = new Map<string, Phaser.GameObjects.Image>();

  private minZoom = 0.45;
  private maxZoom = 1.65;
  private baseFitZoom = 0.8;
  private dragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private camStartX = 0;
  private camStartY = 0;
  private pointerMoved = false;

  private boundOnResize?: (gameSize: Phaser.Structs.Size) => void;
  private boundOnToast?: (toast: FloatingToast) => void;
  private boundOnState?: () => void;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private cameraNormPos = { x: 0.5, y: 0.5 };

  constructor() {
    super({ key: 'MapScene' });
  }

  setSimulation(sim: GameSimulation): void {
    this.sim = sim;
  }

  preload(): void {
    this.load.image('europe_map', 'assets/backgrounds/europe_map.png');
    this.load.image('town_marker', 'assets/sprites/town_marker.png');
    this.load.image('print_shop', 'assets/sprites/print_shop.png');
    this.load.image('book_wagon', 'assets/sprites/book_wagon.png');
    this.load.image('golden_press_mark', 'assets/sprites/golden_press_mark.png');
    this.load.image('royal_crest', 'assets/sprites/royal_crest.png');
  }

  create(): void {
    this.townVisuals.clear();
    this.wagonSprites.clear();
    this.dragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.camStartX = 0;
    this.camStartY = 0;
    this.pointerMoved = false;

    // Full woodcut European map
    const mapImg = this.add.image(MAP_WIDTH / 2, MAP_HEIGHT / 2, 'europe_map');
    mapImg.setDepth(0);

    // Subtle decorative brass border framing the map
    const borderGfx = this.add.graphics().setDepth(1);
    borderGfx.lineStyle(8, 0x755117, 0.75);
    borderGfx.strokeRect(8, 8, MAP_WIDTH - 16, MAP_HEIGHT - 16);
    borderGfx.lineStyle(2, 0x231910, 0.55);
    borderGfx.strokeRect(18, 18, MAP_WIDTH - 36, MAP_HEIGHT - 36);

    // Trade routes layer
    this.routeGraphics = this.add.graphics().setDepth(2);
    this.drawTradeRoutes();

    // Interactive town nodes
    for (const town of TOWN_LIST) {
      const tx = town.nx * MAP_WIDTH;
      const ty = town.ny * MAP_HEIGHT;

      const container = this.add.container(tx, ty).setDepth(10);

      // Soft parchment halo behind icon for figure-ground contrast
      const halo = this.add.circle(0, 0, 56, 0xf6ecd5, 0.72);
      halo.setStrokeStyle(2.5, 0x755117, 0.9);

      const pulseRing = this.add.circle(0, 0, 62, 0xb93a2f, 0);
      pulseRing.setStrokeStyle(4, 0xb93a2f, 0.85);
      pulseRing.setVisible(false);

      const selectionRing = this.add.circle(0, 0, 66, 0xe0b960, 0.18);
      selectionRing.setStrokeStyle(4, 0xe0b960, 1);
      selectionRing.setVisible(false);

      const townSprite = this.add.image(0, -4, 'town_marker').setScale(0.36);
      const shopBadge = this.add
        .image(34, -30, 'print_shop')
        .setScale(0.24)
        .setVisible(false);

      // Woodcut parchment nameplate
      const labelBg = this.add
        .rectangle(0, 52, 134, 30, 0xf6ecd5, 0.95)
        .setStrokeStyle(2, 0x755117, 1);
      const labelText = this.add
        .text(0, 52, town.name, {
          fontFamily: 'MedievalSharp, Georgia, serif',
          fontSize: '20px',
          color: '#231910',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);

      // Active order indicator badge (top-left of town)
      const orderBadgeBg = this.add
        .circle(-40, -34, 17, 0x2b6b57, 1)
        .setStrokeStyle(2, 0xf6ecd5, 1)
        .setVisible(false);
      const orderBadgeText = this.add
        .text(-40, -34, '!', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '18px',
          color: '#ffffff',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setVisible(false);

      // Supply event warning badge (top-right lower)
      const eventBadgeBg = this.add
        .circle(44, 12, 16, 0x9c2b22, 1)
        .setStrokeStyle(2, 0xf6ecd5, 1)
        .setVisible(false);
      const eventBadgeText = this.add
        .text(44, 12, '⚠', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '16px',
          color: '#fff6e6',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setVisible(false);

      // Print job progress bar under nameplate
      const progressBg = this.add
        .rectangle(0, 74, 110, 10, 0x231910, 0.8)
        .setStrokeStyle(1.5, 0xe0b960, 1)
        .setVisible(false);
      const progressFill = this.add
        .rectangle(-53, 74, 0, 7, 0xe0b960, 1)
        .setOrigin(0, 0.5)
        .setVisible(false);

      container.add([
        selectionRing,
        pulseRing,
        halo,
        townSprite,
        shopBadge,
        labelBg,
        labelText,
        orderBadgeBg,
        orderBadgeText,
        eventBadgeBg,
        eventBadgeText,
        progressBg,
        progressFill,
      ]);

      // Generous circular hit zone for comfortable desktop & mobile tapping
      const hitZone = this.add
        .circle(0, 6, 74, 0x000000, 0)
        .setInteractive({ useHandCursor: true });
      container.add(hitZone);

      hitZone.on('pointerup', () => {
        if (!this.pointerMoved && this.sim?.screen === 'playing') {
          this.sim.selectTown(town.id);
        }
      });

      this.townVisuals.set(town.id, {
        container,
        townSprite,
        shopBadge,
        selectionRing,
        pulseRing,
        orderBadgeBg,
        orderBadgeText,
        eventBadgeBg,
        eventBadgeText,
        progressBg,
        progressFill,
      });
    }

    // Camera bounds & responsive framing
    this.cameras.main.setBounds(0, 0, MAP_WIDTH, MAP_HEIGHT);
    this.fitCameraToEurope();

    // Pointer pan & wheel zoom
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.dragging = true;
      this.pointerMoved = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.camStartX = this.cameras.main.scrollX;
      this.camStartY = this.cameras.main.scrollY;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragging) return;
      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;
      if (Math.hypot(dx, dy) > 8) {
        this.pointerMoved = true;
      }
      if (this.pointerMoved) {
        const cam = this.cameras.main;
        cam.scrollX = this.camStartX - dx / cam.zoom;
        cam.scrollY = this.camStartY - dy / cam.zoom;
      }
    });

    this.input.on('pointerup', () => {
      this.dragging = false;
    });

    this.input.on(
      'wheel',
      (
        _pointer: Phaser.Input.Pointer,
        _go: Phaser.GameObjects.GameObject[],
        _dx: number,
        dy: number
      ) => {
        this.zoomBy(dy > 0 ? -0.1 : 0.1);
      }
    );

    // Keyboard pan (WASD / Arrow keys) & Space/Enter to open Mainz
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
      this.input.keyboard.on('keydown-SPACE', () => {
        if (this.sim?.screen === 'playing' && !this.sim.paused) {
          this.sim.selectTown(this.sim.selectedTown ? null : 'mainz');
        }
      });
    }

    // Resize listener (cleaned up on shutdown)
    this.boundOnResize = () => {
      this.fitCameraToEurope();
    };
    this.scale.on('resize', this.boundOnResize);

    // Simulation events
    this.boundOnToast = (toast: FloatingToast) => this.spawnFloatingToast(toast);
    this.boundOnState = () => this.syncTownVisuals();
    this.sim.on('toast', this.boundOnToast);
    this.sim.on('stateChanged', this.boundOnState);

    this.events.once('shutdown', () => {
      if (this.boundOnResize) this.scale.off('resize', this.boundOnResize);
      if (this.boundOnToast) this.sim.off('toast', this.boundOnToast);
      if (this.boundOnState) this.sim.off('stateChanged', this.boundOnState);
    });

    this.syncTownVisuals();
  }

  fitCameraToEurope(): void {
    const cam = this.cameras?.main;
    if (!cam) return;
    const vw = this.scale.width || window.innerWidth;
    const vh = this.scale.height || window.innerHeight;

    // Frame the central European town cluster (x: 0.24..0.72, y: 0.20..0.88)
    const clusterW = MAP_WIDTH * (vw >= 820 ? 0.64 : 0.56);
    const clusterH = MAP_HEIGHT * 0.76;
    const zoomX = vw / clusterW;
    const zoomY = vh / clusterH;
    this.baseFitZoom = Phaser.Math.Clamp(Math.min(zoomX, zoomY) * 0.92, 0.45, 1.35);
    this.minZoom = Math.max(0.42, Math.max(vw / MAP_WIDTH, vh / MAP_HEIGHT));

    cam.setZoom(Math.max(this.baseFitZoom, this.minZoom));
    cam.centerOn(MAP_WIDTH * (vw >= 820 ? 0.53 : 0.48), MAP_HEIGHT * 0.53);
  }

  zoomBy(delta: number): void {
    const cam = this.cameras?.main;
    if (!cam) return;
    const next = Phaser.Math.Clamp(cam.zoom + delta, this.minZoom, this.maxZoom);
    cam.setZoom(next);
  }

  private drawTradeRoutes(): void {
    const g = this.routeGraphics;
    g.clear();

    for (const [aId, bId] of TRADE_ROUTES) {
      const a = TOWNS[aId];
      const b = TOWNS[bId];
      const ax = a.nx * MAP_WIDTH;
      const ay = a.ny * MAP_HEIGHT;
      const bx = b.nx * MAP_WIDTH;
      const by = b.ny * MAP_HEIGHT;

      // Subtle curved woodcut road using midpoint offset
      const mx = (ax + bx) / 2 + (by - ay) * 0.08;
      const my = (ay + by) / 2 - (bx - ax) * 0.08;
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(ax, ay),
        new Phaser.Math.Vector2(mx, my),
        new Phaser.Math.Vector2(bx, by)
      );

      // Warm brass outer stroke
      g.lineStyle(6, 0xd4b986, 0.65);
      curve.draw(g, 24);

      // Dashed woodcut ink road
      const pts = curve.getSpacedPoints(26);
      g.lineStyle(3, 0x3b2817, 0.85);
      for (let i = 0; i < pts.length - 1; i += 2) {
        g.beginPath();
        g.moveTo(pts[i].x, pts[i].y);
        g.lineTo(pts[i + 1].x, pts[i + 1].y);
        g.strokePath();
      }
    }
  }

  private syncTownVisuals(): void {
    if (!this.sim) return;

    for (const town of TOWN_LIST) {
      const vis = this.townVisuals.get(town.id);
      if (!vis) continue;

      const owned = this.sim.ownedShops.has(town.id);
      const selected = this.sim.selectedTown === town.id;
      const job = this.sim.activeJobs.get(town.id);
      const hasOrder = this.sim.orders.some((o) => o.townId === town.id);
      const hasUrgent = this.sim.orders.some((o) => o.townId === town.id && o.urgent);
      const hasEvent = this.sim.activeEvent?.affectedTown === town.id;
      const tutHighlight = this.sim.tutorialStep === 0 && town.id === 'mainz';

      vis.shopBadge.setVisible(owned);
      vis.selectionRing.setVisible(selected);
      vis.pulseRing.setVisible(tutHighlight || hasUrgent);

      vis.orderBadgeBg.setVisible(hasOrder);
      vis.orderBadgeText.setVisible(hasOrder);
      if (hasOrder) {
        vis.orderBadgeBg.setFillStyle(hasUrgent ? 0xb93a2f : 0x2b6b57, 1);
        vis.orderBadgeText.setText(hasUrgent ? '!' : '★');
      }

      vis.eventBadgeBg.setVisible(hasEvent);
      vis.eventBadgeText.setVisible(hasEvent);

      if (job) {
        vis.progressBg.setVisible(true);
        vis.progressFill.setVisible(true);
        vis.progressFill.width = Math.max(4, Math.round(106 * job.progress));
      } else {
        vis.progressBg.setVisible(false);
        vis.progressFill.setVisible(false);
      }
    }
  }

  private spawnFloatingToast(toast: FloatingToast): void {
    const town = TOWNS[toast.townId];
    if (!town) return;
    const x = town.nx * MAP_WIDTH;
    const y = town.ny * MAP_HEIGHT - 64;

    const txt = this.add
      .text(x, y, toast.text, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '21px',
        fontStyle: 'bold',
        color: toast.color,
        backgroundColor: '#f6ecd5',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(40);

    this.tweens.add({
      targets: txt,
      y: y - 48,
      alpha: 0,
      duration: 1700,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  update(time: number, delta: number): void {
    if (!this.sim) return;

    // Step simulation at smooth frame delta
    this.sim.step(delta / 1000);

    // Keyboard & hardware gamepad camera panning
    if (this.sim.screen === 'playing' && !this.sim.paused) {
      const cam = this.cameras.main;
      const panSpeed = (520 / cam.zoom) * (delta / 1000);
      let vx = 0;
      let vy = 0;
      if (this.cursors?.left.isDown || this.wasd?.A.isDown) vx -= 1;
      if (this.cursors?.right.isDown || this.wasd?.D.isDown) vx += 1;
      if (this.cursors?.up.isDown || this.wasd?.W.isDown) vy -= 1;
      if (this.cursors?.down.isDown || this.wasd?.S.isDown) vy += 1;

      const pads = navigator.getGamepads?.() ?? [];
      for (const pad of pads) {
        if (!pad) continue;
        if (Math.abs(pad.axes[0] ?? 0) > 0.25) vx += pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.25) vy += pad.axes[1];
      }

      if (vx !== 0 || vy !== 0) {
        cam.scrollX += vx * panSpeed;
        cam.scrollY += vy * panSpeed;
      }

      this.cameraNormPos.x = Number(((cam.midPoint.x || 0) / MAP_WIDTH).toFixed(4));
      this.cameraNormPos.y = Number(((cam.midPoint.y || 0) / MAP_HEIGHT).toFixed(4));
      this.sim.cameraFocus.x = this.cameraNormPos.x;
      this.sim.cameraFocus.y = this.cameraNormPos.y;
    }

    // Subtle pulse animation on highlighted rings
    const pulseScale = 1 + Math.sin(time * 0.006) * 0.08;
    for (const vis of this.townVisuals.values()) {
      if (vis.pulseRing.visible) {
        vis.pulseRing.setScale(pulseScale);
      }
    }

    // Sync active wagon sprites smoothly along trade routes
    const activeIds = new Set<string>();
    for (const car of this.sim.caravans) {
      activeIds.add(car.id);
      let sprite = this.wagonSprites.get(car.id);
      if (!sprite) {
        sprite = this.add
          .image(0, 0, 'book_wagon')
          .setScale(0.24)
          .setDepth(20);
        if (car.kind === 'supply') {
          sprite.setTint(0xd6f0e4);
        }
        this.wagonSprites.set(car.id, sprite);
      }

      const from = TOWNS[car.fromTown];
      const to = TOWNS[car.toTown];
      const ax = from.nx * MAP_WIDTH;
      const ay = from.ny * MAP_HEIGHT;
      const bx = to.nx * MAP_WIDTH;
      const by = to.ny * MAP_HEIGHT;
      const mx = (ax + bx) / 2 + (by - ay) * 0.08;
      const my = (ay + by) / 2 - (bx - ax) * 0.08;

      const t = Phaser.Math.Clamp(car.progress, 0, 1);
      const inv = 1 - t;
      const x = inv * inv * ax + 2 * inv * t * mx + t * t * bx;
      const y = inv * inv * ay + 2 * inv * t * my + t * t * by;

      sprite.setPosition(x, y - 6 + Math.sin(time * 0.02) * 2);
      sprite.setFlipX(bx < ax);
    }

    // Remove finished wagon sprites
    for (const [id, sprite] of Array.from(this.wagonSprites.entries())) {
      if (!activeIds.has(id)) {
        sprite.destroy();
        this.wagonSprites.delete(id);
      }
    }
  }
}
