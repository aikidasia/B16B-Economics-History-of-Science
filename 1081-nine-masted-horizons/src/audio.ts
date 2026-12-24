import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'compass_click'
  | 'sail_whoosh'
  | 'silver_clink'
  | 'storm_thunder'
  | 'seal_stamp'
  | 'constellation_chime'
  | 'rebellion_horn'
  | 'victory_fanfare';

class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private unlocked = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.7,
      muteStorageKey: 'nine_masted_horizons_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/ming_voyage_bgm.mp3',
      compass_click: 'assets/audio/compass_click.wav',
      sail_whoosh: 'assets/audio/sail_whoosh.wav',
      silver_clink: 'assets/audio/silver_clink.wav',
      storm_thunder: 'assets/audio/storm_thunder.wav',
      seal_stamp: 'assets/audio/seal_stamp.wav',
      constellation_chime: 'assets/audio/constellation_chime.wav',
      rebellion_horn: 'assets/audio/rebellion_horn.wav',
      victory_fanfare: 'assets/audio/victory_fanfare.wav',
    });
  }

  unlockAndStartBgm(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      this.audio.unlock();
    }
    this.audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
  }

  playSfx(key: SfxKey, volume = 0.72): void {
    if (!this.unlocked) {
      this.unlocked = true;
      this.audio.unlock();
    }
    this.audio.playSfx(key, { volume, jitter: 0.04 });
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}

export const sound = new SoundController();
