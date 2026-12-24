import type { AcousticParams, AcousticResult, ActConfig } from '../types';

export const TIER_COUNT = 12;
export const MAX_SPECTATORS = 14000;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Evaluates ancient Epidaurus limestone stepped acoustics:
 * - Row Slope (~26-28 deg) ensures direct unobstructed line-of-sight and early voice reflections.
 * - Step Height (~36-42 cm) tunes vertical riser reflection angles for 1-4 kHz vocal speech.
 * - Row Spacing (~76-86 cm) creates corrugated Bragg-like filtering that suppresses < 500 Hz crowd rumble.
 */
export function evaluateAcoustics(
  params: AcousticParams,
  act: ActConfig,
  firstRowPlaced: boolean
): AcousticResult {
  if (!firstRowPlaced) {
    return {
      clarityPct: 18,
      rumbleFilterPct: 10,
      vocalProjectionPct: 22,
      echoDissonance: 0.85,
      spectatorsHearing: 1200,
      tierHearing: Array.from({ length: TIER_COUNT }, (_, i) => i < 2),
      isSuccess: false,
      diagnosis: 'Place the limestone seating tiers first so vocal waves can bounce cleanly up the hillside!'
    };
  }

  const target = act.targetParams;
  const dSlope = Math.abs(params.slopeDeg - target.slopeDeg);
  const dHeight = Math.abs(params.stepHeightCm - target.stepHeightCm);
  const dSpacing = Math.abs(params.rowSpacingCm - target.rowSpacingCm);

  // Smooth Gaussian-like tuning curves for intuitive K-12 experimentation
  const slopeScore = Math.exp(-(dSlope * dSlope) / (2 * 6.5 * 6.5));
  const heightScore = Math.exp(-(dHeight * dHeight) / (2 * 10.5 * 10.5));
  const spacingScore = Math.exp(-(dSpacing * dSpacing) / (2 * 14.0 * 14.0));

  // Corrugated limestone filters low-frequency crowd rumble (< 500 Hz)
  const rumbleFilterRaw = 0.62 * spacingScore + 0.38 * heightScore;
  const rumbleFilterPct = Math.round(clamp(rumbleFilterRaw * 100, 12, 99));

  // Direct vocal projection (1-4 kHz) depends heavily on slope & riser angle
  const vocalProjectionRaw = 0.62 * slopeScore + 0.38 * heightScore;
  const vocalProjectionPct = Math.round(clamp(vocalProjectionRaw * 100, 15, 99));

  // Crowd rumble penalty increases in later acts (more spectators murmuring)
  const unfilteredRumble = (1 - rumbleFilterRaw) * act.crowdRumbleLevel;

  // Overall clarity score
  const combined =
    0.45 * vocalProjectionRaw +
    0.42 * rumbleFilterRaw +
    0.13 * (slopeScore * spacingScore) -
    unfilteredRumble * 0.24;

  const clarityPct = Math.round(clamp(combined * 104, 14, 99));
  const echoDissonance = clamp(1 - clarityPct / 95, 0, 1);

  const ratio = clamp((clarityPct - 12) / 84, 0.08, 1);
  const spectatorsHearing = Math.min(
    MAX_SPECTATORS,
    Math.round((ratio * MAX_SPECTATORS) / 100) * 100
  );

  // Determine how many of the 12 rendered tiers hear the line clearly
  const litTiers = clamp(Math.round(ratio * TIER_COUNT), 1, TIER_COUNT);
  const tierHearing = Array.from({ length: TIER_COUNT }, (_, i) => i < litTiers);

  const isSuccess = clarityPct >= act.minClarityPct;

  // Plain-language K-12 diagnosis tip pointing toward the biggest improvement
  let diagnosis = 'Crystal-clear Epidaurus acoustics! Even a whisper reaches the top 14,000th seat.';
  if (!isSuccess) {
    const slopeNorm = dSlope / 6.5;
    const heightNorm = dHeight / 10.5;
    const spacingNorm = dSpacing / 14.0;
    if (slopeNorm >= heightNorm && slopeNorm >= spacingNorm) {
      diagnosis =
        params.slopeDeg < target.slopeDeg
          ? 'Rows are too flat—front spectators block the voice! Try raising Row Slope toward ~26–28°.'
          : 'Rows are too steep—sound bounces back as sharp red echoes! Lower Row Slope toward ~26–28°.';
    } else if (spacingNorm >= heightNorm) {
      diagnosis =
        params.rowSpacingCm < target.rowSpacingCm
          ? 'Row Spacing is too tight to trap low crowd rumble. Widen spacing toward ~80 cm.'
          : 'Row Spacing is too wide—corrugated filtering is weakened. Narrow spacing toward ~80 cm.';
    } else {
      diagnosis =
        params.stepHeightCm < target.stepHeightCm
          ? 'Limestone steps are too shallow to lift vocal waves. Raise Step Height toward ~38–40 cm.'
          : 'Limestone steps are too tall, creating harsh slap-back echoes! Lower Step Height toward ~38–40 cm.';
    }
  }

  return {
    clarityPct,
    rumbleFilterPct,
    vocalProjectionPct,
    echoDissonance,
    spectatorsHearing,
    tierHearing,
    isSuccess,
    diagnosis
  };
}

/**
 * Computes oscilloscope sample y in [-1, 1] for normalized x in [0, 1].
 * Clean acoustics -> smooth golden/teal vocal harmonic.
 * Flawed acoustics -> jagged glowing red dissonance spikes.
 */
export function sampleOscilloscope(
  x: number,
  timeSec: number,
  dissonance: number,
  pulseEnergy: number
): { y: number; spikeIntensity: number } {
  const env = Math.sin(Math.PI * x);
  const amp = 0.25 + 0.58 * pulseEnergy;

  // Clean vocal harmonic (1-4 kHz representation)
  const cleanWave =
    Math.sin(x * 20 - timeSec * 7.5) * 0.65 +
    Math.sin(x * 36 - timeSec * 11.2) * 0.28 +
    Math.cos(x * 12 - timeSec * 4.2) * 0.14;

  // Dissonant low rumble + jagged red echo spikes
  const rumble = Math.sin(x * 6.5 + timeSec * 3.8) * 0.55;
  const harshHarmonic = Math.sin(x * 58 + timeSec * 23.0) * Math.sin(x * 29 - timeSec * 15.0);
  const spikeGate = Math.abs(Math.sin(x * 19.0 - timeSec * 9.5)) > 0.78 ? 1 : 0;
  const jaggedSpike = spikeGate * Math.sign(harshHarmonic) * (0.7 + 0.45 * Math.abs(harshHarmonic));

  const blended =
    cleanWave * (1 - dissonance * 0.55) +
    (rumble * 0.65 + harshHarmonic * 0.45 + jaggedSpike * 0.95) * dissonance;

  const y = clamp(blended * env * amp, -1, 1);
  const spikeIntensity = clamp(dissonance * (0.45 + 0.55 * spikeGate) * (0.4 + 0.6 * pulseEnergy), 0, 1);

  return { y, spikeIntensity };
}
