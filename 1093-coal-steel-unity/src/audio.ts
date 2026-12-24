import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'stamp'
  | 'paper'
  | 'click'
  | 'link'
  | 'chime'
  | 'spend'
  | 'clash';

class DiplomaticAudio {
  private manager: AudioManager;
  private loadingPromise: Promise<void> | null = null;
  private ready = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'coal_steel_unity_mute',
      defaultSfxMinGapMs: 35,
    });
  }

  async initAndUnlock(): Promise<void> {
    try {
      await this.manager.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.manager
          .load({
            bgm: 'assets/audio/diplomatic_bgm.mp3',
            stamp: 'assets/audio/sfx_stamp.wav',
            paper: 'assets/audio/sfx_paper.wav',
            click: 'assets/audio/sfx_click.wav',
            link: 'assets/audio/sfx_link.wav',
            chime: 'assets/audio/sfx_chime.wav',
            spend: 'assets/audio/sfx_spend.wav',
            clash: 'assets/audio/sfx_clash.wav',
          })
          .then(() => {
            this.ready = true;
          })
          .catch(() => {
            this.ready = false;
          });
      }
      await this.loadingPromise;
      if (this.ready && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      }
    } catch {
      // Audio playback gracefully skipped if browser blocks or headless env has no device
    }
  }

  playSfx(key: SfxKey, rate = 1.0): void {
    if (!this.ready) return;
    try {
      this.manager.playSfx(key, { rate, jitter: 0.04 });
    } catch {
      // Ignore audio errors
    }
  }

  toggleMute(): boolean {
    const next = !this.manager.isMuted();
    this.manager.setMuted(next);
    return next;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const sound = new DiplomaticAudio();
