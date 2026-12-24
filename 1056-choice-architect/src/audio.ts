import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const SFX_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_cheerful.mp3',
  click: 'assets/audio/sfx_click.wav',
  swap: 'assets/audio/sfx_swap.wav',
  toggle: 'assets/audio/sfx_toggle.wav',
  nudge_up: 'assets/audio/sfx_nudge_up.wav',
  warn: 'assets/audio/sfx_warn.wav',
  celebrate: 'assets/audio/sfx_celebrate.wav',
};

class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: 'choice_architect_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load(SFX_TRACKS);
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  playClick(): void {
    this.mgr.unlock();
    this.mgr.playSfx('click', { volume: 0.55, jitter: 0.05 });
  }

  playSwap(): void {
    this.mgr.unlock();
    this.mgr.playSfx('swap', { volume: 0.7, jitter: 0.04 });
  }

  playToggle(): void {
    this.mgr.unlock();
    this.mgr.playSfx('toggle', { volume: 0.6, jitter: 0.05 });
  }

  playNudgeUp(): void {
    this.mgr.unlock();
    this.mgr.playSfx('nudge_up', { volume: 0.65 });
  }

  playWarn(): void {
    this.mgr.unlock();
    this.mgr.playSfx('warn', { volume: 0.6 });
  }

  playCelebrate(): void {
    this.mgr.unlock();
    this.mgr.playSfx('celebrate', { volume: 0.78 });
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const gameAudio = new GameAudio();
