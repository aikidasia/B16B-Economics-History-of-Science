import Phaser from 'phaser';
import {
  getRouteById,
  HUB_LIST,
  HUBS,
  IDEAS,
  MAP_HEIGHT,
  MAP_WIDTH,
  ROUTES,
} from '../data';
import { GameStateManager } from '../state';
import { DeliveryResult, Expedition, HubId, MonsoonPhase } from '../types';

interface WindStream {
  x: number;
  y: number;
  phase: number;
  speed: number;
  len: number;
}

interface HubVisual {
  id: HubId;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
  ideaBadge: Phaser.GameObjects.Text;
}

interface ExpeditionVisual {
  id: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  barBg: Phaser.GameObjects.Rectangle;
  barFill: Phaser.GameObjects.Rectangle;
  alertText: Phaser.GameObjects.Text;
}

export class MapScene extends Phaser.Scene {
  private gsm!: GameStateManager;
  private routeGraphics!: Phaser.GameObjects.Graphics;
  private windGraphics!: Phaser.GameObjects.Graphics;
  private windStreams: WindStream[] = [];
  private hubVisuals: Map<HubId, HubVisual> = new Map();
  private expeditionVisuals: Map<number, ExpeditionVisual> = new Map();
  private compassNeedle!: Phaser.GameObjects.Graphics;
  private compassCurrentAngle = -Math.PI / 4; // NE for SW Summer Monsoon
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private camStartScrollX = 0;
  private camStartScrollY = 0;
  private pointerMoved = false;
  private onResizeBound?: () => void;
  private onDeliveryBound?: (res: DeliveryResult) => void;
  private onStateChangeBound?: () => void;
  private elapsedSec = 0;

  constructor() {
    super({ key: 'MapScene' });
  }

  init(data: { gsm: GameStateManager }): void {
    this.gsm = data.gsm;
    this.hubVisuals.clear();
    this.expeditionVisuals.clear();
    this.windStreams = [];
    this.elapsedSec = 0;
    this.compassCurrentAngle = -Math.PI / 4;
  }

  preload(): void {
    this.load.image('trade_map', 'assets/backgrounds/trade_map.png');
    this.load.image('caravan', 'assets/sprites/caravan.png');
    this.load.image('dhow', 'assets/sprites/dhow.png');
    this.load.image('hub_oasis', 'assets/sprites/hub_oasis.png');
    this.load.image('hub_port', 'assets/sprites/hub_port.png');
    this.load.image('compass_rose', 'assets/sprites/compass_rose.png');
  }

  create(): void {
    // Soft gold coin particle texture (created once globally)
    if (!this.textures.exists('gold_coin')) {
      const c = this.textures.createCanvas('gold_coin', 24, 24);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(9, 9, 2, 12, 12, 11);
        grad.addColorStop(0, '#fff7c2');
        grad.addColorStop(0.45, '#ffd047');
        grad.addColorStop(1, '#a86b14');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(12, 12, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6e4208';
        ctx.lineWidth = 2;
        ctx.stroke();
        c.refresh();
      }
    }

    // Background map
    const bg = this.add.image(MAP_WIDTH / 2, MAP_HEIGHT / 2, 'trade_map');
    bg.setDisplaySize(MAP_WIDTH, MAP_HEIGHT);
    bg.setDepth(0);

    // Route lines and monsoon wind streams
    this.routeGraphics = this.add.graphics().setDepth(2);
    this.windGraphics = this.add.graphics().setDepth(3);
    this.initWindStreams();

    // Ornate golden compass rose in the open Indian Ocean
    const compassX = MAP_WIDTH * 0.355;
    const compassY = MAP_HEIGHT * 0.84;
    const compass = this.add.image(compassX, compassY, 'compass_rose');
    compass.setDisplaySize(168, 168);
    compass.setAlpha(0.9);
    compass.setDepth(4);

    this.compassNeedle = this.add.graphics({ x: compassX, y: compassY }).setDepth(5);
    this.drawCompassNeedle();

    // Create interactive hub cities
    this.createHubVisuals();

    // Camera bounds & responsive layout
    this.cameras.main.setBounds(0, 0, MAP_WIDTH, MAP_HEIGHT);
    this.updateCameraLayout();

    this.onResizeBound = () => this.updateCameraLayout();
    this.scale.on('resize', this.onResizeBound);

    // Drag-to-pan on narrow / zoomed viewports
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.isDragging = true;
      this.pointerMoved = false;
      this.dragStartX = pointer.x;
      this.dragStartY = pointer.y;
      this.camStartScrollX = this.cameras.main.scrollX;
      this.camStartScrollY = this.cameras.main.scrollY;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging || !pointer.isDown) return;
      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;
      if (Math.hypot(dx, dy) > 8) {
        this.pointerMoved = true;
      }
      if (this.pointerMoved) {
        const cam = this.cameras.main;
        cam.scrollX = this.camStartScrollX - dx / cam.zoom;
        cam.scrollY = this.camStartScrollY - dy / cam.zoom;
      }
    });

    this.input.on('pointerup', () => {
      this.isDragging = false;
    });

    // Listen to delivery events for gold coin fountains!
    this.onDeliveryBound = (res: DeliveryResult) => this.spawnDeliveryCelebration(res);
    this.gsm.on('delivery', this.onDeliveryBound);

    this.onStateChangeBound = () => this.refreshHubHighlights();
    this.gsm.on('stateChange', this.onStateChangeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      if (this.onDeliveryBound) this.gsm.off('delivery', this.onDeliveryBound);
      if (this.onStateChangeBound) this.gsm.off('stateChange', this.onStateChangeBound);
    });

    this.drawRoutes();
    this.refreshHubHighlights();
  }

  private updateCameraLayout(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const vw = this.scale.width;
    const vh = this.scale.height;

    const fitX = vw / MAP_WIDTH;
    const fitY = vh / MAP_HEIGHT;

    // On portrait phones, zoom slightly closer so hubs are comfortably tappable & pannable
    if (vw < vh) {
      const zoom = Math.max(fitY * 0.92, fitX * 1.45);
      cam.setZoom(zoom);
      cam.centerOn(MAP_WIDTH * 0.48, MAP_HEIGHT * 0.52);
    } else {
      const zoom = Math.max(fitX, fitY);
      cam.setZoom(zoom);
      cam.centerOn(MAP_WIDTH * 0.5, MAP_HEIGHT * 0.5);
    }
  }

  private initWindStreams(): void {
    // Seed wind streams strictly over the Indian Ocean & Arabian Sea / Bay of Bengal / South China Sea
    const oceanSeeds: [number, number][] = [
      [0.24, 0.80], [0.30, 0.72], [0.36, 0.65], [0.41, 0.73],
      [0.28, 0.88], [0.43, 0.84], [0.54, 0.80], [0.58, 0.69],
      [0.62, 0.76], [0.56, 0.60], [0.65, 0.66], [0.77, 0.64],
      [0.83, 0.57], [0.79, 0.73], [0.23, 0.67], [0.33, 0.57],
    ];
    this.windStreams = oceanSeeds.map(([nx, ny], idx) => ({
      x: nx * MAP_WIDTH,
      y: ny * MAP_HEIGHT,
      phase: (idx * 0.37) % 1,
      speed: 0.22 + (idx % 3) * 0.05,
      len: 76 + (idx % 3) * 18,
    }));
  }

  private createHubVisuals(): void {
    for (const hub of HUB_LIST) {
      const x = hub.nx * MAP_WIDTH;
      const y = hub.ny * MAP_HEIGHT;
      const container = this.add.container(x, y).setDepth(10);

      // Pulsing selection / tutorial ring
      const ringColor = hub.hubType === 'oasis' ? 0xf5c851 : 0x41c2c8;
      const ring = this.add.circle(0, 4, 46, ringColor, 0.18);
      ring.setStrokeStyle(3.5, ringColor, 0.9);
      container.add(ring);

      // Hub sprite
      const texKey = hub.hubType === 'oasis' ? 'hub_oasis' : 'hub_port';
      const sprite = this.add.image(0, 0, texKey);
      sprite.setDisplaySize(86, 86);
      container.add(sprite);

      // Crisp parchment nameplate
      const plateW = Math.max(94, hub.name.length * 10.5 + 22);
      const plate = this.add.rectangle(0, 46, plateW, 26, 0x162b3a, 0.92);
      plate.setStrokeStyle(2, hub.hubType === 'oasis' ? 0xd9a13b : 0x41c2c8, 1);
      container.add(plate);

      const label = this.add
        .text(0, 46, hub.name, {
          fontFamily: 'AtlasDisplay, Georgia, serif',
          fontSize: '16px',
          color: '#fdf5e4',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      container.add(label);

      // Origin idea badge (top-right corner)
      const ideaText = hub.originIdea ? IDEAS[hub.originIdea].icon : '';
      const ideaBadge = this.add
        .text(32, -32, ideaText, {
          fontSize: '20px',
          backgroundColor: '#162b3a',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5)
        .setVisible(Boolean(ideaText));
      container.add(ideaBadge);

      // Interactive hit zone
      const hit = this.add.circle(0, 6, 52, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerup', () => {
        if (this.pointerMoved) return;
        if (this.gsm.screen !== 'playing') return;
        this.gsm.selectHub(hub.id);
      });
      hit.on('pointerover', () => {
        sprite.setScale(sprite.scaleX * 1.07);
      });
      hit.on('pointerout', () => {
        sprite.setDisplaySize(86, 86);
      });
      container.add(hit);

      this.hubVisuals.set(hub.id, { id: hub.id, container, sprite, ring, ideaBadge });
    }
  }

  private drawCompassNeedle(): void {
    const g = this.compassNeedle;
    g.clear();
    // Glowing golden pointer arrow indicating monsoon wind flow
    g.lineStyle(4, 0x102536, 0.85);
    g.fillStyle(0xffd257, 1);
    g.beginPath();
    g.moveTo(64, 0);
    g.lineTo(-14, -13);
    g.lineTo(-4, 0);
    g.lineTo(-14, 13);
    g.closePath();
    g.fillPath();
    g.strokePath();
  }

  private drawRoutes(): void {
    const g = this.routeGraphics;
    g.clear();
    const monsoon: MonsoonPhase = this.gsm.monsoon;

    for (const route of ROUTES) {
      const pts = route.waypoints.map(([nx, ny]) => new Phaser.Math.Vector2(nx * MAP_WIDTH, ny * MAP_HEIGHT));
      const curve = new Phaser.Curves.Spline(pts);
      const samples = curve.getSpacedPoints(36);

      const isOverland = route.kind === 'overland';
      const baseColor = isOverland ? 0xf2be54 : 0x4be0e6;
      const shadowColor = isOverland ? 0x5c360a : 0x0b3442;

      // Soft dark backing stroke for contrast on parchment/ocean
      g.lineStyle(isOverland ? 7 : 6, shadowColor, 0.42);
      g.beginPath();
      g.moveTo(samples[0].x, samples[0].y);
      for (let i = 1; i < samples.length; i++) {
        g.lineTo(samples[i].x, samples[i].y);
      }
      g.strokePath();

      // Dashed / dotted luminous trade lane
      g.lineStyle(isOverland ? 3.5 : 3, baseColor, isOverland ? 0.92 : 0.88);
      for (let i = 0; i < samples.length - 1; i += 2) {
        g.beginPath();
        g.moveTo(samples[i].x, samples[i].y);
        g.lineTo(samples[i + 1].x, samples[i + 1].y);
        g.strokePath();
      }

      // Subtle directional chevron at midpoint of maritime routes showing favorable monsoon flow
      if (!isOverland && samples.length > 18) {
        const forward = route.favorableMonsoonForward === monsoon;
        const midIdx = Math.floor(samples.length / 2);
        const pA = samples[forward ? midIdx - 1 : midIdx + 1];
        const pB = samples[forward ? midIdx + 1 : midIdx - 1];
        const ang = Math.atan2(pB.y - pA.y, pB.x - pA.x);
        const mx = samples[midIdx].x;
        const my = samples[midIdx].y;
        const sz = 11;
        g.fillStyle(0x7ff6fa, 0.95);
        g.beginPath();
        g.moveTo(mx + Math.cos(ang) * sz, my + Math.sin(ang) * sz);
        g.lineTo(mx + Math.cos(ang + 2.4) * sz, my + Math.sin(ang + 2.4) * sz);
        g.lineTo(mx + Math.cos(ang - 2.4) * sz, my + Math.sin(ang - 2.4) * sz);
        g.closePath();
        g.fillPath();
      }
    }
  }

  private drawWindStreams(dtSec: number): void {
    const g = this.windGraphics;
    g.clear();

    // SW Summer Monsoon blows NE (dx > 0, dy < 0); NE Winter Monsoon blows SW (dx < 0, dy > 0)
    const isSummer = this.gsm.monsoon === 'SW_SUMMER';
    const dirX = isSummer ? 0.82 : -0.82;
    const dirY = isSummer ? -0.57 : 0.57;
    const angle = Math.atan2(dirY, dirX);

    // Smoothly rotate compass wind needle
    let diff = angle - this.compassCurrentAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.compassCurrentAngle += diff * Math.min(1, dtSec * 4);
    this.compassNeedle.setRotation(this.compassCurrentAngle);

    const animRate = this.gsm.speed === 0 && this.gsm.screen === 'playing' ? 0.15 : 1.0;

    for (const ws of this.windStreams) {
      ws.phase = (ws.phase + dtSec * ws.speed * animRate) % 1;
      const alpha = Math.sin(ws.phase * Math.PI) * 0.58;
      const travel = (ws.phase - 0.5) * 90;
      const cx = ws.x + dirX * travel;
      const cy = ws.y + dirY * travel;
      const x0 = cx - dirX * (ws.len * 0.5);
      const y0 = cy - dirY * (ws.len * 0.5);
      const x1 = cx + dirX * (ws.len * 0.5);
      const y1 = cy + dirY * (ws.len * 0.5);

      g.lineStyle(3, isSummer ? 0x62f0f5 : 0xffd573, alpha);
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.strokePath();

      // Arrowhead at tip
      const head = 10;
      g.fillStyle(isSummer ? 0x9cfaff : 0xffe6a3, alpha);
      g.beginPath();
      g.moveTo(x1 + Math.cos(angle) * 4, y1 + Math.sin(angle) * 4);
      g.lineTo(x1 + Math.cos(angle + 2.5) * head, y1 + Math.sin(angle + 2.5) * head);
      g.lineTo(x1 + Math.cos(angle - 2.5) * head, y1 + Math.sin(angle - 2.5) * head);
      g.closePath();
      g.fillPath();
    }
  }

  private refreshHubHighlights(): void {
    const selected = this.gsm.selectedHubId;
    const tutStep = this.gsm.tutorialStep;
    for (const [id, vis] of this.hubVisuals) {
      const isSelected = id === selected;
      const isTutorialTarget = tutStep === 0 && (id === 'changan' || id === 'kilwa');
      if (isSelected) {
        vis.ring.setStrokeStyle(5, 0xffe066, 1);
        vis.ring.setFillStyle(0xffe066, 0.32);
      } else if (isTutorialTarget) {
        vis.ring.setStrokeStyle(5, 0x7effb2, 1);
        vis.ring.setFillStyle(0x7effb2, 0.25);
      } else {
        const isOasis = HUBS[id].hubType === 'oasis';
        vis.ring.setStrokeStyle(3, isOasis ? 0xf5c851 : 0x41c2c8, 0.82);
        vis.ring.setFillStyle(isOasis ? 0xf5c851 : 0x41c2c8, 0.14);
      }
    }
    this.drawRoutes();
  }

  private sampleExpeditionPosition(exp: Expedition): { x: number; y: number; dx: number } {
    const route = getRouteById(exp.routeId);
    if (!route) return { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2, dx: 1 };
    const rawPts = exp.reverse ? [...route.waypoints].reverse() : route.waypoints;
    const pts = rawPts.map(([nx, ny]) => new Phaser.Math.Vector2(nx * MAP_WIDTH, ny * MAP_HEIGHT));
    const curve = new Phaser.Curves.Spline(pts);
    const t = Phaser.Math.Clamp(exp.progress, 0, 1);
    const p = curve.getPoint(t);
    const pNext = curve.getPoint(Math.min(1, t + 0.02));
    return { x: p.x, y: p.y, dx: pNext.x - p.x };
  }

  private syncExpeditions(): void {
    const activeIds = new Set(this.gsm.expeditions.map((e) => e.id));

    // Remove finished expedition visuals
    for (const [id, vis] of this.expeditionVisuals) {
      if (!activeIds.has(id)) {
        vis.container.destroy();
        this.expeditionVisuals.delete(id);
      }
    }

    // Create / update active expeditions
    for (const exp of this.gsm.expeditions) {
      let vis = this.expeditionVisuals.get(exp.id);
      if (!vis) {
        const container = this.add.container(0, 0).setDepth(20);
        const sprite = this.add.image(0, 0, exp.vehicle === 'caravan' ? 'caravan' : 'dhow');
        sprite.setDisplaySize(76, 76);
        container.add(sprite);

        const barBg = this.add.rectangle(0, 38, 48, 7, 0x10212e, 0.85);
        barBg.setStrokeStyle(1, 0xf2c357, 0.9);
        const barFill = this.add.rectangle(-22, 38, 0, 5, exp.vehicle === 'caravan' ? 0xffd257 : 0x52ebef, 1).setOrigin(0, 0.5);
        container.add([barBg, barFill]);

        const alertText = this.add
          .text(0, -40, '⚠️', { fontSize: '22px' })
          .setOrigin(0.5)
          .setVisible(false);
        container.add(alertText);

        vis = { id: exp.id, container, sprite, barBg, barFill, alertText };
        this.expeditionVisuals.set(exp.id, vis);
      }

      const pos = this.sampleExpeditionPosition(exp);
      const bob = Math.sin(this.elapsedSec * 5 + exp.id) * 3;
      vis.container.setPosition(pos.x, pos.y + bob);
      vis.sprite.setFlipX(pos.dx < -0.2);
      vis.barFill.width = Math.max(2, Math.min(44, exp.progress * 44));
      vis.alertText.setVisible(exp.haltedByDisruption || exp.delayTimer > 0);
    }
  }

  private spawnDeliveryCelebration(res: DeliveryResult): void {
    const hub = HUBS[res.hubId];
    if (!hub) return;
    const x = hub.nx * MAP_WIDTH;
    const y = hub.ny * MAP_HEIGHT;

    // Gold coin fountain burst!
    const emitter = this.add.particles(x, y - 10, 'gold_coin', {
      speed: { min: 90, max: 220 },
      angle: { min: 225, max: 315 },
      gravityY: 360,
      scale: { start: 0.9, end: 0.25 },
      lifespan: 950,
      quantity: 18,
      emitting: false,
    });
    emitter.setDepth(30);
    emitter.explode(18);
    this.time.delayedCall(1100, () => emitter.destroy());

    // Floating +Gold & +Knowledge callout
    const msg = res.ideaUnlocked
      ? `+${res.goldEarned} Gold  +${res.knowledgeEarned} Knowledge\n${IDEAS[res.ideaUnlocked].icon} ${IDEAS[res.ideaUnlocked].name}!`
      : `+${res.goldEarned} Gold  +${res.knowledgeEarned} Knowledge`;

    const txt = this.add
      .text(x, y - 42, msg, {
        fontFamily: 'AtlasDisplay, Georgia, serif',
        fontSize: '20px',
        color: '#ffe066',
        stroke: '#1c1208',
        strokeThickness: 5,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(32);

    this.tweens.add({
      targets: txt,
      y: y - 115,
      alpha: 0,
      duration: 1650,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  update(_time: number, delta: number): void {
    const dtSec = Math.min(0.1, delta / 1000);
    this.elapsedSec += dtSec;

    // Step simulation
    this.gsm.step(dtSec);

    // Animate monsoon wind arrows & compass needle
    this.drawWindStreams(dtSec);

    // Subtle pulse on selected/tutorial hub rings
    const pulse = 1 + Math.sin(this.elapsedSec * 4.2) * 0.08;
    for (const [id, vis] of this.hubVisuals) {
      const highlight =
        id === this.gsm.selectedHubId ||
        (this.gsm.tutorialStep === 0 && (id === 'changan' || id === 'kilwa'));
      vis.ring.setScale(highlight ? pulse : 1);
    }

    this.syncExpeditions();
  }
}
