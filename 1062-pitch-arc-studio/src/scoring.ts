import type {
  CurveEvaluation,
  CurvePoint,
  PitchBeat,
  QAResponse,
  RadarScores,
  SlideEvaluation,
  SlideExercise,
} from './types';

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Evaluates a 6-beat pitch sequence along an Engagement Curve.
 * Rewards Problem-Tension-Solution-Proof-Ask pacing and penalizes
 * early data dumps or premature asks.
 */
export function evaluateEngagementCurve(
  beats: PitchBeat[],
  orderedIds: string[]
): CurveEvaluation {
  const beatMap = new Map(beats.map((b) => [b.id, b]));
  const ordered = orderedIds
    .map((id) => beatMap.get(id))
    .filter((b): b is PitchBeat => Boolean(b));

  const indexOfRole = (role: PitchBeat['role']): number =>
    ordered.findIndex((b) => b.role === role);

  const hookIdx = indexOfRole('hook');
  const problemIdx = indexOfRole('problem');
  const tensionIdx = indexOfRole('tension');
  const solutionIdx = indexOfRole('solution');
  const proofIdx = indexOfRole('proof');
  const askIdx = indexOfRole('ask');

  let runningTime = 0;
  let hasDataDumpDip = false;
  const points: CurvePoint[] = [];

  // Ideal target engagement curve shape across 6 beats
  const idealCurve = [72, 80, 90, 86, 92, 96];

  ordered.forEach((beat, idx) => {
    runningTime += beat.durationSec;
    const dist = Math.abs(idx - beat.idealIndex);

    let engagement = idealCurve[idx] ?? 75;
    let status: 'good' | 'warn' | 'dip' = 'good';
    let tag = 'Strong Beat';

    if (beat.role === 'hook') {
      if (idx === 0) {
        engagement = 78;
        status = 'good';
        tag = 'Hooked!';
      } else if (idx === 1) {
        engagement = 68;
        status = 'warn';
        tag = 'Late Hook';
      } else {
        engagement = 44;
        status = 'dip';
        tag = 'Buried Story';
      }
    } else if (beat.role === 'problem') {
      if (idx === 1 || (idx === 0 && hookIdx === 1)) {
        engagement = 84;
        status = 'good';
        tag = 'Clear Stakes';
      } else if (idx > solutionIdx && solutionIdx !== -1) {
        engagement = 42;
        status = 'dip';
        tag = 'Out of Order';
      } else {
        engagement = Math.max(48, 80 - dist * 12);
        status = dist <= 1 ? 'good' : 'warn';
        tag = dist <= 1 ? 'Clear Stakes' : 'Delayed Problem';
      }
    } else if (beat.role === 'tension') {
      if (idx === 2) {
        engagement = 92;
        status = 'good';
        tag = 'Peak Tension!';
      } else if (idx < problemIdx) {
        engagement = 52;
        status = 'warn';
        tag = 'Missing Context';
      } else if (idx > solutionIdx && solutionIdx !== -1) {
        engagement = 45;
        status = 'dip';
        tag = 'Tension Too Late';
      } else {
        engagement = Math.max(54, 88 - dist * 12);
        status = dist <= 1 ? 'good' : 'warn';
        tag = dist <= 1 ? 'Rising Tension' : 'Shifted Tension';
      }
    } else if (beat.role === 'solution') {
      if (idx === 3) {
        engagement = 88;
        status = 'good';
        tag = 'Aha! Moment';
      } else if (idx < problemIdx) {
        engagement = 38;
        status = 'dip';
        tag = 'No Problem Yet!';
        hasDataDumpDip = true;
      } else {
        engagement = Math.max(50, 86 - dist * 11);
        status = dist <= 1 ? 'good' : 'warn';
        tag = dist <= 1 ? 'Crisp Solution' : 'Early/Late Reveal';
      }
    } else if (beat.role === 'proof') {
      if (idx <= 1 || (hookIdx !== -1 && idx < hookIdx)) {
        engagement = 32;
        status = 'dip';
        tag = 'Data Dump Dip!';
        hasDataDumpDip = true;
      } else if (idx === 4) {
        engagement = 94;
        status = 'good';
        tag = 'Verified Proof!';
      } else if (idx === 3 || idx === 5) {
        engagement = 78;
        status = 'warn';
        tag = 'Solid Proof';
      } else {
        engagement = 48;
        status = 'dip';
        tag = 'Data Dump Dip!';
        hasDataDumpDip = true;
      }
    } else if (beat.role === 'ask') {
      if (idx === ordered.length - 1) {
        engagement = 97;
        status = 'good';
        tag = 'Clear Ask!';
      } else if (idx <= 2) {
        engagement = 30;
        status = 'dip';
        tag = 'Premature Ask!';
      } else {
        engagement = 62;
        status = 'warn';
        tag = 'Finish With Ask';
      }
    }

    points.push({
      beatId: beat.id,
      title: beat.title,
      timeSec: runningTime,
      engagement: Math.round(engagement),
      status,
      tag,
    });
  });

  // Compute Story Arc score from positional accuracy + narrative rules
  let score = 100;
  ordered.forEach((beat, idx) => {
    const dist = Math.abs(idx - beat.idealIndex);
    score -= dist * 7;
  });
  if (hasDataDumpDip) score -= 12;
  if (askIdx !== ordered.length - 1) score -= 10;
  if (hookIdx === 0 && problemIdx === 1 && tensionIdx === 2) score += 6;
  if (solutionIdx === 3 && proofIdx === 4 && askIdx === 5) score += 6;

  const storyArcScore = Math.max(20, Math.min(100, Math.round(score)));
  const askPlacementScore =
    askIdx === ordered.length - 1 ? 100 : askIdx === ordered.length - 2 ? 74 : 42;

  let headlineFeedback = 'Keep tuning! Start with a relatable human story before metrics.';
  if (storyArcScore >= 92) {
    headlineFeedback = 'Standing-ovation arc! Relatable hook, rising tension, verified proof, and a crisp closing ask.';
  } else if (storyArcScore >= 78) {
    headlineFeedback = 'Strong flow! Fine-tune 1 or 2 beats to maximize audience excitement.';
  } else if (hasDataDumpDip) {
    headlineFeedback = 'Data Dump Dip detected! Move Proof/Solution after the human Hook and Problem.';
  } else if (askIdx !== ordered.length - 1) {
    headlineFeedback = 'Tip: Save your Pilot Program Ask for the final beat once the room is convinced!';
  }

  return {
    points,
    totalDurationSec: runningTime,
    storyArcScore,
    askPlacementScore,
    hasDataDumpDip,
    headlineFeedback,
  };
}

/**
 * Evaluates a single slide in the Slide-Trimming Studio.
 */
export function evaluateSlide(
  slide: SlideExercise,
  keptChunkIds: Set<string>,
  selectedVisualId: 'paragraph' | 'table' | 'callout'
): SlideEvaluation {
  const activeChunks = slide.chunks.filter((c) => keptChunkIds.has(c.id));
  const wordCount = activeChunks.reduce((sum, c) => sum + countWords(c.text), 0);

  const coreChunks = slide.chunks.filter((c) => c.isCore);
  const clutterChunks = slide.chunks.filter((c) => !c.isCore);

  const coreKept = coreChunks.filter((c) => keptChunkIds.has(c.id)).length;
  const clutterRemoved = clutterChunks.filter((c) => !keptChunkIds.has(c.id)).length;

  const coreKeptPct = coreChunks.length > 0 ? Math.round((coreKept / coreChunks.length) * 100) : 100;
  const clutterRemovedPct =
    clutterChunks.length > 0 ? Math.round((clutterRemoved / clutterChunks.length) * 100) : 100;
  const missingCore = coreKept < coreChunks.length;

  const visual = slide.visuals.find((v) => v.id === selectedVisualId) ?? slide.visuals[0];

  // Score breakdown:
  // - Clutter removed: up to 42 pts
  // - Core insight kept: up to 20 pts (heavy penalty if missing core insight)
  // - Visual choice: up to 38 pts (callout = 38, table = 16, paragraph = 4)
  const clutterPts = (clutterRemovedPct / 100) * 42;
  const corePts = (coreKeptPct / 100) * 20;
  const visualPts = Math.min(38, visual.clarityBonus);

  let raw = clutterPts + corePts + visualPts;
  if (missingCore) raw = Math.min(raw, 62);
  if (wordCount > slide.targetMaxWords + 25) raw -= 10;

  const clarityScore = Math.max(12, Math.min(100, Math.round(raw)));

  let feedback = 'Tap clutter sentences to snip them out, then pick a clean visual.';
  if (missingCore) {
    feedback = 'Oops! You trimmed a core insight—tap it again to restore your key fact.';
  } else if (clarityScore >= 92) {
    feedback = 'Crystal clear! Viewers in the back row can read this slide in 3 seconds.';
  } else if (selectedVisualId !== 'callout' && clutterRemovedPct >= 75) {
    feedback = 'Great text trim! Now switch the visual layout to a crisp single-insight callout.';
  } else if (clutterRemovedPct < 75) {
    feedback = `Still ${wordCount} words—snip more filler jargon to get under ${slide.targetMaxWords} words.`;
  }

  return {
    wordCount,
    clutterRemovedPct,
    coreKeptPct,
    missingCore,
    clarityScore,
    feedback,
  };
}

/**
 * Computes final 5-axis Executive Presence Radar Plotter scores.
 */
export function computeRadarScores(params: {
  curveEval: CurveEvaluation;
  slideEvals: SlideEvaluation[];
  qaResponses: QAResponse[];
}): RadarScores {
  const { curveEval, slideEvals, qaResponses } = params;

  const storyArc = curveEval.storyArcScore;

  const visualClarity =
    slideEvals.length > 0
      ? Math.round(slideEvals.reduce((s, e) => s + e.clarityScore, 0) / slideEvals.length)
      : 50;

  const coreAvg =
    slideEvals.length > 0
      ? slideEvals.reduce((s, e) => s + e.coreKeptPct, 0) / slideEvals.length
      : 70;

  const qaCredAvg =
    qaResponses.length > 0
      ? qaResponses.reduce((s, r) => s + r.credibilityPoints, 0) / qaResponses.length
      : 60;

  const metricCredibility = Math.round(coreAvg * 0.35 + qaCredAvg * 0.65);

  const poiseHonesty =
    qaResponses.length > 0
      ? Math.round(qaResponses.reduce((s, r) => s + r.poisePoints, 0) / qaResponses.length)
      : 60;

  const qaAskAvg =
    qaResponses.length > 0
      ? qaResponses.reduce((s, r) => s + r.askPoints, 0) / qaResponses.length
      : 60;

  const clearAsk = Math.round(curveEval.askPlacementScore * 0.45 + qaAskAvg * 0.55);

  const overall = Math.round(
    (storyArc + visualClarity + metricCredibility + poiseHonesty + clearAsk) / 5
  );

  let grade: 'S' | 'A' | 'B' | 'C' = 'C';
  let gradeLabel = 'Needs Rehearsal';
  if (overall >= 90) {
    grade = 'S';
    gradeLabel = 'Standing Ovation';
  } else if (overall >= 80) {
    grade = 'A';
    gradeLabel = 'Boardroom Ready';
  } else if (overall >= 65) {
    grade = 'B';
    gradeLabel = 'Rising Speaker';
  }

  const axes = [
    {
      label: 'Story Arc',
      val: storyArc,
      tip: 'Open with a relatable human story before sharing numbers, and build tension before revealing your solution.',
    },
    {
      label: 'Visual Clarity',
      val: visualClarity,
      tip: 'Keep each slide under 25 words with one big takeaway visual so listeners watch you instead of reading paragraphs.',
    },
    {
      label: 'Metric Credibility',
      val: metricCredibility,
      tip: 'Always keep your verified stat on screen and explain honestly where your numbers came from.',
    },
    {
      label: 'Poise & Honesty',
      val: poiseHonesty,
      tip: 'When challenged in Q&A, pause calmly, validate the question, and admit limits instead of bluffing.',
    },
    {
      label: 'Clear Ask',
      val: clearAsk,
      tip: 'Save your specific pilot ask for the final slide and tie the budget directly to measurable results.',
    },
  ];

  axes.sort((a, b) => a.val - b.val);
  const weakest = axes[0];

  return {
    storyArc,
    visualClarity,
    metricCredibility,
    poiseHonesty,
    clearAsk,
    overall,
    grade,
    gradeLabel,
    lowestAxisLabel: weakest.label,
    coachingTip:
      overall >= 92
        ? 'Masterful executive presence! Try the second scenario to test your skills on a brand-new pitch.'
        : `Focus next on ${weakest.label}: ${weakest.tip}`,
  };
}
