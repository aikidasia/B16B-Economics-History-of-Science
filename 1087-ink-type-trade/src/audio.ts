import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'press_clack'
  | 'coin_clink'
  | 'parchment_rustle'
  | 'bell_chime'
  | 'alert_horn'
  | 'proofread_ok';

class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: 'ink_type_trade_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  async initAndUnlock(): Promise<void> {
    try {
      await this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load({
          bgm: 'assets/audio/renaissance_bgm.mp3',
          press_clack: 'assets/audio/press_clack.wav',
          coin_clink: 'assets/audio/coin_clink.wav',
          parchment_rustle: 'assets/audio/parchment_rustle.wav',
          bell_chime: 'assets/audio/bell_chime.wav',
          alert_horn: 'assets/audio/alert_horn.wav',
          proofread_ok: 'assets/audio/proofread_ok.wav',
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
      }
    } catch {
      // Audio is optional if blocked by headless/autoplay environment
    }
  }

  playSfx(key: SfxKey, rate = 1.0): void {
    if (!this.loaded) return;
    try {
      this.mgr.playSfx(key, { rate, jitter: 0.05 });
    } catch {
      // Ignore playback errors
    }
  }

  toggleMute(): boolean {
    const next = !this.mgr.isMuted();
    this.mgr.setMuted(next);
    return next;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const gameAudio = new GameAudio();
