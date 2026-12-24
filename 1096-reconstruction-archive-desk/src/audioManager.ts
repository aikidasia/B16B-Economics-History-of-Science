import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'paper_rustle'
  | 'stamp_seal'
  | 'stamp_reject'
  | 'chime_correct'
  | 'buzz_mistake'
  | 'coin_fund'
  | 'era_fanfare';

const AUDIO_MANIFEST: Record<string, string> = {
  bgm: 'assets/audio/archive_bgm.mp3',
  paper_rustle: 'assets/audio/paper_rustle.wav',
  stamp_seal: 'assets/audio/stamp_seal.wav',
  stamp_reject: 'assets/audio/stamp_reject.wav',
  chime_correct: 'assets/audio/chime_correct.wav',
  buzz_mistake: 'assets/audio/buzz_mistake.wav',
  coin_fund: 'assets/audio/coin_fund.wav',
  era_fanfare: 'assets/audio/era_fanfare.wav',
};

export class ArchiveAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.65,
      muteStorageKey: 'reconstruction_archive_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async unlockAndStartBgm(): Promise<void> {
    try {
      await this.audio.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.audio.load(AUDIO_MANIFEST);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 900 });
      }
    } catch {
      // Ignore autoplay errors in restricted environments
    }
  }

  public play(name: SfxName): void {
    try {
      this.audio.playSfx(name, { jitter: 0.04 });
    } catch {
      // Ignore if not yet unlocked
    }
  }

  public toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
