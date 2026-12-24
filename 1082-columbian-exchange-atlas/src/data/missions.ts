import { ConceptCard, ConceptId, CulinaryRemix, GlossaryEntry, MissionConfig } from '../types';

export const MISSIONS: MissionConfig[] = [
  {
    id: 'm1_potatoes',
    number: 1,
    title: 'The Andean Superfood',
    eraLabel: 'Era I · 1492–1540',
    summary: 'Bring nutrient-dense Potatoes from the Andes to Western Europe to spark a caloric boom.',
    objectiveHint: 'Transfer Potatoes from Andes → Western Europe',
    requirements: [
      { from: 'andes', to: 'europe', item: 'potatoes', label: 'Potatoes → Western Europe' },
    ],
    unlocksRegions: ['west_africa', 'south_se_asia'],
    rewardScore: 250,
  },
  {
    id: 'm2_spice_cassava',
    number: 2,
    title: 'Spice, Heat & Hardy Roots',
    eraLabel: 'Era II · 1540–1590',
    summary: 'Trace how New-World Chili Peppers remade Asian cooking and Cassava fortified African food security.',
    objectiveHint: 'Send Chili Peppers → S & SE Asia, and Cassava → West Africa',
    requirements: [
      { to: 'south_se_asia', item: 'chili_peppers', label: 'Chili Peppers → S & SE Asia' },
      { to: 'west_africa', item: 'cassava', label: 'Cassava → West Africa' },
    ],
    unlocksRegions: ['north_america'],
    rewardScore: 350,
  },
  {
    id: 'm3_plains_contact',
    number: 3,
    title: 'Plains Transformation & Contact',
    eraLabel: 'Era III · 1590–1640',
    summary: 'Introduce Old-World Horses to Eastern North America and observe the profound ecological and demographic shifts.',
    objectiveHint: 'Transfer Horses from Western Europe → Eastern North America',
    requirements: [
      { to: 'north_america', item: 'horses', label: 'Horses → Eastern North America' },
    ],
    unlocksRegions: ['east_asia'],
    rewardScore: 350,
  },
  {
    id: 'm4_diversify',
    number: 4,
    title: 'Culinary Remix & Ecological Balance',
    eraLabel: 'Era IV · 1640–1700',
    summary: 'Prevent monoculture bottlenecks by bringing Tomatoes to Europe and diversifying Mesoamerica with Wheat.',
    objectiveHint: 'Send Tomatoes → Western Europe, and Wheat → Mesoamerica',
    requirements: [
      { to: 'europe', item: 'tomatoes', label: 'Tomatoes → Western Europe' },
      { to: 'mesoamerica', item: 'wheat', label: 'Wheat → Mesoamerica' },
    ],
    unlocksRegions: [],
    rewardScore: 400,
  },
  {
    id: 'm5_silver_web',
    number: 5,
    title: 'The Global Silver & Calorie Web',
    eraLabel: 'Era V · 1700–1750',
    summary: 'Complete the planetary network by linking Andean Silver and Maize to East Asia via the Pacific.',
    objectiveHint: 'Send Andean Silver → East Asia, and Maize → East Asia',
    requirements: [
      { to: 'east_asia', item: 'silver', label: 'Andean Silver → East Asia' },
      { to: 'east_asia', item: 'maize', label: 'Maize → East Asia' },
    ],
    unlocksRegions: [],
    rewardScore: 500,
  },
];

export const CULINARY_REMIXES: CulinaryRemix[] = [
  {
    id: 'remix_ireland_potato',
    item: 'potatoes',
    targetRegion: 'europe',
    title: 'European Potato Revolution',
    dishExample: 'Irish Colcannon & Northern European Mash',
    fact: 'Before 1492, Europe had zero potatoes! Within two centuries, potatoes tripled calories per acre in Ireland and Northern Europe.',
  },
  {
    id: 'remix_italy_tomato',
    item: 'tomatoes',
    targetRegion: 'europe',
    title: 'Mediterranean Tomato Sauce',
    dishExample: 'Italian Marinara & Neapolitan Pizza',
    fact: 'Before the Columbian Exchange, Italian cooking had no tomatoes—Mesoamerican farmers domesticated them thousands of years earlier.',
  },
  {
    id: 'remix_thai_chili',
    item: 'chili_peppers',
    targetRegion: 'south_se_asia',
    title: 'Southeast Asian Spice Remix',
    dishExample: 'Thai Red Curry & Spicy Indian Vindaloo',
    fact: 'Chili peppers came from the Americas! Traders carried them across oceans so fast that they became essential to Thai and Indian cuisine.',
  },
  {
    id: 'remix_africa_cassava',
    item: 'cassava',
    targetRegion: 'west_africa',
    title: 'West African Cassava Staple',
    dishExample: 'Fufu & Garri',
    fact: 'South American cassava thrived in West African soils and resisted droughts and locusts, helping sustain growing communities.',
  },
  {
    id: 'remix_china_maize',
    item: 'maize',
    targetRegion: 'east_asia',
    title: 'East Asian Upland Boom',
    dishExample: 'Corn Porridge & Highland Harvests',
    fact: 'Maize and sweet potatoes grew on hillsides where rice could not, helping Ming & Qing China double its population.',
  },
  {
    id: 'remix_europe_cacao',
    item: 'cacao',
    targetRegion: 'europe',
    title: 'European Chocolate Houses',
    dishExample: 'Spiced Drinking Chocolate',
    fact: 'Mesoamerican cacao beans traveled to Spain and across Europe, inspiring centuries of sweet chocolate traditions.',
  },
  {
    id: 'remix_plains_horses',
    item: 'horses',
    targetRegion: 'north_america',
    title: 'Plains Equestrian Transformation',
    dishExample: 'Great Plains Mounted Mobility',
    fact: 'Old-World horses rapidly spread across North America, transforming travel, trade, and bison hunting for Plains nations.',
  },
];

export const CONCEPTS: Record<ConceptId, ConceptCard> = {
  caloric_surplus: {
    id: 'caloric_surplus',
    badge: 'New Concept · Ecology & Food',
    title: 'Caloric Surplus & Population Boom',
    plainDefinition:
      'A caloric surplus happens when a region grows more food energy (calories) than its people need just to survive.',
    historicalImpact:
      'New-World crops like potatoes, maize, and cassava produced far more calories per acre than many Old-World grains. Fewer famines meant global population surged from ~430 million in 1500 to over 900 million by 1800.',
    realWorldConnection:
      'Today, more than one-third of all food calories eaten on Earth come from crops originally domesticated in the Americas.',
    tone: 'discovery',
  },
  culinary_remix: {
    id: 'culinary_remix',
    badge: 'New Concept · Cultural History',
    title: 'The Global Culinary Remix',
    plainDefinition:
      'A culinary remix is when people adopt ingredients from across the world and blend them into their own local cooking traditions.',
    historicalImpact:
      'Italian tomato sauce, Irish potatoes, Thai chili curries, and Swiss chocolate all became possible only because the Columbian Exchange connected two hemispheres that had been separated for 10,000+ years.',
    realWorldConnection:
      'Look at any school lunch or family dinner tonight—chances are it mixes Old-World grains or dairy with New-World potatoes, corn, or tomatoes!',
    tone: 'triumph',
  },
  demographic_collapse: {
    id: 'demographic_collapse',
    badge: 'Historical Reckoning · Public Health',
    title: 'Old-World Epidemics & Demographic Toll',
    plainDefinition:
      'An epidemic is a rapid outbreak of contagious disease. Because Indigenous societies in the Americas had no prior exposure to Old-World pathogens like smallpox and measles, their immune systems had no built-in defenses.',
    historicalImpact:
      'Alongside conquest and displacement, Old-World diseases traveled along early trade and contact routes, causing a devastating demographic collapse across Mesoamerica, the Andes, and North America—with some regions losing 50% to 90% of their population within a century. Notice how affected regions gently desaturate on the atlas to show this immense human toll.',
    realWorldConnection:
      'Understanding how pathogens spread across connected worlds helps modern public health scientists design vaccines and protect vulnerable communities.',
    tone: 'solemn',
  },
  monoculture_bottleneck: {
    id: 'monoculture_bottleneck',
    badge: 'Ecological Warning · Farming',
    title: 'Monoculture Bottleneck',
    plainDefinition:
      'Monoculture means relying too heavily on a single crop or species in one region, which leaves farms vulnerable to pests, soil exhaustion, or plant disease.',
    historicalImpact:
      'When Western Europe leaned heavily on a single potato variety, it created a fragile bottleneck—later demonstrated tragically by the 1840s Irish Potato Famine. Regions experiencing bottlenecks desaturate slightly and suffer temporary yield penalties.',
    realWorldConnection:
      'Modern farmers rotate diverse crops and protect seed banks so one blight or drought cannot wipe out an entire harvest. Send a second crop (like Tomatoes or Wheat) to diversify and restore color!',
    tone: 'warning',
  },
  ecological_recovery: {
    id: 'ecological_recovery',
    badge: 'Ecological Insight · Resilience',
    title: 'Agricultural Diversification & Recovery',
    plainDefinition:
      'Diversification means growing a balanced mix of crops and livestock so soils stay healthy and communities have backup food sources.',
    historicalImpact:
      'As regions blended Old-World and New-World staples together, agricultural yields stabilized and ecosystems gradually recovered from single-crop shocks.',
    realWorldConnection:
      'Biodiversity acts like an insurance policy for both wild ecosystems and human food supplies.',
    tone: 'discovery',
  },
  global_silver_web: {
    id: 'global_silver_web',
    badge: 'Milestone · World Economy',
    title: 'The First Truly Global Economy',
    plainDefinition:
      'For the first time in human history, ships regularly linked the Americas, Europe, Africa, and Asia in one continuous web of trade.',
    historicalImpact:
      'Silver mined in the Andes sailed across the Pacific on Manila Galleons to Ming China in exchange for silk and porcelain, while American crops fed growing cities on every continent.',
    realWorldConnection:
      'Every international supply chain today—from smartphones to groceries—traces its roots to the post-1492 planetary network you just mapped.',
    tone: 'triumph',
  },
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Columbian Exchange',
    category: 'Core Concept',
    definition:
      'The widespread transfer of plants, animals, people, ideas, silver, and diseases between the Americas (New World) and Afro-Eurasia (Old World) starting in 1492.',
    example: 'Potatoes moving from the Andes to Europe, while horses and wheat traveled from Europe to the Americas.',
  },
  {
    term: 'Old World vs. New World',
    category: 'Core Concept',
    definition:
      'Historical geography terms for the Eastern Hemisphere (Europe, Africa, Asia) and the Western Hemisphere (North and South America), which evolved separately for millennia.',
    example: 'Tomatoes and maize were New-World plants; wheat, horses, and cattle were Old-World.',
  },
  {
    term: 'Caloric Surplus',
    category: 'Ecology & Farming',
    definition:
      'Growing more food energy (calories) than needed for basic survival, allowing populations to grow and cities to expand.',
    example: 'Andean potatoes produced far more calories per acre than European rye or oats.',
  },
  {
    term: 'Monoculture',
    category: 'Ecology & Farming',
    definition:
      'Farming mostly one single crop across a wide area. It boosts short-term yield but risks devastating crop failure if a pest or blight arrives.',
    example: 'Over-reliance on one potato variety in Europe created a fragile agricultural bottleneck.',
  },
  {
    term: 'Pathogen & Immunity',
    category: 'History & Trade',
    definition:
      'A pathogen is a germ (virus or bacterium) that causes disease. Immunity is the body’s ability to fight it off after prior exposure or vaccination.',
    example: 'Dense Afro-Eurasian cities and livestock herds produced pathogens like smallpox that devastated Indigenous Americans who had no prior immunity.',
  },
  {
    term: 'Culinary Remix',
    category: 'Core Concept',
    definition:
      'How local cooks creatively adopt newly arrived ingredients and turn them into beloved regional dishes.',
    example: 'Thai chili curries, Italian tomato sauces, and West African cassava fufu.',
  },
  {
    term: 'Ecological Diversification',
    category: 'Ecology & Farming',
    definition:
      'Balancing multiple crops and grazing practices so soil nutrients recover and food systems stay resilient.',
    example: 'Pairing New-World tomatoes or maize with Old-World wheat to stabilize yields.',
  },
  {
    term: 'Manila Galleon',
    category: 'History & Trade',
    definition:
      'Spanish treasure ships that sailed across the Pacific Ocean between Mexico/Peru and Manila in Southeast Asia, carrying Andean silver to East Asia.',
    example: 'Connected the Americas directly to Ming China’s economy starting in the 1570s.',
  },
];
