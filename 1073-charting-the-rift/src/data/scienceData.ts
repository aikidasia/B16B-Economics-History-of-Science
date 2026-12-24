import { ClueDefinition, ConceptCard, SkepticObjectionDef, SonarTransectDef, TutorialStep } from '../types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    tag: 'STEP 1 OF 3 · WELCOME',
    text: 'Welcome to my drafting table! In 1912, Alfred Wegener noticed South America and Africa fit like puzzle pieces—but geologists mocked him because he could not explain what moved them.',
    buttonLabel: 'Next',
  },
  {
    tag: 'STEP 2 OF 3 · MATCH CLUES',
    text: 'First, let us rebuild Wegener\'s evidence. Drag each specimen medallion from South America to its matching site in Africa (or tap the source, then tap the target) to ink the connection.',
    buttonLabel: 'Next',
  },
  {
    tag: 'STEP 3 OF 3 · DATA & SONAR',
    text: 'Watch for floating Skeptic Peer-Review Objections—tap their crimson seal to stamp them with verified data! Once all clues link, we will trace ocean-floor sonar profiles to reveal the hidden Rift Valley.',
    buttonLabel: 'Begin Charting',
  },
];

export const CLUE_DEFINITIONS: ClueDefinition[] = [
  {
    id: 'mesosaurus',
    name: 'Mesosaurus Fossil',
    shortLabel: 'Mesosaurus',
    category: 'fossil',
    iconFrame: 0,
    saAnchor: { nx: 0.16, ny: 0.12 },
    afAnchor: { nx: -0.04, ny: 0.16 },
    color: 0x3b8ea5,
    fact: 'Mesosaurus was a tiny freshwater reptile found only in southern Brazil and southern Africa—it could never swim across a salty ocean!',
  },
  {
    id: 'glossopteris',
    name: 'Glossopteris Fern',
    shortLabel: 'Glossopteris',
    category: 'fossil',
    iconFrame: 1,
    saAnchor: { nx: 0.25, ny: -0.05 },
    afAnchor: { nx: -0.14, ny: -0.01 },
    color: 0x4c9a72,
    fact: 'Glossopteris seed-ferns had heavy seeds that could not blow across an ocean—proving these lands once grew side by side!',
  },
  {
    id: 'glaciers',
    name: 'Glacial Striations',
    shortLabel: 'Ice Scratches',
    category: 'geology',
    iconFrame: 2,
    saAnchor: { nx: 0.04, ny: 0.29 },
    afAnchor: { nx: 0.09, ny: 0.31 },
    color: 0x5c80bc,
    fact: 'Ancient glacier scratch grooves in South American and African bedrock radiate outward from one single prehistoric ice sheet!',
  },
  {
    id: 'mountains',
    name: 'Folded Mountain Belt',
    shortLabel: 'Mountain Belt',
    category: 'geology',
    iconFrame: 3,
    saAnchor: { nx: 0.19, ny: -0.22 },
    afAnchor: { nx: -0.24, ny: -0.17 },
    color: 0xb87638,
    fact: 'Identical rock layers and folded mountain chains line up like torn newspaper print when South America and Africa meet!',
  },
];

export const SKEPTIC_OBJECTIONS: SkepticObjectionDef[] = [
  {
    id: 'plow_rock',
    claim: '"How could continents plow through solid ocean rock?"',
    correction: 'DATA CORRECTION: The seafloor itself splits and spreads apart!',
  },
  {
    id: 'swam_ocean',
    claim: '"Maybe ancient reptiles just swam across the Atlantic!"',
    correction: 'DATA CORRECTION: Mesosaurus lived only in shallow freshwater!',
  },
  {
    id: 'land_bridge',
    claim: '"A sunken land bridge must have linked the continents!"',
    correction: 'DATA CORRECTION: Deep sonar shows zero sunken land bridges!',
  },
  {
    id: 'girl_talk',
    claim: '"A rift valley down the Atlantic? Sounds like guesswork!"',
    correction: 'DATA CORRECTION: Six sonar profiles confirm the V-shaped rift!',
  },
];

export const SONAR_TRANSECTS: SonarTransectDef[] = [
  {
    id: 'north_atlantic',
    label: 'Profile A · North Atlantic',
    latitudeLabel: '32° N',
    yFactor: 0.26,
    depths: [0.82, 0.78, 0.56, 0.26, 0.74, 0.28, 0.58, 0.79, 0.84],
  },
  {
    id: 'central_atlantic',
    label: 'Profile B · Central Atlantic',
    latitudeLabel: '12° N',
    yFactor: 0.50,
    depths: [0.85, 0.74, 0.52, 0.24, 0.78, 0.25, 0.54, 0.76, 0.83],
  },
  {
    id: 'south_atlantic',
    label: 'Profile C · South Atlantic',
    latitudeLabel: '22° S',
    yFactor: 0.74,
    depths: [0.80, 0.75, 0.55, 0.27, 0.76, 0.26, 0.53, 0.77, 0.82],
  },
];

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  continental_drift: {
    id: 'continental_drift',
    era: '1912 · ALFRED WEGENER',
    badge: 'CONCEPT UNLOCKED',
    title: 'Continental Drift & Pangaea',
    body: 'Alfred Wegener proposed that 250 million years ago, all of Earth\'s continents were joined in one giant supercontinent called Pangaea ("all lands"), which slowly drifted apart. Look at how Brazil\'s eastern bulge tucks right into West Africa\'s gulf!',
    realWorld: 'Geologists map matching coastlines, rock strata, and fossil zones on cartographic overlays—just like you are doing on this drafting table.',
  },
  fossils: {
    id: 'fossils',
    era: 'PALEONTOLOGY EVIDENCE',
    badge: 'FOSSIL RECORD',
    title: 'Fossils Across the Ocean',
    body: 'Finding identical fossils of freshwater reptiles (Mesosaurus) and heavy-seeded ferns (Glossopteris) on opposite sides of the Atlantic proved these creatures once shared connected land—not a 3,000-mile ocean.',
    realWorld: 'Paleontologists catalog specimen coordinates on shared global maps to reconstruct ancient habitats and climates.',
  },
  geology: {
    id: 'geology',
    era: 'BEDROCK & GLACIER CLUES',
    badge: 'GEOLOGICAL MATCH',
    title: 'Glacial Scratches & Mountain Chains',
    body: 'Ancient glaciers carved deep parallel grooves (striations) into bedrock, while tectonic collisions folded matching mountain belts. When continents are slid back together, the scratches and ridges align seamlessly!',
    realWorld: 'Field geologists measure rock-layer angles and glacial compass bearings to trace how landmasses rotated over millions of years.',
  },
  peer_review: {
    id: 'peer_review',
    era: 'SCIENTIFIC METHOD',
    badge: 'PEER REVIEW',
    title: 'Healthy Skepticism & Data Corrections',
    body: 'In science, bold ideas face tough peer-review questions! Critics rightly asked what force could move whole continents. Scientists answer objections not by guessing, but by gathering stronger measurements.',
    realWorld: 'Modern researchers publish peer-reviewed datasets and bathymetric charts so other scientists can independently verify every claim.',
  },
  sonar_rift: {
    id: 'sonar_rift',
    era: '1952 · MARIE THARP',
    badge: 'PHASE II · SONAR',
    title: 'Bathymetry & The Mid-Atlantic Rift Valley',
    body: 'Ships bounced sound waves (sonar) off the ocean floor and measured how long the echo took to return. Plotting thousands of depth numbers by hand, Marie Tharp discovered a massive underwater mountain chain split right down the middle by a V-shaped Rift Valley!',
    realWorld: 'Cartographers turn raw echo-sounder depth tables into continuous 2D cross-section profiles and 3D physiographic ocean-floor maps.',
  },
  plate_tectonics: {
    id: 'plate_tectonics',
    era: '1957–1960s · BREAKTHROUGH',
    badge: 'WEGENER VINDICATED',
    title: 'Seafloor Spreading & Plate Tectonics',
    body: 'That V-shaped Rift Valley was the missing engine! Hot magma rises up through the rift, cools into brand-new ocean crust, and pushes the surrounding tectonic plates apart—slowly widening the Atlantic Ocean and carrying the continents along for the ride.',
    realWorld: 'Today, GPS satellites and deep-sea submersibles measure the Atlantic widening by about 2.5 centimeters every year—the same speed your fingernails grow!',
  },
};

export const CONCEPT_ORDER = [
  'continental_drift',
  'fossils',
  'geology',
  'peer_review',
  'sonar_rift',
  'plate_tectonics',
];
