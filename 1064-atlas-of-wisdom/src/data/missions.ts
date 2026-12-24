import type { ConceptCard, GlossaryEntry, MissionConfig } from '../types';

export const MISSIONS: MissionConfig[] = [
  {
    id: 1,
    city: 'Baghdad · House of Wisdom',
    title: 'The Baghdad Sunset Calibration',
    eraNote: 'Align the darkroom optics, brass astrolabe, and degree scale before night settles over the Tigris.',
    sundownSeconds: 150,
    optics: {
      dualLamp: false,
      targetAperture: 0.34,
      targetScreenDist: 0.62,
      targetLampY: 0.0,
      targetMagnification: 1.0,
      tolerance: 0.11,
      prompt: 'Test the straight-line light hypothesis, then tune the pinhole aperture and screen distance to project a crisp inverted flame.',
    },
    astrolabe: {
      cityLatitude: 33,
      targetAltitudeDeg: 34,
      targetReteDeg: 120,
      constellationName: 'The Navigator Triangle',
      stars: [
        { name: 'Vega', constellation: 'Lyra', x: -0.36, y: -0.28, magnitude: 1.0, fact: 'Bright blue-white star used as a zenith marker over Baghdad.' },
        { name: 'Altair', constellation: 'Aquila', x: 0.34, y: 0.22, magnitude: 0.9, fact: 'Means "the flying eagle" — anchors the southern meridian.' },
        { name: 'Deneb', constellation: 'Cygnus', x: 0.16, y: -0.44, magnitude: 0.85, fact: 'High northern beacon that completes the summer navigation triangle.' },
      ],
      prompt: 'Rotate the brass Alidade to 34° solar altitude and align the Rete to 120° before dusk, then lock 3 navigation stars.',
    },
    algebra: {
      b: 6,
      c: 16,
      solutionX: 2,
      cornerChoices: [6, 9, 12],
      rootChoices: [2, 3, 5],
      unitLabel: 'mm degree-notch spacing',
      prompt: 'Complete the geometric square for x² + 6x = 16 to find the exact brass rim spacing (x).',
    },
  },
  {
    id: 2,
    city: 'Cairo · Citadel Darkroom',
    title: 'The Cairo Empirical Proof',
    eraNote: 'Prove with dual lamps that light rays cross in straight lines, calibrate for Cairo latitude, and compute Vernier spacing.',
    sundownSeconds: 135,
    optics: {
      dualLamp: true,
      targetAperture: 0.30,
      targetScreenDist: 0.74,
      targetLampY: 0.18,
      targetMagnification: 1.25,
      tolerance: 0.10,
      prompt: 'Observe dual-lamp straight-line crossing: focus both inverted flames cleanly onto the vellum screen.',
    },
    astrolabe: {
      cityLatitude: 30,
      targetAltitudeDeg: 26,
      targetReteDeg: 215,
      constellationName: 'The Nile Caravan Stars',
      stars: [
        { name: 'Sirius', constellation: 'Canis Major', x: 0.38, y: 0.34, magnitude: 1.0, fact: 'Brightest star in the night sky — guides Nile river navigation.' },
        { name: 'Rigel', constellation: 'Orion', x: -0.30, y: 0.24, magnitude: 0.92, fact: 'Brilliant blue supergiant marking the southwestern corner of Orion.' },
        { name: 'Betelgeuse', constellation: 'Orion', x: -0.14, y: -0.30, magnitude: 0.88, fact: 'Warm amber star easy to spot through Cairo desert twilight.' },
      ],
      prompt: 'Set the Alidade to 26° and align the Rete to 215° for Cairo (30° N), then chart the Nile Caravan Stars.',
    },
    algebra: {
      b: 8,
      c: 20,
      solutionX: 2,
      cornerChoices: [8, 16, 24],
      rootChoices: [2, 4, 6],
      unitLabel: 'mm Vernier scale spacing',
      prompt: 'Complete the geometric square for x² + 8x = 20 to compute the Vernier sighting spacing (x).',
    },
  },
  {
    id: 3,
    city: 'Baghdad & Cairo · Grand Atlas',
    title: 'The Grand Atlas Trial',
    eraNote: 'Master all three stations against a swift twilight to seal the House of Wisdom celestial atlas.',
    sundownSeconds: 120,
    optics: {
      dualLamp: true,
      targetAperture: 0.28,
      targetScreenDist: 0.82,
      targetLampY: -0.16,
      targetMagnification: 1.45,
      tolerance: 0.09,
      prompt: 'Achieve high-magnification focus with the dual lamps to record exact optical ray geometry.',
    },
    astrolabe: {
      cityLatitude: 32,
      targetAltitudeDeg: 19,
      targetReteDeg: 305,
      constellationName: 'The North Star Crown',
      stars: [
        { name: 'Polaris', constellation: 'Ursa Minor', x: 0.02, y: -0.06, magnitude: 0.95, fact: 'Sits near the celestial north pole — its altitude equals your latitude!' },
        { name: 'Caph', constellation: 'Cassiopeia', x: -0.42, y: -0.22, magnitude: 0.85, fact: 'Points directly across the polar circle for desert wayfinding.' },
        { name: 'Aldebaran', constellation: 'Taurus', x: 0.40, y: 0.28, magnitude: 0.9, fact: 'Means "the follower" — trails the Pleiades across the night sky.' },
      ],
      prompt: 'Beat the swift sunset: set Alidade to 19° and Rete to 305°, then lock Polaris and the northern stars.',
    },
    algebra: {
      b: 10,
      c: 39,
      solutionX: 3,
      cornerChoices: [10, 20, 25],
      rootChoices: [3, 5, 8],
      unitLabel: 'mm master rim spacing',
      prompt: 'Complete the geometric square for x² + 10x = 39 to engrave the master astrolabe rim (x).',
    },
  },
];

export const TUTORIAL_STEPS: Array<{
  kicker: string;
  title: string;
  body: string;
  tip: string;
}> = [
  {
    kicker: 'Welcome · House of Wisdom',
    title: 'Greetings, Young Scholar!',
    body: 'I am Master Zayd, Archivist of the House of Wisdom. Tonight we are completing our celestial atlas linking Baghdad and Cairo. You will work across three hands-on bench stations: Optics, the Brass Astrolabe, and Geometric Algebra.',
    tip: 'You can switch between stations at any time using the golden tabs at the top of the screen.',
  },
  {
    kicker: 'Step 2 · Racing the Setting Sun',
    title: 'Watch the Sundown Timer',
    body: 'The sun is sinking toward the horizon! Try to calibrate the Brass Astrolabe before sunset to earn a Golden Hour Bonus. When dusk falls, the observatory sky turns to starlight so you can chart constellations.',
    tip: 'No need to panic if night falls early — you can still finish every station and complete the mission!',
  },
  {
    kicker: 'Step 3 · Real Science & Math',
    title: 'Experiment, Measure, and Prove',
    body: 'Every station mirrors a real historical breakthrough: proving light travels in straight lines, measuring star angles to find your location, and solving equations with physical geometric squares. Open the Glossary anytime for plain-English definitions.',
    tip: 'Ready to begin? Let us light the darkroom lamp and start Station 1!',
  },
];

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  optics: {
    id: 'optics',
    kicker: 'Station 1 · Empirical Optics',
    title: 'The Camera Obscura & Straight-Line Light',
    summary: 'For centuries, people argued over whether our eyes shoot out invisible "eye-beams" to see, or whether light travels from objects into our eyes.',
    plainEnglish: 'A Camera Obscura ("dark room") has one tiny pinhole. Light rays travel in straight lines: rays from the top of the flame angle downward through the pinhole, and rays from the bottom angle upward — projecting a sharp upside-down image!',
    realWorld: 'This exact principle is how modern digital cameras, telescopes, and even the human eye lens work today — and testing ideas with controlled experiments became the foundation of the scientific method.',
    steps: [
      '1. Pick a hypothesis ("Eye-Beam" vs. "Straight-Line Light") and run the darkroom test.',
      '2. Adjust the Pinhole Aperture (too wide = blurry; too small = dim) and Screen Distance until Focus reaches 90%+.',
      '3. Click "Record Proof" once the inverted projection locks in!',
    ],
  },
  astrolabe: {
    id: 'astrolabe',
    kicker: 'Station 2 · Celestial Navigation',
    title: 'The Brass Astrolabe',
    summary: 'An astrolabe is a handheld brass "sky computer" used across medieval Baghdad, Cairo, and sea voyages to tell time and find latitude.',
    plainEnglish: 'You aim the rotating sighting bar (Alidade) at the sun or a star to measure its height above the horizon (Altitude in degrees), then spin the pierced star wheel (Rete) to match the sky.',
    realWorld: 'Measuring star altitude is the ancestor of nautical sextants and modern spacecraft star-trackers!',
    steps: [
      '1. Drag directly on the brass astrolabe (or use the dial buttons) to align the Alidade to the target degree.',
      '2. Rotate the golden Rete ring to match the target azimuth angle before the sun sets.',
      '3. Click "Lock Calibration" to switch to the Nighttime Starlight Chart!',
    ],
  },
  starlight: {
    id: 'starlight',
    kicker: 'Station 2B · Nighttime Navigation',
    title: 'Starlight Constellation Chart',
    summary: 'Now that twilight has deepened, bright navigation stars shine above the observatory dome.',
    plainEnglish: 'By centering the golden sighting reticle on three known stars, scholars confirm their exact compass heading and latitude coordinates.',
    realWorld: 'Before GPS satellites, travelers across deserts and oceans relied on star charts and the altitude of Polaris to know how far north they were.',
    steps: [
      '1. Click or tap the highlighted pulsing navigation star on the cobalt sky dome.',
      '2. Lock all three constellation stars in sequence to chart the celestial triangle!',
    ],
  },
  algebra: {
    id: 'algebra',
    kicker: 'Station 3 · Al-Jabr (Geometric Algebra)',
    title: 'Completing the Square',
    summary: 'Long before modern algebraic symbols, House of Wisdom mathematicians solved equations like x² + 6x = 16 by literally building geometric squares!',
    plainEnglish: 'Take an x² square and split the bx rectangle into two equal halves (b/2 by x), placing one on the right and one on the bottom. A small square corner is missing — add (b/2)² to both sides to make one big perfect square!',
    realWorld: 'Completing the square is used in engineering, physics trajectories, computer graphics curves, and precision instrument engraving.',
    steps: [
      '1. Place the cobalt x² square and both gold (b/2)x rectangles onto the blueprint grid (click/tap a piece or drag it).',
      '2. Choose the exact missing corner square (b/2)² to complete the big square.',
      '3. Solve for x to engrave the astrolabe scale spacing!',
    ],
  },
};

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Camera Obscura',
    station: 'Optics',
    definition: 'Latin for "dark room." A darkened box or room with a tiny pinhole that projects an upside-down image of the bright outside scene onto the opposite wall.',
  },
  {
    term: 'Empirical Method',
    station: 'Optics',
    definition: 'Testing an idea with careful, repeatable experiments and measurements rather than guessing. If a test disproves a theory, we update our model!',
  },
  {
    term: 'Aperture',
    station: 'Optics',
    definition: 'The size of the opening that lets light through. A wide aperture lets in lots of light but blurs the image; a small aperture makes a sharper picture.',
  },
  {
    term: 'Astrolabe',
    station: 'Astrolabe',
    definition: 'A precision brass disk modeling the night sky. Scholars used it to measure the height of the sun and stars, tell time, and navigate.',
  },
  {
    term: 'Alidade',
    station: 'Astrolabe',
    definition: 'The rotating brass sighting rule with a pointer on each end used to measure an object\'s angle (altitude) above the horizon.',
  },
  {
    term: 'Rete',
    station: 'Astrolabe',
    definition: 'The ornate pierced golden star-map wheel that rotates over the astrolabe\'s engraved latitude plate to show how stars move across the sky.',
  },
  {
    term: 'Altitude (Astronomy)',
    station: 'Astrolabe',
    definition: 'How high a star or the sun appears above the flat horizon, measured from 0° (horizon) to 90° (straight overhead).',
  },
  {
    term: 'Completing the Square',
    station: 'Algebra',
    definition: 'A visual and algebraic method that turns x² + bx into a perfect square (x + b/2)² by adding the missing corner piece (b/2)² to both sides.',
  },
  {
    term: 'Algorithm',
    station: 'Algebra',
    definition: 'A clear, step-by-step recipe for solving a math or computing problem reliably every time — named after medieval Baghdad algebra treatises.',
  },
];
