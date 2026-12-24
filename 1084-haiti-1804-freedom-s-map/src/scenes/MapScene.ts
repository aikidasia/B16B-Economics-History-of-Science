import Phaser from 'phaser';
import { FACTION_META, REGIONS, REGION_ORDER } from '../data/historicalData';
import {
  ActionEffectPayload,
  GameEngine,
  HazardPayload,
} from '../systems/gameEngine';
import { RegionId } from '../types';

interface RegionPinVisual {
  id: RegionId;
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Arc;
  basePlate: Phaser.GameObjects.Arc;
  icon: Phaser.GameObjects.Sprite;
  factionBadge: Phaser.GameObjects.Sprite;
  labelBg: Phaser.GameObjects.Rectangle;
  labelText: Phaser.GameObjects.Text;
  statusText: Phaser.GameObjects.Text;
}

export class MapScene extends Phaser.Scene {
  private engine!: GameEngine;
  private mapImage!: Phaser.GameObjects.Image;
  private mapBounds = { x: 0, y: 0, w: 1280, h: 640 };
  private pins = new Map<RegionId, RegionPinVisual>();
  private clouds: Phaser.GameObjects.Ellipse[] = [];
  private shimmerDots: { obj: Phaser.GameObjects.Arc; phase: number; speed: number }[] = [];
  private stormSprite!: Phaser.GameObjects.Sprite;
  private fleetSprite!: Phaser.GameObjects.Sprite;
  private elapsed = 0;

  // Unsubscribe callbacks
  private unsubResize?: () => void;

  constructor() {
    super({ key: 'MapScene' });
  }

  public init(data: { engine: GameEngine }): void {
    this.engine = data.engine;
    this.pins.clear();
    this.clouds = [];
    this.shimmerDots = [];
    this.elapsed = 0;
  }

  public preload(): void {
    if (!this.textures.exists('map_bg')) {
      this.load.image('map_bg', 'assets/backgrounds/saint_domingue_map.png');
    }
    if (!this.textures.exists('fortress_states')) {
      this.load.spritesheet(
        'fortress_states',
        'assets/sprites/fortress_states_4x1.png',
        { frameWidth: 512, frameHeight: 512 }
      );
    }
    if (!this.textures.exists('valley_farm_states')) {
      this.load.spritesheet(
        'valley_farm_states',
        'assets/sprites/valley_farm_states_4x1.png',
        { frameWidth: 256, frameHeight: 256 }
      );
    }
    if (!this.textures.exists('port_harbor')) {
      this.load.image('port_harbor', 'assets/sprites/port_harbor.png');
    }
    if (!this.textures.exists('diplomatic_badges')) {
      this.load.spritesheet(
        'diplomatic_badges',
        'assets/sprites/diplomatic_badges_4x1.png',
        { frameWidth: 256, frameHeight: 256 }
      );
    }
    if (!this.textures.exists('storm_and_fleet')) {
      this.load.spritesheet(
        'storm_and_fleet',
        'assets/sprites/storm_and_fleet_2x1.png',
        { frameWidth: 256, frameHeight: 256 }
      );
    }
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#0f3a54');

    // Main archipelago cartographic backdrop
    this.mapImage = this.add.image(0, 0, 'map_bg').setOrigin(0.5, 0.5).setDepth(1);

    // Subtle animated ocean shimmer sparkles
    for (let i = 0; i < 18; i++) {
      const dot = this.add
        .circle(0, 0, 2.5 + (i % 3), 0xdff8ff, 0.32)
        .setDepth(2);
      this.shimmerDots.push({
        obj: dot,
        phase: i * 0.7,
        speed: 1.2 + (i % 4) * 0.35,
      });
    }

    // Soft drifting tropical clouds
    for (let i = 0; i < 5; i++) {
      const cloud = this.add
        .ellipse(
          (i * 310) % 1400,
          120 + i * 95,
          150 + (i % 3) * 45,
          44 + (i % 2) * 16,
          0xffffff,
          0.14
        )
        .setDepth(6);
      this.clouds.push(cloud);
    }

    // Create interactive region pins
    for (const id of REGION_ORDER) {
      this.createRegionPin(id);
    }

    // Hazard sprites (hidden until storms or invasions trigger)
    this.stormSprite = this.add
      .sprite(0, 0, 'storm_and_fleet', 0)
      .setDepth(18)
      .setVisible(false);

    this.fleetSprite = this.add
      .sprite(0, 0, 'storm_and_fleet', 1)
      .setDepth(18)
      .setVisible(false);

    // Bind game engine events
    const onStateChange = () => this.syncPinsFromState();
    const onActionEffect = (payload: ActionEffectPayload) =>
      this.playActionFeedback(payload);
    const onHazard = (payload: HazardPayload) => this.playHazardVfx(payload);

    this.engine.on('state-change', onStateChange);
    this.engine.on('action-effect', onActionEffect);
    this.engine.on('hazard', onHazard);

    // Responsive layout
    const onResize = () => this.updateLayout();
    this.scale.on('resize', onResize);
    this.unsubResize = () => {
      this.scale.off('resize', onResize);
      this.engine.off('state-change', onStateChange);
      this.engine.off('action-effect', onActionEffect);
      this.engine.off('hazard', onHazard);
    };

    this.events.once('shutdown', () => {
      this.unsubResize?.();
    });

    this.updateLayout();
    this.syncPinsFromState();
  }

  private createRegionPin(id: RegionId): void {
    const cfg = REGIONS[id];
    const container = this.add.container(0, 0).setDepth(10);

    const ring = this.add.circle(0, 0, 44, 0xf2c96d, 0.22);
    ring.setStrokeStyle(3, 0xf7d57c, 0.95);

    const basePlate = this.add.circle(0, 4, 34, 0x102a40, 0.72);
    basePlate.setStrokeStyle(2.5, 0xd8a84d, 0.95);

    let textureKey = 'port_harbor';
    let frameIndex = 0;
    let iconScale = 0.28;

    if (cfg.primaryType === 'fortress') {
      textureKey = 'fortress_states';
      frameIndex = 0;
      iconScale = 0.16;
    } else if (cfg.primaryType === 'valley' || cfg.primaryType === 'coast') {
      textureKey = 'valley_farm_states';
      frameIndex = 0;
      iconScale = 0.29;
    } else if (cfg.primaryType === 'plain') {
      textureKey = 'valley_farm_states';
      frameIndex = 1;
      iconScale = 0.28;
    }

    const icon = this.add.sprite(0, -2, textureKey, frameIndex).setScale(iconScale);

    const factionBadge = this.add
      .sprite(26, -24, 'diplomatic_badges', 3)
      .setScale(0.12);

    const labelBg = this.add
      .rectangle(0, 38, 126, 22, 0xf7eed6, 0.94)
      .setStrokeStyle(1.5, 0x9c7538, 1);

    const labelText = this.add
      .text(0, 38, cfg.name, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#182232',
      })
      .setOrigin(0.5, 0.5);

    // Resize label backing to fit text cleanly
    labelBg.setSize(Math.max(112, labelText.width + 16), 22);

    const statusText = this.add
      .text(0, 56, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fff7e0',
        backgroundColor: '#163754',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0.5);

    container.add([ring, basePlate, icon, factionBadge, labelBg, labelText, statusText]);

    // Make hit area generous for touch & mouse
    const hitCircle = new Phaser.Geom.Circle(0, 6, 48);
    container.setInteractive(hitCircle, Phaser.Geom.Circle.Contains);
    if (container.input) {
      container.input.cursor = 'pointer';
    }

    container.on('pointerdown', () => {
      this.engine.selectRegion(id);
      this.tweens.add({
        targets: container,
        scaleX: container.scaleX * 1.1,
        scaleY: container.scaleY * 1.1,
        duration: 90,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    });

    this.pins.set(id, {
      id,
      container,
      ring,
      basePlate,
      icon,
      factionBadge,
      labelBg,
      labelText,
      statusText,
    });
  }

  public updateLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w <= 0 || h <= 0) return;

    // Reserve visual breathing room for top HUD and bottom action panel
    const isPortrait = h > w;
    const mapAspect = 2048 / 1024; // 2:1

    // Cover viewport while keeping the island centered in the safe play area
    let drawW = w;
    let drawH = w / mapAspect;
    if (drawH < h) {
      drawH = h;
      drawW = h * mapAspect;
    }

    // On portrait phones, zoom slightly to frame Saint-Domingue's 5 regions cleanly
    const centerY = isPortrait ? h * 0.46 : h * 0.49;
    const centerX = isPortrait ? w * 0.42 : w * 0.5;

    this.mapImage.setPosition(centerX, centerY);
    this.mapImage.setDisplaySize(drawW, drawH);

    this.mapBounds = {
      x: centerX - drawW / 2,
      y: centerY - drawH / 2,
      w: drawW,
      h: drawH,
    };

    // Scale pins cleanly for desktop vs compact mobile
    const pinScale = Math.max(0.72, Math.min(1.08, Math.min(w / 1100, h / 650)));

    for (const [id, pin] of this.pins) {
      const cfg = REGIONS[id];
      const px = this.mapBounds.x + cfg.mapU * this.mapBounds.w;
      const py = this.mapBounds.y + cfg.mapV * this.mapBounds.h;
      pin.container.setPosition(px, py);
      pin.container.setScale(pinScale);
    }

    // Reposition ocean shimmer dots in the western sea
    this.shimmerDots.forEach((d, idx) => {
      const u = 0.06 + ((idx * 0.047) % 0.38);
      const v = 0.14 + ((idx * 0.083) % 0.72);
      d.obj.setPosition(
        this.mapBounds.x + u * this.mapBounds.w,
        this.mapBounds.y + v * this.mapBounds.h
      );
    });
  }

  public syncPinsFromState(): void {
    const state = this.engine.state;

    for (const [id, pin] of this.pins) {
      const reg = state.regions[id];
      const cfg = REGIONS[id];
      const selected = state.selectedRegion === id;

      // Update icon sprite state
      if (cfg.primaryType === 'fortress') {
        const frame = Math.min(2, Math.max(0, reg.fortressLevel - 1));
        pin.icon.setTexture('fortress_states', frame);
        pin.icon.setScale(0.19);
      } else if (cfg.primaryType === 'valley' || cfg.primaryType === 'coast') {
        const frame = reg.cropsDiversified ? 2 : reg.farmLevel >= 1 ? 1 : 0;
        pin.icon.setTexture('valley_farm_states', frame);
        pin.icon.setScale(0.29);
      } else if (cfg.primaryType === 'port') {
        pin.icon.setTexture('port_harbor');
        pin.icon.setScale(0.29);
      } else {
        pin.icon.setTexture('valley_farm_states', reg.cropsDiversified ? 2 : 1);
        pin.icon.setScale(0.28);
      }

      // Diplomatic control medallion
      const factionFrame = FACTION_META[reg.control]?.frameIndex ?? 3;
      pin.factionBadge.setFrame(factionFrame);

      // Selection highlight ring
      pin.ring.setVisible(selected);
      if (selected) {
        pin.basePlate.setStrokeStyle(3.5, 0xf7d57c, 1);
        pin.container.setDepth(14);
      } else {
        pin.basePlate.setStrokeStyle(2, 0xb98d44, 0.85);
        pin.container.setDepth(10);
      }

      // Compact status badge underneath
      const parts: string[] = [];
      if (reg.fortressLevel > 0) parts.push(`Fort Lv.${reg.fortressLevel}`);
      if (reg.cropsDiversified) parts.push('Diversified');
      else if (reg.farmLevel > 0) parts.push(`Farm Lv.${reg.farmLevel}`);
      if (reg.portDefended) parts.push('Port Guard');
      if (reg.stormDamaged) parts.push('Storm Hit');

      if (parts.length > 0) {
        pin.statusText.setText(parts.slice(0, 2).join(' · '));
        pin.statusText.setVisible(true);
      } else {
        pin.statusText.setVisible(false);
      }
    }
  }

  private playActionFeedback(payload: ActionEffectPayload): void {
    const pin = this.pins.get(payload.regionId);
    if (!pin) return;

    const x = pin.container.x;
    const y = pin.container.y - 34;

    // Expanding brass ripple ring
    const ripple = this.add.circle(x, pin.container.y, 26, 0xf7d57c, 0.35).setDepth(16);
    ripple.setStrokeStyle(3, 0xfff0b8, 0.95);
    this.tweens.add({
      targets: ripple,
      scale: 2.3,
      alpha: 0,
      duration: 520,
      ease: 'Cubic.easeOut',
      onComplete: () => ripple.destroy(),
    });

    // Floating feedback text
    const txt = this.add
      .text(x, y, payload.floatingText, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fffdf5',
        backgroundColor: payload.color,
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(22);

    this.tweens.add({
      targets: txt,
      y: y - 48,
      alpha: 0,
      duration: 1150,
      ease: 'Quad.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private playHazardVfx(payload: HazardPayload): void {
    const targetId = payload.targetRegions[0] ?? 'port_cities';
    const pin = this.pins.get(targetId);
    if (!pin) return;

    if (payload.type === 'storm') {
      const startX = this.mapBounds.x + 0.14 * this.mapBounds.w;
      const startY = this.mapBounds.y + 0.8 * this.mapBounds.h;
      this.stormSprite
        .setPosition(startX, startY)
        .setScale(0.42)
        .setAlpha(0.95)
        .setVisible(true);

      this.tweens.add({
        targets: this.stormSprite,
        x: pin.container.x + 60,
        y: pin.container.y - 40,
        angle: 360,
        alpha: 0,
        duration: 1600,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          this.stormSprite.setVisible(false);
          this.stormSprite.setAngle(0);
        },
      });
    } else {
      const startX = this.mapBounds.x + 0.16 * this.mapBounds.w;
      const startY = this.mapBounds.y + 0.34 * this.mapBounds.h;
      this.fleetSprite
        .setPosition(startX, startY)
        .setScale(0.38)
        .setAlpha(1)
        .setVisible(true);

      this.tweens.add({
        targets: this.fleetSprite,
        x: pin.container.x - 45,
        y: pin.container.y,
        duration: 950,
        ease: 'Quad.easeOut',
        onComplete: () => {
          // Shake camera gently on cannon clash
          this.cameras.main.shake(220, 0.004);
          this.tweens.add({
            targets: this.fleetSprite,
            alpha: 0,
            x: startX,
            duration: 750,
            delay: 300,
            onComplete: () => this.fleetSprite.setVisible(false),
          });
        },
      });
    }
  }

  public update(_time: number, delta: number): void {
    if (this.engine.isPaused()) return;
    const dt = delta / 1000;
    this.elapsed += dt;

    // Pulse selected region ring
    const selectedPin = this.pins.get(this.engine.state.selectedRegion);
    if (selectedPin) {
      const pulse = 1 + Math.sin(this.elapsed * 4.2) * 0.08;
      selectedPin.ring.setScale(pulse);
    }

    // Drift tropical clouds softly
    const w = this.scale.width;
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.x += (10 + i * 3) * dt;
      if (c.x - c.width > w + 60) {
        c.x = -c.width;
      }
    }

    // Shimmer ocean sparkles
    for (const d of this.shimmerDots) {
      d.obj.alpha = 0.14 + 0.24 * Math.abs(Math.sin(this.elapsed * d.speed + d.phase));
    }
  }
}
