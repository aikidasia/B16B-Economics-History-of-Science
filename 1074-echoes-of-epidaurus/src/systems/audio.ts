import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class AudioSystem {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'echoes_epidaurus_muted',
      defaultSfxMinGapMs: 45
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load({
        bgm: 'assets/audio/epidaurus_lyre.mp3',
        whisper: 'assets/audio/sfx_whisper.wav',
        applause: 'assets/audio/sfx_applause.wav',
        echo_bad: 'assets/audio/sfx_echo_bad.wav',
        stone: 'assets/audio/sfx_stone.wav',
        ui: 'assets/audio/sfx_ui.wav',
        fanfare: 'assets/audio/sfx_fanfare.wav'
      });
    } catch {
      // Non-fatal in headless or offline contexts
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  public playWhisper(): void {
    this.manager.unlock();
    this.manager.playSfx('whisper', { volume: 0.78, jitter: 0.04 });
  }

  public playApplause(): void {
    this.manager.unlock();
    this.manager.playSfx('applause', { volume: 0.8 });
  }

  public playBadEcho(): void {
    this.manager.unlock();
    this.manager.playSfx('echo_bad', { volume: 0.75 });
  }

  public playStone(): void {
    this.manager.unlock();
    this.manager.playSfx('stone', { volume: 0.55, jitter: 0.08, minGapMs: 70 });
  }

  public playUi(): void {
    this.manager.unlock();
    this.manager.playSfx('ui', { volume: 0.5, jitter: 0.03 });
  }

  public playFanfare(): void {
    this.manager.unlock();
    this.manager.playSfx('fanfare', { volume: 0.85 });
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
