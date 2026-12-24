import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'click'
  | 'page'
  | 'sketch'
  | 'focus'
  | 'discovery'
  | 'victory';

const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/observatory_theme.mp3',
  click: 'assets/audio/click_brass.wav',
  page: 'assets/audio/page_turn.wav',
  sketch: 'assets/audio/quill_sketch.wav',
  focus: 'assets/audio/telescope_focus.wav',
  discovery: 'assets/audio/discovery_chime.wav',
  victory: 'assets/audio/victory_fanfare.wav',
};

export class ObservatoryAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'heliocentric_sky_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async unlockAndStart(): Promise<void> {
    this.audio.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.audio.load(AUDIO_TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public play(sfx: SfxName): void {
    if (!this.loaded) return;
    this.audio.playSfx(sfx, { jitter: 0.04 });
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
