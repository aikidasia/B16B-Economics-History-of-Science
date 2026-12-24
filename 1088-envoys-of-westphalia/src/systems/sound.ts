import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey = 'click' | 'quill' | 'seal' | 'parchment' | 'bell' | 'alert' | 'victory';

export class SoundSystem {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'westphalia_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async unlockAndStart(): Promise<void> {
    this.audio.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.audio.load({
        bgm: 'assets/audio/westphalia_chamber_bgm.mp3',
        click: 'assets/audio/sfx_click.wav',
        quill: 'assets/audio/sfx_quill.wav',
        seal: 'assets/audio/sfx_seal.wav',
        parchment: 'assets/audio/sfx_parchment.wav',
        bell: 'assets/audio/sfx_bell.wav',
        alert: 'assets/audio/sfx_alert.wav',
        victory: 'assets/audio/sfx_victory.wav',
      });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  play(key: SfxKey, volume = 0.7): void {
    if (!this.loaded) return;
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
