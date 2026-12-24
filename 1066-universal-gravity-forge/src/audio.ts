import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/celestial_harpsichord.mp3',
  cannon: 'assets/audio/cannon_blast.wav',
  whoosh: 'assets/audio/whoosh.wav',
  orbit: 'assets/audio/orbit_chime.wav',
  prism: 'assets/audio/prism_shimmer.wav',
  impact: 'assets/audio/impact_thud.wav',
  click: 'assets/audio/ui_click.wav',
  journal: 'assets/audio/journal_unlock.wav',
};

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'ugf_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async unlockAndStart(): Promise<void> {
    try {
      await this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      }
    } catch {
      // Ignore audio autoplay / decode failures in headless browsers
    }
  }

  public play(key: keyof typeof TRACKS, rate = 1.0): void {
    if (!this.loaded) return;
    try {
      this.mgr.playSfx(key, { rate, jitter: 0.03 });
    } catch {
      // Safe no-op
    }
  }

  public toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
