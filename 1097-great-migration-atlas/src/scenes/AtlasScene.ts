import Phaser from 'phaser';
import { CITIES, RAIL_CORRIDORS, getCityById } from '../data/historicalData';
import type { GameStateManager } from '../state/gameState';
import type { GameSnapshot, RailCorridor, TurnReport } from '../types';

interface MapRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ActiveTrainAnim {
  sprite: Phaser.GameObjects.Image;
  curve: Phaser.Curves.QuadraticBezier;
  t: number;
  speed: number;
  looping: boolean;
  sparkTimer: number;
}

interface CityVisual {
  cityId: string;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  labelBg: Phaser.GameObjects.Rectangle;
  labelText: Phaser.GameObjects.Text;
  statusText: Phaser.GameObjects.Text;
  ringGfx: Phaser.GameObjects.Graphics;
  starText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
}

export class AtlasScene extends Phaser.Scene {
  private gsm!: GameStateManager;
  private mapBg!: Phaser.GameObjects.Image;
  private compass!: Phaser.GameObjects.Image;
  private railGfx!: Phaser.GameObjects.Graphics;
  private pulseGfx!: Phaser.GameObjects.Graphics;
  private cityVisuals = new Map<string, CityVisual>();
  private trainAnims: ActiveTrainAnim[] = [];
  private ambientTrains: ActiveTrainAnim[] = [];
  private sparks: Array<{
    gfx: Phaser.GameObjects.Arc;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
  }> = [];
  private mapRect: MapRect = { x: 0, y: 0, w: 1280, h: 720 };
  private elapsed = 0;

  private boundOnStateChanged?: (snap: GameSnapshot) => void;
  private boundOnDispatchStarted?: (report: TurnReport) => void;
  private boundOnResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'AtlasScene' });
  }

  public setGameStateManager(gsm: GameStateManager): void {
    this.gsm = gsm;
  }

  public preload(): void {
    this.load.image('atlas_map', 'assets/backgrounds/atlas_map.png');
    this.load.image('compass_rose', 'assets/sprites/compass_rose.png');
    this.load.image('steam_train', 'assets/sprites/steam_train.png');
    this.load.image('printing_press', 'assets/sprites/printing_press.png');
    this.load.image('city_hub_north', 'assets/sprites/city_hub_north.png');
    this.load.image('city_hub_south', 'assets/sprites/city_hub_south.png');
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#0B1528');
    this.trainAnims = [];
    this.ambientTrains = [];
    this.sparks = [];
    this.cityVisuals.clear();

    // Background map
    this.mapBg = this.add.image(0, 0, 'atlas_map').setOrigin(0.5, 0.5).setDepth(0);

    // Ornate compass rose
    this.compass = this.add
      .image(0, 0, 'compass_rose')
      .setOrigin(0.5, 0.5)
      .setAlpha(0.86)
      .setDepth(2);

    // Rail lines & pulsing selection graphics
    this.railGfx = this.add.graphics().setDepth(4);
    this.pulseGfx = this.add.graphics().setDepth(5);

    // Create interactive city hub markers
    for (const city of CITIES) {
      const container = this.add.container(0, 0).setDepth(10);
      const texKey = city.kind === 'origin' ? 'city_hub_south' : 'city_hub_north';
      const sprite = this.add.image(0, 0, texKey).setOrigin(0.5, 0.5);
      const ringGfx = this.add.graphics();

      const labelBg = this.add
        .rectangle(0, 32, 118, 22, 0x0b1528, 0.9)
        .setStrokeStyle(1, 0xd4af37, 0.9)
        .setOrigin(0.5, 0.5);

      const labelText = this.add
        .text(0, 32, city.shortName, {
          fontFamily: 'AtlasSerif, Georgia, serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#F7F1E3',
        })
        .setOrigin(0.5, 0.5);

      const statusText = this.add
        .text(0, -32, '', {
          fontFamily: 'AtlasSerif, Georgia, serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#F2C94C',
          backgroundColor: 'rgba(11,21,40,0.88)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      const starText = this.add
        .text(20, -20, '★', {
          fontFamily: 'AtlasSerif, Georgia, serif',
          fontSize: '18px',
          color: '#F2C94C',
          stroke: '#0B1528',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      // Generous 68x68 hit area for comfortable mobile tapping
      const hitZone = this.add
        .zone(0, 0, 68, 68)
        .setOrigin(0.5, 0.5)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerdown', () => {
        this.handleCityClick(city.id);
      });

      container.add([ringGfx, sprite, labelBg, labelText, statusText, starText, hitZone]);

      this.cityVisuals.set(city.id, {
        cityId: city.id,
        container,
        sprite,
        labelBg,
        labelText,
        statusText,
        ringGfx,
        starText,
        hitZone,
      });
    }

    // Also allow clicking near rail corridors on the map background
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.gsm) return;
      const snap = this.gsm.getSnapshot();
      if (snap.screen !== 'playing') return;
      // Check if click was close to any unlocked corridor curve
      let bestId: string | null = null;
      let bestDist = 36;
      for (const def of RAIL_CORRIDORS) {
        if (!snap.corridors[def.id]?.unlocked) continue;
        const curve = this.buildCorridorCurve(def);
        for (let i = 0; i <= 16; i++) {
          const pt = curve.getPoint(i / 16);
          const d = Phaser.Math.Distance.Between(pointer.x, pointer.y, pt.x, pt.y);
          if (d < bestDist) {
            bestDist = d;
            bestId = def.id;
          }
        }
      }
      if (bestId) {
        this.gsm.selectCorridor(bestId);
      }
    });

    this.layoutMap(this.scale.width, this.scale.height);
    this.spawnAmbientTrains();
    this.refreshVisuals();

    // Subscribe to GameStateManager & Resize
    this.boundOnStateChanged = () => this.refreshVisuals();
    this.boundOnDispatchStarted = (report) => this.playDispatchAnimation(report);
    this.boundOnResize = (gameSize) => {
      this.layoutMap(gameSize.width, gameSize.height);
      this.refreshVisuals();
    };

    if (this.gsm) {
      this.gsm.on('stateChanged', this.boundOnStateChanged);
      this.gsm.on('dispatchStarted', this.boundOnDispatchStarted);
    }
    this.scale.on('resize', this.boundOnResize);

    this.events.once('shutdown', () => {
      if (this.gsm && this.boundOnStateChanged) {
        this.gsm.off('stateChanged', this.boundOnStateChanged);
      }
      if (this.gsm && this.boundOnDispatchStarted) {
        this.gsm.off('dispatchStarted', this.boundOnDispatchStarted);
      }
      if (this.boundOnResize) {
        this.scale.off('resize', this.boundOnResize);
      }
    });
  }

  private handleCityClick(cityId: string): void {
    if (!this.gsm) return;
    const snap = this.gsm.getSnapshot();
    if (snap.screen !== 'playing') return;

    // Match destination city first, else first unlocked corridor originating from this hub
    const destMatch = RAIL_CORRIDORS.find(
      (c) => c.toCityId === cityId && snap.corridors[c.id]?.unlocked
    );
    if (destMatch) {
      this.gsm.selectCorridor(destMatch.id);
      return;
    }
    const originMatch = RAIL_CORRIDORS.find(
      (c) => c.fromCityId === cityId && snap.corridors[c.id]?.unlocked
    );
    if (originMatch) {
      this.gsm.selectCorridor(originMatch.id);
    }
  }

  private mapToScreen(u: number, v: number): { x: number; y: number } {
    return {
      x: this.mapRect.x + u * this.mapRect.w,
      y: this.mapRect.y + v * this.mapRect.h,
    };
  }

  private buildCorridorCurve(def: RailCorridor): Phaser.Curves.QuadraticBezier {
    const from = getCityById(def.fromCityId);
    const to = getCityById(def.toCityId);
    const p0 = this.mapToScreen(from.u, from.v);
    const p2 = this.mapToScreen(to.u, to.v);
    const midU = (from.u + to.u) * 0.5 + def.curveOffsetU;
    const midV = (from.v + to.v) * 0.5 + def.curveOffsetV;
    const p1 = this.mapToScreen(midU, midV);
    return new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(p0.x, p0.y),
      new Phaser.Math.Vector2(p1.x, p1.y),
      new Phaser.Math.Vector2(p2.x, p2.y)
    );
  }

  private layoutMap(viewW: number, viewH: number): void {
    const texW = 2048;
    const texH = 1024;
    const aspect = texW / texH;

    // Reserve gentle breathing room for top HUD and bottom dispatch dock
    const isPortrait = viewH > viewW;
    const isShortLandscape = viewH < 450;
    const topPad = isShortLandscape ? 42 : isPortrait ? 100 : 62;
    const bottomPad = isShortLandscape ? 115 : isPortrait ? 215 : 155;
    const availH = Math.max(180, viewH - topPad - bottomPad);
    const availW = Math.max(280, viewW - 16);

    // Compute map display rect so the US landmass fits comfortably with full-bleed coverage
    let w: number;
    let h: number;
    if (isPortrait) {
      w = Math.max(availW * 1.32, availH * aspect * 0.9, viewH * aspect * 0.72);
      h = w / aspect;
    } else {
      const coverScale = Math.max(viewW / texW, viewH / texH);
      const fitScale = Math.min((availW * 1.15) / texW, (availH * 1.32) / texH);
      const scale = Math.max(fitScale, coverScale * 1.02);
      w = texW * scale;
      h = texH * scale;
    }

    // Center the continental US (center around u=0.52, v=0.54) in the playable vertical band
    const playCenterX = viewW * 0.5;
    const playCenterY = topPad + availH * 0.52;
    const mapCenterX = playCenterX + (0.5 - 0.52) * w;
    const mapCenterY = Phaser.Math.Clamp(
      playCenterY + (0.5 - 0.54) * h,
      viewH - h * 0.5,
      h * 0.5
    );

    this.mapRect = {
      x: mapCenterX - w * 0.5,
      y: mapCenterY - h * 0.5,
      w,
      h,
    };

    this.mapBg.setPosition(mapCenterX, mapCenterY).setDisplaySize(w, h);

    // Place compass rose in lower-left ocean area
    const compPos = this.mapToScreen(0.11, 0.78);
    const compSize = Phaser.Math.Clamp(Math.min(viewW, viewH) * 0.13, 52, 96);
    this.compass
      .setPosition(
        Phaser.Math.Clamp(compPos.x, 42, viewW - 42),
        Phaser.Math.Clamp(compPos.y, topPad + 36, viewH - bottomPad - 36)
      )
      .setDisplaySize(compSize, compSize);

    // Position all city hubs
    const hubSize = Phaser.Math.Clamp(Math.min(viewW, viewH) * 0.072, 34, 52);
    for (const city of CITIES) {
      const vis = this.cityVisuals.get(city.id);
      if (!vis) continue;
      const pos = this.mapToScreen(city.u, city.v);
      vis.container.setPosition(pos.x, pos.y);
      vis.sprite.setDisplaySize(hubSize, hubSize);

      // Keep statusText cleanly above hub, and place labelBg/labelText clear of statusText & neighbors
      let labelOffsetX = 0;
      let labelOffsetY = hubSize * 0.74;
      if (city.id === 'chicago') {
        labelOffsetX = -(hubSize * 0.55 + 36);
        labelOffsetY = 2;
      } else if (city.id === 'detroit') {
        labelOffsetX = hubSize * 0.55 + 34;
        labelOffsetY = -6;
      } else if (city.id === 'mississippi_delta') {
        labelOffsetX = -(hubSize * 0.55 + 56);
        labelOffsetY = 0;
      } else if (city.id === 'new_orleans') {
        labelOffsetX = 0;
        labelOffsetY = hubSize * 0.76;
      } else if (city.id === 'atlanta') {
        labelOffsetX = hubSize * 0.55 + 34;
        labelOffsetY = 6;
      }

      vis.labelText.setPosition(labelOffsetX, labelOffsetY);
      const labelW = Math.max(70, vis.labelText.width + 14);
      vis.labelBg.setPosition(labelOffsetX, labelOffsetY).setSize(labelW, 20);
      vis.statusText.setPosition(0, -hubSize * 0.8);
      vis.starText.setPosition(hubSize * 0.42, -hubSize * 0.42);
    }

    // Update ambient train curves if any
    for (let i = 0; i < this.ambientTrains.length; i++) {
      const def = RAIL_CORRIDORS[i % RAIL_CORRIDORS.length];
      this.ambientTrains[i].curve = this.buildCorridorCurve(def);
    }
  }

  private spawnAmbientTrains(): void {
    // Clear existing
    for (const t of this.ambientTrains) {
      t.sprite.destroy();
    }
    this.ambientTrains = [];

    // Two gentle golden trains gliding on the live background map
    for (let i = 0; i < 2; i++) {
      const def = RAIL_CORRIDORS[i];
      const curve = this.buildCorridorCurve(def);
      const sp = this.add
        .image(0, 0, 'steam_train')
        .setOrigin(0.5, 0.5)
        .setDisplaySize(54, 14)
        .setDepth(8)
        .setAlpha(0.88);
      this.ambientTrains.push({
        sprite: sp,
        curve,
        t: i * 0.5,
        speed: 0.14 + i * 0.03,
        looping: true,
        sparkTimer: 0,
      });
    }
  }

  private refreshVisuals(): void {
    if (!this.gsm || !this.railGfx) return;
    const snap = this.gsm.getSnapshot();

    // Show ambient trains on Title Screen, hide during active dispatch
    const showAmbient = snap.screen === 'title';
    for (const t of this.ambientTrains) {
      t.sprite.setVisible(showAmbient);
    }

    // Draw rail corridors
    this.railGfx.clear();
    for (const def of RAIL_CORRIDORS) {
      const cp = snap.corridors[def.id];
      const curve = this.buildCorridorCurve(def);
      const isSelected = snap.selectedCorridorId === def.id;
      const hasAlloc = cp.allocatedTrains > 0 || cp.allocatedInk > 0;

      if (!cp.unlocked) {
        // Dashed locked route
        this.railGfx.lineStyle(2, 0xd4af37, 0.22);
        const pts = curve.getPoints(24);
        for (let i = 0; i < pts.length - 1; i += 2) {
          this.railGfx.lineBetween(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
        }
        continue;
      }

      // Outer glow
      if (isSelected || hasAlloc || cp.branchEstablished) {
        const glowColor = cp.branchEstablished
          ? 0x4fd1c5
          : isSelected
            ? 0xf2c94c
            : 0xd4af37;
        this.railGfx.lineStyle(isSelected ? 10 : 7, glowColor, isSelected ? 0.34 : 0.22);
        curve.draw(this.railGfx, 32);
      }

      // Core rail line
      const lineColor = cp.branchEstablished
        ? 0x4fd1c5
        : isSelected
          ? 0xf2c94c
          : hasAlloc
            ? 0xf2c94c
            : 0xd4af37;
      this.railGfx.lineStyle(isSelected ? 4 : 3, lineColor, isSelected ? 1 : 0.85);
      curve.draw(this.railGfx, 32);

      // Subtle railroad cross-ties along the route
      const pts = curve.getPoints(18);
      this.railGfx.lineStyle(1.5, 0x0b1528, 0.55);
      for (let i = 1; i < pts.length - 1; i++) {
        const tan = curve.getTangent(i / 18);
        const nx = -tan.y * 4;
        const ny = tan.x * 4;
        this.railGfx.lineBetween(
          pts[i].x - nx,
          pts[i].y - ny,
          pts[i].x + nx,
          pts[i].y + ny
        );
      }
    }

    // Update city hub visuals & circular milestone progress rings
    for (const city of CITIES) {
      const vis = this.cityVisuals.get(city.id);
      if (!vis) continue;
      vis.ringGfx.clear();

      if (city.kind === 'origin') {
        vis.sprite.setAlpha(0.95);
        vis.statusText.setVisible(false);
        vis.starText.setVisible(false);
        continue;
      }

      const corridorDef = RAIL_CORRIDORS.find((c) => c.toCityId === city.id);
      if (!corridorDef) continue;
      const cp = snap.corridors[corridorDef.id];
      const goal = city.milestoneGoal ?? 100;
      const ratio = Phaser.Math.Clamp(cp.progress / goal, 0, 1);
      const r = vis.sprite.displayWidth * 0.58;

      if (!cp.unlocked) {
        vis.sprite.setAlpha(0.42);
        vis.labelText.setColor('#8C9BB2');
        vis.statusText.setText('Locked').setColor('#B7C5DB').setVisible(true);
        vis.starText.setVisible(false);
      } else {
        vis.sprite.setAlpha(1);
        vis.labelText.setColor('#F7F1E3');

        // Background track ring
        vis.ringGfx.lineStyle(4, 0x0b1528, 0.85);
        vis.ringGfx.strokeCircle(0, 0, r);

        // Progress arc
        if (ratio > 0) {
          vis.ringGfx.lineStyle(4, cp.branchEstablished ? 0x4fd1c5 : 0xf2c94c, 1);
          vis.ringGfx.beginPath();
          vis.ringGfx.arc(
            0,
            0,
            r,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * ratio,
            false
          );
          vis.ringGfx.strokePath();
        }

        vis.starText.setVisible(cp.branchEstablished);

        if (cp.branchEstablished) {
          vis.statusText
            .setText('Branch Active')
            .setColor('#4FD1C5')
            .setVisible(true);
        } else if (cp.allocatedTrains > 0 || cp.allocatedInk > 0) {
          vis.statusText
            .setText(`🚂${cp.allocatedTrains} 🖋${cp.allocatedInk}`)
            .setColor('#F2C94C')
            .setVisible(true);
        } else if (snap.screen === 'playing') {
          vis.statusText
            .setText(`${Math.round(ratio * 100)}%`)
            .setColor('#F7F1E3')
            .setVisible(true);
        } else {
          vis.statusText.setVisible(false);
        }
      }
    }
  }

  private playDispatchAnimation(report: TurnReport): void {
    // Spawn moving trains along every corridor that had trains or ink dispatched
    for (const outcome of report.outcomes) {
      const def = RAIL_CORRIDORS.find((c) => c.id === outcome.corridorId);
      if (!def) continue;
      const curve = this.buildCorridorCurve(def);

      if (outcome.trainsSent > 0 || outcome.inkSent > 0) {
        const sp = this.add
          .image(0, 0, outcome.trainsSent > 0 ? 'steam_train' : 'printing_press')
          .setOrigin(0.5, 0.5)
          .setDepth(14);
        if (outcome.trainsSent > 0) {
          sp.setDisplaySize(58, 15);
        } else {
          sp.setDisplaySize(28, 28);
        }
        this.trainAnims.push({
          sprite: sp,
          curve,
          t: 0,
          speed: 0.85,
          looping: false,
          sparkTimer: 0,
        });
      }

      // Floating world-space feedback at destination city
      const destCity = getCityById(def.toCityId);
      const destPos = this.mapToScreen(destCity.u, destCity.v);

      if (outcome.branchJustEstablished) {
        this.spawnFloatingText(destPos.x, destPos.y - 42, '★ Branch Established!', '#4FD1C5');
      } else if (outcome.mutualAidHelped) {
        this.spawnFloatingText(
          destPos.x,
          destPos.y - 40,
          `Mutual Aid +${outcome.mutualAidBonus}`,
          '#F2C94C'
        );
      } else if (outcome.progressAdded > 0) {
        this.spawnFloatingText(
          destPos.x,
          destPos.y - 36,
          `+${outcome.progressAdded} Progress`,
          '#F7F1E3'
        );
      }
    }
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const txt = this.add
      .text(x, y, message, {
        fontFamily: 'AtlasSerif, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        backgroundColor: 'rgba(11,21,40,0.92)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20);

    this.tweens.add({
      targets: txt,
      y: y - 34,
      alpha: 0,
      duration: 1500,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private spawnSpark(x: number, y: number, color = 0xf2c94c): void {
    if (this.sparks.length > 48) return;
    const gfx = this.add
      .circle(x, y, Phaser.Math.FloatBetween(1.8, 3.4), color, 0.9)
      .setDepth(7);
    this.sparks.push({
      gfx,
      vx: Phaser.Math.FloatBetween(-14, 14),
      vy: Phaser.Math.FloatBetween(-18, -4),
      life: 0.45,
      maxLife: 0.45,
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    if (this.gsm) {
      this.gsm.step(dt);
    }

    // Gentle compass rotation
    if (this.compass) {
      this.compass.setRotation(Math.sin(this.elapsed * 0.4) * 0.08);
    }

    // Pulse ring around selected city or Tutorial Step 1 target (Chicago)
    this.pulseGfx.clear();
    if (this.gsm) {
      const snap = this.gsm.getSnapshot();
      if (snap.screen === 'playing') {
        let targetCityId: string | null = null;
        if (snap.tutorialStep === 'select_corridor') {
          targetCityId = 'chicago';
        } else if (snap.selectedCorridorId) {
          const def = RAIL_CORRIDORS.find((c) => c.id === snap.selectedCorridorId);
          targetCityId = def ? def.toCityId : null;
        }
        if (targetCityId) {
          const vis = this.cityVisuals.get(targetCityId);
          if (vis) {
            const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 5.2);
            const radius = vis.sprite.displayWidth * (0.64 + pulse * 0.22);
            this.pulseGfx.lineStyle(3, 0xf2c94c, 0.85 - pulse * 0.45);
            this.pulseGfx.strokeCircle(vis.container.x, vis.container.y, radius);
          }
        }
      }
    }

    // Update ambient trains
    for (const anim of this.ambientTrains) {
      if (!anim.sprite.visible) continue;
      this.stepTrainAnim(anim, dt);
    }

    // Update active dispatch trains
    for (let i = this.trainAnims.length - 1; i >= 0; i--) {
      const anim = this.trainAnims[i];
      const done = this.stepTrainAnim(anim, dt);
      if (done) {
        anim.sprite.destroy();
        this.trainAnims.splice(i, 1);
      }
    }

    // Update golden steam sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        s.gfx.destroy();
        this.sparks.splice(i, 1);
        continue;
      }
      s.gfx.x += s.vx * dt;
      s.gfx.y += s.vy * dt;
      s.gfx.setAlpha(s.life / s.maxLife);
    }
  }

  private stepTrainAnim(anim: ActiveTrainAnim, dt: number): boolean {
    anim.t += anim.speed * dt;
    if (anim.t >= 1) {
      if (anim.looping) {
        anim.t = anim.t % 1;
      } else {
        return true;
      }
    }
    const pt = anim.curve.getPoint(anim.t);
    const tan = anim.curve.getTangent(anim.t);
    anim.sprite.setPosition(pt.x, pt.y);

    // Orient locomotive along route without turning upside down
    if (anim.sprite.texture.key === 'steam_train') {
      const angle = Math.atan2(tan.y, tan.x);
      if (tan.x < 0) {
        anim.sprite.setFlipX(true);
        anim.sprite.setRotation(angle - Math.PI);
      } else {
        anim.sprite.setFlipX(false);
        anim.sprite.setRotation(angle);
      }
    }

    anim.sparkTimer += dt;
    if (anim.sparkTimer > 0.08) {
      anim.sparkTimer = 0;
      this.spawnSpark(pt.x, pt.y, 0xf2c94c);
    }
    return false;
  }
}
