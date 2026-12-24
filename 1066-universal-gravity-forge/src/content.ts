import type { DialoguePayload, DiscoveryId, GlossaryTerm, JournalEntry, TutorialStep } from './types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 1,
    labMode: 'cannon',
    highlightElementId: 'btn-fire',
    textDesktop: 'Step 1: Press Space or click Fire Cannon at 4.5 km/s to watch gravity pull the cannonball back to Earth.',
    textTouch: 'Step 1: Tap Fire Cannon at 4.5 km/s to watch gravity pull the cannonball back to Earth.',
    goalDiscovery: 'suborbital',
  },
  {
    id: 2,
    labMode: 'cannon',
    highlightElementId: 'wrap-velocity',
    textDesktop: 'Step 2: Raise Launch Velocity near 7.9 km/s (Up/Down or slider) and fire to reach a Circular Orbit!',
    textTouch: 'Step 2: Slide Launch Velocity near 7.9 km/s and tap Fire Cannon to reach a Circular Orbit!',
    goalDiscovery: 'circular',
  },
  {
    id: 3,
    labMode: 'cannon',
    highlightElementId: 'wrap-velocity',
    textDesktop: 'Step 3: Increase velocity to ~9.5 km/s and fire to stretch the path into an Elliptical Orbit.',
    textTouch: 'Step 3: Slide velocity to ~9.5 km/s and tap Fire Cannon to stretch an Elliptical Orbit.',
    goalDiscovery: 'elliptical',
  },
  {
    id: 4,
    labMode: 'cannon',
    highlightElementId: 'wrap-velocity',
    textDesktop: 'Step 4: Push velocity past 11.2 km/s and fire to reach Escape Velocity and leave Earth behind!',
    textTouch: 'Step 4: Slide velocity past 11.2 km/s and tap Fire Cannon to reach Escape Velocity!',
    goalDiscovery: 'escape',
  },
  {
    id: 5,
    labMode: 'prism',
    highlightElementId: 'tab-prism',
    textDesktop: 'Step 5: Open Prism Lab and rotate both prisms to split white sunlight into a rainbow, then recombine it!',
    textTouch: 'Step 5: Tap Prism Lab and rotate both prisms to split white sunlight and recombine the rainbow!',
    goalDiscovery: 'prism',
  },
];

export const DISCOVERY_DIALOGUES: Record<DiscoveryId, DialoguePayload> = {
  suborbital: {
    tag: 'Experiment 1 — Falling Short',
    title: 'The Falling Apple & The Cannonball',
    text: 'Your cannonball curved forward and fell back to Earth—just like an apple dropping from a tree! Notice how the upper-atmosphere wind shear gently brushed against it on the way down.',
    termLabel: 'Sub-Orbital Trajectory',
    termDefinition: 'A curved path where an object moves forward too slowly to stay in space, so gravity pulls it back to Earth’s surface.',
    unlockedJournalId: 'suborbital',
  },
  circular: {
    tag: 'Milestone Unlocked — Circular Orbit!',
    title: 'Falling Around the Earth!',
    text: 'Magnificent! At about 7.9 km/s, the cannonball falls toward Earth at the exact same rate that Earth’s round surface curves away beneath it. It is endlessly falling—and endlessly missing!',
    termLabel: 'Orbital Velocity (~7.9 km/s near Earth)',
    termDefinition: 'The sideways speed needed for gravity’s pull to bend a straight path into a smooth, repeating circle around a planet.',
    unlockedJournalId: 'circular',
  },
  elliptical: {
    tag: 'Milestone Unlocked — Elliptical Orbit!',
    title: 'Stretched Circles of the Heavens',
    text: 'By launching faster than circular speed, your cannonball climbs high into space where gravity weakens (1/r²), slows down at its farthest point, then swings back fast near Earth!',
    termLabel: 'Elliptical Orbit',
    termDefinition: 'An oval-shaped orbit where an object speeds up when close to the planet and slows down when far away.',
    unlockedJournalId: 'elliptical',
  },
  escape: {
    tag: 'Milestone Unlocked — Escape Velocity!',
    title: 'Breaking Free of Gravity’s Well',
    text: 'Past 11.2 km/s, Earth’s gravity weakens faster than it can pull the cannonball back. Real deep-space probes like Voyager use this exact threshold to journey to other planets!',
    termLabel: 'Escape Velocity (~11.2 km/s from Earth)',
    termDefinition: 'The minimum launch speed needed to coast away from a planet’s gravitational pull forever without falling back.',
    unlockedJournalId: 'escape',
  },
  prism: {
    tag: 'Optics Discovery — Twin Prisms Mastered!',
    title: 'White Light Holds Every Color',
    text: 'You split pure sunlight into a glowing rainbow with Prism 1, then recombined those colors back into white light with Prism 2! That proves glass does not dye light—white sunlight already contains the whole spectrum.',
    termLabel: 'Refraction & Dispersion',
    termDefinition: 'Light bends (refracts) when entering glass. Each color bends at a slightly different angle, spreading white light into a rainbow (dispersion).',
    unlockedJournalId: 'prism',
  },
};

export const WIND_SHEAR_DIALOGUE: DialoguePayload = {
  tag: 'Atmospheric Notice',
  title: 'Wind Shear & Atmospheric Drag',
  text: 'Watch the swirling dust wisps around Earth’s rim! Those glowing bands mark upper-atmosphere wind shear. When a low projectile grazes them, air resistance steals speed and pulls its orbit lower—just like real satellites need to orbit above Earth’s air.',
  termLabel: 'Atmospheric Drag',
  termDefinition: 'Friction caused by air molecules pushing against a moving object, slowing it down and lowering its orbit.',
};

export const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'suborbital',
    number: 1,
    title: 'One Law for Earth and Sky',
    date: 'Principia, Book III (1687)',
    unlockHint: 'Fire the mountaintop cannon at a low speed (< 7 km/s) to observe a sub-orbital arc.',
    body: 'Before Isaac Newton, scholars believed Earthly objects fell downward while heavenly bodies like the Moon moved in separate, magical circles. Newton imagined a cannon atop a mountain higher than the atmosphere: fire softly, and the ball drops like an apple; fire faster, and the arc stretches farther around the curved Earth.',
    mathNote: 'Universal Gravity: F = G × (m₁ × m₂) / r² — Every mass attracts every other mass, weakening with the square of distance r.',
  },
  {
    id: 'circular',
    number: 2,
    title: 'Newton’s Real Moon Calculation',
    date: 'Woolsthorpe Notebook (1666–1687)',
    unlockHint: 'Achieve a stable Circular Orbit (~7.9 km/s) all the way around Earth.',
    body: 'To prove the same gravity holds the Moon, Newton compared a falling apple to the Moon’s orbit. The Moon sits 60 Earth-radii away. By the inverse-square law, Earth’s pull there should be 60² = 3,600 times weaker. Sure enough, while an apple falls 4.9 meters in 1 second, the Moon curves toward Earth by 4.9 m ÷ 3,600 = 1.36 millimeters per second—a perfect match!',
    mathNote: 'Near-Earth Circular Speed: v = √(GM / r) ≈ 7.91 km/s (over 17,600 mph!).',
  },
  {
    id: 'elliptical',
    number: 3,
    title: 'Why Planets Travel in Ellipses',
    date: 'Principia, Book I (1687)',
    unlockHint: 'Launch between ~8.8 and 10.6 km/s to complete a stretched Elliptical Orbit.',
    body: 'Johannes Kepler had discovered that planets trace ovals (ellipses) around the Sun, moving faster when close and slower when far. Newton used his new calculus and inverse-square gravity law to mathematically prove that ANY inverse-square force naturally produces elliptical orbits!',
    mathNote: 'At high altitude (apogee), r is larger so gravity is weaker and speed drops; at low altitude (perigee), speed peaks again.',
  },
  {
    id: 'escape',
    number: 4,
    title: 'Escaping Earth’s Gravity Well',
    date: 'Celestial Mechanics & Modern Spaceflight',
    unlockHint: 'Fire at 11.2 km/s or faster so the projectile breaks free into deep space.',
    body: 'Because gravity fades as 1/r², there is a finite speed where a projectile’s forward energy equals the total pull of Earth all the way to infinity. Today, mission engineers use this exact equation to send rovers to Mars and telescopes past the Moon.',
    mathNote: 'Escape Velocity: v_escape = √(2GM / r) = √2 × v_circular ≈ 11.19 km/s.',
  },
  {
    id: 'prism',
    number: 5,
    title: 'The Crucial Prism Experiment',
    date: 'Opticks (1672 / 1704)',
    unlockHint: 'Visit the Prism Lab and align both glass prisms to split and recombine white sunlight.',
    body: 'Before publishing Principia, Newton darkened his room, let a thin beam of sunlight through a shutter, and passed it through two glass prisms. The first split white light into a rainbow; the second recombined the rainbow back into pure white light—proving colors belong to light itself, not the glass.',
    mathNote: 'Shorter wavelengths (violet ~400 nm) bend more sharply in glass than longer wavelengths (red ~700 nm).',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Universal Gravity (F = Gm₁m₂/r²)',
    plainMeaning: 'An invisible pulling force between any two objects with mass. Bigger mass means stronger pull; greater distance means rapidly weaker pull.',
    example: 'Doubling your distance from Earth’s center cuts gravity’s pull to one-fourth (1/2² = 1/4).',
  },
  {
    term: 'Orbital Velocity',
    plainMeaning: 'The sideways speed needed to continuously fall around a planet without hitting it.',
    example: 'The International Space Station races sideways at ~7.7 km/s so it stays in orbit.',
  },
  {
    term: 'Elliptical Orbit',
    plainMeaning: 'A stretched oval path around a planet or star.',
    example: 'Comets and many weather satellites follow elliptical orbits, swinging close and then far away.',
  },
  {
    term: 'Escape Velocity',
    plainMeaning: 'The launch speed required to break completely free of a planet’s gravity without needing extra rocket fuel.',
    example: 'From Earth’s surface, escape velocity is about 11.2 km/s (about 25,000 mph).',
  },
  {
    term: 'Wind Shear & Atmospheric Drag',
    plainMeaning: 'Bands of moving air in the upper atmosphere that push on fast-moving objects and slow them down through friction.',
    example: 'Rockets climb above the thickest air first so drag does not slow them out of orbit.',
  },
  {
    term: 'Refraction & Dispersion',
    plainMeaning: 'The bending of light as it passes from air into glass. Because each color bends slightly differently, white sunlight fans out into a rainbow.',
    example: 'Raindrops act like tiny prisms in the sky to create natural rainbows.',
  },
];
