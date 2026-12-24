import Phaser from 'phaser';
import { NATION_ORDER, NATIONS } from '../data/campaignData';
import { gameState } from '../gameState';
import { sound } from '../audio';
import type { NationId, TreatyChapter } from '../types';

interface NationVisual {
  id: NationId;
  container: Phaser.GameObjects.Container;
  outerRing: Phaser.GameObjects.Arc;
  pulseRing: Phaser.GameObjects.Arc;
  coreCircle: Phaser.GameObjects.Arc;
  checkText: Phaser.GameObjects.Text;
  labelBg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
}

interface RouteBead {
  from: NationId;
  to: NationId;
  color: number;
  progress: number;
  speed: number;
  dot: Phaser.GameObjects.Arc;
}

export class TableScene extends Phaser.Scene {
  private mapImage!: Phaser.GameObjects.Image;
  private routeGraphics!: Phaser.GameObjects.Graphics;
  private rivalryGraphics!: Phaser.GameObjects.Graphics;
  private stampLayer!: Phaser.GameObjects.Container;
  private emblemLayer!: Phaser.GameObjects.Container;

  private nationVisuals = new Map<NationId, NationVisual>();
  private routeBeads: RouteBead[] = [];
  private placedEmblems: Phaser.GameObjects.Image[] = [];

  private mapBounds = { x: 0, y: 0, w: 1280, h: 640 };
  private elapsed = 0;

  private onStateChangeBound!: () => void;
  private onStampStartBound!: (chapter: TreatyChapter) => void;
  private onTreatySignedBound!: (chapter: TreatyChapter) => void;
  private onResizeBound!: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'TableScene' });
  }

  preload(): void {
    this.load.image('diplomatic_table', 'assets/backgrounds/diplomatic_table.png');
    this.load.image('wax_seal', 'assets/sprites/wax_seal.png');
    this.load.image('icon_coal_steel', 'assets/sprites/icon_coal_steel.png');
    this.load.image('icon_marshall_aid', 'assets/sprites/icon_marshall_aid.png');
    this.load.image('icon_customs_union', 'assets/sprites/icon_customs_union.png');
    this.load.image('icon_erasmus', 'assets/sprites/icon_erasmus.png');
  }

  create(): void {
    this.nationVisuals.clear();
    this.routeBeads = [];
    this.placedEmblems = [];
    this.elapsed = 0;

    // Background map image
    this.mapImage = this.add.image(0, 0, 'diplomatic_table').setOrigin(0.5, 0.5);

    // Graphics layers for routes & Franco-German tension line
    this.routeGraphics = this.add.graphics().setDepth(10);
    this.rivalryGraphics = this.add.graphics().setDepth(11);

    // Emblems stamped along signed routes
    this.emblemLayer = this.add.container(0, 0).setDepth(15);

    // Build interactive Nation Medallions
    for (const id of NATION_ORDER) {
      this.createNationNode(id);
    }

    // Stamp celebration overlay layer
    this.stampLayer = this.add.container(0, 0).setDepth(40);

    // Bind state & resize listeners (cleaned up on shutdown)
    this.onStateChangeBound = () => this.syncVisuals();
    this.onStampStartBound = (chapter) => this.playWaxSealStamp(chapter);
    this.onTreatySignedBound = () => this.rebuildRouteBeadsAndEmblems();
    this.onResizeBound = () => this.layoutScene();

    gameState.on('change', this.onStateChangeBound);
    gameState.on('stampStart', this.onStampStartBound);
    gameState.on('treatySigned', this.onTreatySignedBound);
    this.scale.on('resize', this.onResizeBound);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      gameState.off('change', this.onStateChangeBound);
      gameState.off('stampStart', this.onStampStartBound);
      gameState.off('treatySigned', this.onTreatySignedBound);
      this.scale.off('resize', this.onResizeBound);
    });

    this.layoutScene();
    this.syncVisuals();
  }

  private createNationNode(id: NationId): void {
    const def = NATIONS[id];
    const container = this.add.container(0, 0).setDepth(20);

    const pulseRing = this.add.circle(0, 0, 28, 0xffd97d, 0.0)
      .setStrokeStyle(3, 0xffd97d, 0.9);

    const outerRing = this.add.circle(0, 0, 22, 0x0b254a, 0.95)
      .setStrokeStyle(3, 0xeab954, 1);

    const coreCircle = this.add.circle(0, 0, 14, 0x1c57a3, 1);

    const checkText = this.add.text(0, 0, '★', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '15px',
      color: '#ffd97d',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const labelBg = this.add.graphics();
    const labelText = this.add.text(0, 31, def.shortName, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '13px',
      color: '#f8f1dc',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const padX = 8;
    const padY = 3;
    const lw = labelText.width + padX * 2;
    const lh = labelText.height + padY * 2;
    labelBg.fillStyle(0x091d3a, 0.9);
    labelBg.lineStyle(1.5, 0xeab954, 0.85);
    labelBg.fillRoundedRect(-lw / 2, 31 - lh / 2, lw, lh, 6);
    labelBg.strokeRoundedRect(-lw / 2, 31 - lh / 2, lw, lh, 6);

    container.add([pulseRing, outerRing, coreCircle, checkText, labelBg, labelText]);

    // Generous 56px circular hit area for effortless touch & click
    container.setSize(64, 64);
    container.setInteractive(new Phaser.Geom.Circle(32, 32, 34), Phaser.Geom.Circle.Contains);
    if (container.input) {
      container.input.cursor = 'pointer';
    }

    container.on('pointerdown', () => {
      void sound.initAndUnlock();
      const linked = gameState.toggleNationLink(id);
      if (linked) {
        sound.playSfx('link');
        this.tweens.add({
          targets: container,
          scaleX: 1.24,
          scaleY: 1.24,
          duration: 130,
          yoyo: true,
          ease: 'Back.easeOut',
        });
        this.spawnGoldBurst(container.x, container.y, 10, 0xffd97d);
      } else {
        sound.playSfx('click');
      }
    });

    this.nationVisuals.set(id, {
      id,
      container,
      outerRing,
      pulseRing,
      coreCircle,
      checkText,
      labelBg,
      labelText,
    });
  }

  private getMapScreenPoint(u: number, v: number): { x: number; y: number } {
    return {
      x: this.mapBounds.x + u * this.mapBounds.w,
      y: this.mapBounds.y + v * this.mapBounds.h,
    };
  }

  private layoutScene(): void {
    const vw = this.scale.width;
    const vh = this.scale.height;
    const isPortrait = vh > vw && vw <= 820;

    // Reserve clean visible playfield away from the docked Treaty Planner panel
    const topMargin = isPortrait ? 116 : 62;
    const rightReserve = isPortrait ? 0 : Math.min(378, Math.max(296, vw * 0.34));
    const bottomReserve = isPortrait ? vh * 0.40 : 16;

    const availW = Math.max(260, vw - rightReserve);
    const availH = Math.max(220, vh - topMargin - bottomReserve);

    // Focus camera/map framing onto Western & Central Europe (u: 0.31..0.67, v: 0.27..0.82)
    const imgW = 2048;
    const imgH = 1024;
    const focusSpanU = isPortrait ? 0.38 : 0.44;
    const focusSpanV = isPortrait ? 0.62 : 0.68;

    const scaleX = availW / (imgW * focusSpanU);
    const scaleY = availH / (imgH * focusSpanV);
    const coverScale = isPortrait ? Math.max(vw / imgW, availH / imgH) : Math.max(vw / imgW, vh / imgH);
    const targetScale = Math.max(coverScale, Math.min(scaleX, scaleY) * 0.94);

    const displayW = imgW * targetScale;
    const displayH = imgH * targetScale;

    // Center the Western Europe focus point (u=0.49, v=0.53) inside the available playfield
    const focusCenterX = availW * 0.5;
    const focusCenterY = topMargin + availH * 0.5;

    let mapLeft = focusCenterX - 0.49 * displayW;
    let mapTop = focusCenterY - 0.53 * displayH;

    // Clamp horizontally and keep map cleanly framed
    mapLeft = Math.min(0, Math.max(vw - displayW, mapLeft));
    if (!isPortrait) {
      mapTop = Math.min(0, Math.max(vh - displayH, mapTop));
    }

    this.mapBounds = { x: mapLeft, y: mapTop, w: displayW, h: displayH };
    this.mapImage.setPosition(mapLeft + displayW / 2, mapTop + displayH / 2);
    this.mapImage.setDisplaySize(displayW, displayH);

    // Position all nation medallions
    const nodeScale = isPortrait
      ? Phaser.Math.Clamp(vw / 470, 0.72, 0.9)
      : Phaser.Math.Clamp(Math.min(vw, vh) / 760, 0.78, 1.08);
    for (const [id, vis] of this.nationVisuals) {
      const def = NATIONS[id];
      const pt = this.getMapScreenPoint(def.u, def.v);
      vis.container.setPosition(pt.x, pt.y);
      vis.container.setScale(nodeScale);
    }

    this.rebuildRouteBeadsAndEmblems();
    this.drawRoutes();
  }

  private syncVisuals(): void {
    const chapter = gameState.currentChapter;
    const isPlaying = gameState.screen === 'playing';

    for (const [id, vis] of this.nationVisuals) {
      const unlocked = gameState.unlockedNations.has(id);
      const required = isPlaying && chapter.requiredNations.includes(id);
      const linked = gameState.linkedNations.has(id);

      if (!unlocked) {
        vis.container.setAlpha(0.56);
        vis.outerRing.setFillStyle(0x0a1c38, 0.88);
        vis.outerRing.setStrokeStyle(2, 0x59c3ff, 0.55);
        vis.coreCircle.setFillStyle(0x163963, 0.88);
        vis.checkText.setText('◇').setColor('#7ccaff').setFontSize('14px');
        vis.pulseRing.setVisible(false);
      } else if (linked) {
        vis.container.setAlpha(1);
        vis.outerRing.setFillStyle(0x154b38, 0.96);
        vis.outerRing.setStrokeStyle(3.5, 0x3be39b, 1);
        vis.coreCircle.setFillStyle(0x2eb872, 1);
        vis.checkText.setText('✓').setColor('#072414').setFontSize('16px');
        vis.pulseRing.setVisible(false);
      } else if (required && gameState.step === 'select_nations') {
        vis.container.setAlpha(1);
        vis.outerRing.setFillStyle(0x143c75, 0.96);
        vis.outerRing.setStrokeStyle(3.5, 0xffd97d, 1);
        vis.coreCircle.setFillStyle(0xeab954, 1);
        vis.checkText.setText('+').setColor('#0b254a').setFontSize('18px');
        vis.pulseRing.setVisible(true);
      } else {
        vis.container.setAlpha(0.92);
        vis.outerRing.setFillStyle(0x0b254a, 0.95);
        vis.outerRing.setStrokeStyle(2.5, 0xeab954, 0.85);
        vis.coreCircle.setFillStyle(0x1c57a3, 1);
        vis.checkText.setText('★').setColor('#ffd97d').setFontSize('14px');
        vis.pulseRing.setVisible(false);
      }
    }

    this.drawRoutes();
  }

  private rebuildRouteBeadsAndEmblems(): void {
    for (const bead of this.routeBeads) {
      bead.dot.destroy();
    }
    this.routeBeads = [];

    for (const img of this.placedEmblems) {
      img.destroy();
    }
    this.placedEmblems = [];

    const seenChapterEmblem = new Set<number>();

    for (const route of gameState.signedRoutes) {
      const dot = this.add.circle(0, 0, 5.5, route.color, 1)
        .setStrokeStyle(1.5, 0xffffff, 0.9)
        .setDepth(14);
      this.routeBeads.push({
        from: route.from,
        to: route.to,
        color: route.color,
        progress: Math.random(),
        speed: 0.22 + Math.random() * 0.08,
        dot,
      });

      if (!seenChapterEmblem.has(route.chapterIndex)) {
        seenChapterEmblem.add(route.chapterIndex);
        const a = this.getMapScreenPoint(NATIONS[route.from].u, NATIONS[route.from].v);
        const b = this.getMapScreenPoint(NATIONS[route.to].u, NATIONS[route.to].v);
        const mid = this.getCurveMidpoint(a, b);
        const emblem = this.add.image(mid.x, mid.y, route.iconKey)
          .setDisplaySize(34, 34)
          .setAlpha(0.95);
        this.emblemLayer.add(emblem);
        this.placedEmblems.push(emblem);
      }
    }
  }

  private getCurveMidpoint(a: { x: number; y: number }, b: { x: number; y: number }): { x: number; y: number } {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const curveOffset = Math.min(34, len * 0.16);
    return {
      x: mx - (dy / len) * curveOffset,
      y: my + (dx / len) * curveOffset,
    };
  }

  private sampleQuadBezier(
    a: { x: number; y: number },
    ctrl: { x: number; y: number },
    b: { x: number; y: number },
    t: number
  ): { x: number; y: number } {
    const inv = 1 - t;
    return {
      x: inv * inv * a.x + 2 * inv * t * ctrl.x + t * t * b.x,
      y: inv * inv * a.y + 2 * inv * t * ctrl.y + t * t * b.y,
    };
  }

  private drawRoutes(): void {
    this.routeGraphics.clear();
    this.rivalryGraphics.clear();

    // 1. Signed glowing trade / peace routes
    for (const route of gameState.signedRoutes) {
      const a = this.getMapScreenPoint(NATIONS[route.from].u, NATIONS[route.from].v);
      const b = this.getMapScreenPoint(NATIONS[route.to].u, NATIONS[route.to].v);
      const ctrl = this.getCurveMidpoint(a, b);

      // Soft outer glow
      this.routeGraphics.lineStyle(8, route.color, 0.22);
      this.strokeQuad(this.routeGraphics, a, ctrl, b);

      // Crisp inner blueprint line
      this.routeGraphics.lineStyle(3, route.color, 0.92);
      this.strokeQuad(this.routeGraphics, a, ctrl, b);
    }

    // 2. Active draft lines between currently linked nations in this chapter
    if (gameState.screen === 'playing' && gameState.linkedNations.size >= 2) {
      const linkedArr = Array.from(gameState.linkedNations);
      for (let i = 0; i < linkedArr.length - 1; i++) {
        const a = this.getMapScreenPoint(NATIONS[linkedArr[i]].u, NATIONS[linkedArr[i]].v);
        const b = this.getMapScreenPoint(NATIONS[linkedArr[i + 1]].u, NATIONS[linkedArr[i + 1]].v);
        const ctrl = this.getCurveMidpoint(a, b);
        this.routeGraphics.lineStyle(3.5, 0xffd97d, 0.85);
        this.strokeQuad(this.routeGraphics, a, ctrl, b);
      }
    }

    // 3. Before 1951 ECSC is signed, show pulsing crimson-amber tension line between France & West Germany
    if (gameState.isFrancoGermanRivalryActive) {
      const fr = this.getMapScreenPoint(NATIONS.france.u, NATIONS.france.v);
      const de = this.getMapScreenPoint(NATIONS.germany.u, NATIONS.germany.v);
      const alpha = 0.55 + 0.35 * Math.sin(this.elapsed * 4.2);
      this.rivalryGraphics.lineStyle(3, 0xff6b6b, alpha);
      const steps = 10;
      for (let i = 0; i < steps; i += 2) {
        const t0 = i / steps;
        const t1 = Math.min(1, (i + 1) / steps);
        this.rivalryGraphics.beginPath();
        this.rivalryGraphics.moveTo(Phaser.Math.Linear(fr.x, de.x, t0), Phaser.Math.Linear(fr.y, de.y, t0));
        this.rivalryGraphics.lineTo(Phaser.Math.Linear(fr.x, de.x, t1), Phaser.Math.Linear(fr.y, de.y, t1));
        this.rivalryGraphics.strokePath();
      }
    }
  }

  private strokeQuad(
    g: Phaser.GameObjects.Graphics,
    a: { x: number; y: number },
    ctrl: { x: number; y: number },
    b: { x: number; y: number }
  ): void {
    const segs = 18;
    g.beginPath();
    g.moveTo(a.x, a.y);
    for (let i = 1; i <= segs; i++) {
      const p = this.sampleQuadBezier(a, ctrl, b, i / segs);
      g.lineTo(p.x, p.y);
    }
    g.strokePath();
  }

  private playWaxSealStamp(chapter: TreatyChapter): void {
    this.stampLayer.removeAll(true);

    const vw = this.scale.width;
    const vh = this.scale.height;
    const isPortrait = vh > vw && vw <= 820;
    const cx = isPortrait ? vw * 0.5 : (vw - Math.min(378, vw * 0.34)) * 0.5;
    const cy = isPortrait ? vh * 0.32 : vh * 0.5;

    // Parchment treaty card appearing briefly on the table
    const card = this.add.rectangle(cx, cy, 326, 206, 0xf8f1dc, 0.97)
      .setStrokeStyle(3, 0xc99633, 1)
      .setScale(0.75)
      .setAlpha(0);

    const title = this.add.text(cx, cy - 64, `${chapter.year} TREATY SEALED`, {
      fontFamily: 'SpectralBold, Georgia, serif',
      fontSize: '20px',
      color: '#122642',
    }).setOrigin(0.5).setAlpha(0);

    const sub = this.add.text(cx, cy - 36, chapter.title, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#1c57a3',
      fontStyle: 'bold',
    }).setOrigin(0.5).setAlpha(0);

    // Wax seal slamming down from above!
    const seal = this.add.image(cx, cy + 32, 'wax_seal')
      .setDisplaySize(96, 96)
      .setScale(2.3)
      .setAlpha(0);

    this.stampLayer.add([card, title, sub, seal]);

    sound.playSfx('paper');

    this.tweens.add({
      targets: [card, title, sub],
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 240,
      ease: 'Back.easeOut',
    });

    // Slam down the wax seal!
    this.time.delayedCall(220, () => {
      seal.setAlpha(1);
      this.tweens.add({
        targets: seal,
        scaleX: 0.38,
        scaleY: 0.38,
        duration: 180,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          sound.playSfx('stamp');
          this.cameras.main.shake(190, 0.006);
          this.spawnGoldBurst(cx, cy + 36, 22, 0xffd97d);
          this.spawnShockwave(cx, cy + 36);
          this.tweens.add({
            targets: seal,
            scaleX: 0.44,
            scaleY: 0.44,
            duration: 140,
            yoyo: true,
            ease: 'Quad.easeOut',
          });
          this.time.delayedCall(240, () => {
            sound.playSfx('chime');
          });
        },
      });
    });

    // Fade out parchment card cleanly right as treaty finishes signing
    this.time.delayedCall(1220, () => {
      this.tweens.add({
        targets: [card, title, sub, seal],
        alpha: 0,
        y: '-=18',
        duration: 220,
        ease: 'Quad.easeIn',
        onComplete: () => {
          this.stampLayer.removeAll(true);
        },
      });
    });
  }

  private spawnShockwave(x: number, y: number): void {
    const ring = this.add.circle(x, y, 22, 0xffd97d, 0)
      .setStrokeStyle(4, 0xffd97d, 0.95)
      .setDepth(42);
    this.tweens.add({
      targets: ring,
      radius: 120,
      alpha: 0,
      duration: 460,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private spawnGoldBurst(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const dist = 36 + Math.random() * 76;
      const p = this.add.circle(x, y, 3 + Math.random() * 3.5, color, 1).setDepth(45);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: 420 + Math.random() * 240,
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;
    gameState.stepSimulation(dt);

    // Pulse target nation rings
    const pulseScale = 1 + 0.22 * Math.sin(this.elapsed * 4.5);
    const pulseAlpha = 0.45 + 0.45 * Math.sin(this.elapsed * 4.5);
    for (const vis of this.nationVisuals.values()) {
      if (vis.pulseRing.visible) {
        vis.pulseRing.setScale(pulseScale);
        vis.pulseRing.setAlpha(pulseAlpha);
      }
    }

    // Animate trade & exchange beads smoothly along signed Bezier routes
    for (const bead of this.routeBeads) {
      bead.progress = (bead.progress + bead.speed * dt) % 1;
      const a = this.getMapScreenPoint(NATIONS[bead.from].u, NATIONS[bead.from].v);
      const b = this.getMapScreenPoint(NATIONS[bead.to].u, NATIONS[bead.to].v);
      const ctrl = this.getCurveMidpoint(a, b);
      const pos = this.sampleQuadBezier(a, ctrl, b, bead.progress);
      bead.dot.setPosition(pos.x, pos.y);
    }

    // Keep Franco-German tension dashed line animated until 1951 ECSC resolves it
    if (gameState.isFrancoGermanRivalryActive) {
      this.drawRoutes();
    }
  }
}
