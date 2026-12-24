import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'click'
  | 'ripple'
  | 'tick'
  | 'crackdown'
  | 'unlock'
  | 'victory'
  | 'defeat';

export class AtlasAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.55,
      muteStorageKey: 'ripples1848_muted',
      defaultSfxMinGapMs: 65,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/chamber_atlas.mp3',
      click: 'assets/audio/click.wav',
      ripple: 'assets/audio/ripple.wav',
      tick: 'assets/audio/tick.wav',
      crackdown: 'assets/audio/crackdown.wav',
      unlock: 'assets/audio/unlock.wav',
      victory: 'assets/audio/victory.wav',
      defeat: 'assets/audio/defeat.wav',
    });
  }

  unlockAndStartBgm(): void {
    void this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number }): void {
    void this.mgr.unlock();
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.6,
      rate: opts?.rate ?? 1,
      jitter: key === 'tick' || key === 'click' ? 0.05 : 0.02,
    });
  }

  toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
