import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'coin'
  | 'windmill'
  | 'bell'
  | 'storm'
  | 'bubble_pop'
  | 'click'
  | 'fanfare';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_harbor.mp3',
  coin: 'assets/audio/sfx_coin.wav',
  windmill: 'assets/audio/sfx_windmill.wav',
  bell: 'assets/audio/sfx_bell.wav',
  storm: 'assets/audio/sfx_storm.wav',
  bubble_pop: 'assets/audio/sfx_bubble_pop.wav',
  click: 'assets/audio/sfx_click.wav',
  fanfare: 'assets/audio/sfx_fanfare.wav',
};

export class AudioSystem {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'tulips_dikes_shares_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    try {
      await this.mgr.load(TRACKS);
      this.loaded = true;
    } catch {
      // Non-fatal in headless or audio-restricted environments
    }
  }

  public unlockAndStartBgm(): void {
    try {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
      }
    } catch {
      // Ignore audio policy errors
    }
  }

  public playSfx(name: SfxName): void {
    try {
      this.mgr.unlock();
      this.mgr.playSfx(name, { jitter: 0.04 });
    } catch {
      // Ignore
    }
  }

  public toggleMute(): boolean {
    const next = this.mgr.toggleMute();
    if (!next && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return next;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
