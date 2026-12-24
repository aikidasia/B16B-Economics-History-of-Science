import { createAudio } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'stamp_thud'
  | 'verify_chime'
  | 'lemon_buzz'
  | 'scan_beep'
  | 'coin_clink'
  | 'ui_click'
  | 'car_arrive'
  | 'unlock_fanfare';

const AUDIO_TRACKS: Record<string, string> = {
  plaza_bgm: 'assets/audio/plaza_bgm.mp3',
  stamp_thud: 'assets/audio/stamp_thud.wav',
  verify_chime: 'assets/audio/verify_chime.wav',
  lemon_buzz: 'assets/audio/lemon_buzz.wav',
  scan_beep: 'assets/audio/scan_beep.wav',
  coin_clink: 'assets/audio/coin_clink.wav',
  ui_click: 'assets/audio/ui_click.wav',
  car_arrive: 'assets/audio/car_arrive.wav',
  unlock_fanfare: 'assets/audio/unlock_fanfare.wav',
};

export class GameAudio {
  private mgr = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: 'auto_trust_inspector_muted',
    defaultSfxMinGapMs: 45,
  });
  private loaded = false;
  private bgmStarted = false;

  async initAndUnlock(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.mgr.load(AUDIO_TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('plaza_bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (!this.loaded) return;
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
