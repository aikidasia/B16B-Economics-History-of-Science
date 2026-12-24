import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'coin'
  | 'court'
  | 'musket'
  | 'raid'
  | 'wonder'
  | 'revolt';

export class AudioController {
  private audio: AudioManager;
  private loaded = false;
  private startedBgm = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: 'ccc_audio_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm_court: 'assets/audio/imperial_court_bgm.mp3',
        click: 'assets/audio/sfx_click.wav',
        coin: 'assets/audio/sfx_coin.wav',
        court: 'assets/audio/sfx_court.wav',
        musket: 'assets/audio/sfx_musket.wav',
        raid: 'assets/audio/sfx_raid.wav',
        wonder: 'assets/audio/sfx_wonder.wav',
        revolt: 'assets/audio/sfx_revolt.wav',
      });
    } catch {
      // Fail gracefully in headless environments
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.startedBgm) {
      this.startedBgm = true;
      this.audio.playBgm('bgm_court', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playSfx(key: SfxKey, opts?: { volume?: number; rate?: number }): void {
    this.audio.playSfx(key, {
      volume: opts?.volume ?? 0.55,
      rate: opts?.rate ?? 1,
      jitter: 0.04,
    });
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted && !this.startedBgm) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
