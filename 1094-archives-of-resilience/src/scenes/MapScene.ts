import Phaser from 'phaser';
import { HISTORICAL_NODES, ROUTE_CONNECTIONS } from '../data/archivesData';
import type { MuseumAudio } from '../systems/audio';
import type { ExhibitionStore } from '../systems/state';
import type { EraId, HistoricalNode, NodeId } from '../types';

interface NodeVisual {
  node: HistoricalNode;
  container: Phaser.GameObjects.Container;
  glowRing: Phaser.GameObjects.Arc;
  outerHalo: Phaser.GameObjects.Arc;
  sprite: Phaser.GameObjects.Image;
  sealBadge: Phaser.GameObjects.Container;
  labelBg: Phaser.GameObjects.Rectangle;
  labelText: Phaser.GameObjects.Text;
  worldX: number;
  worldY: number;
  baseScale: number;
  hoverScale: number;
}

interface DustMote {
  dot: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
}

export class MapScene extends Phaser.Scene {
  private store!: ExhibitionStore;
  private audio!: MuseumAudio;

  private mapImage!: Phaser.GameObjects.Image;
  private routeGraphics!: Phaser.GameObjects.Graphics;
  private glowGraphics!: Phaser.GameObjects.Graphics;
  private routeLabels: Phaser.GameObjects.Text[] = [];
  private nodeVisuals = new Map<NodeId, NodeVisual>();
  private dustMotes: DustMote[] = [];

  private mapRect = { x: 0, y: 0, width: 1280, height: 720 };
  private elapsedTime = 0;
  private resizeHandler?: () => void;
  private storeChangeHandler?: () => void;
  private nodeCompletedHandler?: (id: NodeId, newlyUnlocked: NodeId[]) => void;

  constructor(store?: ExhibitionStore, audio?: MuseumAudio) {
    super({ key: 'MapScene' });
    if (store) this.store = store;
    if (audio) this.audio = audio;
  }

  init(data?: { store?: ExhibitionStore; audio?: MuseumAudio }): void {
    if (data?.store) this.store = data.store;
    if (data?.audio) this.audio = data.audio;
    this.elapsedTime = 0;
    this.nodeVisuals.clear();
    this.routeLabels = [];
    this.dustMotes = [];
  }

  preload(): void {
    if (!this.textures.exists('archival_map')) {
      this.load.image('archival_map', 'assets/backgrounds/archival_map.png');
    }
    for (const node of HISTORICAL_NODES) {
      if (!this.textures.exists(node.spriteKey)) {
        this.load.image(node.spriteKey, node.spritePath);
      }
    }
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#2b2218');

    this.mapImage = this.add.image(0, 0, 'archival_map').setOrigin(0.5, 0.5);
    this.routeGraphics = this.add.graphics();
    this.glowGraphics = this.add.graphics();

    // Subtle floating archival dust motes
    for (let i = 0; i < 24; i++) {
      const dot = this.add.circle(
        Math.random() * this.scale.width,
        Math.random() * this.scale.height,
        1.2 + Math.random() * 1.8,
        0xf7dfa4,
        0.2
      );
      this.dustMotes.push({
        dot,
        vx: (Math.random() - 0.5) * 9,
        vy: -3 - Math.random() * 6,
        baseAlpha: 0.12 + Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Create interactive medallions for each historical node
    for (const node of HISTORICAL_NODES) {
      const container = this.add.container(0, 0);

      const outerHalo = this.add.circle(0, 0, 56, 0xe0b457, 0.0);
      const glowRing = this.add.circle(0, 0, 44, 0xf2c96b, 0.0);
      glowRing.setStrokeStyle(2.5, 0xe0b457, 0.7);

      const sprite = this.add.image(0, 0, node.spriteKey).setOrigin(0.5, 0.5);

      // Preserved brass-emerald completion seal badge
      const sealCircle = this.add
        .circle(0, 0, 12, 0x2d5a43, 1)
        .setStrokeStyle(2, 0xf2d17b, 1);
      const sealCheck = this.add
        .text(0, 0, '✓', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#fdf6e6',
        })
        .setOrigin(0.5, 0.5);
      const sealBadge = this.add.container(28, -26, [sealCircle, sealCheck]);
      sealBadge.setVisible(false);

      // Compact sepia nameplate beneath medallion
      const labelText = this.add
        .text(0, 48, node.shortTitle, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#fdf6e6',
          align: 'center',
          lineSpacing: -1,
        })
        .setOrigin(0.5, 0);

      const padX = 12;
      const padY = 5;
      const labelBg = this.add
        .rectangle(
          0,
          48 + labelText.height / 2,
          labelText.width + padX * 2,
          labelText.height + padY * 2,
          0x1f3352,
          0.9
        )
        .setStrokeStyle(1.2, 0xd4a64a, 0.85);

      container.add([outerHalo, glowRing, sprite, sealBadge, labelBg, labelText]);

      const hitRadius = 46;
      container.setInteractive(
        new Phaser.Geom.Circle(0, 0, hitRadius),
        Phaser.Geom.Circle.Contains
      );
      if (container.input) {
        container.input.cursor = 'pointer';
      }

      const visual: NodeVisual = {
        node,
        container,
        glowRing,
        outerHalo,
        sprite,
        sealBadge,
        labelBg,
        labelText,
        worldX: 0,
        worldY: 0,
        baseScale: 0.28,
        hoverScale: 1,
      };

      container.on('pointerover', () => {
        if (this.store.getSnapshot().modalOpen !== 'none') return;
        this.store.setHoveredNode(node.id);
        this.audio.playHover();
      });

      container.on('pointerout', () => {
        if (this.store.getSnapshot().hoveredNode === node.id) {
          this.store.setHoveredNode(null);
        }
      });

      container.on('pointerup', () => {
        const snap = this.store.getSnapshot();
        if (snap.screen !== 'playing' || snap.modalOpen !== 'none') return;
        this.audio.unlockAndStartBgm();
        if (this.store.isUnlocked(node.id)) {
          this.audio.playParchment();
          this.store.selectNode(node.id);
        } else {
          this.audio.playRetry();
          this.store.setHoveredNode(node.id);
        }
      });

      this.nodeVisuals.set(node.id, visual);
    }

    // Create floating route labels (shown only when a route is illuminated)
    for (const route of ROUTE_CONNECTIONS) {
      const txt = this.add
        .text(0, 0, route.label, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#fdf6e6',
          backgroundColor: 'rgba(31, 51, 82, 0.88)',
          padding: { x: 7, y: 3 },
        })
        .setOrigin(0.5, 0.5)
        .setDepth(8)
        .setVisible(false);
      this.routeLabels.push(txt);
    }

    this.layoutMap();
    this.syncVisualStates();

    this.resizeHandler = () => {
      this.layoutMap();
    };
    this.scale.on('resize', this.resizeHandler);

    this.storeChangeHandler = () => {
      this.syncVisualStates();
    };
    this.store.on('change', this.storeChangeHandler);

    this.nodeCompletedHandler = (_id, newlyUnlocked) => {
      for (const unlockedId of newlyUnlocked) {
        const vis = this.nodeVisuals.get(unlockedId);
        if (vis) {
          this.tweens.add({
            targets: vis.container,
            scale: { from: 1.24, to: 1.0 },
            duration: 520,
            ease: 'Back.easeOut',
          });
        }
      }
    };
    this.store.on('nodeCompleted', this.nodeCompletedHandler);

    const onKeyDown = (ev: KeyboardEvent): void => {
      const snap = this.store.getSnapshot();
      if (snap.screen !== 'playing' || snap.modalOpen !== 'none') return;
      const ids = HISTORICAL_NODES.map((n) => n.id);
      if (
        ev.key === 'ArrowRight' ||
        ev.key === 'ArrowDown' ||
        ev.key === 'd' ||
        ev.key === 'D'
      ) {
        const cur = snap.hoveredNode ? ids.indexOf(snap.hoveredNode) : -1;
        const next = ids[(cur + 1) % ids.length];
        this.store.setHoveredNode(next);
        this.audio.playHover();
      } else if (
        ev.key === 'ArrowLeft' ||
        ev.key === 'ArrowUp' ||
        ev.key === 'a' ||
        ev.key === 'A'
      ) {
        const cur = snap.hoveredNode ? ids.indexOf(snap.hoveredNode) : 0;
        const next = ids[(cur - 1 + ids.length) % ids.length];
        this.store.setHoveredNode(next);
        this.audio.playHover();
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        const target = snap.hoveredNode ?? 'west_africa_rice';
        if (this.store.isUnlocked(target)) {
          this.audio.unlockAndStartBgm();
          this.audio.playParchment();
          this.store.selectNode(target);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    this.events.once('shutdown', () => {
      window.removeEventListener('keydown', onKeyDown);
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.storeChangeHandler) {
        this.store.off('change', this.storeChangeHandler);
      }
      if (this.nodeCompletedHandler) {
        this.store.off('nodeCompleted', this.nodeCompletedHandler);
      }
    });
  }

  private layoutMap(): void {
    const vw = this.scale.width;
    const vh = this.scale.height;
    const isPortrait = vh > vw;
    const isCompactHeight = vh < 460;

    // Reserve safe margins for top HUD and bottom timeline scrubber
    const topSafe = isCompactHeight ? 52 : 76;
    const bottomSafe = isCompactHeight ? 54 : 84;
    const sideSafe = isPortrait ? 18 : 28;

    const availW = Math.max(240, vw - sideSafe * 2);
    const availH = Math.max(200, vh - topSafe - bottomSafe);

    // Fill viewport with archival map background seamlessly
    const texW = 2048;
    const texH = 1024;
    const coverScale = Math.max(vw / texW, vh / texH);
    this.mapImage
      .setPosition(vw / 2, vh / 2)
      .setDisplaySize(texW * coverScale, texH * coverScale);

    // Compute a clean inner projection rect where all 6 nodes fit comfortably without clipping
    const targetAspect = isPortrait ? 1.05 : 1.75;
    let projW = availW;
    let projH = projW / targetAspect;
    if (projH > availH) {
      projH = availH;
      projW = projH * targetAspect;
    }

    this.mapRect = {
      x: (vw - projW) / 2,
      y: topSafe + (availH - projH) / 2,
      width: projW,
      height: projH,
    };

    const medallionPx = Phaser.Math.Clamp(
      Math.min(projW, projH) * (isPortrait ? 0.175 : 0.155),
      54,
      82
    );
    const baseSpriteScale = medallionPx / 256;
    const fontSize = isPortrait || isCompactHeight ? '11px' : '13px';

    for (const vis of this.nodeVisuals.values()) {
      // Slightly compress x-span on narrow portrait screens so labels stay inside viewport
      const nx = isPortrait
        ? Phaser.Math.Linear(0.16, 0.84, (vis.node.nx - 0.16) / 0.72)
        : vis.node.nx;
      const ny = vis.node.ny;

      vis.worldX = this.mapRect.x + nx * this.mapRect.width;
      vis.worldY = this.mapRect.y + ny * this.mapRect.height;
      vis.baseScale = baseSpriteScale;

      vis.container.setPosition(vis.worldX, vis.worldY);
      vis.sprite.setScale(baseSpriteScale);

      const radius = medallionPx * 0.52;
      vis.glowRing.setRadius(radius + 6);
      vis.outerHalo.setRadius(radius + 18);
      vis.sealBadge.setPosition(radius * 0.72, -radius * 0.68);

      vis.labelText.setFontSize(fontSize);
      vis.labelText.setPosition(0, radius + 7);
      const padX = isPortrait ? 7 : 10;
      const padY = 4;
      vis.labelBg.setPosition(0, radius + 7 + vis.labelText.height / 2);
      vis.labelBg.setSize(
        vis.labelText.width + padX * 2,
        vis.labelText.height + padY * 2
      );
    }
  }

  private getActiveFocusNodeId(): NodeId | null {
    const snap = this.store.getSnapshot();
    if (snap.hoveredNode) return snap.hoveredNode;
    if (snap.selectedNode) return snap.selectedNode;
    if (snap.tutorialActive) return 'west_africa_rice';
    return null;
  }

  private getAdjacentNodeIds(focusId: NodeId | null): Set<NodeId> {
    const set = new Set<NodeId>();
    if (!focusId) return set;
    for (const r of ROUTE_CONNECTIONS) {
      if (r.from === focusId) set.add(r.to);
      if (r.to === focusId) set.add(r.from);
    }
    return set;
  }

  private matchesEra(node: HistoricalNode, activeEra: EraId): boolean {
    return activeEra === 'all' || node.era === activeEra;
  }

  private syncVisualStates(): void {
    const snap = this.store.getSnapshot();
    const focusId = this.getActiveFocusNodeId();
    const adjacent = this.getAdjacentNodeIds(focusId);

    for (const [id, vis] of this.nodeVisuals.entries()) {
      const unlocked = this.store.isUnlocked(id);
      const completed = this.store.isCompleted(id);
      const inEra = this.matchesEra(vis.node, snap.activeEra);
      const isFocused = focusId === id;
      const isAdjacent = adjacent.has(id);

      vis.sealBadge.setVisible(completed);

      if (!inEra) {
        vis.container.setAlpha(0.32);
      } else if (!unlocked) {
        vis.container.setAlpha(isAdjacent ? 0.78 : 0.52);
        vis.sprite.setTint(0x9a8870);
      } else {
        vis.container.setAlpha(1);
        vis.sprite.clearTint();
      }

      if (completed) {
        vis.glowRing.setStrokeStyle(2.5, 0x59a67a, 0.9);
      } else if (isFocused || isAdjacent) {
        vis.glowRing.setStrokeStyle(3, 0xf2c96b, 0.95);
      } else if (unlocked) {
        vis.glowRing.setStrokeStyle(2, 0xd4a64a, 0.65);
      } else {
        vis.glowRing.setStrokeStyle(1.5, 0x7d6b54, 0.35);
      }

      vis.labelBg.setFillStyle(
        isFocused ? 0x2e4c78 : completed ? 0x244736 : 0x1f3352,
        isFocused ? 0.96 : 0.86
      );
    }
  }

  update(_time: number, delta: number): void {
    this.simStep(Math.min(delta / 1000, 0.05));
  }

  simStep(dt: number): void {
    this.elapsedTime += dt;
    const t = this.elapsedTime;
    const snap = this.store.getSnapshot();
    const focusId = this.getActiveFocusNodeId();
    const adjacent = this.getAdjacentNodeIds(focusId);

    // Animate subtle dust motes
    const vw = this.scale.width;
    const vh = this.scale.height;
    for (const mote of this.dustMotes) {
      mote.dot.x += mote.vx * dt;
      mote.dot.y += mote.vy * dt;
      if (mote.dot.y < -10) {
        mote.dot.y = vh + 10;
        mote.dot.x = Math.random() * vw;
      }
      if (mote.dot.x < -10) mote.dot.x = vw + 10;
      if (mote.dot.x > vw + 10) mote.dot.x = -10;
      mote.dot.setAlpha(
        mote.baseAlpha * (0.65 + 0.35 * Math.sin(t * 1.4 + mote.phase))
      );
    }

    // Animate node glow pulses and smooth hover scale
    for (const [id, vis] of this.nodeVisuals.entries()) {
      const unlocked = this.store.isUnlocked(id);
      const completed = this.store.isCompleted(id);
      const isFocused = focusId === id;
      const isAdjacent = adjacent.has(id);
      const inEra = this.matchesEra(vis.node, snap.activeEra);

      const targetScale = isFocused ? 1.11 : isAdjacent ? 1.05 : 1.0;
      vis.hoverScale = Phaser.Math.Linear(vis.hoverScale, targetScale, Math.min(1, dt * 10));
      vis.container.setScale(vis.hoverScale);

      const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + vis.node.nx * 5);
      if (!inEra) {
        vis.outerHalo.setAlpha(0);
        vis.glowRing.setAlpha(0.15);
      } else if (isFocused) {
        vis.outerHalo.setFillStyle(0xe8bd5d, 0.24 + 0.14 * pulse);
        vis.outerHalo.setAlpha(1);
        vis.glowRing.setAlpha(0.95);
      } else if (isAdjacent) {
        // Archival sepia-gold glow illuminating adjacent connected nodes!
        vis.outerHalo.setFillStyle(0xe0b457, 0.18 + 0.14 * pulse);
        vis.outerHalo.setAlpha(1);
        vis.glowRing.setAlpha(0.85);
      } else if (unlocked && !completed) {
        vis.outerHalo.setFillStyle(0xd9ab4c, 0.08 + 0.09 * pulse);
        vis.outerHalo.setAlpha(1);
        vis.glowRing.setAlpha(0.65);
      } else {
        vis.outerHalo.setAlpha(0);
        vis.glowRing.setAlpha(completed ? 0.7 : 0.25);
      }
    }

    // Draw cultural-preservation routes with archival sepia glow effects
    this.routeGraphics.clear();
    this.glowGraphics.clear();

    ROUTE_CONNECTIONS.forEach((route, idx) => {
      const fromVis = this.nodeVisuals.get(route.from);
      const toVis = this.nodeVisuals.get(route.to);
      if (!fromVis || !toVis) return;

      const isIlluminated = focusId === route.from || focusId === route.to;
      const bothUnlocked =
        this.store.isUnlocked(route.from) && this.store.isUnlocked(route.to);
      const eraVisible =
        this.matchesEra(fromVis.node, snap.activeEra) ||
        this.matchesEra(toVis.node, snap.activeEra);

      const midX = (fromVis.worldX + toVis.worldX) / 2;
      const midY = (fromVis.worldY + toVis.worldY) / 2 + route.curveOffset;
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(fromVis.worldX, fromVis.worldY),
        new Phaser.Math.Vector2(midX, midY),
        new Phaser.Math.Vector2(toVis.worldX, toVis.worldY)
      );

      if (!eraVisible) {
        this.routeGraphics.lineStyle(1.5, 0x6b5842, 0.14);
        curve.draw(this.routeGraphics, 24);
        this.routeLabels[idx]?.setVisible(false);
        return;
      }

      if (isIlluminated) {
        // Multi-layered gentle sepia/gold archival glow
        this.glowGraphics.lineStyle(12, 0xe8bd5d, 0.16);
        curve.draw(this.glowGraphics, 32);
        this.glowGraphics.lineStyle(6, 0xf2cd74, 0.34);
        curve.draw(this.glowGraphics, 32);
        this.routeGraphics.lineStyle(2.5, 0xfff0c2, 0.92);
        curve.draw(this.routeGraphics, 32);

        // Flowing luminous archival spark traveling along the illuminated route
        const u = (t * 0.36 + idx * 0.23) % 1;
        const pt = curve.getPoint(u);
        this.glowGraphics.fillStyle(0xfff4cf, 0.9);
        this.glowGraphics.fillCircle(pt.x, pt.y, 4.5);
        this.glowGraphics.fillStyle(0xe8bd5d, 0.35);
        this.glowGraphics.fillCircle(pt.x, pt.y, 10);

        const labelPt = curve.getPoint(0.5);
        const label = this.routeLabels[idx];
        if (label) {
          label.setPosition(labelPt.x, labelPt.y - 12);
          label.setVisible(this.scale.width >= 520);
        }
      } else {
        this.routeGraphics.lineStyle(
          bothUnlocked ? 2.2 : 1.5,
          bothUnlocked ? 0x2a446b : 0x6b5842,
          bothUnlocked ? 0.62 : 0.32
        );
        curve.draw(this.routeGraphics, 28);
        this.routeLabels[idx]?.setVisible(false);
      }
    });
  }
}
