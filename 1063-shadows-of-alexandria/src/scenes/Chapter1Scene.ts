import Phaser from 'phaser';
import { gameAudio } from '../audio';
import { gameState } from '../state';
import { ui } from '../ui';

const TARGET_ANGLE = 7.2;
const ANGLE_TOLERANCE = 0.45;
const MIN_ANGLE = 0;
const MAX_ANGLE = 18;

export class Chapter1Scene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private gfx!: Phaser.GameObjects.Graphics;
  private labels: Record<string, Phaser.GameObjects.Text> = {};
  private handleHitZone!: Phaser.GameObjects.Zone;

  private currentAngle = 14.0;
  private draggingHandle = false;
  private locked = false;
  private elapsed = 0;
  private lastTickTenths = 140;

  // Layout geometry cached for hit testing & drawing
  private alexTopX = 0;
  private alexTopY = 0;
  private alexBaseY = 0;
  private stickHeight = 200;
  private protractorRadius = 150;
  private handleX = 0;
  private handleY = 0;

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;

  constructor() {
    super({ key: 'Chapter1Scene' });
  }

  create(): void {
    this.currentAngle = 14.0;
    this.draggingHandle = false;
    this.locked = Boolean(gameState.data.badges.earth_measurer);
    if (this.locked) {
      this.currentAngle = TARGET_ANGLE;
    }
    this.elapsed = 0;
    this.lastTickTenths = Math.round(this.currentAngle * 10);

    this.bg = this.add.image(0, 0, 'bg_alexandria').setOrigin(0.5);
    this.gfx = this.add.graphics();

    const headingStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '20px',
      color: '#5a2415',
      fontStyle: 'bold',
    };
    const subStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#2c2117',
    };
    const readoutStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '22px',
      color: '#184a68',
      fontStyle: 'bold',
      backgroundColor: '#fbf4e2',
      padding: { x: 8, y: 4 },
    };

    this.labels = {
      syeneTitle: this.add.text(0, 0, 'SYENE • HIGH NOON', headingStyle).setOrigin(0.5, 0),
      syeneSub: this.add.text(0, 0, 'Sun shines straight down well (0.0° shadow)', subStyle).setOrigin(0.5, 0),
      alexTitle: this.add.text(0, 0, 'ALEXANDRIA • SAME NOON', headingStyle).setOrigin(0.5, 0),
      alexSub: this.add.text(0, 0, 'Drag the golden sunbeam to match the shadow tip', subStyle).setOrigin(0.5, 0),
      angleReadout: this.add.text(0, 0, '14.0°', readoutStyle).setOrigin(0.5),
      wellTag: this.add.text(0, 0, '0.0°', readoutStyle).setOrigin(0.5),
      targetHint: this.add.text(0, 0, 'Shadow Tip', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#8f3520',
        fontStyle: 'bold',
      }).setOrigin(0.5, 0),
    };

    this.handleHitZone = this.add.zone(0, 0, 96, 96).setInteractive({ cursor: 'grab', draggable: true });
    this.handleHitZone.on('pointerdown', () => {
      if (ui.isModalOpen()) return;
      this.draggingHandle = true;
      gameAudio.play('click', { volume: 0.4 });
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingHandle || ui.isModalOpen()) return;
      this.updateAngleFromPointer(pointer.x, pointer.y);
    });

    this.input.on('pointerup', () => {
      this.draggingHandle = false;
    });

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
    }

    this.setupDock();
    this.layout(this.scale.width, this.scale.height);

    const onResize = (size: Phaser.Structs.Size) => this.layout(size.width, size.height);
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    // Trigger concept explanation automatically on first arrival
    if (gameState.data.tutorialSeen) {
      this.time.delayedCall(200, () => {
        ui.showConceptIfUnseen('shadow_angles');
      });
    }
  }

  private setupDock(): void {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const hint = isTouch
      ? 'Drag the golden sunbeam handle (or tap − / +) until it hits the shadow tip (~7.2°).'
      : 'Drag the golden sunbeam handle (or use ←/→ or −/+) to match Alexandria’s shadow tip (~7.2°).';

    ui.setDockContent(`
      <div class="dock-prompt" id="ch1-status"><strong>Measure Shadow:</strong> ${hint}</div>
      <div style="display:flex;align-items:center;gap:6px;">
        <button id="ch1-minus" class="btn btn-compact" type="button" aria-label="Decrease angle">−0.2°</button>
        <button id="ch1-plus" class="btn btn-compact" type="button" aria-label="Increase angle">+0.2°</button>
        <button id="ch1-lock" class="btn btn-primary btn-compact" type="button">Check Angle</button>
      </div>
    `);

    const dock = ui.getDockElement();
    dock.querySelector('#ch1-minus')?.addEventListener('click', () => this.adjustAngle(-0.2));
    dock.querySelector('#ch1-plus')?.addEventListener('click', () => this.adjustAngle(0.2));
    dock.querySelector('#ch1-lock')?.addEventListener('click', () => this.checkAndOpenWizard());
  }

  private adjustAngle(delta: number): void {
    if (ui.isModalOpen()) return;
    this.setAngle(this.currentAngle + delta);
  }

  private setAngle(angle: number): void {
    const clamped = Phaser.Math.Clamp(Math.round(angle * 10) / 10, MIN_ANGLE, MAX_ANGLE);
    if (clamped !== this.currentAngle) {
      this.currentAngle = clamped;
      const tenths = Math.round(clamped * 10);
      if (Math.abs(tenths - this.lastTickTenths) >= 2) {
        this.lastTickTenths = tenths;
        gameAudio.play('tick', { volume: 0.45, rate: 0.95 + clamped * 0.015 });
      }
      this.updateDockFeedback();
    }
  }

  private updateAngleFromPointer(px: number, py: number): void {
    const dx = px - this.alexTopX;
    const dy = Math.max(24, py - this.alexTopY);
    // Visual exaggeration factor so 7.2° is crisp and easy to drag on screen:
    // We map visual angle = trueAngle * 2.5 so 7.2° displays at 18° visually for clarity
    const visualRad = Math.atan2(dx, dy);
    const visualDeg = Phaser.Math.RadToDeg(visualRad);
    const trueDeg = visualDeg / 2.5;
    this.setAngle(trueDeg);
  }

  private isAligned(): boolean {
    return Math.abs(this.currentAngle - TARGET_ANGLE) <= ANGLE_TOLERANCE;
  }

  private updateDockFeedback(): void {
    const statusEl = document.getElementById('ch1-status');
    const lockBtn = document.getElementById('ch1-lock') as HTMLButtonElement | null;
    if (!statusEl || !lockBtn) return;

    if (this.isAligned()) {
      statusEl.innerHTML = `<strong>Aligned at ${this.currentAngle.toFixed(1)}°!</strong> The sunbeam meets the shadow tip—tap <strong>Calculate Earth</strong>!`;
      lockBtn.textContent = 'Calculate Earth →';
      lockBtn.classList.add('btn-olive');
      lockBtn.classList.remove('btn-primary');
    } else {
      const dir = this.currentAngle > TARGET_ANGLE ? 'too wide (move left)' : 'too narrow (move right)';
      statusEl.innerHTML = `<strong>Current Angle: ${this.currentAngle.toFixed(1)}°</strong> — Ray is ${dir} of the shadow tip.`;
      lockBtn.textContent = 'Check Angle';
      lockBtn.classList.add('btn-primary');
      lockBtn.classList.remove('btn-olive');
    }
  }

  private checkAndOpenWizard(): void {
    if (this.isAligned()) {
      this.currentAngle = TARGET_ANGLE;
      this.locked = true;
      gameAudio.play('chime');
      ui.showConceptIfUnseen('circumference_ratio', () => {
        ui.openCircumferenceWizard(() => {
          gameState.awardBadge('earth_measurer', 150);
        });
      });
    } else {
      gameAudio.play('wrong');
      const hint =
        this.currentAngle > TARGET_ANGLE
          ? 'Angle is a bit too wide—slide the golden beam closer to the stick (around 7.2°).'
          : 'Angle is too narrow—slide the golden beam a bit further right to touch the shadow tip (around 7.2°).';
      ui.showToast(hint, 2600);
    }
  }

  private layout(w: number, h: number): void {
    if (!this.bg) return;
    const scale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);

    const isPortrait = h > w * 1.05;
    const topSafe = isPortrait ? 102 : 76;
    const bottomSafe = isPortrait ? 132 : 96;
    const usableH = Math.max(240, h - topSafe - bottomSafe);
    const padX = Math.max(16, w * 0.04);

    if (isPortrait) {
      const panelW = w - padX * 2;
      const topPanelH = usableH * 0.36;
      const botPanelY = topSafe + topPanelH + 12;
      const botPanelH = usableH * 0.62;

      this.labels.syeneTitle.setPosition(w * 0.5, topSafe + 10).setFontSize(16);
      this.labels.syeneSub.setPosition(w * 0.5, topSafe + 30).setFontSize(12);
      this.labels.wellTag.setPosition(w * 0.5 + panelW * 0.25, topSafe + topPanelH * 0.6).setFontSize(16);

      this.labels.alexTitle.setPosition(w * 0.5, botPanelY + 10).setFontSize(16);
      this.labels.alexSub.setPosition(w * 0.5, botPanelY + 30).setFontSize(12);

      this.alexTopX = w * 0.38;
      this.alexTopY = botPanelY + 62;
      this.alexBaseY = botPanelY + botPanelH - 36;
      this.stickHeight = Math.max(110, this.alexBaseY - this.alexTopY);
      this.protractorRadius = Math.min(this.stickHeight * 0.72, panelW * 0.42);
    } else {
      const gap = 18;
      const panelW = (w - padX * 2 - gap) * 0.5;
      const leftCx = padX + panelW * 0.5;
      const rightCx = padX + panelW + gap + panelW * 0.5;

      this.labels.syeneTitle.setPosition(leftCx, topSafe + 14).setFontSize(w < 900 ? 17 : 20);
      this.labels.syeneSub.setPosition(leftCx, topSafe + 40).setFontSize(w < 900 ? 12 : 14);
      this.labels.wellTag.setPosition(leftCx + Math.min(110, panelW * 0.26), topSafe + usableH * 0.56).setFontSize(18);

      this.labels.alexTitle.setPosition(rightCx, topSafe + 14).setFontSize(w < 900 ? 17 : 20);
      this.labels.alexSub.setPosition(rightCx, topSafe + 40).setFontSize(w < 900 ? 12 : 14);

      this.alexTopX = rightCx - panelW * 0.16;
      this.alexTopY = topSafe + 86;
      this.alexBaseY = topSafe + usableH - 44;
      this.stickHeight = Math.max(130, this.alexBaseY - this.alexTopY);
      this.protractorRadius = Math.min(this.stickHeight * 0.72, panelW * 0.44);
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;

    if (!ui.isModalOpen() && this.cursors) {
      if (this.cursors.left.isDown) this.setAngle(this.currentAngle - 6 * dt);
      if (this.cursors.right.isDown) this.setAngle(this.currentAngle + 6 * dt);
    }

    this.drawDiagram();
  }

  private drawDiagram(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const isPortrait = h > w * 1.05;
    const topSafe = isPortrait ? 102 : 76;
    const bottomSafe = isPortrait ? 132 : 96;
    const usableH = Math.max(240, h - topSafe - bottomSafe);
    const padX = Math.max(16, w * 0.04);

    this.gfx.clear();

    // Panel bounds
    let syeneRect: Phaser.Geom.Rectangle;
    let alexRect: Phaser.Geom.Rectangle;
    if (isPortrait) {
      const panelW = w - padX * 2;
      const topH = usableH * 0.36;
      syeneRect = new Phaser.Geom.Rectangle(padX, topSafe, panelW, topH);
      alexRect = new Phaser.Geom.Rectangle(padX, topSafe + topH + 12, panelW, usableH * 0.62);
    } else {
      const gap = 18;
      const panelW = (w - padX * 2 - gap) * 0.5;
      syeneRect = new Phaser.Geom.Rectangle(padX, topSafe, panelW, usableH);
      alexRect = new Phaser.Geom.Rectangle(padX + panelW + gap, topSafe, panelW, usableH);
    }

    // Draw warm translucent papyrus diagram plates
    for (const r of [syeneRect, alexRect]) {
      this.gfx.fillStyle(0xf9f1dd, 0.88);
      this.gfx.fillRoundedRect(r.x, r.y, r.width, r.height, 14);
      this.gfx.lineStyle(2.5, 0xa67c47, 0.95);
      this.gfx.strokeRoundedRect(r.x, r.y, r.width, r.height, 14);
    }

    // --- LEFT PANEL: SYENE'S DEEP WELL (0° SHADOW) ---
    const wellCx = syeneRect.centerX;
    const wellTopY = syeneRect.y + (isPortrait ? 58 : 88);
    const wellBotY = syeneRect.bottom - 24;
    const wellW = Math.min(86, syeneRect.width * 0.24);
    const wellH = Math.max(54, wellBotY - wellTopY);

    // Sun overhead
    const sunY = wellTopY - 12;
    this.gfx.fillStyle(0xf2be42, 0.95);
    this.gfx.fillCircle(wellCx, sunY, isPortrait ? 12 : 16);
    this.gfx.lineStyle(2, 0xd48e1c, 0.7);
    this.gfx.strokeCircle(wellCx, sunY, (isPortrait ? 16 : 21) + Math.sin(this.elapsed * 3) * 2);

    // Stone walls of the well
    this.gfx.fillStyle(0xd9c298, 1);
    this.gfx.fillRect(wellCx - wellW * 0.9, wellTopY + 12, wellW * 1.8, wellH - 12);
    this.gfx.fillStyle(0x523e2c, 1);
    this.gfx.fillRect(wellCx - wellW * 0.5, wellTopY + 12, wellW, wellH - 12);
    this.gfx.lineStyle(2, 0x8f6b40, 1);
    this.gfx.strokeRect(wellCx - wellW * 0.5, wellTopY + 12, wellW, wellH - 12);

    // Shimmering water at bottom of well
    const waterH = Math.max(14, wellH * 0.2);
    this.gfx.fillStyle(0x2884b5, 0.95);
    this.gfx.fillRect(wellCx - wellW * 0.5 + 2, wellBotY - waterH, wellW - 4, waterH - 2);

    // Vertical noon sunbeam straight down to the water (0°)
    const beamAlpha = 0.32 + Math.sin(this.elapsed * 4) * 0.06;
    this.gfx.fillStyle(0xffdf73, beamAlpha);
    this.gfx.fillRect(wellCx - wellW * 0.34, sunY + 10, wellW * 0.68, wellBotY - waterH - sunY);
    this.gfx.lineStyle(2.5, 0xe8a825, 0.9);
    this.gfx.lineBetween(wellCx, sunY + 12, wellCx, wellBotY - waterH + 4);

    // Bright reflection glow on water surface
    this.gfx.fillStyle(0xfff5c2, 0.85);
    this.gfx.fillEllipse(wellCx, wellBotY - waterH + 5, wellW * 0.58 + Math.sin(this.elapsed * 5) * 3, 7);

    // --- RIGHT PANEL: ALEXANDRIA'S GNOMON & INTERACTIVE PROTRACTOR ---
    const groundY = this.alexBaseY;
    const stickX = this.alexTopX;
    const stickTopY = this.alexTopY;

    // Courtyard ground line
    this.gfx.lineStyle(3, 0x8f6b40, 1);
    this.gfx.lineBetween(alexRect.x + 20, groundY, alexRect.right - 20, groundY);

    // Target shadow cast by the 7.2° sunbeam (visually amplified by 2.5x for crisp geometry readability)
    const targetVisualRad = Phaser.Math.DegToRad(TARGET_ANGLE * 2.5);
    const shadowLen = Math.tan(targetVisualRad) * this.stickHeight;
    const shadowTipX = stickX + shadowLen;

    // Draw dark terracotta shadow along ground
    this.gfx.fillStyle(0x5c3626, 0.45);
    this.gfx.fillRect(stickX, groundY - 5, shadowLen, 10);
    this.gfx.lineStyle(3, 0x8f3520, 0.95);
    this.gfx.lineBetween(stickX, groundY, shadowTipX, groundY);

    // Target shadow tip marker
    const aligned = this.isAligned();
    this.gfx.fillStyle(aligned ? 0x4c7036 : 0xb84b31, 1);
    this.gfx.fillCircle(shadowTipX, groundY, 6);
    this.labels.targetHint.setPosition(shadowTipX, groundY + 9);
    this.labels.targetHint.setColor(aligned ? '#2f5c1e' : '#8f3520');

    // Vertical Obelisk / Sundial Stick (Gnomon)
    this.gfx.fillStyle(0xd4b686, 1);
    this.gfx.fillRect(stickX - 7, stickTopY, 14, this.stickHeight);
    this.gfx.lineStyle(2, 0x6b4c2a, 1);
    this.gfx.strokeRect(stickX - 7, stickTopY, 14, this.stickHeight);
    // Pointed obelisk cap
    this.gfx.fillStyle(0xc9922c, 1);
    this.gfx.fillTriangle(stickX - 7, stickTopY, stickX + 7, stickTopY, stickX, stickTopY - 14);

    // Brass Geometric Protractor Arc anchored at top of stick
    const pRad = this.protractorRadius;
    const startAngle = Math.PI * 0.5; // straight down
    const endAngle = Math.PI * 0.5 - Phaser.Math.DegToRad(MAX_ANGLE * 2.5);

    this.gfx.fillStyle(0xf2d794, 0.22);
    this.gfx.slice(stickX, stickTopY, pRad, endAngle, startAngle, false);
    this.gfx.fillPath();

    this.gfx.lineStyle(2.5, 0xa67c47, 0.9);
    this.gfx.beginPath();
    this.gfx.arc(stickX, stickTopY, pRad, endAngle, startAngle, false);
    this.gfx.strokePath();

    // Degree tick marks on protractor (0°, 5°, 10°, 15°)
    for (let deg = 0; deg <= MAX_ANGLE; deg += 1) {
      const a = Math.PI * 0.5 - Phaser.Math.DegToRad(deg * 2.5);
      const isMajor = deg % 5 === 0;
      const inner = isMajor ? pRad - 14 : pRad - 7;
      this.gfx.lineStyle(isMajor ? 2 : 1, 0x7d582c, 0.75);
      this.gfx.lineBetween(
        stickX + Math.cos(a) * inner,
        stickTopY + Math.sin(a) * inner,
        stickX + Math.cos(a) * pRad,
        stickTopY + Math.sin(a) * pRad
      );
    }

    // Player's current interactive Sunbeam Ray
    const curVisualRad = Phaser.Math.DegToRad(this.currentAngle * 2.5);
    const rayGroundX = stickX + Math.tan(curVisualRad) * this.stickHeight;

    // Sunbeam polygon (soft sunlit cone)
    this.gfx.fillStyle(aligned ? 0x8ad667 : 0xffd75e, 0.26);
    this.gfx.fillTriangle(stickX, stickTopY, stickX, groundY, rayGroundX, groundY);

    // Crisp sunbeam ray line extending slightly above the obelisk tip toward the sky
    const skyX = stickX - Math.sin(curVisualRad) * 34;
    const skyY = stickTopY - Math.cos(curVisualRad) * 34;
    this.gfx.lineStyle(3.5, aligned ? 0x4c7036 : 0xd99216, 1);
    this.gfx.lineBetween(skyX, skyY, rayGroundX, groundY);

    // Draggable golden handle sitting on the protractor rim
    const handleAngle = Math.PI * 0.5 - curVisualRad;
    this.handleX = stickX + Math.cos(handleAngle) * pRad;
    this.handleY = stickTopY + Math.sin(handleAngle) * pRad;
    this.handleHitZone.setPosition(this.handleX, this.handleY);

    // Glowing handle pulse
    const pulse = 18 + Math.sin(this.elapsed * 4.5) * 3;
    this.gfx.fillStyle(aligned ? 0x62a343 : 0xe8b84b, 0.35);
    this.gfx.fillCircle(this.handleX, this.handleY, pulse);
    this.gfx.fillStyle(aligned ? 0x4c7036 : 0xcf5d40, 1);
    this.gfx.fillCircle(this.handleX, this.handleY, 12);
    this.gfx.lineStyle(2.5, 0xfff8e7, 1);
    this.gfx.strokeCircle(this.handleX, this.handleY, 12);

    // Angle readout badge
    this.labels.angleReadout.setText(`${this.currentAngle.toFixed(1)}°`);
    this.labels.angleReadout.setPosition(
      Math.min(alexRect.right - 54, this.handleX + 46),
      Math.max(alexRect.y + 68, this.handleY - 12)
    );
    this.labels.angleReadout.setColor(aligned ? '#2d5c1e' : '#184a68');
  }
}
