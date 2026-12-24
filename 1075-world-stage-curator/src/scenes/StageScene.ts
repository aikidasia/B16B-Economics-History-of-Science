import Phaser from 'phaser';
import { soundController } from '../audio/soundController';
import {
  ACTS,
  CONCEPT_POPUPS,
  getPropById,
  getPropsForTraditions,
  TRADITIONS,
} from '../data/theaterData';
import { gameEvents } from '../events';
import {
  getSaveData,
  hasSeenPopup,
  markPopupSeen,
  recordDiscoveredProp,
  recordProgress,
} from '../storage';
import type { ActConfig, HudSnapshot, PropElementDef, TraditionId } from '../types';

interface BoothNode {
  traditionId: TraditionId;
  container: Phaser.GameObjects.Container;
  glowBg: Phaser.GameObjects.Graphics;
  archSprite: Phaser.GameObjects.Image;
  plaqueBg: Phaser.GameObjects.Graphics;
  titleText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
  hotkeyText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Rectangle;
  baseX: number;
  baseY: number;
  width: number;
  height: number;
}

interface ConveyorProp {
  uid: number;
  def: PropElementDef;
  isRare: boolean;
  container: Phaser.GameObjects.Container;
  cardBg: Phaser.GameObjects.Graphics;
  selectRing: Phaser.GameObjects.Graphics;
  rareAura: Phaser.GameObjects.Graphics;
  iconSprite: Phaser.GameObjects.Image;
  labelText: Phaser.GameObjects.Text;
  rareBadge?: Phaser.GameObjects.Text;
  beltX: number;
  isDragging: boolean;
  isFlying: boolean;
  loopedOnce: boolean;
}

export class StageScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;
  private lanternGlowGfx!: Phaser.GameObjects.Graphics;
  private conveyorGfx!: Phaser.GameObjects.Graphics;
  private guideGfx!: Phaser.GameObjects.Graphics;
  private guideText!: Phaser.GameObjects.Text;

  private booths: BoothNode[] = [];
  private props: ConveyorProp[] = [];
  private selectedPropUid: number | null = null;
  private hoveredBoothId: TraditionId | null = null;
  private nextPropUid = 1;

  private vipContainer!: Phaser.GameObjects.Container;
  private vipSpotlight!: Phaser.GameObjects.Graphics;
  private vipSprite!: Phaser.GameObjects.Image;
  private vipBubble!: Phaser.GameObjects.Container;

  private screen: HudSnapshot['screen'] = 'title';
  private pauseReasons = new Set<string>();
  private currentAct: ActConfig = ACTS[0];

  private score = 0;
  private matches = 0;
  private mistakes = 0;
  private streak = 0;
  private rareMatches = 0;
  private approval = 100;
  private timeRemaining = 70;

  private spawnTimer = 0;
  private beltOffset = 0;
  private ambientPhase = 0;

  private vipActive = false;
  private vipTimer = 0;
  private vipCooldown = 14;
  private vipShownThisAct = false;

  private guidedPracticeActive = false;
  private guidedPropUid: number | null = null;

  private beltY = 560;
  private beltLeft = 80;
  private beltRight = 1200;
  private beltHeight = 126;
  private propCardW = 118;
  private propCardH = 114;

  private isTouchDevice = false;
  private hudEmitAccum = 0;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keyHandlers: Array<{ event: string; fn: () => void }> = [];

  constructor() {
    super({ key: 'StageScene' });
  }

  public preload(): void {
    this.load.image('theater_stage', 'assets/backgrounds/theater_stage.png');
    this.load.image('booth_wayang', 'assets/sprites/booth_wayang.png');
    this.load.image('booth_noh', 'assets/sprites/booth_noh.png');
    this.load.image('booth_natya', 'assets/sprites/booth_natya.png');
    this.load.image('booth_commedia', 'assets/sprites/booth_commedia.png');
    this.load.image('vip_scholar', 'assets/sprites/vip_scholar.png');

    this.load.spritesheet('props_wayang', 'assets/sprites/props_wayang_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('props_noh', 'assets/sprites/props_noh_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('props_natya', 'assets/sprites/props_natya_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('props_commedia', 'assets/sprites/props_commedia_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    // Reset per-run state safely for Phaser scene reuse
    this.booths = [];
    this.props = [];
    this.selectedPropUid = null;
    this.hoveredBoothId = null;
    this.pauseReasons.clear();
    this.screen = 'title';
    this.guidedPracticeActive = false;
    this.guidedPropUid = null;
    this.isTouchDevice = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);

    this.createSparkleTexture();

    // Background stage
    this.bgImage = this.add.image(0, 0, 'theater_stage').setOrigin(0.5, 0.5).setDepth(0);
    this.lanternGlowGfx = this.add.graphics().setDepth(2);
    this.conveyorGfx = this.add.graphics().setDepth(10);

    // VIP Scholar wing actor
    this.buildVipScholar();

    // Tutorial guided arrow & prompt
    this.guideGfx = this.add.graphics().setDepth(65).setVisible(false);
    this.guideText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaBody, sans-serif',
        fontSize: '15px',
        color: '#fff7df',
        backgroundColor: '#3d0c14',
        padding: { left: 12, right: 12, top: 6, bottom: 6 },
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(66)
      .setVisible(false);

    // Build initial preview booths behind title screen
    this.buildBoothsForAct(ACTS[0]);

    // Global drag handlers
    this.setupDragHandlers();
    this.setupKeyboardHandlers();

    // Responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive()) return;
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      for (const kh of this.keyHandlers) {
        this.input.keyboard?.off(kh.event, kh.fn);
      }
      this.keyHandlers = [];
    });

    this.emitHud();
    gameEvents.emit('scene:ready');
  }

  private createSparkleTexture(): void {
    if (this.textures.exists('sparkle_gold')) return;
    const canvasTex = this.textures.createCanvas('sparkle_gold', 32, 32);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, 32, 32);
    const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255, 252, 224, 1)');
    grad.addColorStop(0.35, 'rgba(248, 206, 98, 0.95)');
    grad.addColorStop(1, 'rgba(248, 206, 98, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(16, 16, 15, 0, Math.PI * 2);
    ctx.fill();
    // Crisp 4-point star core
    ctx.fillStyle = '#fffbe8';
    ctx.beginPath();
    ctx.moveTo(16, 3);
    ctx.lineTo(19, 13);
    ctx.lineTo(29, 16);
    ctx.lineTo(19, 19);
    ctx.lineTo(16, 29);
    ctx.lineTo(13, 19);
    ctx.lineTo(3, 16);
    ctx.lineTo(13, 13);
    ctx.closePath();
    ctx.fill();
    canvasTex.refresh();
  }

  private buildVipScholar(): void {
    this.vipContainer = this.add.container(0, 0).setDepth(28).setVisible(false);
    this.vipSpotlight = this.add.graphics();
    this.vipSprite = this.add.image(0, 0, 'vip_scholar').setOrigin(0.5, 0.72);

    this.vipBubble = this.add.container(0, -110);
    const bBg = this.add.graphics();
    bBg.fillStyle(0xfcf4df, 0.96);
    bBg.lineStyle(2, 0xc89238, 1);
    bBg.fillRoundedRect(-78, -28, 156, 48, 12);
    bBg.strokeRoundedRect(-78, -28, 156, 48, 12);
    const bTxt = this.add
      .text(0, -4, '👑 Rare Props\nGive 2× Bonus!', {
        fontFamily: 'VarelaBody, sans-serif',
        fontSize: '12px',
        color: '#3d0c14',
        align: 'center',
      })
      .setOrigin(0.5);
    this.vipBubble.add([bBg, bTxt]);

    this.vipContainer.add([this.vipSpotlight, this.vipSprite, this.vipBubble]);
  }

  private buildBoothsForAct(act: ActConfig): void {
    for (const b of this.booths) {
      b.container.destroy(true);
    }
    this.booths = [];

    for (const tradId of act.traditions) {
      const def = TRADITIONS[tradId];
      const container = this.add.container(0, 0).setDepth(18);
      const glowBg = this.add.graphics();
      const archSprite = this.add.image(0, -16, def.boothKey).setOrigin(0.5, 0.5);
      const plaqueBg = this.add.graphics();

      const titleText = this.add
        .text(0, 56, def.shortName, {
          fontFamily: 'SpectralDisplay, Georgia, serif',
          fontSize: '17px',
          color: '#fff6df',
          align: 'center',
          stroke: '#220a10',
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      const subText = this.add
        .text(0, 75, def.region, {
          fontFamily: 'VarelaBody, sans-serif',
          fontSize: '11.5px',
          color: '#f2d9a4',
          align: 'center',
        })
        .setOrigin(0.5);

      const hotkeyText = this.add
        .text(0, -82, `[${def.hotkey}]`, {
          fontFamily: 'VarelaBody, sans-serif',
          fontSize: '12px',
          color: '#2a1409',
          backgroundColor: '#f5c969',
          padding: { left: 6, right: 6, top: 2, bottom: 2 },
        })
        .setOrigin(0.5)
        .setVisible(!this.isTouchDevice);

      const hitZone = this.add
        .rectangle(0, 0, 160, 175, 0xffffff, 0.001)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.pauseReasons.size > 0) return;
        this.onBoothClicked(tradId);
      });

      hitZone.on('pointerover', () => {
        if (this.screen !== 'playing') return;
        this.hoveredBoothId = tradId;
        this.redrawBoothGlows();
      });

      hitZone.on('pointerout', () => {
        if (this.hoveredBoothId === tradId) {
          this.hoveredBoothId = null;
          this.redrawBoothGlows();
        }
      });

      container.add([glowBg, archSprite, plaqueBg, titleText, subText, hotkeyText, hitZone]);

      this.booths.push({
        traditionId: tradId,
        container,
        glowBg,
        archSprite,
        plaqueBg,
        titleText,
        subText,
        hotkeyText,
        hitZone,
        baseX: 0,
        baseY: 0,
        width: 160,
        height: 175,
      });
    }
  }

  private layoutScene(w: number, h: number): void {
    const isPortrait = h > w * 1.05;

    // Cover background cleanly
    const bgTex = this.textures.get('theater_stage').getSourceImage() as HTMLImageElement;
    if (bgTex && bgTex.width > 0) {
      const scaleX = w / bgTex.width;
      const scaleY = h / bgTex.height;
      const coverScale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(coverScale);
    } else {
      this.bgImage.setPosition(w * 0.5, h * 0.5).setDisplaySize(w, h);
    }

    // Conveyor geometry
    this.beltHeight = isPortrait ? Math.min(118, h * 0.145) : Math.min(126, Math.max(94, h * 0.2));
    this.beltY = isPortrait ? h * 0.81 : h * 0.79;
    this.beltLeft = Math.max(16, w * 0.04);
    this.beltRight = w - this.beltLeft;

    this.propCardH = Math.min(106, this.beltHeight - 12);
    this.propCardW = Math.min(122, Math.max(96, this.propCardH * 1.08));

    // Layout booths
    const count = this.booths.length;
    const hideHotkeys = this.isTouchDevice || w < 640;
    if (count > 0) {
      if (isPortrait && count >= 3) {
        // 2x2 grid in portrait for generous thumb-sized targets with clean vertical breathing room
        const cols = 2;
        const rows = Math.ceil(count / 2);
        const gridTop = h * 0.30;
        const gridBottom = h * 0.61;
        const cellW = Math.min(176, (w - 32) / 2);
        const cellH = Math.min(168, (gridBottom - gridTop) / Math.max(1, rows - 0.15));

        this.booths.forEach((b, idx) => {
          const row = Math.floor(idx / cols);
          const col = idx % cols;
          const itemsInRow = row === rows - 1 && count % 2 === 1 ? 1 : 2;
          const x =
            itemsInRow === 1
              ? w * 0.5
              : col === 0
                ? w * 0.5 - cellW * 0.53
                : w * 0.5 + cellW * 0.53;
          const y = rows === 1 ? (gridTop + gridBottom) * 0.5 : gridTop + row * (cellH * 1.12);
          this.applyBoothSize(b, x, y, cellW, cellH * 0.9, hideHotkeys);
        });
      } else {
        // Single clean horizontal row across stage, leaving room on the right wing for VIP Scholar
        const sidePad = count >= 4 ? Math.max(36, w * 0.085) : Math.max(28, w * 0.07);
        const rightReserve = !isPortrait && count >= 3 ? Math.min(72, w * 0.055) : 0;
        const availW = w - sidePad * 2 - rightReserve;
        const slotW = availW / count;
        const boothW = Math.min(196, Math.max(122, slotW * 0.88));
        const boothH = Math.min(198, Math.max(134, h * 0.34));
        const boothY = isPortrait ? h * 0.44 : h * 0.45;

        this.booths.forEach((b, idx) => {
          const x = sidePad + slotW * (idx + 0.5);
          this.applyBoothSize(b, x, boothY, boothW, boothH, hideHotkeys);
        });
      }
    }

    // Reposition active conveyor props vertically
    for (const p of this.props) {
      if (!p.isDragging && !p.isFlying) {
        p.container.y = this.beltY;
      }
    }

    // Position VIP scholar in the right proscenium wing clear of booths
    const vipScale = isPortrait ? Math.min(0.42, w / 900) : Math.min(0.56, h / 1180);
    this.vipSprite.setScale(vipScale);
    const vipX = isPortrait ? w - 58 : w - Math.max(66, w * 0.058);
    const vipY = isPortrait ? h * 0.21 : h * 0.56;
    this.vipContainer.setPosition(vipX, vipY);
    this.vipBubble.setPosition(isPortrait ? -38 : -28, -110 * vipScale - 20);

    this.vipSpotlight.clear();
    this.vipSpotlight.fillStyle(0xf5c969, 0.08);
    this.vipSpotlight.fillEllipse(0, -10, 175 * vipScale + 44, 195 * vipScale + 48);
    this.vipSpotlight.fillStyle(0xf5c969, 0.12);
    this.vipSpotlight.fillEllipse(0, -10, 125 * vipScale + 28, 145 * vipScale + 32);

    this.redrawBoothGlows();
    this.drawConveyor();
    this.drawLanternGlows();
  }

  private applyBoothSize(
    b: BoothNode,
    x: number,
    y: number,
    bw: number,
    bh: number,
    hideHotkeys: boolean,
  ): void {
    b.baseX = x;
    b.baseY = y;
    b.width = bw;
    b.height = bh;
    b.container.setPosition(x, y);

    const archSize = Math.min(bw * 0.8, bh * 0.7);
    b.archSprite.setDisplaySize(archSize, archSize);
    b.archSprite.setPosition(0, -bh * 0.1);

    const plaqueW = bw * 0.94;
    const plaqueH = 44;
    const plaqueY = bh * 0.32;
    const def = TRADITIONS[b.traditionId];

    b.plaqueBg.clear();
    b.plaqueBg.fillStyle(0x25101c, 0.92);
    b.plaqueBg.lineStyle(2, def.colorInt, 0.95);
    b.plaqueBg.fillRoundedRect(-plaqueW * 0.5, plaqueY - plaqueH * 0.5, plaqueW, plaqueH, 10);
    b.plaqueBg.strokeRoundedRect(-plaqueW * 0.5, plaqueY - plaqueH * 0.5, plaqueW, plaqueH, 10);

    b.titleText.setFontSize(bw < 145 ? '14px' : '16.5px');
    b.titleText.setPosition(0, plaqueY - 7);
    b.subText.setFontSize(bw < 145 ? '10.5px' : '11.5px');
    b.subText.setPosition(0, plaqueY + 11);

    b.hotkeyText.setPosition(0, -bh * 0.44);
    b.hotkeyText.setVisible(!hideHotkeys);

    b.hitZone.setSize(bw, bh);
    b.hitZone.setPosition(0, 0);
  }

  private redrawBoothGlows(): void {
    const hasSelected = this.selectedPropUid !== null;
    for (const b of this.booths) {
      const def = TRADITIONS[b.traditionId];
      const isHovered = this.hoveredBoothId === b.traditionId;
      b.glowBg.clear();
      if (isHovered) {
        b.glowBg.fillStyle(0xf5c969, 0.28);
        b.glowBg.lineStyle(3, 0xf5c969, 0.95);
        b.glowBg.fillRoundedRect(-b.width * 0.52, -b.height * 0.52, b.width * 1.04, b.height * 1.04, 16);
        b.glowBg.strokeRoundedRect(-b.width * 0.52, -b.height * 0.52, b.width * 1.04, b.height * 1.04, 16);
      } else if (hasSelected) {
        b.glowBg.fillStyle(def.colorInt, 0.14);
        b.glowBg.lineStyle(2, def.colorInt, 0.65);
        b.glowBg.fillRoundedRect(-b.width * 0.5, -b.height * 0.5, b.width, b.height, 14);
        b.glowBg.strokeRoundedRect(-b.width * 0.5, -b.height * 0.5, b.width, b.height, 14);
      }
    }
  }

  private drawLanternGlows(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const pulse = 0.032 + 0.018 * Math.sin(this.ambientPhase * 2.2);
    this.lanternGlowGfx.clear();
    const spots = [0.22, 0.38, 0.62, 0.78];
    const baseR = Math.min(w, h) * 0.08;
    for (let i = 0; i < spots.length; i++) {
      const lx = w * spots[i];
      const ly = h * 0.18;
      const p = pulse + 0.008 * Math.sin(this.ambientPhase * 1.8 + i);
      this.lanternGlowGfx.fillStyle(0xffbe55, p * 0.5);
      this.lanternGlowGfx.fillCircle(lx, ly, baseR * 1.5);
      this.lanternGlowGfx.fillStyle(0xffbe55, p * 0.8);
      this.lanternGlowGfx.fillCircle(lx, ly, baseR * 0.95);
      this.lanternGlowGfx.fillStyle(0xffe099, p);
      this.lanternGlowGfx.fillCircle(lx, ly, baseR * 0.45);
    }
  }

  private drawConveyor(): void {
    const g = this.conveyorGfx;
    g.clear();
    const left = this.beltLeft;
    const width = this.beltRight - this.beltLeft;
    const top = this.beltY - this.beltHeight * 0.5;
    const h = this.beltHeight;

    // Drop shadow under stagehand track
    g.fillStyle(0x0a0408, 0.52);
    g.fillRoundedRect(left + 4, top + 8, width, h, 16);

    // Carved mahogany track housing
    g.fillStyle(0x2b131c, 0.94);
    g.lineStyle(3, 0xc89238, 0.9);
    g.fillRoundedRect(left, top, width, h, 16);
    g.strokeRoundedRect(left, top, width, h, 16);

    // Inner dark conveyor belt surface
    g.fillStyle(0x180c14, 0.92);
    g.fillRoundedRect(left + 8, top + 10, width - 16, h - 20, 10);

    // Animated brass chevron/roller ticks showing left-to-right flow
    const step = 44;
    const offset = this.beltOffset % step;
    g.lineStyle(2, 0xc89238, 0.34);
    for (let x = left + 18 + offset; x < this.beltRight - 18; x += step) {
      g.beginPath();
      g.moveTo(x - 6, this.beltY - 14);
      g.lineTo(x + 6, this.beltY);
      g.lineTo(x - 6, this.beltY + 14);
      g.strokePath();
    }

    // Stagewing entry & exit brass caps
    g.fillStyle(0x6b1523, 1);
    g.lineStyle(2, 0xf5c969, 0.85);
    g.fillRoundedRect(left - 4, top + 4, 16, h - 8, 6);
    g.strokeRoundedRect(left - 4, top + 4, 16, h - 8, 6);
    g.fillRoundedRect(this.beltRight - 12, top + 4, 16, h - 8, 6);
    g.strokeRoundedRect(this.beltRight - 12, top + 4, 16, h - 8, 6);
  }

  private setupDragHandlers(): void {
    this.input.on(
      'dragstart',
      (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
        if (this.screen !== 'playing' || this.pauseReasons.size > 0) return;
        const prop = this.findPropByContainer(gameObject);
        if (!prop || prop.isFlying) return;
        prop.isDragging = true;
        this.selectProp(prop.uid);
        prop.container.setDepth(55);
        this.tweens.add({
          targets: prop.container,
          scale: 1.12,
          duration: 90,
          ease: 'Quad.easeOut',
        });
        soundController.playClick();
      },
    );

    this.input.on(
      'drag',
      (
        _pointer: Phaser.Input.Pointer,
        gameObject: Phaser.GameObjects.GameObject,
        dragX: number,
        dragY: number,
      ) => {
        const prop = this.findPropByContainer(gameObject);
        if (!prop || !prop.isDragging) return;
        prop.container.setPosition(dragX, dragY);
        const over = this.getBoothAtPoint(dragX, dragY);
        const nextHover = over ? over.traditionId : null;
        if (nextHover !== this.hoveredBoothId) {
          this.hoveredBoothId = nextHover;
          this.redrawBoothGlows();
        }
      },
    );

    this.input.on(
      'dragend',
      (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
        const prop = this.findPropByContainer(gameObject);
        if (!prop || !prop.isDragging) return;
        prop.isDragging = false;
        this.hoveredBoothId = null;
        this.redrawBoothGlows();

        const targetBooth = this.getBoothAtPoint(prop.container.x, prop.container.y);
        if (targetBooth) {
          this.submitPropToBooth(prop, targetBooth);
        } else {
          // Spring back to conveyor smoothly
          prop.container.setDepth(32);
          this.tweens.add({
            targets: prop.container,
            x: prop.beltX,
            y: this.beltY,
            scale: 1,
            duration: 180,
            ease: 'Back.easeOut',
          });
        }
      },
    );
  }

  private setupKeyboardHandlers(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    const bind = (event: string, fn: () => void) => {
      kb.on(event, fn);
      this.keyHandlers.push({ event, fn });
    };

    const sendToTradition = (trad: TraditionId) => {
      if (this.screen !== 'playing' || this.pauseReasons.size > 0) return;
      const booth = this.booths.find((b) => b.traditionId === trad);
      if (!booth) return;
      const prop = this.getSelectedOrFrontProp();
      if (prop) {
        this.submitPropToBooth(prop, booth);
      }
    };

    bind('keydown-ONE', () => sendToTradition('wayang'));
    bind('keydown-TWO', () => sendToTradition('noh'));
    bind('keydown-THREE', () => sendToTradition('natya'));
    bind('keydown-FOUR', () => sendToTradition('commedia'));
  }

  private findPropByContainer(obj: Phaser.GameObjects.GameObject): ConveyorProp | undefined {
    return this.props.find((p) => p.container === obj);
  }

  private getBoothAtPoint(x: number, y: number): BoothNode | undefined {
    for (const b of this.booths) {
      const pad = 16;
      if (
        x >= b.baseX - b.width * 0.5 - pad &&
        x <= b.baseX + b.width * 0.5 + pad &&
        y >= b.baseY - b.height * 0.5 - pad &&
        y <= b.baseY + b.height * 0.5 + pad
      ) {
        return b;
      }
    }
    return undefined;
  }

  private getSelectedOrFrontProp(): ConveyorProp | undefined {
    if (this.selectedPropUid !== null) {
      const sel = this.props.find((p) => p.uid === this.selectedPropUid && !p.isFlying);
      if (sel) return sel;
    }
    // Frontmost prop (highest beltX)
    let front: ConveyorProp | undefined;
    for (const p of this.props) {
      if (p.isFlying) continue;
      if (!front || p.beltX > front.beltX) {
        front = p;
      }
    }
    return front;
  }

  private selectProp(uid: number | null): void {
    this.selectedPropUid = uid;
    for (const p of this.props) {
      p.selectRing.setVisible(p.uid === uid);
    }
    this.redrawBoothGlows();
  }

  private onBoothClicked(tradId: TraditionId): void {
    const booth = this.booths.find((b) => b.traditionId === tradId);
    if (!booth) return;
    if (this.selectedPropUid === null) {
      // Auto-select frontmost prop if player clicks a booth directly for snappy accessibility
      const front = this.getSelectedOrFrontProp();
      if (front) {
        this.submitPropToBooth(front, booth);
      }
      return;
    }
    const prop = this.props.find((p) => p.uid === this.selectedPropUid && !p.isFlying);
    if (prop) {
      this.submitPropToBooth(prop, booth);
    }
  }

  // Public API called by UIOverlay & main.ts
  public startAct(actNumber: number): void {
    const idx = Math.max(0, Math.min(ACTS.length - 1, actNumber - 1));
    this.currentAct = ACTS[idx];
    this.screen = 'playing';
    this.pauseReasons.clear();

    // Clear old props
    for (const p of this.props) {
      p.container.destroy(true);
    }
    this.props = [];
    this.selectedPropUid = null;
    this.hoveredBoothId = null;

    if (actNumber === 1) {
      this.score = 0;
    }
    this.matches = 0;
    this.mistakes = 0;
    this.streak = 0;
    this.rareMatches = 0;
    this.approval = 100;
    this.timeRemaining = this.currentAct.durationSeconds;
    this.spawnTimer = 0.4;

    this.vipActive = false;
    this.vipTimer = 0;
    this.vipCooldown = this.currentAct.vipIntervalSec;
    this.vipShownThisAct = false;
    this.vipContainer.setVisible(false);

    this.guidedPracticeActive = false;
    this.guidedPropUid = null;
    this.guideGfx.setVisible(false);
    this.guideText.setVisible(false);

    this.buildBoothsForAct(this.currentAct);
    this.layoutScene(this.scale.width, this.scale.height);

    soundController.startBgm();
    soundController.playCurtain();

    // Trigger educational onboarding or new-tradition pop-up
    const save = getSaveData();
    if (actNumber === 1 && !save.tutorialCompleted) {
      gameEvents.emit('tutorial:start');
    } else if (actNumber === 2 && !hasSeenPopup('new_tradition_commedia')) {
      markPopupSeen('new_tradition_commedia');
      gameEvents.emit('popup:show', CONCEPT_POPUPS.new_tradition_commedia);
    } else if (actNumber === 3 && !hasSeenPopup('new_tradition_natya')) {
      markPopupSeen('new_tradition_natya');
      gameEvents.emit('popup:show', CONCEPT_POPUPS.new_tradition_natya);
    } else if (actNumber === 4 && !hasSeenPopup('act_iv_encore')) {
      markPopupSeen('act_iv_encore');
      gameEvents.emit('popup:show', CONCEPT_POPUPS.act_iv_encore);
    }

    // Spawn an immediate starter prop so the stage feels alive right away
    this.spawnProp(actNumber === 1 ? getPropById('blencong') : undefined, false);
    this.emitHud();
  }

  public startGuidedPractice(): void {
    if (this.screen !== 'playing' || this.currentAct.actNumber !== 1) return;
    let firstProp = this.props[0];
    if (!firstProp) {
      firstProp = this.spawnProp(getPropById('blencong'), false) ?? this.props[0];
    }
    if (!firstProp) return;
    firstProp.beltX = this.scale.width * 0.48;
    firstProp.container.setPosition(firstProp.beltX, this.beltY);
    this.selectProp(firstProp.uid);
    this.guidedPracticeActive = true;
    this.guidedPropUid = firstProp.uid;
    this.drawGuidedArrow();
  }

  private drawGuidedArrow(): void {
    this.guideGfx.clear();
    if (!this.guidedPracticeActive) {
      this.guideGfx.setVisible(false);
      this.guideText.setVisible(false);
      return;
    }
    const prop = this.props.find((p) => p.uid === this.guidedPropUid);
    if (!prop) {
      this.guidedPracticeActive = false;
      this.guideGfx.setVisible(false);
      this.guideText.setVisible(false);
      return;
    }
    const booth = this.booths.find((b) => b.traditionId === prop.def.tradition);
    if (!booth) return;

    this.guideGfx.setVisible(true);
    this.guideText.setVisible(true);

    const sx = prop.container.x;
    const sy = prop.container.y - this.propCardH * 0.55;
    const ex = booth.baseX;
    const ey = booth.baseY + booth.height * 0.48;

    this.guideGfx.lineStyle(4, 0xf5c969, 0.95);
    this.guideGfx.beginPath();
    this.guideGfx.moveTo(sx, sy);
    this.guideGfx.lineTo(ex, ey);
    this.guideGfx.strokePath();

    // Arrowhead
    const angle = Math.atan2(ey - sy, ex - sx);
    const headLen = 14;
    this.guideGfx.fillStyle(0xf5c969, 1);
    this.guideGfx.fillTriangle(
      ex,
      ey,
      ex - headLen * Math.cos(angle - 0.5),
      ey - headLen * Math.sin(angle - 0.5),
      ex - headLen * Math.cos(angle + 0.5),
      ey - headLen * Math.sin(angle + 0.5),
    );

    const tradName = TRADITIONS[prop.def.tradition].shortName;
    this.guideText.setText(`Try it! Drag or tap "${prop.def.shortCue}" into ${tradName}`);
    this.guideText.setPosition(this.scale.width * 0.5, Math.min(this.beltY - this.beltHeight * 0.72, (sy + ey) * 0.5));
  }

  public pauseForModal(reason: string): void {
    this.pauseReasons.add(reason);
    if (this.screen === 'playing') {
      this.screen = 'paused';
      this.emitHud();
    }
  }

  public resumeFromModal(reason: string): void {
    this.pauseReasons.delete(reason);
    if (this.pauseReasons.size === 0 && this.screen === 'paused') {
      this.screen = 'playing';
      this.emitHud();
    }
  }

  public returnToTitle(): void {
    this.pauseReasons.clear();
    this.screen = 'title';
    for (const p of this.props) {
      p.container.destroy(true);
    }
    this.props = [];
    this.selectedPropUid = null;
    this.vipActive = false;
    this.vipContainer.setVisible(false);
    this.guidedPracticeActive = false;
    this.guideGfx.setVisible(false);
    this.guideText.setVisible(false);
    this.emitHud();
  }

  private spawnProp(forcedDef?: PropElementDef, forceRare?: boolean): ConveyorProp | null {
    const pool = getPropsForTraditions(this.currentAct.traditions);
    if (pool.length === 0) return null;

    // Ensure minimum spacing from left entry so cards don't overlap
    const spawnX = this.beltLeft + this.propCardW * 0.56;
    for (const existing of this.props) {
      if (!existing.isDragging && !existing.isFlying && existing.beltX < spawnX + this.propCardW + 18) {
        return null;
      }
    }

    const def = forcedDef ?? pool[Math.floor(Math.random() * pool.length)];
    const wantRare =
      forceRare !== undefined
        ? forceRare
        : def.rareCapable &&
          this.currentAct.rareChance > 0 &&
          Math.random() < (this.vipActive ? Math.min(0.65, this.currentAct.rareChance + 0.25) : this.currentAct.rareChance);

    const uid = this.nextPropUid++;
    const container = this.add.container(spawnX, this.beltY).setDepth(32);

    const w = this.propCardW;
    const h = this.propCardH;

    // Rare golden halo
    const rareAura = this.add.graphics();
    if (wantRare) {
      rareAura.fillStyle(0xf5c969, 0.28);
      rareAura.fillRoundedRect(-w * 0.56, -h * 0.56, w * 1.12, h * 1.12, 16);
    }

    // Ornate parchment stagehand crate card
    const cardBg = this.add.graphics();
    cardBg.fillStyle(wantRare ? 0xfff5d4 : 0xfaf0d7, 0.98);
    cardBg.lineStyle(wantRare ? 3 : 2, wantRare ? 0xf5b82e : 0x9c6b2d, 1);
    cardBg.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 12);
    cardBg.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 12);

    // Selection ring
    const selectRing = this.add.graphics();
    selectRing.lineStyle(3.5, 0xf5c969, 1);
    selectRing.strokeRoundedRect(-w * 0.53, -h * 0.53, w * 1.06, h * 1.06, 14);
    selectRing.setVisible(false);

    // Normalized raster prop sprite
    const iconSprite = this.add.image(0, -10, def.sheetKey, def.frameIndex);
    const targetIconSize = Math.min(64, h * 0.58);
    if (def.sheetKey === 'props_commedia') {
      iconSprite.setOrigin(0.5, 0.5);
      iconSprite.setScale(targetIconSize / 210);
    } else {
      // 512x512 bottom-anchored cell where opaque subject is ~230px tall
      iconSprite.setOrigin(0.5, 0.72);
      iconSprite.setScale(targetIconSize / 235);
    }

    // Readable prop label
    const labelText = this.add
      .text(0, h * 0.34, def.shortCue, {
        fontFamily: 'VarelaBody, sans-serif',
        fontSize: w < 108 ? '11px' : '12.5px',
        color: '#2a1810',
        align: 'center',
        wordWrap: { width: w - 10 },
      })
      .setOrigin(0.5);

    container.add([rareAura, cardBg, selectRing, iconSprite, labelText]);

    let rareBadge: Phaser.GameObjects.Text | undefined;
    if (wantRare) {
      rareBadge = this.add
        .text(w * 0.42, -h * 0.44, '👑', {
          fontSize: '18px',
        })
        .setOrigin(0.5);
      container.add(rareBadge);
    }

    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true, draggable: true });
    this.input.setDraggable(container);

    container.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.pauseReasons.size > 0) return;
      this.selectProp(uid);
      soundController.playClick();
    });

    const prop: ConveyorProp = {
      uid,
      def,
      isRare: wantRare,
      container,
      cardBg,
      selectRing,
      rareAura,
      iconSprite,
      labelText,
      rareBadge,
      beltX: spawnX,
      isDragging: false,
      isFlying: false,
      loopedOnce: false,
    };

    this.props.push(prop);
    recordDiscoveredProp(def.id);

    // Gentle pop-in
    container.setScale(0.75);
    this.tweens.add({
      targets: container,
      scale: 1,
      duration: 180,
      ease: 'Back.easeOut',
    });

    return prop;
  }

  private submitPropToBooth(prop: ConveyorProp, booth: BoothNode): void {
    if (prop.isFlying) return;
    prop.isFlying = true;
    prop.container.disableInteractive();
    if (this.selectedPropUid === prop.uid) {
      this.selectProp(null);
    }

    if (this.guidedPracticeActive && prop.uid === this.guidedPropUid) {
      this.guidedPracticeActive = false;
      this.guidedPropUid = null;
      this.guideGfx.setVisible(false);
      this.guideText.setVisible(false);
    }

    const isCorrect = prop.def.tradition === booth.traditionId;

    this.tweens.add({
      targets: prop.container,
      x: booth.baseX,
      y: booth.baseY - 12,
      scale: 0.45,
      alpha: 0.25,
      duration: 210,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.removeProp(prop);
        if (isCorrect) {
          this.handleCorrectMatch(prop, booth);
        } else {
          this.handleWrongMatch(prop, booth);
        }
      },
    });
  }

  private removeProp(prop: ConveyorProp): void {
    const idx = this.props.indexOf(prop);
    if (idx !== -1) this.props.splice(idx, 1);
    prop.container.destroy(true);
  }

  private handleCorrectMatch(prop: ConveyorProp, booth: BoothNode): void {
    this.matches += 1;
    this.streak += 1;

    const isVipRareBonus = prop.isRare && this.vipActive;
    const isRare = prop.isRare;
    const basePts = 100;
    const streakBonus = Math.min(80, (this.streak - 1) * 15);
    const totalPts = isVipRareBonus
      ? (basePts + streakBonus) * 2 + 100
      : isRare
        ? basePts + streakBonus + 75
        : basePts + streakBonus;

    this.score += totalPts;
    if (isRare) {
      this.rareMatches += 1;
    }

    if (isVipRareBonus) {
      this.approval = Math.min(100, this.approval + 12);
      soundController.playRareChime();
      this.spawnGoldenSparkles(booth.baseX, booth.baseY, 32);
      this.spawnFloatingText(booth.baseX, booth.baseY - 38, `+${totalPts} 👑 VIP RARE!`, '#ffe585', 22);
      gameEvents.emit('hint:show', {
        text: `👑 VIP Scholar Applauds! ${prop.def.name}: ${prop.def.plainDefinition}`,
        kind: 'ok',
      });
    } else if (isRare) {
      this.approval = Math.min(100, this.approval + 6);
      soundController.playRareChime();
      this.spawnGoldenSparkles(booth.baseX, booth.baseY, 22);
      this.spawnFloatingText(booth.baseX, booth.baseY - 36, `+${totalPts} ✨ RARE!`, '#ffe07d', 20);
    } else {
      this.approval = Math.min(100, this.approval + 3);
      soundController.playGong();
      this.spawnGoldenSparkles(booth.baseX, booth.baseY, 14);
      this.spawnFloatingText(booth.baseX, booth.baseY - 32, `+${totalPts}`, '#fff3cf', 18);
    }

    // Happy booth bounce
    this.tweens.add({
      targets: booth.container,
      scaleX: 1.08,
      scaleY: 1.08,
      duration: 110,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    if (navigator.vibrate) {
      navigator.vibrate(14);
    }

    gameEvents.emit('tradition:matched', booth.traditionId);
    this.emitHud();

    // Check Act completion
    if (this.matches >= this.currentAct.targetMatches) {
      this.completeAct();
    }
  }

  private handleWrongMatch(prop: ConveyorProp, booth: BoothNode): void {
    this.mistakes += 1;
    this.streak = 0;
    this.approval = Math.max(0, this.approval - 12);

    soundController.playMistake();
    this.spawnFloatingText(booth.baseX, booth.baseY - 30, '-12% Approval', '#ff8e8e', 17);

    // Gentle shake on booth
    this.tweens.add({
      targets: booth.container,
      x: booth.baseX + 7,
      duration: 55,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        booth.container.x = booth.baseX;
      },
    });

    gameEvents.emit('hint:show', {
      text: `💡 ${prop.def.wrongMatchHint}`,
      kind: 'err',
    });

    this.emitHud();

    if (this.approval <= 0) {
      this.triggerGameOver('approval');
    }
  }

  private spawnGoldenSparkles(x: number, y: number, count: number): void {
    const emitter = this.add.particles(x, y, 'sparkle_gold', {
      speed: { min: 65, max: 210 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 450, max: 850 },
      gravityY: 120,
      blendMode: 'ADD',
      emitting: false,
    });
    emitter.setDepth(60);
    emitter.explode(count);
    this.time.delayedCall(950, () => emitter.destroy());
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string, size: number): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: 'SpectralDisplay, Georgia, serif',
        fontSize: `${size}px`,
        color,
        stroke: '#24090e',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(62);

    this.tweens.add({
      targets: txt,
      y: y - 56,
      alpha: 0,
      duration: 900,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private startVipVisit(): void {
    this.vipActive = true;
    this.vipTimer = this.currentAct.vipDurationSec;
    this.vipShownThisAct = true;
    this.vipContainer.setVisible(true);
    this.vipContainer.setAlpha(0);

    this.tweens.add({
      targets: this.vipContainer,
      alpha: 1,
      duration: 380,
      ease: 'Quad.easeOut',
    });

    soundController.playVipFanfare();

    // Ensure at least one rare prop spawns promptly for the VIP Scholar
    const rarePool = getPropsForTraditions(this.currentAct.traditions).filter((p) => p.rareCapable);
    if (rarePool.length > 0) {
      const pick = rarePool[Math.floor(Math.random() * rarePool.length)];
      this.spawnProp(pick, true);
    }

    if (!hasSeenPopup('vip_scholar_first')) {
      markPopupSeen('vip_scholar_first');
      gameEvents.emit('popup:show', CONCEPT_POPUPS.vip_scholar_first);
    } else {
      gameEvents.emit('hint:show', {
        text: '👑 VIP Scholar has arrived! Match golden Rare Classical props for 2× bonus!',
        kind: 'info',
      });
    }

    this.emitHud();
  }

  private endVipVisit(): void {
    this.vipActive = false;
    this.vipCooldown = this.currentAct.vipIntervalSec;
    this.tweens.add({
      targets: this.vipContainer,
      alpha: 0,
      duration: 320,
      onComplete: () => {
        if (!this.vipActive) this.vipContainer.setVisible(false);
      },
    });
    this.emitHud();
  }

  private completeAct(): void {
    const isFinal = this.currentAct.actNumber >= ACTS.length;
    this.screen = isFinal ? 'victory' : 'act_complete';
    soundController.playCurtain();
    this.spawnGoldenSparkles(this.scale.width * 0.5, this.scale.height * 0.42, 42);

    const nextUnlocked = Math.min(ACTS.length, this.currentAct.actNumber + 1);
    recordProgress(this.score, nextUnlocked);
    this.emitHud();

    gameEvents.emit('act:complete', {
      actNumber: this.currentAct.actNumber,
      isFinalAct: isFinal,
      score: this.score,
      matches: this.matches,
      mistakes: this.mistakes,
      rareMatches: this.rareMatches,
      approval: this.approval,
      realWorldFocus: this.currentAct.realWorldFocus,
    });
  }

  private triggerGameOver(reason: 'approval' | 'time'): void {
    this.screen = 'gameover';
    soundController.playMistake();
    recordProgress(this.score, this.currentAct.actNumber);
    this.emitHud();

    gameEvents.emit('game:over', {
      reason,
      actNumber: this.currentAct.actNumber,
      score: this.score,
      matches: this.matches,
      targetMatches: this.currentAct.targetMatches,
      mistakes: this.mistakes,
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.simStep(dt);
  }

  public simStep(dt: number): void {
    this.ambientPhase += dt;
    this.drawLanternGlows();

    if (this.screen !== 'playing' || this.pauseReasons.size > 0) {
      return;
    }

    // Pause conveyor & timer during Act I hands-on guided first match
    if (this.guidedPracticeActive) {
      this.drawGuidedArrow();
      return;
    }

    // Curtain Timer
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this.triggerGameOver('time');
      return;
    }

    // Conveyor animation & prop movement
    const speed = this.currentAct.conveyorSpeed;
    this.beltOffset += speed * dt;
    this.drawConveyor();

    const exitX = this.beltRight - this.propCardW * 0.45;
    for (let i = this.props.length - 1; i >= 0; i--) {
      const p = this.props[i];
      if (p.isDragging || p.isFlying) continue;
      p.beltX += speed * dt;
      p.container.x = p.beltX;
      p.container.y = this.beltY + Math.sin(this.ambientPhase * 4 + p.uid) * 2;

      if (p.beltX > exitX) {
        if (this.currentAct.actNumber === 1 && !p.loopedOnce) {
          // Friendly backstage loop once in Act I
          p.loopedOnce = true;
          p.beltX = this.beltLeft + this.propCardW * 0.55;
          p.container.x = p.beltX;
        } else {
          if (this.selectedPropUid === p.uid) {
            this.selectProp(null);
          }
          this.removeProp(p);
          this.approval = Math.max(0, this.approval - 8);
          this.streak = 0;
          soundController.playMistake();
          gameEvents.emit('hint:show', {
            text: `⏱ "${p.def.shortCue}" missed its stage cue! (-8% Approval)`,
            kind: 'err',
          });
          if (this.approval <= 0) {
            this.triggerGameOver('approval');
            return;
          }
        }
      }
    }

    // Spawn new props
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.props.length < this.currentAct.maxOnBelt) {
      const spawned = this.spawnProp();
      if (spawned) {
        this.spawnTimer = this.currentAct.spawnIntervalSec;
      } else {
        this.spawnTimer = 0.5;
      }
    }

    // VIP Scholar scheduling (Acts II+)
    if (this.currentAct.vipDurationSec > 0) {
      if (this.vipActive) {
        this.vipTimer -= dt;
        if (this.vipTimer <= 0) {
          this.endVipVisit();
        }
      } else {
        this.vipCooldown -= dt;
        if (this.vipCooldown <= 0 || (!this.vipShownThisAct && this.matches >= 3)) {
          this.startVipVisit();
        }
      }
    }

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.15) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  public getSnapshot(): HudSnapshot {
    return {
      screen: this.screen,
      actNumber: this.currentAct.actNumber,
      actRoman: this.currentAct.roman,
      actTitle: this.currentAct.title,
      score: this.score,
      highScore: Math.max(this.score, getSaveData().highScore),
      matches: this.matches,
      targetMatches: this.currentAct.targetMatches,
      mistakes: this.mistakes,
      streak: this.streak,
      rareMatches: this.rareMatches,
      approval: this.approval,
      timeRemaining: this.timeRemaining,
      durationSeconds: this.currentAct.durationSeconds,
      vipActive: this.vipActive,
      vipTimeRemaining: this.vipTimer,
      activeTraditions: [...this.currentAct.traditions],
      propsOnBelt: this.props.length,
    };
  }

  private emitHud(): void {
    gameEvents.emit('hud:update', this.getSnapshot());
  }
}
