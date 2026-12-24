import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'pickup'
  | 'seal'
  | 'wrong'
  | 'port'
  | 'censor'
  | 'fanfare'
  | 'click';

export class SalonAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'salon_of_reason_muted',
      defaultSfxMinGapMs: 50
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/salon_bgm.mp3',
      pickup: 'assets/audio/sfx_pickup.wav',
      seal: 'assets/audio/sfx_seal.wav',
      wrong: 'assets/audio/sfx_wrong.wav',
      port: 'assets/audio/sfx_port.wav',
      censor: 'assets/audio/sfx_censor.wav',
      fanfare: 'assets/audio/sfx_fanfare.wav',
      click: 'assets/audio/sfx_click.wav'
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playSfx(key: SfxKey, opts?: { volume?: number; jitter?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.7,
      jitter: opts?.jitter ?? 0.04
    });
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
