import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'card_pickup'
  | 'card_drop'
  | 'correct_chime'
  | 'deep_work_chime'
  | 'wrong_buzz'
  | 'coffee_sip'
  | 'day_complete'
  | 'launch_fanfare'
  | 'ui_click';

const TRACKS: Record<string, string> = {
  bgm_lofi: 'assets/audio/bgm_lofi.mp3',
  card_pickup: 'assets/audio/card_pickup.wav',
  card_drop: 'assets/audio/card_drop.wav',
  correct_chime: 'assets/audio/correct_chime.wav',
  deep_work_chime: 'assets/audio/deep_work_chime.wav',
  wrong_buzz: 'assets/audio/wrong_buzz.wav',
  coffee_sip: 'assets/audio/coffee_sip.wav',
  day_complete: 'assets/audio/day_complete.wav',
  launch_fanfare: 'assets/audio/launch_fanfare.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'deep_work_matrix_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async initAndUnlock(): Promise<void> {
    this.audio.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.audio.load(TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm_lofi', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  }

  play(name: SfxName): void {
    this.audio.unlock();
    if (!this.loaded) {
      void this.initAndUnlock();
      return;
    }
    this.audio.playSfx(name, { volume: 0.65, jitter: 0.04 });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}

export const sound = new SoundController();
