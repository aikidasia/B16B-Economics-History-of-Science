import { BadgeInfo, ChapterId, ConceptCard, LibraryWing, ScrollItem, TutorialStep } from './types';

export const CHAPTER_META: Record<
  ChapterId,
  { number: number; title: string; subtitle: string; badgeId: BadgeInfo['id']; sceneKey: string }
> = {
  chapter1: {
    number: 1,
    title: "Chapter 1: Eratosthenes' Shadow",
    subtitle: "Compare noon shadows in Syene and Alexandria to measure Earth's circumference.",
    badgeId: 'earth_measurer',
    sceneKey: 'Chapter1Scene',
  },
  chapter2: {
    number: 2,
    title: "Chapter 2: Archimedes' Buoyancy Bath",
    subtitle: 'Submerge a royal crown and pure gold bar to compare water displacement and density.',
    badgeId: 'crown_detective',
    sceneKey: 'Chapter2Scene',
  },
  chapter3: {
    number: 3,
    title: 'Chapter 3: The Great Library Catalog',
    subtitle: 'Sort incoming papyrus scrolls into the Great Library wings using scientific clues.',
    badgeId: 'master_librarian',
    sceneKey: 'Chapter3Scene',
  },
};

export const BADGES: BadgeInfo[] = [
  {
    id: 'earth_measurer',
    name: 'Earth Measurer',
    icon: '☀',
    chapter: 'chapter1',
    description: "Calculated Earth's circumference within 2% using noon shadows and geometry.",
  },
  {
    id: 'crown_detective',
    name: 'Crown Detective',
    icon: '♛',
    chapter: 'chapter2',
    description: 'Used water displacement and density to uncover silver inside a golden crown.',
  },
  {
    id: 'master_librarian',
    name: 'Master Librarian',
    icon: '📜',
    chapter: 'chapter3',
    description: 'Classified ancient scientific scrolls into the Great Library of Alexandria.',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    tag: 'Welcome, Natural Philosopher',
    title: 'Measure the World with Curiosity',
    body: 'Over 2,200 years ago, scholars in ancient Egypt and Greece proved you do not need satellites or computers to understand the universe—just careful observation, sticks, shadows, and water!',
    tip: 'Your goal is to complete 3 hands-on experiments and earn all 3 Scholar Badges.',
  },
  {
    tag: 'How to Interact',
    title: 'Drag, Tap & Measure',
    body: 'Each lab gives you real classical instruments. Drag glowing golden handles to measure shadow angles, dip crowns and gold ingots into water vessels, and sort papyrus scrolls onto library shelves.',
    tip: 'Prefer buttons or a phone screen? Every experiment also works smoothly with single taps or arrow keys!',
  },
  {
    tag: 'Learn as You Explore',
    title: 'Concept Guides & Real-World Links',
    body: 'Whenever a new scientific idea appears, a short papyrus note will explain it in plain, everyday language and connect it to modern science.',
    tip: 'You can open the Map or Guide anytime from the top bar. Ready to begin in Syene and Alexandria?',
  },
];

export const CONCEPTS: Record<string, ConceptCard> = {
  shadow_angles: {
    id: 'shadow_angles',
    tag: 'Chapter 1 • Geometry & Light',
    title: 'Noon Shadows & Parallel Sunbeams',
    body: [
      'Because the Sun is very far away, its light rays reach Earth almost completely parallel—like straight railroad tracks.',
      'At high noon on the summer solstice in Syene, sunlight shines straight down a deep well (0° shadow). Yet at the exact same moment in Alexandria to the north, a tall stick casts a 7.2° shadow because Earth curves!',
    ],
    vocabTerm: 'Gnomon (NOH-mon)',
    vocabDef: 'A vertical stick or pillar used to cast a shadow and measure the angle of the Sun.',
    realWorld:
      'Modern GPS satellites, solar-panel installers, and architects still calculate sun angles to map Earth and aim solar panels for maximum energy.',
  },
  circumference_ratio: {
    id: 'circumference_ratio',
    tag: 'Chapter 1 • Circle Ratios',
    title: 'From One Slice to the Whole Planet',
    body: [
      'A full circle around Earth is 360°. The 7.2° shadow angle in Alexandria matches the angle between Syene and Alexandria at the center of Earth!',
      'By finding how many 7.2° slices fit into 360°, and multiplying by the walked distance between the two cities, we can measure the entire planet.',
    ],
    vocabTerm: 'Circumference',
    vocabDef: 'The total distance all the way around the outside of a circle or sphere.',
    realWorld:
      'Engineers use this exact same ratio idea whenever they scale a small blueprint measurement up to build bridges, tracks, or spacecraft orbits.',
  },
  buoyancy_displacement: {
    id: 'buoyancy_displacement',
    tag: 'Chapter 2 • Density & Water',
    title: 'Water Displacement & Density',
    body: [
      'When you lower an object completely underwater, it pushes aside (displaces) an amount of water equal to its own volume—the space it takes up.',
      'Pure gold is very dense: 1,000 grams of gold packs into a small space. Silver is less dense, so 1,000 grams of silver takes up MORE space and pushes the water level higher!',
    ],
    vocabTerm: 'Displacement',
    vocabDef: 'The amount of liquid pushed out of the way when an object is submerged in it.',
    realWorld:
      'Shipbuilders, submarine engineers, and chemists use displacement and density every day to measure irregular shapes and keep giant cargo ships floating safely.',
  },
  library_classification: {
    id: 'library_classification',
    tag: 'Chapter 3 • Information Science',
    title: 'Cataloging Knowledge in the Great Library',
    body: [
      'The Great Library of Alexandria held hundreds of thousands of papyrus scrolls. Without an organized catalog, no scholar could ever find the scroll they needed!',
      'Read each scroll’s clue and place it into the matching Library Wing: Astronomy & Geometry, Physics & Mechanics, or Geography & Navigation.',
    ],
    vocabTerm: 'Classification',
    vocabDef: 'Grouping items or ideas by shared topics so anyone can locate and compare them quickly.',
    realWorld:
      'Ancient library catalogs inspired modern public libraries (like the Dewey Decimal System) and the search indexes powering websites and digital databases today.',
  },
};

export const LIBRARY_WINGS: Record<LibraryWing, { name: string; shortName: string; color: number; hex: string; desc: string }> = {
  astronomy: {
    name: 'Astronomy & Geometry',
    shortName: 'Astronomy',
    color: 0xc9922c,
    hex: '#b57d18',
    desc: 'Sun angles, circles, stars & planetary math',
  },
  physics: {
    name: 'Physics & Mechanics',
    shortName: 'Physics',
    color: 0x22668d,
    hex: '#22668d',
    desc: 'Water displacement, density, buoyancy & levers',
  },
  geography: {
    name: 'Geography & Navigation',
    shortName: 'Geography',
    color: 0x4c7036,
    hex: '#4c7036',
    desc: 'Maps, latitudes, stadia distances & sea routes',
  },
};

export const LIBRARY_SCROLLS: ScrollItem[] = [
  {
    id: 'scroll_gnomon',
    title: 'On Noon Shadows & Circles',
    excerpt: '“A 7.2-degree shadow is one fiftieth of a 360-degree circle around the curved Earth.”',
    wing: 'astronomy',
    hint: 'Look at the keywords: “7.2-degree shadow” and “360-degree circle”—that is pure geometry and sun measurement!',
    learnedNote: 'Cataloged in Astronomy & Geometry! Shadow angles connect sunlight to circle geometry.',
  },
  {
    id: 'scroll_crown',
    title: 'On Floating Bodies & Gold',
    excerpt: '“Submerged in a full vessel, a less dense metal pushes aside a greater volume of water.”',
    wing: 'physics',
    hint: 'Think about which wing studies water displacement, volume, and density.',
    learnedNote: 'Cataloged in Physics & Mechanics! Displacement measures volume even for irregular shapes.',
  },
  {
    id: 'scroll_stadia',
    title: 'The Nile Survey: Syene to Alexandria',
    excerpt: '“Trained pacers counted 5,000 stadia along the north–south road between the two cities.”',
    wing: 'geography',
    hint: 'Distances between cities and north–south routes belong with maps and travel!',
    learnedNote: 'Cataloged in Geography & Navigation! Eratosthenes even coined the word “geography.”',
  },
  {
    id: 'scroll_lever',
    title: 'Treatise on Levers & Pulleys',
    excerpt: '“Give me a place to stand and a long enough beam, and I can lift a heavy ship with small force.”',
    wing: 'physics',
    hint: 'Levers, pulleys, and forces are classic tools of Mechanics!',
    learnedNote: 'Cataloged in Physics & Mechanics! Simple machines multiply human effort.',
  },
  {
    id: 'scroll_north_star',
    title: 'Sailing by Night Constellations',
    excerpt: '“When desert dust or open sea hides the shore, northern stars keep travelers heading true north.”',
    wing: 'geography',
    hint: 'Using landmarks or northern headings to find your route across sea and desert is Navigation!',
    learnedNote: 'Cataloged in Geography & Navigation! Ancient travelers mapped routes by sky and coast.',
  },
  {
    id: 'scroll_well',
    title: 'The Summer Solstice Well',
    excerpt: '“On the longest day of the year, the Sun stands directly overhead at the Tropic, casting zero shadow.”',
    wing: 'astronomy',
    hint: 'The summer solstice and the Sun’s overhead path belong in Astronomy & Geometry!',
    learnedNote: 'Cataloged in Astronomy & Geometry! Knowing the solstice timing made the Earth measurement possible.',
  },
];
