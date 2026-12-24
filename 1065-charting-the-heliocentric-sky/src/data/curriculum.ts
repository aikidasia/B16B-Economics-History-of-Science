import type { ChapterId, ChapterProgress, ObservatorySaveData, VenusPhaseId } from '../types';

export interface ChapterMeta {
  id: ChapterId;
  shortLabel: string;
  title: string;
  subtitle: string;
  toolkit: string;
  bannerText: string;
}

export const CHAPTER_ORDER: ChapterId[] = ['epicycles', 'kepler', 'jupiter', 'venus'];

export const CHAPTERS: Record<ChapterId, ChapterMeta> = {
  epicycles: {
    id: 'epicycles',
    shortLabel: 'I. Epicycles',
    title: 'Chapter I: Epicycles & Star Tables',
    subtitle: "Ptolemy's Geocentric Wheels vs. Tycho Brahe's Precision Data",
    toolkit: 'Brass Quadrant & Star Tables',
    bannerText: '<strong>Mission I:</strong> Compare Earth-centered epicycles with the Sun-centered model, then cross-reference Tycho Brahe’s Mars table to spot the 8-arcminute error.',
  },
  kepler: {
    id: 'kepler',
    shortLabel: 'II. Kepler',
    title: "Chapter II: Kepler's Elliptical Law",
    subtitle: 'Oval Orbits, Equal Areas, and Harmonic Law (T² = a³)',
    toolkit: 'Orbital Dividers & T² = a³ Gauge',
    bannerText: '<strong>Mission II:</strong> Stretch Mars’s circular orbit into an ellipse to fit Tycho’s data, then tune the Orbital Calculator to prove T² = a³.',
  },
  jupiter: {
    id: 'jupiter',
    shortLabel: 'III. Jupiter',
    title: "Chapter III: Galileo's Telescope",
    subtitle: "Sketching Jupiter's Four Moons Night by Night",
    toolkit: '20× Brass Refractor & Sketch Log',
    bannerText: '<strong>Mission III:</strong> Advance nights through the brass telescope, sketch 4 nights of Jupiter’s moons, and catch a moon eclipse to prove they orbit Jupiter!',
  },
  venus: {
    id: 'venus',
    shortLabel: 'IV. Venus',
    title: 'Chapter IV: The Phases of Venus',
    subtitle: 'The Final Proof That Shattered Geocentrism',
    toolkit: 'Full Renaissance Observatory',
    bannerText: '<strong>Mission IV:</strong> Track Venus around the Sun, log all 4 phases (Crescent, Quarter, Gibbous, Full), and compare why the Earth-centered model cannot explain them.',
  },
};

export interface TutorialStep {
  title: string;
  body: string;
  hint: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome to the Renaissance Observatory!',
    body: 'For over 1,400 years, scholars taught that Earth sat motionless at the center of the sky. Your mission is to follow real historical clues—star tables, math, and telescope sketches—to prove the Sun-centered (heliocentric) model.',
    hint: 'Watch the live star-chart sky moving behind this parchment.',
  },
  {
    title: 'Control Time & Switch Cosmic Models',
    body: 'Use the brass Play/Pause and Speed buttons at the bottom-left to control the orbital clock. In the Field Logbook, toggle between Earth-Centered (Ptolemaic) and Sun-Centered (Heliocentric) views.',
    hint: 'Notice how Ptolemy needed loops-within-loops (epicycles) to explain Mars moving backward!',
  },
  {
    title: 'Complete Each Chapter to Upgrade Your Toolkit',
    body: 'Follow the checklist inside the Field Logbook. Each discovery awards ★ points, unlocks the next historical instrument, and opens a plain-language Concept Guide.',
    hint: 'Start by switching models and logging Tycho Brahe’s 8-arcminute discrepancy!',
  },
];

export interface WizardContent {
  title: string;
  plainWords: string;
  bullets: string[];
  realWorld: string;
}

export const CONCEPT_WIZARDS: Record<ChapterId, WizardContent> = {
  epicycles: {
    title: 'Epicycles & Tycho Brahe’s Star Tables',
    plainWords: 'An epicycle is a small circle rolling along a bigger circle—invented to keep Earth at the center of the universe.',
    bullets: [
      '<strong>Retrograde Motion:</strong> Sometimes Mars appears to stop and loop backward across the stars. Ptolemy added spinning sub-circles (epicycles) to explain it, while Copernicus showed it naturally happens when faster Earth overtakes Mars.',
      '<strong>Tycho Brahe’s Naked-Eye Precision:</strong> Before telescopes existed, Tycho built giant brass quadrants and measured Mars’s position to within 1–2 arcminutes (about 1/30th the width of the full Moon!).',
      '<strong>The 8-Arcminute Clue:</strong> Even with Copernicus’s Sun-centered circles, Mars was still off by 8 arcminutes from Tycho’s table—proving circular orbits were wrong.',
    ],
    realWorld: 'Real-World Connection: Scientists never ignore small measurement errors! Today, GPS satellites and weather models rely on spotting tiny discrepancies between predictions and real-world measurements.',
  },
  kepler: {
    title: 'Kepler’s Elliptical Orbits & T² = a³',
    plainWords: 'Planets travel in slightly stretched ovals (ellipses) with the Sun off-center—and farther planets always take much longer to orbit.',
    bullets: [
      '<strong>Ellipses & Eccentricity (e):</strong> A circle has eccentricity 0. Stretching Mars’s orbit to e = 0.093 aligns it perfectly with Tycho Brahe’s observations!',
      '<strong>Equal Areas in Equal Times:</strong> A planet speeds up when closest to the Sun and slows down when farthest away.',
      '<strong>Kepler’s Third Law (T² = a³):</strong> Measure a planet’s average distance from the Sun in Earth-distances (AU, called <em>a</em>) and its orbital year in Earth-years (<em>T</em>). The square of the time (T²) always equals the cube of the distance (a³)!',
    ],
    realWorld: 'Real-World Connection: NASA mission planners still use Kepler’s Third Law every day to calculate transfer orbits for Mars rovers, space telescopes, and exoplanet discoveries.',
  },
  jupiter: {
    title: 'Galileo’s Telescope & Jupiter’s Four Moons',
    plainWords: 'In 1610, Galileo pointed a homemade brass spyglass at Jupiter and discovered four tiny "stars" orbiting Jupiter—not Earth!',
    bullets: [
      '<strong>Nightly Sketching:</strong> Because the four moons (Io, Europa, Ganymede, and Callisto) orbit at different speeds, their straight-line pattern changes every single night.',
      '<strong>Eclipses & Transits:</strong> When a moon slips behind Jupiter’s dark shadow, it vanishes (an eclipse)! Timing these eclipses proves the moons circle right around Jupiter.',
      '<strong>Why It Matters:</strong> The old geocentric theory claimed everything in the heavens orbited Earth. Jupiter’s mini solar system shattered that rule in one week.',
    ],
    realWorld: 'Real-World Connection: Galileo’s nightly logbook sketches are an early example of time-series data collection—the same method astronomers use today to track asteroids and detect distant exoplanets.',
  },
  venus: {
    title: 'The Phases of Venus: Final Proof',
    plainWords: 'Just like our Moon, Venus shows lit phases through a telescope—and seeing a "Full" Venus is impossible if Venus stays between Earth and the Sun.',
    bullets: [
      '<strong>Geocentric Failure:</strong> In Ptolemy’s Earth-centered model, Venus’s epicycle stays between Earth and the Sun, so we could only ever see dark or thin crescent phases.',
      '<strong>Heliocentric Prediction:</strong> When Venus orbits the Sun, it passes behind the Sun (looking small and nearly <em>Full</em>) and swings close to Earth (looking huge and a <em>Thin Crescent</em>).',
      '<strong>Case Closed:</strong> Galileo observed the complete cycle—Crescent, Quarter, Gibbous, and Full—providing decisive visual proof that planets orbit the Sun.',
    ],
    realWorld: 'Real-World Connection: Comparing competing models against a "smoking gun" prediction is the core of the modern scientific method—used in medicine, engineering, and climate science.',
  },
};

export interface TychoObservation {
  date: string;
  observedLonDeg: number;
  circularPredDeg: number;
  errorArcmin: number;
  note: string;
}

export const TYCHO_MARS_TABLE: TychoObservation[] = [
  { date: '1582 Dec 26', observedLonDeg: 105.42, circularPredDeg: 105.44, errorArcmin: 1.2, note: 'Near aphelion' },
  { date: '1585 Jan 31', observedLonDeg: 141.18, circularPredDeg: 141.25, errorArcmin: 4.2, note: 'Retrograde loop' },
  { date: '1587 Mar 06', observedLonDeg: 175.60, circularPredDeg: 175.74, errorArcmin: 8.4, note: 'Peak 8\' error!' },
  { date: '1589 Apr 15', observedLonDeg: 214.85, circularPredDeg: 214.98, errorArcmin: 7.8, note: 'Breaks circle!' },
  { date: '1591 Jun 08', observedLonDeg: 266.30, circularPredDeg: 266.35, errorArcmin: 3.0, note: 'Near perihelion' },
];

export interface KeplerPlanetPreset {
  name: string;
  aAU: number;
  color: string;
}

export const KEPLER_PRESETS: KeplerPlanetPreset[] = [
  { name: 'Mercury', aAU: 0.39, color: '#b7a99a' },
  { name: 'Venus', aAU: 0.72, color: '#e8c97d' },
  { name: 'Earth', aAU: 1.0, color: '#5fa4e6' },
  { name: 'Mars', aAU: 1.52, color: '#d96941' },
  { name: 'Mystery World (T = 8 yr)', aAU: 4.0, color: '#9c7ce8' },
];

export interface GalileanMoonDef {
  name: string;
  periodDays: number;
  orbitRadiusJupiterRadii: number;
  color: string;
  radiusPx: number;
  phaseOffset: number;
}

export const GALILEAN_MOONS: GalileanMoonDef[] = [
  { name: 'Io', periodDays: 1.769, orbitRadiusJupiterRadii: 2.35, color: '#f5d469', radiusPx: 4.2, phaseOffset: 0.3 },
  { name: 'Europa', periodDays: 3.551, orbitRadiusJupiterRadii: 3.35, color: '#d8e7f5', radiusPx: 3.8, phaseOffset: 2.1 },
  { name: 'Ganymede', periodDays: 7.155, orbitRadiusJupiterRadii: 4.65, color: '#d2b895', radiusPx: 4.8, phaseOffset: 4.2 },
  { name: 'Callisto', periodDays: 16.689, orbitRadiusJupiterRadii: 6.2, color: '#a89d94', radiusPx: 4.3, phaseOffset: 1.1 },
];

export const VENUS_PHASES: Array<{ id: VenusPhaseId; label: string; desc: string }> = [
  { id: 'crescent', label: 'Thin Crescent', desc: 'Large & near Earth' },
  { id: 'quarter', label: 'Quarter Phase', desc: 'Half-lit at side' },
  { id: 'gibbous', label: 'Gibbous Phase', desc: 'More than half lit' },
  { id: 'full', label: 'Nearly Full', desc: 'Small & far side of Sun' },
];

export interface GlossaryEntry {
  term: string;
  def: string;
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  { term: 'Geocentric Model', def: 'The ancient idea (perfected by Ptolemy) that Earth sits motionless at the center of the universe while the Sun and planets orbit around it.' },
  { term: 'Heliocentric Model', def: 'The Sun-centered model (proposed by Copernicus and refined by Kepler & Galileo) where Earth and all other planets orbit the Sun.' },
  { term: 'Epicycle', def: 'A small circular orbit whose center rides along a larger circle (the deferent). Used in geocentric astronomy to imitate retrograde loops.' },
  { term: 'Retrograde Motion', def: 'The temporary backward (westward) path a planet appears to trace across the background stars when Earth overtakes it in orbit.' },
  { term: 'Arcminute (\')', def: 'A tiny angle equal to 1/60th of one degree. Tycho Brahe’s naked-eye tables were accurate to ~2 arcminutes—sharp enough to catch an 8\' circular-orbit error.' },
  { term: 'Ellipse & Eccentricity (e)', def: 'A stretched oval shape. Eccentricity measures how stretched it is: e = 0 is a perfect circle; Mars has e = 0.093.' },
  { term: 'Astronomical Unit (AU)', def: 'The average distance between Earth and the Sun (~93 million miles / 150 million km). Used as the yardstick "a" in Kepler’s Third Law.' },
  { term: 'Kepler’s Third Law (T² = a³)', def: 'The square of a planet’s orbital period in Earth years (T²) equals the cube of its average distance from the Sun in AU (a³).' },
  { term: 'Galilean Moons', def: 'Jupiter’s four largest moons—Io, Europa, Ganymede, and Callisto—discovered by Galileo in 1610 with a homemade telescope.' },
  { term: 'Eclipse & Transit', def: 'An eclipse happens when a moon passes into Jupiter’s dark shadow and disappears; a transit happens when a moon crosses in front of Jupiter.' },
  { term: 'Phases of Venus', def: 'The changing sunlit shape of Venus (crescent, quarter, gibbous, full) seen from Earth as Venus orbits the Sun.' },
];

export function createDefaultProgress(): ChapterProgress {
  return {
    comparedModels: false,
    loggedTychoError: false,
    matchedMarsEllipse: false,
    solvedKeplerLaw: false,
    jupiterSketches: [],
    loggedJupiterEclipse: false,
    loggedVenusPhases: [],
    comparedVenusModels: false,
  };
}

export function createDefaultSave(): ObservatorySaveData {
  return {
    schemaVersion: 1,
    activeChapter: 'epicycles',
    unlockedChapters: ['epicycles'],
    completedChapters: [],
    seenWizards: [],
    tutorialDone: false,
    score: 0,
    progress: createDefaultProgress(),
  };
}
