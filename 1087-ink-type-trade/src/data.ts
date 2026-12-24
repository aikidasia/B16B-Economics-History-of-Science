import type {
  BookTypeConfig,
  ConceptEntry,
  CrestConfig,
  ProofreadPuzzle,
  RunSizeConfig,
  TownConfig,
  TownId,
} from './types';

export const MAP_WIDTH = 2048;
export const MAP_HEIGHT = 1024;

export const TOWNS: Record<TownId, TownConfig> = {
  mainz: {
    id: 'mainz',
    name: 'Mainz',
    region: 'Rhine Valley · Starting Workshop',
    nx: 0.505,
    ny: 0.415,
    specialty: 'Balanced paper & metal-type alloys',
    basePaperPrice: 12,
    baseInkPrice: 12,
    shopCost: 0,
    demands: ['bible', 'pamphlet'],
    payoutMultiplier: 1.0,
  },
  strasbourg: {
    id: 'strasbourg',
    name: 'Strasbourg',
    region: 'Upper Rhine · Rag-Paper Mills',
    nx: 0.475,
    ny: 0.555,
    specialty: 'Cheap Rag Paper (-30%)',
    basePaperPrice: 8,
    baseInkPrice: 14,
    shopCost: 110,
    demands: ['treatise', 'pamphlet'],
    payoutMultiplier: 1.1,
  },
  nuremberg: {
    id: 'nuremberg',
    name: 'Nuremberg',
    region: 'Franconia · Brass & Metal Guilds',
    nx: 0.605,
    ny: 0.485,
    specialty: 'Cheap Lampblack Ink & Alloy (-30%)',
    basePaperPrice: 14,
    baseInkPrice: 8,
    shopCost: 120,
    demands: ['treatise', 'bible'],
    payoutMultiplier: 1.15,
  },
  antwerp: {
    id: 'antwerp',
    name: 'Antwerp',
    region: 'North Sea Port · Merchant Exchange',
    nx: 0.415,
    ny: 0.305,
    specialty: 'High Book Payouts (+25%)',
    basePaperPrice: 13,
    baseInkPrice: 13,
    shopCost: 145,
    demands: ['pamphlet', 'bible'],
    payoutMultiplier: 1.25,
  },
  paris: {
    id: 'paris',
    name: 'Paris',
    region: 'Seine Basin · University Quarter',
    nx: 0.325,
    ny: 0.505,
    specialty: 'Scholarly Demand & Literacy Hub',
    basePaperPrice: 15,
    baseInkPrice: 14,
    shopCost: 160,
    demands: ['bible', 'treatise'],
    payoutMultiplier: 1.3,
  },
  venice: {
    id: 'venice',
    name: 'Venice',
    region: 'Adriatic Republic · Publishing Capital',
    nx: 0.635,
    ny: 0.775,
    specialty: 'Premium Scientific Prints (+35%)',
    basePaperPrice: 10,
    baseInkPrice: 15,
    shopCost: 185,
    demands: ['treatise', 'pamphlet'],
    payoutMultiplier: 1.35,
  },
};

export const TOWN_LIST: TownConfig[] = Object.values(TOWNS);

export const TRADE_ROUTES: [TownId, TownId][] = [
  ['mainz', 'strasbourg'],
  ['mainz', 'nuremberg'],
  ['mainz', 'antwerp'],
  ['strasbourg', 'paris'],
  ['strasbourg', 'venice'],
  ['antwerp', 'paris'],
  ['nuremberg', 'venice'],
];

export const BOOK_TYPES: Record<BookTypeConfig['id'], BookTypeConfig> = {
  pamphlet: {
    id: 'pamphlet',
    name: 'Civic Pamphlet',
    shortName: 'Pamphlet',
    icon: '📰',
    basePricePerBatch: 38,
    literacyWeight: 1.1,
    accuracyWeight: 0.6,
    description: 'Fast, viral everyday-language broadsheets that spread news and civic ideas.',
  },
  bible: {
    id: 'bible',
    name: 'Vernacular Bible',
    shortName: 'Bible',
    icon: '📖',
    basePricePerBatch: 52,
    literacyWeight: 1.85,
    accuracyWeight: 0.9,
    description: 'Printed in local everyday languages instead of Latin, multiplying public literacy.',
  },
  treatise: {
    id: 'treatise',
    name: 'Scientific Treatise',
    shortName: 'Treatise',
    icon: '📐',
    basePricePerBatch: 58,
    literacyWeight: 0.95,
    accuracyWeight: 2.1,
    description: 'Identical engraved star charts & anatomy diagrams that accelerate science.',
  },
};

export const RUN_SIZES: Record<RunSizeConfig['id'], RunSizeConfig> = {
  small: {
    id: 'small',
    name: 'Small Run',
    copies: 50,
    paperCost: 6,
    inkCost: 4,
    alloyUpkeepFlorins: 4,
    durationSec: 4.5,
    impactMultiplier: 1.0,
    revenueMultiplier: 1.0,
  },
  medium: {
    id: 'medium',
    name: 'Medium Run',
    copies: 250,
    paperCost: 16,
    inkCost: 10,
    alloyUpkeepFlorins: 10,
    durationSec: 7.5,
    impactMultiplier: 2.7,
    revenueMultiplier: 2.35,
  },
  mass: {
    id: 'mass',
    name: 'Mass Print Run',
    copies: 1000,
    paperCost: 34,
    inkCost: 22,
    alloyUpkeepFlorins: 22,
    durationSec: 11.0,
    impactMultiplier: 6.4,
    revenueMultiplier: 5.2,
  },
};

export const CRESTS: CrestConfig[] = [
  {
    id: 'mark1',
    name: 'Golden Press Mark I',
    icon: 'assets/sprites/golden_press_mark.png',
    requirementText: 'Reach 25% Literacy or fulfill 3 book orders',
    priceBonusPct: 20,
  },
  {
    id: 'mark2',
    name: "Master's Colophon",
    icon: 'assets/sprites/golden_press_mark.png',
    requirementText: 'Reach 50% Scientific Accuracy & own 2 Print Shops',
    priceBonusPct: 35,
  },
  {
    id: 'royal',
    name: 'Royal Crest of Letters',
    icon: 'assets/sprites/royal_crest.png',
    requirementText: 'Reach 75% Literacy & own 3 Print Shops',
    priceBonusPct: 50,
  },
];

export const PROOFREAD_PUZZLES: ProofreadPuzzle[] = [
  {
    id: 'rhine_weights',
    regionLabel: 'Rhine Valley Merchant Guide',
    originalSentence: '“Measure three local thimble-fists of lampblack soot into the linseed oil.”',
    question: 'Choose the clear, standardized vernacular wording so printers in Paris and Venice get the exact same ink:',
    options: [
      {
        text: '“Measure three standard guild ounces of lampblack soot into the linseed oil.”',
        correct: true,
        explanation: 'Standardized units let workshops across Europe reproduce the exact same ink recipe!',
      },
      {
        text: '“Toss in a Mainz tavern-cup of dark dust until it looks thick.”',
        correct: false,
        explanation: 'Regional slang like “tavern-cup” meant different sizes in different towns.',
      },
      {
        text: '“Mix sundry humors of charcoal as the village baker sees fit.”',
        correct: false,
        explanation: 'Vague dialect guesses caused uneven ink that smudged printed pages.',
      },
    ],
  },
  {
    id: 'anatomy_diagram',
    regionLabel: 'Scientific Treatise · Botany & Medicine',
    originalSentence: '“Steep the meadow-eye root (called ‘sun-whisker’ in Swabia) before sundown.”',
    question: 'Which phrasing ensures scholars in every European town identify the exact same plant?',
    options: [
      {
        text: '“Steep the common chamomile root (Matricaria, shown in Woodcut Plate IV) before sundown.”',
        correct: true,
        explanation: 'Pairing clear vernacular names with numbered woodcut diagrams revolutionized botany and medicine!',
      },
      {
        text: '“Steep the little yellow hill-weed that grows behind Uncle Heinrich’s barn.”',
        correct: false,
        explanation: 'Local nicknames confused readers just two valleys away.',
      },
      {
        text: '“Use whichever white flower smells nicest in springtime.”',
        correct: false,
        explanation: 'Inexact descriptions led to dangerous errors in medical books.',
      },
    ],
  },
  {
    id: 'civic_pamphlet',
    regionLabel: 'Civic Broadsheet · Town Market Rules',
    originalSentence: '“No cart-wright may park his wain athwart the cobble-way past the bell-toll.”',
    question: 'Select the clearest everyday vernacular wording for ordinary townsfolk:',
    options: [
      {
        text: '“Keep market wagons off the main street after the evening bell rings.”',
        correct: true,
        explanation: 'Plain everyday language helped artisans, merchants, and families learn to read quickly!',
      },
      {
        text: '“Quodlibet vehiculum non stet in via publica post vesperas.”',
        correct: false,
        explanation: 'Keeping civic notices in Latin shut out most everyday townspeople.',
      },
      {
        text: '“Wain-folk shan’t loiter nigh the cobbled gutter-stone.”',
        correct: false,
        explanation: 'Heavy regional dialect made notices harder to read across neighboring towns.',
      },
    ],
  },
  {
    id: 'astronomy_chart',
    regionLabel: 'Scientific Treatise · Star Navigation',
    originalSentence: '“Sight the high north-nail star two thumbs above the mast-tip.”',
    question: 'Pick the clearest standardized phrasing for accurate navigation:',
    options: [
      {
        text: '“Measure the North Star’s angle above the horizon using the engraved degree scale.”',
        correct: true,
        explanation: 'Accurate printed star tables and degree scales enabled safer sea voyages and astronomy!',
      },
      {
        text: '“Look up at the shiny northern spark about a hand-span over the waves.”',
        correct: false,
        explanation: 'Everyone’s hand size is different—navigation required uniform numbers.',
      },
      {
        text: '“Sail toward the brightest star whenever the wind feels warm.”',
        correct: false,
        explanation: 'That would send merchant ships far off course!',
      },
    ],
  },
  {
    id: 'vernacular_proverb',
    regionLabel: 'Vernacular Reader · Student Primer',
    originalSentence: '“He who hoards candle-tallow in the cellar-crock sees nought of the road.”',
    question: 'Which standardized vernacular version is clearest for young readers across Europe?',
    options: [
      {
        text: '“A lamp hidden in a cellar lights no traveler’s road; share knowledge openly.”',
        correct: true,
        explanation: 'Clear printed primers helped standardize modern European languages and boosted literacy!',
      },
      {
        text: '“Whoso keepeth tallow-drip in the darkling croft hath dim eyen.”',
        correct: false,
        explanation: 'Archaic local spellings slowed down new readers.',
      },
      {
        text: '“Cellar grease maketh no bright path-way.”',
        correct: false,
        explanation: 'Overly literal dialect lost the clear meaning of the proverb.',
      },
    ],
  },
];

export const CONCEPTS: Record<string, ConceptEntry> = {
  movable_type: {
    id: 'movable_type',
    badge: 'Core Invention · 1440s',
    title: 'Movable Metal Type',
    body: 'Instead of copying one page at a time by hand, master printers cast tiny reusable metal letters (from a durable lead-tin-antimony alloy). Letters could be arranged into a page, inked, pressed onto hundreds of sheets, and rearranged for the next page!',
    history: 'Why It Mattered: Hand-copying a single book took months. Movable metal type let workshops produce hundreds of identical copies in days, slashing book prices so ordinary families could afford to read.',
  },
  economies_of_scale: {
    id: 'economies_of_scale',
    badge: 'Real-World Economics',
    title: 'Print-Run Volume & Unit Cost',
    body: 'Setting up metal type takes the same effort whether you print 50 copies or 1,000 copies! Larger print runs cost more paper and ink upfront, but the cost per single book drops dramatically—and identical copies spread literacy and scientific accuracy much faster.',
    history: 'Real-World Connection: Businesses today still use “economies of scale”—spreading fixed setup costs across more items to lower the price per unit.',
  },
  vernacular: {
    id: 'vernacular',
    badge: 'Cultural Shift',
    title: 'Vernacular Languages',
    body: '“Vernacular” means the everyday language spoken by local people (like German, French, Dutch, or Italian) rather than formal Latin used only by a few scholars.',
    history: 'Why It Mattered: Printing affordable books in vernacular languages invited merchants, artisans, and families to learn to read—sparking the Renaissance and Reformation.',
  },
  apprentice: {
    id: 'apprentice',
    badge: 'Workshop Life',
    title: 'Apprentice Scholars & Book Breaks',
    body: 'Your apprentice Lukas sets metal type and translates texts, boosting press speed by +65%. Because young scholars are curious readers, Lukas occasionally asks for a quick “Book Break.” Granting it restores morale and even nudges literacy upward!',
    history: 'Workshop Reality: 15th-century print shops were bustling hubs where apprentices, woodcut artists, and university scholars worked side by side.',
  },
  proofreading: {
    id: 'proofreading',
    badge: 'Quality Control',
    title: 'Dialect Proofreading',
    body: 'Before printing hundreds of copies, a printer must check the proof sheet! Catching confusing local dialects and choosing clear, standard phrasing earns a +25% quality bonus and prevents spreading errors.',
    history: 'Why It Mattered: Printing helped standardize spelling and grammar across entire countries—and ensured scientific diagrams stayed accurate instead of degrading with every hand copy.',
  },
  ink_shortage: {
    id: 'ink_shortage',
    badge: 'Supply Chain Challenge',
    title: 'Ink & Metal Alloy Shortage',
    body: 'Oil-based printing ink needed lampblack soot, linseed oil, and durable metal alloys for fresh type. When a shortage strikes one town, its ink prices spike—so smart printers send a Supply Caravan to buy cheaper ink from another trade town (like Nuremberg)!',
    history: 'Real-World Logistics: Managing backup suppliers across trade routes kept workshops running when local shortages hit.',
  },
  paper_strike: {
    id: 'paper_strike',
    badge: 'Supply Chain Challenge',
    title: 'Paper Mill Strike',
    body: '15th-century paper was handmade from linen rags in water-powered mills. When a local paper mill shuts down during a strike, paper cannot be bought there—source alternative parchment or rag paper from neighboring towns like Strasbourg or Venice!',
    history: 'Why It Mattered: Rag paper was far cheaper than animal-skin parchment, making the printing revolution possible—so mill stoppages were a real emergency.',
  },
  press_marks: {
    id: 'press_marks',
    badge: 'Prestige & Reputation',
    title: 'Golden Press Marks & Royal Crests',
    body: 'Master printers stamped their finest books with a unique emblem called a Press Mark (or Colophon). High literacy and accurate editions earn Golden Press Marks and Royal Crests that permanently boost book sale prices in every town!',
    history: 'Real-World Connection: Printer’s marks were some of Europe’s earliest quality trademarks—telling buyers a book was trustworthy and well-edited.',
  },
};

export const TUTORIAL_STEPS = [
  {
    title: 'Step 1 of 4 · Open Mainz Workshop',
    text: 'Welcome to 1445! Click or tap Mainz (the glowing press in the center of the map) to open your first workshop.',
  },
  {
    title: 'Step 2 of 4 · Start a Print Run',
    text: 'Choose a Book Type and Run Volume (notice how larger runs lower cost per book!), then click “Start Print Run.”',
  },
  {
    title: 'Step 3 of 4 · Ship Your Printed Books',
    text: 'Once the press finishes (and you check the proof sheet!), click a “Ship to…” button in the workshop ledger to send a book wagon!',
  },
  {
    title: 'Step 4 of 4 · Expand Across Europe',
    text: 'Earn Florins, establish Print Shops in neighboring towns, handle supply events, and drive Literacy & Scientific Accuracy to 100%!',
  },
];
