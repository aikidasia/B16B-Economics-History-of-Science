import Phaser from 'phaser';
import { gameAudio } from '../audio';
import { gameState } from '../state';
import { ui } from '../ui';

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
}

interface VesselState {
  id: 'gold' | 'crown';
  label: string;
  baseMl: number;
  displacedMl: number;
  currentMl: number;
  submerged: boolean;
  measuredOnce: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  sprite: Phaser.GameObjects.Image;
  homeY: number;
  submergedY: number;
}

export class Chapter2Scene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private matGfx!: Phaser.GameObjects.Graphics;
  private gfx!: Phaser.GameObjects.Graphics;
  private vessels: VesselState[] = [];
  private drops: SplashDrop[] = [];
  private labels: Record<string, Phaser.GameObjects.Text> = {};
  private elapsed = 0;

  constructor() {
    super({ key: 'Chapter2Scene' });
  }

  create(): void {
    this.elapsed = 0;
    this.drops = [];
    this.vessels = [];

    this.bg = this.add.image(0, 0, 'bg_bathhouse').setOrigin(0.5).setDepth(0);
    this.matGfx = this.add.graphics().setDepth(2);
    this.gfx = this.add.graphics().setDepth(8);

    const titleStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '18px',
      color: '#5a2415',
      fontStyle: 'bold',
    };
    const readoutStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '19px',
      color: '#184a68',
      fontStyle: 'bold',
      backgroundColor: '#fbf4e2',
      padding: { x: 8, y: 4 },
    };
    const weightStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#2c2117',
      backgroundColor: '#f7eed6',
      padding: { x: 10, y: 4 },
    };

    this.labels = {
      balanceBanner: this.add.text(0, 0, '⚖ Equal Weight: Pure Gold Bar (1,000 g) = Royal Crown (1,000 g)', weightStyle).setOrigin(0.5).setDepth(10),
      goldTitle: this.add.text(0, 0, 'VESSEL A • PURE GOLD', titleStyle).setOrigin(0.5).setDepth(10),
      crownTitle: this.add.text(0, 0, 'VESSEL B • ROYAL CROWN', titleStyle).setOrigin(0.5).setDepth(10),
      goldReadout: this.add.text(0, 0, '150 mL', readoutStyle).setOrigin(0.5).setDepth(10),
      crownReadout: this.add.text(0, 0, '150 mL', readoutStyle).setOrigin(0.5).setDepth(10),
    };

    const goldSprite = this.add.image(0, 0, 'gold_bar').setOrigin(0.5).setInteractive({ cursor: 'pointer' });
    const crownSprite = this.add.image(0, 0, 'crown').setOrigin(0.5).setInteractive({ cursor: 'pointer' });

    this.vessels = [
      {
        id: 'gold',
        label: 'Pure Gold Bar',
        baseMl: 150,
        displacedMl: 52,
        currentMl: 150,
        submerged: false,
        measuredOnce: false,
        x: 0,
        y: 0,
        w: 160,
        h: 220,
        sprite: goldSprite,
        homeY: 0,
        submergedY: 0,
      },
      {
        id: 'crown',
        label: 'Royal Crown',
        baseMl: 150,
        displacedMl: 74,
        currentMl: 150,
        submerged: false,
        measuredOnce: false,
        x: 0,
        y: 0,
        w: 160,
        h: 220,
        sprite: crownSprite,
        homeY: 0,
        submergedY: 0,
      },
    ];

    // Both tap-to-toggle AND vertical drag work naturally!
    for (const v of this.vessels) {
      let dragMoved = false;
      let startY = 0;

      v.sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (ui.isModalOpen()) return;
        dragMoved = false;
        startY = pointer.y;
        this.input.setDraggable(v.sprite, true);
      });

      v.sprite.on('drag', (_pointer: Phaser.Input.Pointer, _dragX: number, dragY: number) => {
        if (ui.isModalOpen()) return;
        if (Math.abs(dragY - startY) > 10) dragMoved = true;
        v.sprite.y = Phaser.Math.Clamp(dragY, v.homeY - 12, v.submergedY + 8);
      });

      v.sprite.on('dragend', () => {
        if (ui.isModalOpen()) return;
        if (dragMoved) {
          const midY = (v.homeY + v.submergedY) * 0.5;
          this.setSubmerged(v, v.sprite.y >= midY);
        } else {
          this.setSubmerged(v, !v.submerged);
        }
      });

      // Fallback tap when pointerup fires without drag
      v.sprite.on('pointerup', () => {
        if (ui.isModalOpen() || dragMoved) return;
        this.setSubmerged(v, !v.submerged);
      });
    }

    this.setupDock();
    this.layout(this.scale.width, this.scale.height);

    const onResize = (size: Phaser.Structs.Size) => this.layout(size.width, size.height);
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.time.delayedCall(220, () => {
      ui.showConceptIfUnseen('buoyancy_displacement');
    });
  }

  private setupDock(): void {
    ui.setDockContent(`
      <div class="dock-prompt" id="ch2-status"><strong>Buoyancy Lab:</strong> Tap or drag BOTH the <strong>Gold Bar</strong> and the <strong>Royal Crown</strong> into the water vessels to measure displacement!</div>
      <div style="display:flex;align-items:center;gap:8px;">
        <button id="ch2-dip-all" class="btn btn-azure btn-compact" type="button">Submerge Both</button>
        <button id="ch2-deduce" class="btn btn-primary btn-compact" type="button">Make Deduction</button>
      </div>
    `);

    const dock = ui.getDockElement();
    dock.querySelector('#ch2-dip-all')?.addEventListener('click', () => {
      if (ui.isModalOpen()) return;
      const anyUp = this.vessels.some((v) => !v.submerged);
      for (const v of this.vessels) {
        this.setSubmerged(v, anyUp);
      }
    });
    dock.querySelector('#ch2-deduce')?.addEventListener('click', () => {
      if (ui.isModalOpen()) return;
      const bothMeasured = this.vessels.every((v) => v.measuredOnce);
      if (!bothMeasured) {
        gameAudio.play('wrong');
        ui.showToast('Submerge BOTH the Pure Gold Bar and the Royal Crown first to compare water levels!', 2600);
        return;
      }
      gameAudio.play('click');
      ui.openBuoyancyDeduction(() => {
        gameState.awardBadge('crown_detective', 150);
      });
    });
  }

  private setSubmerged(v: VesselState, submerged: boolean): void {
    const changed = v.submerged !== submerged;
    v.submerged = submerged;
    if (submerged) {
      v.measuredOnce = true;
    }

    this.tweens.killTweensOf(v.sprite);
    this.tweens.add({
      targets: v.sprite,
      y: submerged ? v.submergedY : v.homeY,
      duration: 360,
      ease: 'Back.easeOut',
    });

    if (changed) {
      gameAudio.play('splash', { volume: submerged ? 0.72 : 0.45, rate: submerged ? 1.0 : 1.25 });
      if (submerged) {
        this.spawnSplash(v.x, v.y + v.h * 0.44);
      }
    }

    this.updateDockStatus();
  }

  private spawnSplash(cx: number, waterY: number): void {
    for (let i = 0; i < 14; i++) {
      this.drops.push({
        x: cx + Phaser.Math.Between(-36, 36),
        y: waterY,
        vx: Phaser.Math.FloatBetween(-95, 95),
        vy: Phaser.Math.FloatBetween(-160, -65),
        r: Phaser.Math.FloatBetween(3, 6),
        life: 0.65,
      });
    }
  }

  private updateDockStatus(): void {
    const statusEl = document.getElementById('ch2-status');
    const dipBtn = document.getElementById('ch2-dip-all') as HTMLButtonElement | null;
    const dedBtn = document.getElementById('ch2-deduce') as HTMLButtonElement | null;
    if (!statusEl || !dipBtn || !dedBtn) return;

    const allDown = this.vessels.every((v) => v.submerged);
    dipBtn.textContent = allDown ? 'Lift Both' : 'Submerge Both';

    const bothMeasured = this.vessels.every((v) => v.measuredOnce);
    if (bothMeasured) {
      statusEl.innerHTML = `<strong>Measured!</strong> Gold: <strong>+52 mL</strong> vs. Crown: <strong>+74 mL</strong>. Tap <strong>Make Deduction</strong> to solve the mystery!`;
      dedBtn.classList.add('btn-olive');
      dedBtn.classList.remove('btn-primary');
    } else {
      const remaining = this.vessels.find((v) => !v.measuredOnce)?.label ?? 'object';
      statusEl.innerHTML = `<strong>Keep Testing:</strong> Now lower the <strong>${remaining}</strong> into its vessel to compare water levels!`;
    }
  }

  private layout(w: number, h: number): void {
    if (!this.bg) return;
    const scale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);

    const isPortrait = h > w * 1.05;
    const topSafe = isPortrait ? 104 : 76;
    const bottomSafe = isPortrait ? 132 : 98;
    const usableH = Math.max(240, h - topSafe - bottomSafe);

    this.labels.balanceBanner
      .setPosition(w * 0.5, topSafe + 16)
      .setFontSize(w < 640 ? 11 : 14);

    const vesselW = Math.min(200, Math.max(122, w * (isPortrait ? 0.38 : 0.22)));
    const vesselH = Math.min(240, Math.max(150, usableH * 0.54));
    const vesselTopY = topSafe + usableH - vesselH - 28;
    const spread = Math.min(w * 0.25, vesselW * 0.85 + 48);

    const xs = [w * 0.5 - spread, w * 0.5 + spread];

    this.vessels.forEach((v, idx) => {
      v.x = xs[idx];
      v.y = vesselTopY;
      v.w = vesselW;
      v.h = vesselH;
      v.homeY = vesselTopY - Math.min(54, usableH * 0.16);
      v.submergedY = vesselTopY + vesselH * 0.68;

      const targetSpriteW = Math.min(vesselW * 0.68, 114);
      const spScale = targetSpriteW / v.sprite.width;
      v.sprite.setScale(spScale);
      v.sprite.setPosition(v.x, v.submerged ? v.submergedY : v.homeY);
      v.sprite.setDepth(5);
    });

    this.labels.goldTitle.setPosition(xs[0], vesselTopY + vesselH + 16).setFontSize(w < 640 ? 13 : 16);
    this.labels.crownTitle.setPosition(xs[1], vesselTopY + vesselH + 16).setFontSize(w < 640 ? 13 : 16);
    this.labels.goldReadout.setPosition(xs[0], vesselTopY + 26).setFontSize(w < 640 ? 14 : 17);
    this.labels.crownReadout.setPosition(xs[1], vesselTopY + 26).setFontSize(w < 640 ? 14 : 17);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;

    for (const v of this.vessels) {
      const targetMl = v.submerged ? v.baseMl + v.displacedMl : v.baseMl;
      v.currentMl = Phaser.Math.Linear(v.currentMl, targetMl, Math.min(1, dt * 8));
    }

    // Update splash droplets
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.vy += 420 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt;
      if (d.life <= 0) this.drops.splice(i, 1);
    }

    this.drawLab();
  }

  private drawLab(): void {
    this.matGfx.clear();
    this.gfx.clear();

    // Subtle warm papyrus stage mat behind vessels and sprites
    if (this.vessels.length === 2) {
      const leftV = this.vessels[0];
      const rightV = this.vessels[1];
      const pad = 28;
      const boxX = leftV.x - leftV.w * 0.5 - pad;
      const boxY = leftV.homeY - 46;
      const boxW = rightV.x + rightV.w * 0.5 + pad - boxX;
      const boxH = leftV.y + leftV.h + 44 - boxY;

      this.matGfx.fillStyle(0xf9f1dd, 0.86);
      this.matGfx.fillRoundedRect(boxX, boxY, boxW, boxH, 16);
      this.matGfx.lineStyle(2.5, 0xa67c47, 0.95);
      this.matGfx.strokeRoundedRect(boxX, boxY, boxW, boxH, 16);
    }

    for (const v of this.vessels) {
      const left = v.x - v.w * 0.5;
      const top = v.y;
      const bot = v.y + v.h;

      // Golden suspension chain from hook above down to object (behind sprite)
      this.matGfx.lineStyle(2.5, 0xb5822a, 0.95);
      this.matGfx.lineBetween(v.x, v.homeY - 36, v.x, v.sprite.y);
      this.matGfx.fillStyle(0xc9922c, 1);
      this.matGfx.fillCircle(v.x, v.homeY - 36, 5);

      // Map 100 mL -> bottom+12% , 250 mL -> top+16%
      const mlToY = (ml: number) => {
        const t = Phaser.Math.Clamp((ml - 100) / 150, 0, 1);
        return Phaser.Math.Linear(bot - 12, top + 28, t);
      };

      const waterTopY = mlToY(v.currentMl);
      const baseLineY = mlToY(v.baseMl);

      // Translucent lapis-azure water body
      this.gfx.fillStyle(0x2884b5, 0.44);
      this.gfx.fillRect(left + 4, waterTopY, v.w - 8, bot - waterTopY - 3);

      // Animated shimmering water surface wave
      this.gfx.lineStyle(3, 0x6fd0ff, 0.95);
      this.gfx.beginPath();
      const segs = 12;
      for (let i = 0; i <= segs; i++) {
        const px = left + 4 + ((v.w - 8) * i) / segs;
        const py = waterTopY + Math.sin(this.elapsed * 4 + i * 0.8 + (v.id === 'crown' ? 2 : 0)) * 2.2;
        if (i === 0) this.gfx.moveTo(px, py);
        else this.gfx.lineTo(px, py);
      }
      this.gfx.strokePath();

      // Dashed baseline reference (150 mL) when displaced
      if (v.currentMl > v.baseMl + 2) {
        this.gfx.lineStyle(1.5, 0xb84b31, 0.85);
        for (let sx = left + 8; sx < left + v.w - 10; sx += 10) {
          this.gfx.lineBetween(sx, baseLineY, sx + 5, baseLineY);
        }
      }

      // Glass cylinder outline & graduation marks (100, 150, 200, 250 mL)
      this.gfx.lineStyle(3.5, 0x5c4936, 0.95);
      this.gfx.strokeRoundedRect(left, top, v.w, v.h, { tl: 4, tr: 4, bl: 12, br: 12 });

      for (const mark of [100, 150, 200, 250]) {
        const my = mlToY(mark);
        this.gfx.lineStyle(mark === 150 ? 2.5 : 1.5, 0x5c4936, 0.75);
        this.gfx.lineBetween(left + 4, my, left + 18, my);
        this.gfx.lineBetween(left + v.w - 18, my, left + v.w - 4, my);
      }

      // Update live mL readout
      const shownMl = Math.round(v.currentMl);
      const diff = shownMl - v.baseMl;
      const readoutText = diff > 0 ? `${shownMl} mL (+${diff})` : `${shownMl} mL`;
      const readoutObj = v.id === 'gold' ? this.labels.goldReadout : this.labels.crownReadout;
      readoutObj.setText(readoutText);
      readoutObj.setColor(diff > 60 ? '#8f3520' : diff > 0 ? '#2f5c1e' : '#184a68');
    }

    // Draw splash droplets
    for (const d of this.drops) {
      this.gfx.fillStyle(0x6fd0ff, Phaser.Math.Clamp(d.life * 1.4, 0, 1));
      this.gfx.fillCircle(d.x, d.y, d.r);
    }
  }
}
