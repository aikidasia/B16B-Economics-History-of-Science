import { ConceptEntry, MalaySpeciesData } from '../types';

export const CONCEPTS: Record<string, ConceptEntry> = {
  variation: {
    id: 'variation',
    title: 'Trait Variation',
    shortDef: 'Natural differences among individuals of the same species.',
    explanation:
      'Look closely at the island finches: even within one population, some birds naturally hatch with slender, shallow beaks while others have thicker, deeper beaks. No two individuals are identical!',
    realWorldTool:
      'Field Tool — Brass Vernier Calipers: 19th-century naturalists and modern wildlife biologists both use precision calipers to measure beak depth down to 0.1 millimeters.',
  },
  selection_pressure: {
    id: 'selection_pressure',
    title: 'Environmental Pressure & Drought',
    shortDef: 'When conditions change, certain traits suddenly become survival advantages.',
    explanation:
      'During a severe drought, delicate soft-seed bushes wither away. Only tough, hard-shelled seeds remain! Shallow-beaked finches struggle to crack them, while deep-beaked finches can crush the hard shells and survive.',
    realWorldTool:
      'Field Tool — Botanical Hardness Log: Ecologists track food availability and seed shell strength (in Newtons) across wet and dry years to see why survival rates shift.',
  },
  heritability: {
    id: 'heritability',
    title: 'Heritability & Descent with Modification',
    shortDef: 'Survivors pass their helpful traits down to the next generation.',
    explanation:
      'Because beak depth is inherited from parents, the deep-beaked finches that survived the drought raise chicks with deeper beaks too! Over generations, the whole population shifts: Variation + Heritability + Selection = Evolution.',
    realWorldTool:
      'Field Tool — Population Histogram: Plotting measurements across generations in your Field Journal proves mathematically that the population average changed.',
  },
  biogeography: {
    id: 'biogeography',
    title: 'Biogeography',
    shortDef: 'The study of where plants and animals live across Earth — and why.',
    explanation:
      'Welcome to the Malay Archipelago! Even though these tropical islands have nearly identical rainforest climates, the wildlife on the western islands looks completely different from the wildlife on the eastern islands.',
    realWorldTool:
      'Field Tool — Nautical Specimen Ledger: Mapping exactly which island each animal inhabits reveals invisible natural borders across the globe.',
  },
  wallace_line: {
    id: 'wallace_line',
    title: 'The Wallace Line',
    shortDef: 'A deep-ocean trench that kept Asian and Australian animals separate for millions of years.',
    explanation:
      'During past Ice Ages, sea levels dropped and shallow seafloors became land bridges connecting western islands to Asia and eastern islands to Australia. Only the abyssal deep-ocean trench stayed flooded — blocking land animals from crossing!',
    realWorldTool:
      'Field Tool — Bathymetric Depth Chart: Today, oceanographers use sonar depth maps (bathymetry) just like 19th-century sounding lines to locate underwater trenches.',
  },
};

export const MALAY_SPECIES: Omit<MalaySpeciesData, 'observed' | 'classifiedCorrectly'>[] = [
  {
    id: 'tiger',
    name: 'Sumatran Tiger',
    islandName: 'West Isle · Sunda Forest',
    spriteKey: 'fauna_tiger',
    realm: 'asian',
    clue: 'A large placental big cat related to mainland Bengal and Indochinese tigers.',
    fact: 'Tigers walked across Ice Age land bridges from mainland Asia onto Sumatra, Java, and Bali — but never crossed the deep Lombok Strait!',
    x: 280,
    y: 310,
  },
  {
    id: 'hornbill',
    name: 'Rhinoceros Hornbill',
    islandName: 'West Isle · Borneo Canopy',
    spriteKey: 'fauna_hornbill',
    realm: 'asian',
    clue: 'A giant rainforest fruit-eater with a curved casque, native to Southeast Asian jungles.',
    fact: 'Even strong-flying Asian forest birds rarely cross wide open-ocean trenches, keeping their range on the western Sunda shelf.',
    x: 340,
    y: 590,
  },
  {
    id: 'macaque',
    name: 'Long-Tailed Macaque',
    islandName: 'West Isle · Bali Coast',
    spriteKey: 'fauna_macaque',
    realm: 'asian',
    clue: 'An Old World placental monkey closely related to mainland Asian primates.',
    fact: 'Placental mammals like monkeys, deer, and wild cats dominate the western islands connected to the Asian continental shelf.',
    x: 410,
    y: 830,
  },
  {
    id: 'cockatoo',
    name: 'Sulphur-Crested Cockatoo',
    islandName: 'East Isle · Lombok Ridge',
    spriteKey: 'fauna_cockatoo',
    realm: 'australian',
    clue: 'A crest-raising parrot belonging to the Australian & New Guinea cockatoo family.',
    fact: 'Just 20 miles east across the deep trench from Bali, cockatoos replace Asian woodpeckers and barbets!',
    x: 980,
    y: 300,
  },
  {
    id: 'kangaroo',
    name: 'Tree Kangaroo',
    islandName: 'East Isle · Sulawesi Woods',
    spriteKey: 'fauna_kangaroo',
    realm: 'australian',
    clue: 'A pouch-bearing marsupial adapted to climbing rainforest canopies.',
    fact: 'Marsupials evolved in isolation on the Australian continent and nearby eastern islands, never reaching mainland Asia.',
    x: 1050,
    y: 580,
  },
  {
    id: 'paradise',
    name: 'Bird-of-Paradise',
    islandName: 'East Isle · Aru Canopy',
    spriteKey: 'fauna_paradise',
    realm: 'australian',
    clue: 'Famous for dazzling golden courtship plumes found only in the Australasian region.',
    fact: 'Isolated eastern islands allowed birds-of-paradise to evolve spectacular display feathers found nowhere on the Asian shelf.',
    x: 960,
    y: 840,
  },
];

export function getTutorialCopy(step: number, isTouch: boolean): { badge: string; text: string } | null {
  const moveHint = isTouch ? 'Tap anywhere on the island to walk' : 'Use WASD / Arrow Keys or Click to walk';
  const inspectHint = isTouch ? 'Tap a finch' : 'Click a finch (or press Space near one)';
  const sailHint = isTouch ? 'Tap the sea to sail your brigantine' : 'Use WASD / Arrows or Click the sea to sail';

  switch (step) {
    case 0:
      return {
        badge: 'Step 1 of 6 · Island Exploration',
        text: `Welcome, Field Naturalist! ${moveHint} and observe the Galapagos finches.`,
      };
    case 1:
      return {
        badge: 'Step 2 of 6 · Brass Caliper Measurement',
        text: `${inspectHint} to measure its beak depth in millimeters and sketch it in your journal.`,
      };
    case 2:
      return {
        badge: 'Step 3 of 6 · Map Seeds & Variation',
        text: 'Measure 3 finches and inspect a Soft-Seed Bush and a Hard-Seed Cactus to record the Wet Season.',
      };
    case 3:
      return {
        badge: 'Step 4 of 6 · Drought Selection Test',
        text: 'Drought has arrived! Soft seeds have withered. Measure 3 surviving finches to see how beak depth shifts.',
      };
    case 4:
      return {
        badge: 'Step 5 of 6 · Verify Heritability',
        text: 'Generation 3 chicks inherited deeper beaks! Measure 2 finches, then open your Field Journal to verify Evolution.',
      };
    case 5:
      return {
        badge: 'Step 6 of 6 · Malay Archipelago & Wallace Line',
        text: `${sailHint}. Observe Asian fauna (West) and Australian fauna (East), then plot the Wallace Line along the deep trench!`,
      };
    default:
      return null;
  }
}
