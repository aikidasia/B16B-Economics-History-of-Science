import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.28,
  sfxVolume: 0.65,
  muteStorageKey: 'pitch_arc_studio_muted',
  defaultSfxMinGapMs: 45,
});

let loaded = false;
let bgmStarted = false;

export async function initAudio(): Promise<void> {
  if (loaded) return;
  loaded = true;
  await audio.load({
    bgm: 'assets/audio/studio_bgm.mp3',
    snap: 'assets/audio/sfx_snap.wav',
    snip: 'assets/audio/sfx_snip.wav',
    chime: 'assets/audio/sfx_chime.wav',
    dip: 'assets/audio/sfx_dip.wav',
    click: 'assets/audio/sfx_click.wav',
    applause: 'assets/audio/sfx_applause.wav',
    radar: 'assets/audio/sfx_radar.wav',
  });
}

export function unlockAndStartBgm(): void {
  audio.unlock();
  if (!bgmStarted) {
    bgmStarted = true;
    audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
  }
}

export function playSfx(
  key: 'snap' | 'snip' | 'chime' | 'dip' | 'click' | 'applause' | 'radar',
  opts?: { volume?: number; rate?: number }
): void {
  audio.unlock();
  audio.playSfx(key, opts);
}

export function toggleMute(): boolean {
  audio.unlock();
  return audio.toggleMute();
}

export function isMuted(): boolean {
  return audio.isMuted();
}
