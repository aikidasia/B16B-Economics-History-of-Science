import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class NaturalistAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'islands_of_selection_muted',
      defaultSfxMinGapMs: 80,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_expedition.mp3',
      caliper: 'assets/audio/sfx_caliper.wav',
      sketch: 'assets/audio/sfx_sketch.wav',
      chirp: 'assets/audio/sfx_chirp.wav',
      chime: 'assets/audio/sfx_chime.wav',
      season: 'assets/audio/sfx_season.wav',
      wave: 'assets/audio/sfx_wave.wav',
      fanfare: 'assets/audio/sfx_fanfare.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playCaliper(): void {
    this.audio.playSfx('caliper', { volume: 0.65, jitter: 0.08 });
  }

  public playSketch(): void {
    this.audio.playSfx('sketch', { volume: 0.72, jitter: 0.06 });
  }

  public playChirp(): void {
    this.audio.playSfx('chirp', { volume: 0.55, jitter: 0.14 });
  }

  public playChime(): void {
    this.audio.playSfx('chime', { volume: 0.6 });
  }

  public playSeason(): void {
    this.audio.playSfx('season', { volume: 0.7 });
  }

  public playWave(): void {
    this.audio.playSfx('wave', { volume: 0.45, minGapMs: 450 });
  }

  public playFanfare(): void {
    this.audio.playSfx('fanfare', { volume: 0.72 });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
