import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'brass_clink'
  | 'brass_remove'
  | 'glass_seal'
  | 'ignite'
  | 'golden_chime'
  | 'page_turn'
  | 'match_ok'
  | 'match_err';

class LabAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'bell_jar_balance_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm_lab: 'assets/audio/bgm_lab.mp3',
      brass_clink: 'assets/audio/sfx_brass_clink.wav',
      brass_remove: 'assets/audio/sfx_brass_remove.wav',
      glass_seal: 'assets/audio/sfx_glass_seal.wav',
      ignite: 'assets/audio/sfx_ignite.wav',
      golden_chime: 'assets/audio/sfx_golden_chime.wav',
      page_turn: 'assets/audio/sfx_page_turn.wav',
      match_ok: 'assets/audio/sfx_match_ok.wav',
      match_err: 'assets/audio/sfx_match_err.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm_lab', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  public playSfx(key: SfxKey, jitter = 0.04): void {
    this.manager.unlock();
    this.manager.playSfx(key, { jitter });
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const labAudio = new LabAudio();
