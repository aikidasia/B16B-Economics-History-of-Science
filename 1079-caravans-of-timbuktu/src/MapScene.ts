import Phaser from 'phaser';
import { MAP_NODES, ROUTE_EDGES } from './data';
import type { GameSimulation } from './simulation';
import type { FloatingToast, NodeId } from './types';

interface NodeVisual {
  id: NodeId;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
  labelBg: Phaser.GameObjects.Rectangle;
  labelText: Phaser.GameObjects.Text;
  roleText: Phaser.GameObjects.Text;
}

interface CaravanVisual {
  id: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  selectionHalo: Phaser.GameObjects.Arc;
  cargoBadge: Phaser.GameObjects.Rectangle;
  cargoText: Phaser.GameObjects.Text;
  waterBg: Phaser.GameObjects.Rectangle;
  waterFill: Phaser.GameObjects.Rectangle;
}

export class MapScene extends Phaser.Scene {
  private sim!: GameSimulation;
  private onNodeOpenModal?: (nodeId: NodeId) => void;

  private bgImage!: Phaser.GameObjects.Image;
  private routeGraphics!: Phaser.GameObjects.Graphics;
  private stormGraphics!: Phaser.GameObjects.Graphics;
  private nodeVisuals = new Map<NodeId, NodeVisual>();
  private caravanVisuals = new Map<number, CaravanVisual>();

  private mapRect = { x: 0, y: 0, w: 1280, h: 720 };
  private elapsed = 0;

  private boundToast?: (toast: FloatingToast) => void;
  private boundResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor(sim: GameSimulation, onNodeOpenModal?: (nodeId: NodeId) => void) {
    super({ key: 'MapScene' });
    this.sim = sim;
    this.onNodeOpenModal = onNodeOpenModal;
  }

  init(data?: { sim?: GameSimulation; onNodeOpenModal?: (nodeId: NodeId) => void }): void {
    if (data?.sim) this.sim = data.sim;
    if (data?.onNodeOpenModal) this.onNodeOpenModal = data.onNodeOpenModal;
    this.nodeVisuals.clear();
    this.caravanVisuals.clear();
  }

  preload(): void {
    this.load.image('sahara_map', 'assets/backgrounds/sahara_map.png');
    this.load.image('node_salt_mine', 'assets/sprites/node_salt_mine.png');
    this.load.image('node_oasis', 'assets/sprites/node_oasis.png');
    this.load.image('node_timbuktu', 'assets/sprites/node_timbuktu.png');
    this.load.image('node_goldfields', 'assets/sprites/node_goldfields.png');
    this.load.image('node_cairo', 'assets/sprites/node_cairo.png');
    this.load.image('caravan_camel', 'assets/sprites/caravan_camel.png');
  }

  create(): void {
    // 1. Background Sahara Map
    this.bgImage = this.add.image(0, 0, 'sahara_map').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Trails and Sandstorm graphics layers
    this.routeGraphics = this.add.graphics().setDepth(2);
    this.stormGraphics = this.add.graphics().setDepth(18);

    // 3. Create landmark nodes
    (Object.keys(MAP_NODES) as NodeId[]).forEach((nodeId) => {
      const def = MAP_NODES[nodeId];

      const ring = this.add
        .circle(0, 0, 44, 0xf5c344, 0.16)
        .setStrokeStyle(3, 0x1a4b84, 0.8)
        .setDepth(4);

      const sprite = this.add
        .image(0, 0, def.spriteKey)
        .setOrigin(0.5, 0.72)
        .setDepth(6)
        .setInteractive({ useHandCursor: true });

      const labelBg = this.add
        .rectangle(0, 0, 128, 34, 0xfbf3e1, 0.94)
        .setStrokeStyle(2, 0xd99b26, 0.95)
        .setDepth(12);

      const labelText = this.add
        .text(0, 0, def.shortName, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#102e54',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(13);

      const roleText = this.add
        .text(0, 0, def.role, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '11px',
          color: '#5e4733',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(13);

      sprite.on('pointerdown', () => {
        this.handleNodeClick(nodeId);
      });

      this.nodeVisuals.set(nodeId, {
        id: nodeId,
        sprite,
        ring,
        labelBg,
        labelText,
        roleText,
      });
    });

    // 4. Listen for floating toasts
    this.boundToast = (toast: FloatingToast) => this.spawnToast(toast);
    this.sim.on('toast', this.boundToast);

    // 5. Initial responsive layout + resize listener
    this.layout(this.scale.width, this.scale.height);
    this.boundResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResize);

    this.events.once('shutdown', () => {
      if (this.boundResize) {
        this.scale.off('resize', this.boundResize);
      }
      if (this.boundToast) {
        this.sim.off('toast', this.boundToast);
      }
    });
  }

  private handleNodeClick(nodeId: NodeId): void {
    if (this.sim.screen !== 'playing') return;

    const selected = this.sim.caravans.find((c) => c.id === this.sim.selectedCaravanId);
    // If clicking Timbuktu or Cairo when selected caravan is already there (or idle elsewhere and double-tapped), open city modal
    if (selected && selected.currentNode === nodeId && !selected.targetNode) {
      if (nodeId === 'timbuktu' || nodeId === 'cairo') {
        this.onNodeOpenModal?.(nodeId);
        return;
      }
    }

    if (selected && selected.currentNode !== nodeId) {
      const routed = this.sim.routeCaravan(selected.id, nodeId);
      if (routed) return;
    }

    // Fallback: open modal for Timbuktu or Cairo
    if (nodeId === 'timbuktu' || nodeId === 'cairo') {
      this.onNodeOpenModal?.(nodeId);
    }
  }

  private normToWorld(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.mapRect.x + nx * this.mapRect.w,
      y: this.mapRect.y + ny * this.mapRect.h,
    };
  }

  private layout(width: number, height: number): void {
    // Cover-fill background Sahara map cleanly with zero black bars
    const tex = this.textures.get('sahara_map').getSourceImage();
    const imgW = tex.width || 2048;
    const imgH = tex.height || 1024;
    const coverScale = Math.max(width / imgW, height / imgH);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);

    // Safe interactive playfield margins so landmarks stay clear of top HUD & bottom dock
    const isPortrait = height > width;
    const topPad = isPortrait ? Math.max(108, height * 0.14) : Math.max(82, height * 0.12);
    const botPad = isPortrait ? Math.max(115, height * 0.15) : Math.max(84, height * 0.13);
    const sidePad = isPortrait ? Math.max(22, width * 0.04) : Math.max(40, width * 0.05);

    this.mapRect = {
      x: sidePad,
      y: topPad,
      w: Math.max(280, width - sidePad * 2),
      h: Math.max(220, height - topPad - botPad),
    };

    const refUnit = Math.min(this.mapRect.w / 1100, this.mapRect.h / 560);
    const iconScaleFactor = Phaser.Math.Clamp(refUnit, 0.45, 1.08);

    this.nodeVisuals.forEach((nv, nodeId) => {
      const def = MAP_NODES[nodeId];
      const pos = this.normToWorld(def.nx, def.ny);
      nv.sprite.setPosition(pos.x, pos.y + 8 * iconScaleFactor);
      nv.sprite.setScale(def.baseScale * iconScaleFactor);

      nv.ring.setPosition(pos.x, pos.y + 4 * iconScaleFactor);
      nv.ring.setScale(iconScaleFactor);

      const labelY = pos.y + 44 * iconScaleFactor;
      const showRole = !isPortrait && width >= 680;
      nv.labelText.setFontSize(isPortrait ? '12px' : '14px');
      nv.roleText.setVisible(showRole);

      const boxW = Math.max(
        nv.labelText.width + 18,
        showRole ? nv.roleText.width + 16 : 0
      );
      const boxH = showRole ? 34 : 22;

      nv.labelBg.setPosition(pos.x, labelY).setSize(boxW, boxH);
      nv.labelText.setPosition(pos.x, showRole ? labelY - 7 : labelY);
      nv.roleText.setPosition(pos.x, labelY + 8);
    });
  }

  private ensureCaravanVisuals(): void {
    const activeIds = new Set(this.sim.caravans.map((c) => c.id));

    // Remove stale visuals (e.g., after restart)
    for (const [id, vis] of this.caravanVisuals.entries()) {
      if (!activeIds.has(id)) {
        vis.container.destroy();
        this.caravanVisuals.delete(id);
      }
    }

    // Create missing visuals
    for (const c of this.sim.caravans) {
      if (this.caravanVisuals.has(c.id)) continue;

      const container = this.add.container(0, 0).setDepth(15);

      const selectionHalo = this.add
        .circle(0, 4, 28, 0x2e73bf, 0.22)
        .setStrokeStyle(3, 0xf5c344, 0.95);

      const sprite = this.add
        .image(0, 0, 'caravan_camel')
        .setOrigin(0.5, 0.72)
        .setScale(0.28)
        .setInteractive({ useHandCursor: true });

      sprite.on('pointerdown', () => {
        this.sim.selectCaravan(c.id);
      });

      const cargoBadge = this.add
        .rectangle(0, -34, 62, 18, 0x102e54, 0.92)
        .setStrokeStyle(1.5, 0xf5c344, 0.9);

      const cargoText = this.add
        .text(0, -34, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '10px',
          color: '#fff8e6',
        })
        .setOrigin(0.5, 0.5);

      const waterBg = this.add
        .rectangle(0, 20, 44, 6, 0x2c1e12, 0.75)
        .setOrigin(0.5, 0.5);

      const waterFill = this.add
        .rectangle(-21, 20, 42, 4, 0x35b5e5, 1)
        .setOrigin(0, 0.5);

      container.add([selectionHalo, sprite, cargoBadge, cargoText, waterBg, waterFill]);

      this.caravanVisuals.set(c.id, {
        id: c.id,
        container,
        sprite,
        selectionHalo,
        cargoBadge,
        cargoText,
        waterBg,
        waterFill,
      });
    }
  }

  private spawnToast(toast: FloatingToast): void {
    const pos = this.normToWorld(toast.nx, toast.ny);
    const txt = this.add
      .text(pos.x, pos.y, toast.text, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: toast.color,
        backgroundColor: '#fbf3e1',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(25);

    this.tweens.add({
      targets: txt,
      y: pos.y - 36,
      alpha: 0,
      duration: 1650,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.elapsed += dt;

    // Step simulation
    this.sim.step(dt);

    // Sync caravan visuals
    this.ensureCaravanVisuals();

    // Draw routes & active highlights
    this.drawRoutes();

    // Draw sandstorms
    this.drawSandstorms();

    // Update node rings (highlight valid targets for selected caravan)
    const selected = this.sim.caravans.find((c) => c.id === this.sim.selectedCaravanId);
    const pulse = 0.72 + Math.sin(this.elapsed * 4.5) * 0.25;

    this.nodeVisuals.forEach((nv, nodeId) => {
      const isDirectNeighbor =
        selected && !selected.targetNode && MAP_NODES[selected.currentNode].neighbors.includes(nodeId);
      const isTutorialTarget =
        (this.sim.tutorialStep === 0 && nodeId === 'bure') ||
        (this.sim.tutorialStep === 1 && nodeId === 'timbuktu') ||
        (this.sim.tutorialStep === 2 && nodeId === 'cairo');

      if (isTutorialTarget) {
        nv.ring.setFillStyle(0xf5c344, 0.32 * pulse);
        nv.ring.setStrokeStyle(4, 0xf5c344, 1);
      } else if (isDirectNeighbor) {
        nv.ring.setFillStyle(0x2e73bf, 0.2 * pulse);
        nv.ring.setStrokeStyle(3, 0x2e73bf, 0.9);
      } else {
        nv.ring.setFillStyle(0xf5c344, 0.08);
        nv.ring.setStrokeStyle(2, 0xb95f34, 0.45);
      }
    });

    // Update caravan positions, gait bob, cargo badges, and water bars
    const refUnit = Phaser.Math.Clamp(
      Math.min(this.mapRect.w / 1100, this.mapRect.h / 560),
      0.52,
      1.05
    );

    for (const c of this.sim.caravans) {
      const vis = this.caravanVisuals.get(c.id);
      if (!vis) continue;

      const pos = this.normToWorld(c.nx, c.ny);
      const isMoving = c.targetNode !== null;
      const bob = isMoving ? Math.sin(this.elapsed * 9 + c.id) * 2.5 : Math.sin(this.elapsed * 2 + c.id) * 0.8;

      // Slight offset when parked at a node so multiple caravans stay clickable
      const parkOffsetX = isMoving ? 0 : ((c.id - 1) % 2 === 0 ? -24 : 24) * refUnit;
      const parkOffsetY = isMoving ? 0 : -18 * refUnit;

      vis.container.setPosition(pos.x + parkOffsetX, pos.y + parkOffsetY + bob);
      vis.container.setScale(refUnit);
      vis.sprite.setFlipX(c.facingLeft);

      const isSelected = c.id === this.sim.selectedCaravanId;
      vis.selectionHalo.setVisible(isSelected);
      if (isSelected) {
        vis.selectionHalo.setScale(0.95 + Math.sin(this.elapsed * 5) * 0.08);
      }

      // Cargo badge
      if (c.cargoType === 'salt') {
        vis.cargoText.setText(`SALT ${c.cargoAmount}`);
        vis.cargoBadge.setFillStyle(0x5b4a3a, 0.94);
      } else if (c.cargoType === 'gold') {
        vis.cargoText.setText(`GOLD ${c.cargoAmount}`);
        vis.cargoBadge.setFillStyle(0x9c6508, 0.94);
      } else {
        vis.cargoText.setText(`#${c.id} IDLE`);
        vis.cargoBadge.setFillStyle(0x102e54, 0.88);
      }
      vis.cargoBadge.setSize(Math.max(54, vis.cargoText.width + 12), 18);

      // Water bar
      const ratio = Phaser.Math.Clamp(c.water / c.maxWater, 0, 1);
      vis.waterFill.width = Math.max(1, 42 * ratio);
      vis.waterFill.setFillStyle(ratio > 0.35 ? 0x35b5e5 : 0xd9483b, 1);
    }
  }

  private drawRoutes(): void {
    this.routeGraphics.clear();
    const selected = this.sim.caravans.find((c) => c.id === this.sim.selectedCaravanId);

    for (const edge of ROUTE_EDGES) {
      const a = this.normToWorld(MAP_NODES[edge.from].nx, MAP_NODES[edge.from].ny);
      const b = this.normToWorld(MAP_NODES[edge.to].nx, MAP_NODES[edge.to].ny);
      const midX = (a.x + b.x) * 0.5;
      const midY = (a.y + b.y) * 0.5 - this.mapRect.h * 0.025;

      const isStorm = this.sim.sandstorms.some((s) => s.edgeId === edge.id && !s.shielded);
      const isHighlighted =
        selected &&
        !selected.targetNode &&
        (edge.from === selected.currentNode || edge.to === selected.currentNode);

      const color = isStorm ? 0xc84c1c : isHighlighted ? 0x1a4b84 : 0x7d4c24;
      const alpha = isStorm ? 0.9 : isHighlighted ? 0.88 : 0.55;
      const width = isStorm ? 5 : isHighlighted ? 4.5 : 3;

      this.routeGraphics.lineStyle(width, color, alpha);

      // Draw dashed quadratic curve
      const steps = 18;
      for (let i = 0; i < steps; i += 2) {
        const t0 = i / steps;
        const t1 = Math.min(1, (i + 1.15) / steps);
        const p0 = this.quadPoint(a.x, a.y, midX, midY, b.x, b.y, t0);
        const p1 = this.quadPoint(a.x, a.y, midX, midY, b.x, b.y, t1);
        this.routeGraphics.beginPath();
        this.routeGraphics.moveTo(p0.x, p0.y);
        this.routeGraphics.lineTo(p1.x, p1.y);
        this.routeGraphics.strokePath();
      }
    }
  }

  private drawSandstorms(): void {
    this.stormGraphics.clear();
    for (const storm of this.sim.sandstorms) {
      const a = this.normToWorld(MAP_NODES[storm.from].nx, MAP_NODES[storm.from].ny);
      const b = this.normToWorld(MAP_NODES[storm.to].nx, MAP_NODES[storm.to].ny);
      const cx = (a.x + b.x) * 0.5;
      const cy = (a.y + b.y) * 0.5 - this.mapRect.h * 0.02;

      const radius = Math.min(this.mapRect.w, this.mapRect.h) * 0.085;
      const baseColor = storm.shielded ? 0x35b5e5 : 0xd9822b;
      const ringColor = storm.shielded ? 0x9ce2ff : 0xffe0a3;

      this.stormGraphics.fillStyle(baseColor, storm.shielded ? 0.22 : 0.34);
      this.stormGraphics.fillCircle(cx, cy, radius);

      // Animated swirling arcs
      this.stormGraphics.lineStyle(3, ringColor, 0.85);
      for (let k = 0; k < 3; k++) {
        const startAngle = this.elapsed * (3.2 + k * 0.6) + k * 2.1;
        this.stormGraphics.beginPath();
        this.stormGraphics.arc(cx, cy, radius * (0.45 + k * 0.24), startAngle, startAngle + 1.9);
        this.stormGraphics.strokePath();
      }
    }
  }

  private quadPoint(
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    t: number
  ): { x: number; y: number } {
    const inv = 1 - t;
    return {
      x: inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
      y: inv * inv * y0 + 2 * inv * t * cy + t * t * y1,
    };
  }
}
