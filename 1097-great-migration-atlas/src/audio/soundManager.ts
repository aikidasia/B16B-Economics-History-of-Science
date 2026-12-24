import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_atlas.mp3',
  click: 'assets/audio/sfx_click.wav',
  press: 'assets/audio/sfx_press.wav',
  train: 'assets/audio/sfx_train.wav',
  milestone: 'assets/audio/sfx_milestone.wav',
  mutual_aid: 'assets/audio/sfx_mutual_aid.wav',
  showcase: 'assets/audio/sfx_showcase.wav',
};

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'great_migration_atlas_mute',
      defaultSfxMinGapMs: 45,
    });
  }

  public async unlockAndStartBgm(): Promise<void> {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load(AUDIO_TRACKS)
        .then(() => {
          this.loaded = true;
        })
        .catch(() => {
          this.loaded = false;
        });
    }
    await this.loadingPromise;
    if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playClick(): void {
    if (!this.loaded) return;
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.04 });
  }

  public playPress(): void {
    if (!this.loaded) return;
    this.audio.playSfx('press', { volume: 0.65, jitter: 0.05 });
  }

  public playTrain(): void {
    if (!this.loaded) return;
    this.audio.playSfx('train', { volume: 0.7 });
  }

  public playMilestone(): void {
    if (!this.loaded) return;
    this.audio.playSfx('milestone', { volume: 0.8 });
  }

  public playMutualAid(): void {
    if (!this.loaded) return;
    this.audio.playSfx('mutual_aid', { volume: 0.75 });
  }

  public playShowcase(): void {
    if (!this.loaded) return;
    this.audio.playSfx('showcase', { volume: 0.8 });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
