import Phaser from 'phaser';
import { AttributeRating, ToolKey, VehicleSpriteKey } from '../types';

export class PlazaScene extends Phaser.Scene {
  private bgImage?: Phaser.GameObjects.Image;
  private bayGlowGfx?: Phaser.GameObjects.Graphics;
  private heavyBayBadge?: Phaser.GameObjects.Container;
  private vehicleContainer?: Phaser.GameObjects.Container;
  private vehicleShadow?: Phaser.GameObjects.Ellipse;
  private vehicleSprite?: Phaser.GameObjects.Image;
  private stampSprite?: Phaser.GameObjects.Image;
  private stampRing?: Phaser.GameObjects.Arc;
  private scanBar?: Phaser.GameObjects.Rectangle;
  private dustMotes: Array<{ obj: Phaser.GameObjects.Arc; vx: number; vy: number; phase: number }> = [];

  private currentSpriteKey: VehicleSpriteKey | null = null;
  private expansionActive = false;
  private bayCenterX = 400;
  private bayCenterY = 360;
  private bayScale = 1;
  private idleTime = 0;
  private onReadyCallback?: () => void;

  constructor() {
    super({ key: 'PlazaScene' });
  }

  setOnReady(cb: () => void): void {
    this.onReadyCallback = cb;
  }

  preload(): void {
    this.load.image('plaza_bg', 'assets/backgrounds/plaza_bg.png');
    this.load.image('car_sedan', 'assets/sprites/car_sedan.png');
    this.load.image('car_coupe', 'assets/sprites/car_coupe.png');
    this.load.image('car_hatchback', 'assets/sprites/car_hatchback.png');
    this.load.image('car_truck', 'assets/sprites/car_truck.png');
    this.load.image('seal_verified', 'assets/sprites/seal_verified.png');
    this.load.image('seal_rejected', 'assets/sprites/seal_rejected.png');
  }

  create(): void {
    this.idleTime = 0;
    this.dustMotes = [];

    // Background image
    this.bgImage = this.add.image(0, 0, 'plaza_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle animated inspection bay highlight ring/brackets
    this.bayGlowGfx = this.add.graphics().setDepth(2);

    // Heavy Machinery Expansion Bay floor stencil badge (hidden until unlocked)
    this.heavyBayBadge = this.add.container(0, 0).setDepth(3).setVisible(this.expansionActive);
    const badgeBg = this.add.rectangle(0, 0, 220, 32, 0x3b2618, 0.82).setStrokeStyle(2, 0xf4be49, 0.95);
    const badgeTxt = this.add
      .text(0, 0, 'HEAVY MACHINERY BAY ACTIVE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '14px',
        color: '#f4be49',
      })
      .setOrigin(0.5);
    this.heavyBayBadge.add([badgeBg, badgeTxt]);

    // Vehicle container (shadow + car sprite)
    this.vehicleContainer = this.add.container(0, 0).setDepth(10);
    this.vehicleShadow = this.add.ellipse(0, 12, 340, 130, 0x24140a, 0.28);
    this.vehicleSprite = this.add.image(0, 0, 'car_sedan').setOrigin(0.5, 0.5).setVisible(false);
    this.vehicleContainer.add([this.vehicleShadow, this.vehicleSprite]);

    // Scanner bar overlay
    this.scanBar = this.add
      .rectangle(0, 0, 12, 180, 0x27d3c4, 0.72)
      .setDepth(15)
      .setVisible(false);

    // Stamp glow ring + stamp emblem
    this.stampRing = this.add
      .circle(0, 0, 84, 0xf4be49, 0)
      .setStrokeStyle(6, 0xf4be49, 0.9)
      .setDepth(19)
      .setVisible(false);

    this.stampSprite = this.add
      .image(0, 0, 'seal_verified')
      .setOrigin(0.5, 0.5)
      .setDepth(20)
      .setVisible(false);

    // Ambient sunlit dust motes
    for (let i = 0; i < 18; i++) {
      const mote = this.add
        .circle(
          Phaser.Math.Between(40, Math.max(200, this.scale.width - 40)),
          Phaser.Math.Between(40, Math.max(200, this.scale.height - 40)),
          Phaser.Math.Between(2, 4),
          0xfff3c4,
          Phaser.Math.FloatBetween(0.18, 0.42)
        )
        .setDepth(25);
      this.dustMotes.push({
        obj: mote,
        vx: Phaser.Math.FloatBetween(6, 16),
        vy: Phaser.Math.FloatBetween(-6, 6),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    this.layoutScene(this.scale.width, this.scale.height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    // Show a preview car on the title screen so the plaza feels alive immediately
    this.showVehicle('car_sedan', true);

    if (this.onReadyCallback) {
      this.onReadyCallback();
    }
  }

  private layoutScene(width: number, height: number): void {
    if (!this.bgImage || !this.vehicleContainer) return;

    const isPortraitPhone = width <= 720 && height > width;
    const deskWidth = isPortraitPhone ? 0 : Math.min(410, Math.round(width * 0.43));
    const hudTop = isPortraitPhone ? 88 : 66;

    // Visible plaza center (left of sidebar on desktop/landscape, upper band on portrait phone)
    const openW = Math.max(240, width - deskWidth);
    const openH = isPortraitPhone ? Math.max(180, height * 0.38) : Math.max(240, height - hudTop);

    this.bayCenterX = openW * 0.5;
    this.bayCenterY = isPortraitPhone ? hudTop + openH * 0.54 : hudTop + openH * 0.52;

    // Cover-fit background centered edge-to-edge across the entire viewport
    const bgScale = Math.max(width / 2048, height / 1024) * 1.02;
    this.bgImage.setPosition(width * 0.5, height * 0.5);
    this.bgImage.setScale(bgScale);

    // Scale vehicle proportionally to open plaza space
    const targetCarWidth = Math.min(openW * 0.68, openH * 1.12, 420);
    this.bayScale = Math.max(0.42, targetCarWidth / 448);

    this.vehicleContainer.setPosition(this.bayCenterX, this.bayCenterY);
    this.vehicleContainer.setScale(this.bayScale);

    if (this.heavyBayBadge) {
      this.heavyBayBadge.setPosition(this.bayCenterX, this.bayCenterY + 120 * this.bayScale);
      this.heavyBayBadge.setScale(Math.max(0.75, Math.min(1.05, this.bayScale)));
    }

    if (this.stampSprite && this.stampSprite.visible) {
      this.stampSprite.setPosition(this.bayCenterX + 80 * this.bayScale, this.bayCenterY - 26 * this.bayScale);
    }

    this.drawBayHighlight();
  }

  private drawBayHighlight(): void {
    if (!this.bayGlowGfx) return;
    this.bayGlowGfx.clear();

    const w = 460 * this.bayScale;
    const h = 215 * this.bayScale;
    const x = this.bayCenterX - w / 2;
    const y = this.bayCenterY - h / 2;
    const color = this.expansionActive ? 0xf4be49 : 0x1e7a74;

    this.bayGlowGfx.lineStyle(4, color, 0.55);
    this.bayGlowGfx.strokeRoundedRect(x, y, w, h, 18);

    // Subtle warm bay floor tint
    this.bayGlowGfx.fillStyle(color, 0.06);
    this.bayGlowGfx.fillRoundedRect(x, y, w, h, 18);
  }

  setExpansionUnlocked(unlocked: boolean): void {
    this.expansionActive = unlocked;
    if (this.heavyBayBadge) {
      this.heavyBayBadge.setVisible(unlocked);
    }
    this.drawBayHighlight();
  }

  showVehicle(spriteKey: VehicleSpriteKey, instant = false): void {
    this.currentSpriteKey = spriteKey;
    if (!this.vehicleSprite || !this.vehicleContainer) return;

    this.tweens.killTweensOf(this.vehicleContainer);
    if (this.stampSprite) {
      this.tweens.killTweensOf(this.stampSprite);
      this.stampSprite.setVisible(false);
    }
    if (this.stampRing) {
      this.tweens.killTweensOf(this.stampRing);
      this.stampRing.setVisible(false);
    }

    this.vehicleSprite.setTexture(spriteKey).setVisible(true);

    // Adjust shadow slightly for heavy truck
    if (this.vehicleShadow) {
      this.vehicleShadow.setSize(spriteKey === 'car_truck' ? 420 : 370, 145);
    }

    if (instant) {
      this.vehicleContainer.setPosition(this.bayCenterX, this.bayCenterY);
      this.vehicleContainer.setAlpha(1);
      return;
    }

    // Drive smoothly into the bay from the left entrance
    this.vehicleContainer.setPosition(this.bayCenterX - 360 * this.bayScale, this.bayCenterY);
    this.vehicleContainer.setAlpha(0.2);

    this.tweens.add({
      targets: this.vehicleContainer,
      x: this.bayCenterX,
      alpha: 1,
      duration: 540,
      ease: 'Cubic.easeOut',
    });
  }

  playInspectionEffect(tool: ToolKey, rating: AttributeRating): void {
    if (!this.vehicleContainer) return;

    const colorMap: Record<AttributeRating, number> = {
      good: 0x239660,
      warn: 0xe2a814,
      bad: 0xc84b31,
    };
    const hexColor = colorMap[rating];

    if (tool === 'scanner' && this.scanBar) {
      const halfW = 210 * this.bayScale;
      this.scanBar
        .setVisible(true)
        .setFillStyle(hexColor, 0.72)
        .setSize(14 * this.bayScale, 195 * this.bayScale)
        .setPosition(this.bayCenterX - halfW, this.bayCenterY);

      this.tweens.killTweensOf(this.scanBar);
      this.tweens.add({
        targets: this.scanBar,
        x: this.bayCenterX + halfW,
        duration: 480,
        ease: 'Sine.easeInOut',
        onComplete: () => this.scanBar?.setVisible(false),
      });
    } else if (tool === 'testdrive') {
      // Quick forward-back rev + tire dust puffs
      this.tweens.add({
        targets: this.vehicleContainer,
        x: this.bayCenterX + 26 * this.bayScale,
        duration: 160,
        yoyo: true,
        repeat: 1,
        ease: 'Quad.easeInOut',
      });
      for (let i = 0; i < 6; i++) {
        const puff = this.add
          .circle(
            this.bayCenterX - 150 * this.bayScale,
            this.bayCenterY + Phaser.Math.Between(-45, 45) * this.bayScale,
            Phaser.Math.Between(6, 12) * this.bayScale,
            0xdfd3bc,
            0.7
          )
          .setDepth(9);
        this.tweens.add({
          targets: puff,
          x: puff.x - Phaser.Math.Between(35, 75) * this.bayScale,
          scale: 2.2,
          alpha: 0,
          duration: 480,
          onComplete: () => puff.destroy(),
        });
      }
    } else {
      // History report golden ring pulse
      const pulse = this.add
        .circle(this.bayCenterX, this.bayCenterY, 32 * this.bayScale, hexColor, 0.25)
        .setStrokeStyle(4, hexColor, 0.9)
        .setDepth(16);
      this.tweens.add({
        targets: pulse,
        scale: 4.5,
        alpha: 0,
        duration: 520,
        ease: 'Cubic.easeOut',
        onComplete: () => pulse.destroy(),
      });
    }

    // Floating status badge above the car
    const labelMap: Record<AttributeRating, string> = {
      good: 'PASS!',
      warn: 'MINOR WEAR',
      bad: 'FLAW FOUND!',
    };
    const badgeColor: Record<AttributeRating, string> = {
      good: '#239660',
      warn: '#c28108',
      bad: '#c84b31',
    };
    const txt = this.add
      .text(this.bayCenterX, this.bayCenterY - 82 * this.bayScale, labelMap[rating], {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${Math.round(24 * Math.max(0.75, this.bayScale))}px`,
        color: '#fffaf0',
        backgroundColor: badgeColor[rating],
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(26);

    this.tweens.add({
      targets: txt,
      y: txt.y - 42,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  playStampAnimation(type: 'verified' | 'rejected', isMistake: boolean): void {
    if (!this.stampSprite || !this.stampRing) return;

    const tex = type === 'verified' ? 'seal_verified' : 'seal_rejected';
    const stampX = this.bayCenterX + 76 * this.bayScale;
    const stampY = this.bayCenterY - 22 * this.bayScale;
    const targetScale = 0.62 * this.bayScale;

    this.stampSprite
      .setTexture(tex)
      .setPosition(stampX, stampY)
      .setScale(targetScale * 2.4)
      .setAngle(type === 'verified' ? -10 : 12)
      .setAlpha(0.2)
      .setVisible(true);

    this.tweens.killTweensOf(this.stampSprite);
    this.tweens.add({
      targets: this.stampSprite,
      scale: targetScale,
      alpha: 1,
      duration: 210,
      ease: 'Back.easeOut',
      onComplete: () => {
        // Gentle camera punch on ink stamp impact
        this.cameras.main.shake(150, isMistake ? 0.008 : 0.004);
      },
    });

    // Radiant seal ring
    const ringColor = type === 'verified' ? (isMistake ? 0xc84b31 : 0xf4be49) : 0xc84b31;
    this.stampRing
      .setPosition(stampX, stampY)
      .setStrokeStyle(6, ringColor, 0.95)
      .setScale(0.4)
      .setAlpha(1)
      .setVisible(true);

    this.tweens.killTweensOf(this.stampRing);
    this.tweens.add({
      targets: this.stampRing,
      scale: 2.0 * this.bayScale,
      alpha: 0,
      duration: 580,
      ease: 'Cubic.easeOut',
      onComplete: () => this.stampRing?.setVisible(false),
    });

    // Sparkle or ink burst particles
    const burstCount = 12;
    for (let i = 0; i < burstCount; i++) {
      const ang = (Math.PI * 2 * i) / burstCount + Phaser.Math.FloatBetween(-0.15, 0.15);
      const dist = Phaser.Math.Between(55, 115) * this.bayScale;
      const dot = this.add
        .circle(stampX, stampY, Phaser.Math.Between(4, 7) * this.bayScale, ringColor, 0.95)
        .setDepth(21);
      this.tweens.add({
        targets: dot,
        x: stampX + Math.cos(ang) * dist,
        y: stampY + Math.sin(ang) * dist,
        scale: 0.2,
        alpha: 0,
        duration: 520,
        ease: 'Cubic.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  getVehiclePosition(): { x: number; y: number } {
    return {
      x: Math.round(this.bayCenterX),
      y: Math.round(this.bayCenterY),
    };
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.idleTime += dt;

    // Gentle engine idle micro-vibration on parked car
    if (this.vehicleSprite && this.vehicleSprite.visible && this.currentSpriteKey) {
      this.vehicleSprite.y = Math.sin(this.idleTime * 18) * 0.7;
    }

    // Drift sunlit dust motes
    const w = this.scale.width;
    const h = this.scale.height;
    for (const m of this.dustMotes) {
      m.obj.x += m.vx * dt;
      m.obj.y += (m.vy + Math.sin(this.idleTime * 1.4 + m.phase) * 4) * dt;
      if (m.obj.x > w + 20) m.obj.x = -15;
      if (m.obj.y < -15) m.obj.y = h + 15;
      if (m.obj.y > h + 15) m.obj.y = -15;
    }
  }
}
