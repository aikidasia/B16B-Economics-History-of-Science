import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundController {
  private mgr: AudioManager;
  private loaded = false;
  private unlocked = false;
  private bgmStarted = false;
  private heartbeatCooldown = 0;
  private footstepCooldown = 0;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.72,
      muteStorageKey: 'lanterns_of_freedom_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_starlight.mp3',
      footstep: 'assets/audio/sfx_footstep.wav',
      lantern: 'assets/audio/sfx_lantern.wav',
      heartbeat: 'assets/audio/sfx_heartbeat.wav',
      map: 'assets/audio/sfx_map.wav',
      pass: 'assets/audio/sfx_pass.wav',
      chime: 'assets/audio/sfx_chime.wav',
      alert: 'assets/audio/sfx_alert.wav',
      victory: 'assets/audio/sfx_victory.wav',
    });
    if (this.unlocked && !this.bgmStarted) {
      this.startBgm();
    }
  }

  unlock(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      this.mgr.unlock();
    }
    if (!this.bgmStarted) {
      this.startBgm();
    }
  }

  startBgm(): void {
    if (this.bgmStarted) return;
    this.bgmStarted = true;
    this.mgr.playBgm('bgm', { loop: true, volume: 0.9, fadeMs: 900 });
  }

  toggleMute(): boolean {
    this.unlock();
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  playSfx(
    key: 'footstep' | 'lantern' | 'heartbeat' | 'map' | 'pass' | 'chime' | 'alert' | 'victory',
    opts?: { volume?: number; rate?: number; jitter?: number }
  ): void {
    if (!this.unlocked) return;
    this.mgr.playSfx(key, opts);
  }

  tickFootstep(dt: number, isMoving: boolean): void {
    if (!isMoving) {
      this.footstepCooldown = Math.min(this.footstepCooldown, 0.08);
      return;
    }
    this.footstepCooldown -= dt;
    if (this.footstepCooldown <= 0) {
      this.footstepCooldown = 0.32;
      this.playSfx('footstep', { volume: 0.35, rate: 0.95, jitter: 0.08 });
    }
  }

  tickHeartbeat(dt: number, proximity01: number): boolean {
    if (proximity01 <= 0.05) {
      this.heartbeatCooldown = Math.min(this.heartbeatCooldown, 0.12);
      return false;
    }
    this.heartbeatCooldown -= dt;
    if (this.heartbeatCooldown <= 0) {
      // Closer patrol -> faster, louder heartbeat pulse
      this.heartbeatCooldown = 1.15 - proximity01 * 0.68;
      this.playSfx('heartbeat', {
        volume: 0.28 + proximity01 * 0.65,
        rate: 0.92 + proximity01 * 0.2,
      });
      return true;
    }
    return false;
  }
}
