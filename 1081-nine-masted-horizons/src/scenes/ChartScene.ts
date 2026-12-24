import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { findLane, getNeighbors, laneKey, PORT_LIST, PORTS, SEA_LANES } from '../data';
import { GameState, PortId } from '../types';

export interface ChartSceneEvents {
  'port-clicked': (portId: PortId) => void;
  'sail-arrived': (portId: PortId) => void;
  'scene-ready': () => void;
}

const MAP_W = 2048;
const MAP_H = 1024;

interface PortVisual {
  id: PortId;
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Arc;
  dot: Phaser.GameObjects.Arc;
  pulse: Phaser.GameObjects.Arc;
  rebelBadge: Phaser.GameObjects.Container;
  labelBg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
}

interface SailAnim {
  from: PortId;
  to: PortId;
  p0: Phaser.Math.Vector2;
  p1: Phaser.Math.Vector2;
  p2: Phaser.Math.Vector2;
  elapsed: number;
  duration: number;
  paused: boolean;
}

export class ChartScene extends Phaser.Scene {
  public bus!: EventEmitter<ChartSceneEvents>;
  private getState!: () => GameState;

  private mapSprite!: Phaser.GameObjects.Image;
  private lanesGraphics!: Phaser.GameObjects.Graphics;
  private wakeGraphics!: Phaser.GameObjects.Graphics;
  private compassSprite!: Phaser.GameObjects.Image;
  private shipSprite!: Phaser.GameObjects.Image;
  private portVisuals: Map<PortId, PortVisual> = new Map();
  private stormSprites: Phaser.GameObjects.Image[] = [];

  private wakes: { x: number; y: number; radius: number; alpha: number }[] = [];
  private wakeTimer = 0;
  private pulseTime = 0;
  private sailAnim: SailAnim | null = null;
  private compassTargetAngle = 0;

  private isDragging = false;
  private dragStartX = 0;
  private dragCamStartX = 0;
  private dragMoved = false;

  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'ChartScene' });
  }

  init(data: { bus: EventEmitter<ChartSceneEvents>; getState: () => GameState }): void {
    this.bus = data.bus;
    this.getState = data.getState;
    this.sailAnim = null;
    this.wakes = [];
    this.portVisuals.clear();
    this.stormSprites = [];
  }

  preload(): void {
    this.load.image('indian_ocean_chart', 'assets/backgrounds/indian_ocean_chart.png');
    this.load.image('treasure_junk', 'assets/sprites/treasure_junk.png');
    this.load.image('compass_rose', 'assets/sprites/compass_rose.png');
    this.load.image('monsoon_storm', 'assets/sprites/monsoon_storm.png');
  }

  create(): void {
    // Background map
    this.mapSprite = this.add.image(MAP_W / 2, MAP_H / 2, 'indian_ocean_chart');
    this.mapSprite.setOrigin(0.5, 0.5);
    this.mapSprite.setDepth(0);

    // Sea lanes graphics
    this.lanesGraphics = this.add.graphics();
    this.lanesGraphics.setDepth(2);

    // Wake ripples graphics
    this.wakeGraphics = this.add.graphics();
    this.wakeGraphics.setDepth(4);

    // Ornate Ming compass rose in lower-center open ocean
    this.compassSprite = this.add.image(MAP_W * 0.43, MAP_H * 0.81, 'compass_rose');
    this.compassSprite.setScale(0.68);
    this.compassSprite.setAlpha(0.92);
    this.compassSprite.setDepth(3);

    // Build port markers
    for (const port of PORT_LIST) {
      this.createPortVisual(port.id);
    }

    // Treasure junk flagship
    const home = PORTS.liujiagang;
    this.shipSprite = this.add.image(home.x * MAP_W, home.y * MAP_H - 18, 'treasure_junk');
    this.shipSprite.setScale(0.42);
    this.shipSprite.setOrigin(0.5, 0.65);
    this.shipSprite.setDepth(12);

    // Pointer drag for portrait / zoomed panning
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.isDragging = true;
      this.dragStartX = pointer.x;
      this.dragCamStartX = this.cameras.main.scrollX;
      this.dragMoved = false;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging) return;
      const dx = pointer.x - this.dragStartX;
      if (Math.abs(dx) > 10) this.dragMoved = true;
      if (this.dragMoved) {
        const cam = this.cameras.main;
        cam.scrollX = this.dragCamStartX - dx / cam.zoom;
      }
    });

    this.input.on('pointerup', () => {
      this.isDragging = false;
    });

    // Responsive camera layout
    this.cameras.main.setBounds(0, 0, MAP_W, MAP_H);
    this.updateCameraLayout();
    this.onResizeBound = () => this.updateCameraLayout();
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    this.refreshMapVisuals();
    this.bus.emit('scene-ready');
  }

  private createPortVisual(portId: PortId): void {
    const port = PORTS[portId];
    const px = port.x * MAP_W;
    const py = port.y * MAP_H;

    const container = this.add.container(px, py);
    container.setDepth(8);

    const pulse = this.add.circle(0, 0, 24, 0x2b6cb0, 0.25);
    const ring = this.add.circle(0, 0, 15, 0xf7f4eb, 1);
    ring.setStrokeStyle(3.5, 0x1b498a, 1);
    const dot = this.add.circle(0, 0, 7, 0x1b498a, 1);

    // Label below/above depending on position
    const labelOffsetY = port.y > 0.72 ? -30 : 26;
    const labelText = this.add.text(0, labelOffsetY, port.name, {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#102B52',
    });
    labelText.setOrigin(0.5, 0.5);

    const padX = 10;
    const padY = 4;
    const lw = labelText.width + padX * 2;
    const lh = labelText.height + padY * 2;
    const labelBg = this.add.graphics();
    labelBg.fillStyle(0xf7f4eb, 0.92);
    labelBg.lineStyle(2, 0x1b498a, 0.85);
    labelBg.fillRoundedRect(-lw / 2, labelOffsetY - lh / 2, lw, lh, 6);
    labelBg.strokeRoundedRect(-lw / 2, labelOffsetY - lh / 2, lw, lh, 6);

    // Vermilion rebellion warning seal
    const rebelBadge = this.add.container(18, -18);
    const rCircle = this.add.circle(0, 0, 12, 0xb83b2a, 1);
    rCircle.setStrokeStyle(2, 0xf7f4eb, 1);
    const rText = this.add.text(0, 0, '!', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#FFF9EE',
    });
    rText.setOrigin(0.5, 0.5);
    rebelBadge.add([rCircle, rText]);
    rebelBadge.setVisible(false);

    // Generous interactive hit area
    const hitZone = this.add.zone(0, 0, 68, 68);
    hitZone.setInteractive({ useHandCursor: true });
    hitZone.on('pointerup', () => {
      if (this.dragMoved) return;
      this.bus.emit('port-clicked', portId);
    });
    hitZone.on('pointerover', () => {
      container.setScale(1.12);
    });
    hitZone.on('pointerout', () => {
      container.setScale(1);
    });

    container.add([pulse, ring, dot, labelBg, labelText, rebelBadge, hitZone]);

    this.portVisuals.set(portId, {
      id: portId,
      container,
      ring,
      dot,
      pulse,
      rebelBadge,
      labelBg,
      labelText,
      hitZone,
    });
  }

  public updateCameraLayout(): void {
    const cam = this.cameras?.main;
    if (!cam) return;
    const vw = this.scale.width;
    const vh = this.scale.height;
    if (vw <= 0 || vh <= 0) return;

    const aspect = vw / vh;
    if (aspect < 1.0) {
      // Portrait phone: zoom to fit height nicely and center on ship so map is readable and pannable
      const zoom = Math.max(vh / MAP_H, (vw / MAP_W) * 1.65);
      cam.setZoom(zoom);
      if (this.shipSprite) {
        cam.centerOn(this.shipSprite.x, MAP_H / 2);
      } else {
        cam.centerOn(MAP_W * 0.7, MAP_H / 2);
      }
    } else {
      // Desktop / Editor pane / Landscape phone: fill viewport cleanly without clipping outer ports (x: 0.13..0.92)
      const coverZoom = Math.max(vw / MAP_W, vh / MAP_H);
      const maxSafeZoom = vw / (MAP_W * 0.89);
      const fitZoom = Math.min(coverZoom, maxSafeZoom);
      cam.setZoom(fitZoom);
      cam.centerOn(MAP_W / 2, MAP_H / 2);
    }
  }

  public getShipPosition(): { x: number; y: number } {
    return {
      x: Math.round(this.shipSprite?.x ?? 0),
      y: Math.round(this.shipSprite?.y ?? 0),
    };
  }

  public snapShipToPort(portId: PortId): void {
    const p = PORTS[portId];
    this.sailAnim = null;
    if (this.shipSprite) {
      this.shipSprite.setPosition(p.x * MAP_W, p.y * MAP_H - 18);
      this.shipSprite.setFlipX(portId !== 'malindi');
    }
    this.refreshMapVisuals();
  }

  public startSailing(from: PortId, to: PortId): void {
    const lane = findLane(from, to);
    const pFrom = PORTS[from];
    const pTo = PORTS[to];
    const p0 = new Phaser.Math.Vector2(pFrom.x * MAP_W, pFrom.y * MAP_H - 18);
    const p2 = new Phaser.Math.Vector2(pTo.x * MAP_W, pTo.y * MAP_H - 18);
    const midX = lane?.ctrlX ? lane.ctrlX * MAP_W : (p0.x + p2.x) / 2;
    const midY = lane?.ctrlY ? lane.ctrlY * MAP_H - 18 : (p0.y + p2.y) / 2;
    const p1 = new Phaser.Math.Vector2(midX, midY);

    const dist = Phaser.Math.Distance.Between(p0.x, p0.y, p2.x, p2.y);
    const duration = Phaser.Math.Clamp(dist / 360, 0.85, 1.9);

    this.sailAnim = {
      from,
      to,
      p0,
      p1,
      p2,
      elapsed: 0,
      duration,
      paused: false,
    };

    const angle = Phaser.Math.Angle.Between(p0.x, p0.y, p2.x, p2.y);
    this.compassTargetAngle = angle + Math.PI / 2;
    this.refreshMapVisuals();
  }

  public refreshMapVisuals(): void {
    if (!this.lanesGraphics) return;
    const state = this.getState();
    const neighbors = new Set(getNeighbors(state.currentPort, state.voyage));
    const currentVoyageTargets = new Set<PortId>();
    if (state.voyage >= 1 && state.voyage <= 7) {
      // We highlight target ports via ring color
      const visited = new Set(state.visitedThisVoyage);
      // Determine target ports from state.voyage
      const { VOYAGES } = requireData();
      const vDef = VOYAGES[state.voyage - 1];
      if (vDef) {
        const allTargetsVisited = vDef.targetPorts.every((tp: PortId) => visited.has(tp));
        if (allTargetsVisited) {
          currentVoyageTargets.add('liujiagang');
        } else {
          for (const tp of vDef.targetPorts) {
            if (!visited.has(tp)) currentVoyageTargets.add(tp);
          }
        }
      }
    }

    // Clear old storm sprites
    for (const s of this.stormSprites) s.destroy();
    this.stormSprites = [];

    // Draw sea lanes
    this.lanesGraphics.clear();
    for (const lane of SEA_LANES) {
      const a = PORTS[lane.from];
      const b = PORTS[lane.to];
      const unlocked = a.unlockVoyage <= state.voyage && b.unlockVoyage <= state.voyage;
      const isReachable =
        unlocked &&
        !state.sailing &&
        ((lane.from === state.currentPort && neighbors.has(lane.to)) ||
          (lane.to === state.currentPort && neighbors.has(lane.from)));

      const p0 = new Phaser.Math.Vector2(a.x * MAP_W, a.y * MAP_H);
      const p2 = new Phaser.Math.Vector2(b.x * MAP_W, b.y * MAP_H);
      const p1 = new Phaser.Math.Vector2(
        (lane.ctrlX ?? (a.x + b.x) / 2) * MAP_W,
        (lane.ctrlY ?? (a.y + b.y) / 2) * MAP_H
      );
      const curve = new Phaser.Curves.QuadraticBezier(p0, p1, p2);

      const lk = laneKey(lane.from, lane.to);
      const hasStorm = state.activeMonsoons.includes(lk);

      if (isReachable) {
        this.lanesGraphics.lineStyle(hasStorm ? 5 : 4.5, hasStorm ? 0xb83b2a : 0x1b498a, 0.9);
      } else if (unlocked) {
        this.lanesGraphics.lineStyle(2.5, 0x2b6cb0, 0.42);
      } else {
        this.lanesGraphics.lineStyle(1.8, 0x7b92b2, 0.22);
      }

      // Dashed curve segments
      const steps = 22;
      for (let i = 0; i < steps; i += 2) {
        const t0 = i / steps;
        const t1 = Math.min(1, (i + 1.15) / steps);
        const pt0 = curve.getPoint(t0);
        const pt1 = curve.getPoint(t1);
        this.lanesGraphics.beginPath();
        this.lanesGraphics.moveTo(pt0.x, pt0.y);
        this.lanesGraphics.lineTo(pt1.x, pt1.y);
        this.lanesGraphics.strokePath();
      }

      // Place monsoon storm icon at midpoint of stormy lane
      if (unlocked && hasStorm) {
        const mid = curve.getPoint(0.5);
        const storm = this.add.image(mid.x, mid.y, 'monsoon_storm');
        storm.setScale(0.32);
        storm.setDepth(6);
        this.stormSprites.push(storm);
      }
    }

    // Update port visuals
    for (const [id, vis] of this.portVisuals.entries()) {
      const def = PORTS[id];
      const unlocked = def.unlockVoyage <= state.voyage;
      const isCurrent = id === state.currentPort;
      const isReachable = unlocked && !state.sailing && neighbors.has(id);
      const isTarget = currentVoyageTargets.has(id);
      const isRebelling = state.activeRebellions.includes(id);
      const isTraded = state.tradedThisVoyage.includes(id);

      vis.container.setVisible(unlocked);
      if (!unlocked) continue;

      vis.rebelBadge.setVisible(isRebelling);
      vis.pulse.setVisible(isReachable || isTarget);

      if (isCurrent) {
        vis.ring.setFillStyle(0xc89b3c, 1);
        vis.ring.setStrokeStyle(4, 0x102b52, 1);
        vis.dot.setFillStyle(0xf7f4eb, 1);
      } else if (isRebelling) {
        vis.ring.setFillStyle(0xfceae6, 1);
        vis.ring.setStrokeStyle(4, 0xb83b2a, 1);
        vis.dot.setFillStyle(0xb83b2a, 1);
      } else if (isTarget) {
        vis.ring.setFillStyle(0xfff6dc, 1);
        vis.ring.setStrokeStyle(4.5, 0xc89b3c, 1);
        vis.dot.setFillStyle(0xc89b3c, 1);
      } else if (isTraded) {
        vis.ring.setFillStyle(0xe6f4ec, 1);
        vis.ring.setStrokeStyle(3.5, 0x2e7d5b, 1);
        vis.dot.setFillStyle(0x2e7d5b, 1);
      } else if (isReachable) {
        vis.ring.setFillStyle(0xf7f4eb, 1);
        vis.ring.setStrokeStyle(4, 0x1b498a, 1);
        vis.dot.setFillStyle(0x2b6cb0, 1);
      } else {
        vis.ring.setFillStyle(0xf7f4eb, 0.85);
        vis.ring.setStrokeStyle(2.5, 0x5c7799, 0.8);
        vis.dot.setFillStyle(0x5c7799, 0.8);
      }

      if (isTarget) {
        vis.pulse.setFillStyle(0xc89b3c, 0.36);
      } else {
        vis.pulse.setFillStyle(0x2b6cb0, 0.25);
      }
    }
  }

  public stepSimulation(dtSeconds: number): void {
    const dt = Math.min(dtSeconds, 0.1);
    this.pulseTime += dt;

    // Gentle storm rotation
    for (const s of this.stormSprites) {
      s.rotation += dt * 1.1;
    }

    // Gentle compass needle tracking
    if (this.compassSprite) {
      const state = this.getState();
      if (state.screen === 'title') {
        this.compassSprite.rotation += dt * 0.12;
      } else {
        const diff = Phaser.Math.Angle.Wrap(this.compassTargetAngle - this.compassSprite.rotation);
        this.compassSprite.rotation += diff * Math.min(1, dt * 4);
      }
    }

    // Pulse reachable/target ports
    const pulseScale = 1 + Math.sin(this.pulseTime * 3.5) * 0.22;
    for (const vis of this.portVisuals.values()) {
      if (vis.pulse.visible) {
        vis.pulse.setScale(pulseScale);
      }
    }

    // Animate ship sailing or gentle ocean bob
    if (this.sailAnim && !this.sailAnim.paused) {
      this.sailAnim.elapsed += dt;
      const t = Phaser.Math.Clamp(this.sailAnim.elapsed / this.sailAnim.duration, 0, 1);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      const inv = 1 - ease;
      const x =
        inv * inv * this.sailAnim.p0.x +
        2 * inv * ease * this.sailAnim.p1.x +
        ease * ease * this.sailAnim.p2.x;
      const y =
        inv * inv * this.sailAnim.p0.y +
        2 * inv * ease * this.sailAnim.p1.y +
        ease * ease * this.sailAnim.p2.y;

      const prevX = this.shipSprite.x;
      this.shipSprite.setPosition(x, y + Math.sin(this.pulseTime * 7) * 2.5);
      if (Math.abs(x - prevX) > 0.1) {
        this.shipSprite.setFlipX(x < prevX);
      }

      // Gently pan camera in portrait mode to follow ship
      if (this.scale.width < this.scale.height) {
        const cam = this.cameras.main;
        cam.scrollX += (x - cam.width / 2 - cam.scrollX) * Math.min(1, dt * 4);
      }

      // Spawn wake ripples
      this.wakeTimer += dt;
      if (this.wakeTimer >= 0.08) {
        this.wakeTimer = 0;
        this.wakes.push({ x, y: y + 18, radius: 6, alpha: 0.7 });
      }

      if (t >= 1) {
        const dest = this.sailAnim.to;
        this.sailAnim = null;
        this.bus.emit('sail-arrived', dest);
      }
    } else if (this.shipSprite) {
      const state = this.getState();
      const home = PORTS[state.currentPort];
      this.shipSprite.y = home.y * MAP_H - 18 + Math.sin(this.pulseTime * 2.4) * 3.2;
      this.shipSprite.rotation = Math.sin(this.pulseTime * 1.8) * 0.035;
    }

    // Update wake ripples
    this.wakeGraphics.clear();
    for (let i = this.wakes.length - 1; i >= 0; i--) {
      const w = this.wakes[i];
      w.radius += dt * 26;
      w.alpha -= dt * 0.75;
      if (w.alpha <= 0) {
        this.wakes.splice(i, 1);
      } else {
        this.wakeGraphics.lineStyle(2, 0x2b6cb0, w.alpha * 0.75);
        this.wakeGraphics.strokeCircle(w.x, w.y, w.radius);
      }
    }
  }

  update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }
}

// Helper to avoid circular import order issues while keeping type safety
import { VOYAGES } from '../data';
function requireData() {
  return { VOYAGES };
}
