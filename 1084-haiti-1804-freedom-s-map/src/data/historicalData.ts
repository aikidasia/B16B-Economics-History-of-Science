import {
  ActionId,
  FactionId,
  GlossaryEntry,
  HistoricalEvent,
  PhaseConfig,
  RegionActionDef,
  RegionConfig,
  RegionId,
  SystemGuide,
  TutorialStep,
} from '../types';

export const FACTION_META: Record<
  FactionId,
  { name: string; frameIndex: number; role: string }
> = {
  france: {
    name: 'France',
    frameIndex: 0,
    role: 'Colonial ruler undergoing its own revolution; abolished slavery in 1794 before an imperial expedition tried to restore it in 1802.',
  },
  spain: {
    name: 'Spain',
    frameIndex: 1,
    role: 'Controlled eastern Hispaniola; initially offered weapons and refuge to weaken France before peace treaties shifted alliances.',
  },
  britain: {
    name: 'Britain',
    frameIndex: 2,
    role: 'Naval superpower seeking wealthy Caribbean sugar ports; later signed trade truces when France became its main rival.',
  },
  independent: {
    name: 'Independent Forces',
    frameIndex: 3,
    role: 'Formerly enslaved citizens and freedom fighters uniting across plains, mountains, and valleys to build sovereign Haiti.',
  },
};

export const REGIONS: Record<RegionId, RegionConfig> = {
  northern_plain: {
    id: 'northern_plain',
    name: 'Northern Plain',
    subtitle: 'Heart of the 1791 Uprising',
    description:
      'Fertile coastal plains near Le Cap where enslaved workers launched the revolution. Rich in supplies but exposed to fleets.',
    mapU: 0.54,
    mapV: 0.25,
    primaryType: 'plain',
    availableActions: ['rally_morale', 'diplomatic_envoy', 'defend_port'],
    stormExposure: 0.65,
  },
  central_mountains: {
    id: 'central_mountains',
    name: 'Central Mountains',
    subtitle: 'Natural Highland Stronghold',
    description:
      'Steep ridges and narrow passes ideal for Mountain Fortresses that stop much larger imperial armies.',
    mapU: 0.72,
    mapV: 0.45,
    primaryType: 'fortress',
    availableActions: ['upgrade_fortress', 'rally_morale', 'diplomatic_envoy'],
    stormExposure: 0.2,
  },
  inland_valleys: {
    id: 'inland_valleys',
    name: 'Hidden Inland Valleys',
    subtitle: 'Sheltered Food & Crop Basin',
    description:
      'Concealed river valleys sheltered from naval blockades. Diversifying crops here protects food supplies from storms and embargoes.',
    mapU: 0.59,
    mapV: 0.39,
    primaryType: 'valley',
    availableActions: ['cultivate_valley', 'diversify_crops', 'upgrade_fortress'],
    stormExposure: 0.5,
  },
  port_cities: {
    id: 'port_cities',
    name: 'Port Cities',
    subtitle: 'Harbors & Diplomatic Gateways',
    description:
      'Sheltered western bays connecting Saint-Domingue to Atlantic trade and foreign envoys. Must be defended from landings.',
    mapU: 0.50,
    mapV: 0.57,
    primaryType: 'port',
    availableActions: ['defend_port', 'diplomatic_envoy', 'rally_morale'],
    stormExposure: 0.8,
  },
  southern_coast: {
    id: 'southern_coast',
    name: 'Southern Coast',
    subtitle: 'Peninsula Farms & Sea Coves',
    description:
      'Long Caribbean peninsula with vital coastal farms and mountain ridges. High tropical storm risk if crops are not diversified.',
    mapU: 0.36,
    mapV: 0.70,
    primaryType: 'coast',
    availableActions: ['cultivate_valley', 'diversify_crops', 'defend_port'],
    stormExposure: 0.9,
  },
};

export const REGION_ORDER: RegionId[] = [
  'northern_plain',
  'central_mountains',
  'inland_valleys',
  'port_cities',
  'southern_coast',
];

export const ACTIONS: Record<ActionId, RegionActionDef> = {
  upgrade_fortress: {
    id: 'upgrade_fortress',
    label: 'Upgrade Mountain Fortress',
    shortBenefit: '+18 Defense · Protects against invasions',
    apCost: 1,
    suppliesCost: 14,
  },
  cultivate_valley: {
    id: 'cultivate_valley',
    label: 'Cultivate Inland Valley',
    shortBenefit: '+24 Supplies · Builds local food stores',
    apCost: 1,
    suppliesCost: 0,
  },
  diversify_crops: {
    id: 'diversify_crops',
    label: 'Diversify Crops',
    shortBenefit: 'Storm & Embargo Shield · +10 Supplies',
    apCost: 1,
    suppliesCost: 10,
  },
  diplomatic_envoy: {
    id: 'diplomatic_envoy',
    label: 'Send Diplomatic Envoy',
    shortBenefit: '+14 Diplomacy · Improves foreign stance',
    apCost: 1,
    suppliesCost: 8,
  },
  defend_port: {
    id: 'defend_port',
    label: 'Defend Port',
    shortBenefit: '+14 Defense · Shields harbor & trade',
    apCost: 1,
    suppliesCost: 12,
  },
  rally_morale: {
    id: 'rally_morale',
    label: 'Rally Communities',
    shortBenefit: '+14 Morale · Strengthens unity',
    apCost: 1,
    suppliesCost: 6,
  },
};

export const PHASES: PhaseConfig[] = [
  {
    index: 0,
    yearLabel: '1791',
    shortYear: '1791',
    title: 'The Spark & Universal Rights',
    objective: 'Build early Supplies & Mountain Fortresses to secure the uprising.',
    summary:
      'News of the Declaration of the Rights of Man reaches Saint-Domingue. Enslaved people organize across the Northern Plain to claim universal liberty.',
    hasStormRisk: false,
    hasInvasionRisk: false,
    invasionStrength: 0,
    embargoActive: false,
  },
  {
    index: 1,
    yearLabel: '1793–1794',
    shortYear: '1793',
    title: 'Emancipation & Shifting Alliances',
    objective: 'Use Diplomacy to navigate Spain, Britain, and France while defending ports.',
    summary:
      'War breaks out among European empires. Freedom fighters leverage rival powers until France officially abolishes slavery in 1794.',
    systemGuideId: 'diplomacy',
    hasStormRisk: false,
    hasInvasionRisk: true,
    invasionStrength: 45,
    embargoActive: false,
  },
  {
    index: 2,
    yearLabel: '1798–1801',
    shortYear: '1798',
    title: 'Consolidation & Hidden Valleys',
    objective: 'Cultivate & Diversify Crops in Hidden Valleys before Tropical Storms hit!',
    summary:
      'With foreign armies pushed back, Saint-Domingue must rebuild its economy and prepare for Caribbean hurricanes.',
    systemGuideId: 'storms',
    hasStormRisk: true,
    hasInvasionRisk: false,
    invasionStrength: 0,
    embargoActive: false,
  },
  {
    index: 3,
    yearLabel: '1802–1803',
    shortYear: '1802',
    title: 'Defending the Mountains',
    objective: 'Reach 70+ Defense with Mountain Fortresses to repel the imperial expedition.',
    summary:
      'A massive European fleet arrives to restore colonial rule. Mountain strongholds and united morale are the key to survival.',
    systemGuideId: 'fortifications',
    hasStormRisk: true,
    hasInvasionRisk: true,
    invasionStrength: 72,
    embargoActive: false,
  },
  {
    index: 4,
    yearLabel: '1804',
    shortYear: '1804',
    title: 'Independence & International Isolation',
    objective: 'Sustain Supplies & Morale under foreign Embargoes to proclaim Haiti!',
    summary:
      'Independent Haiti is proclaimed on January 1, 1804—the world’s first free Black republic—facing international trade isolation.',
    systemGuideId: 'embargo',
    hasStormRisk: false,
    hasInvasionRisk: false,
    invasionStrength: 0,
    embargoActive: true,
  },
];

export const SYSTEM_GUIDES: Record<SystemGuide['id'], SystemGuide> = {
  diplomacy: {
    id: 'diplomacy',
    kicker: 'New System Unlocked · 1793–1794',
    title: 'Shifting Diplomatic Alliances',
    intro:
      'European empires are now competing for Saint-Domingue. Check the circular Diplomatic Badges at the top of the screen!',
    steps: [
      'Each badge shows a foreign power’s stance: Allied (green), Neutral (gray), Hostile (red), or Embargo (amber).',
      'Send Diplomatic Envoys from Port Cities or the Northern Plain to raise Diplomacy and shift rivals toward Neutral or Allied.',
      'Alliances change quickly! Watch historical events closely—an ally in 1793 may become a rival by 1802.',
    ],
    realWorldLink:
      'Real-World Skill: Strategic negotiation means weighing short-term help against long-term independence.',
  },
  storms: {
    id: 'storms',
    kicker: 'New System Unlocked · 1798–1801',
    title: 'Tropical Storms & Crop Diversification',
    intro:
      'Caribbean hurricane season threatens coastal plantations and single-crop sugar fields.',
    steps: [
      'Select Hidden Inland Valleys or the Southern Coast and choose "Diversify Crops" (planting cassava, plantains, and coffee alongside sugar).',
      'Diversified regions lose far fewer Supplies when a Tropical Storm sweeps across the map.',
      'Hidden Inland Valleys are also naturally sheltered from naval attacks.',
    ],
    realWorldLink:
      'Real-World Skill: Risk mitigation—never rely on a single crop or single income source when storms can strike.',
  },
  fortifications: {
    id: 'fortifications',
    kicker: 'New System Unlocked · 1802–1803',
    title: 'Mountain Warfare & Fortifications',
    intro:
      'An imperial expedition fleet is sailing toward Saint-Domingue. Open coastal plains are hard to hold against warships, so geography is your greatest ally!',
    steps: [
      'Select Central Mountains and click "Upgrade Mountain Fortress" to build up to a Level 3 Citadel.',
      'High Defense (70+) lets your forces repel imperial invasions with minimal Morale loss.',
      'Keep Supplies above 20 so mountain garrisons stay fed during prolonged sieges.',
    ],
    realWorldLink:
      'Real-World Skill: Using terrain and smart preparation lets smaller teams overcome larger forces.',
  },
  embargo: {
    id: 'embargo',
    kicker: 'Final Challenge · 1804',
    title: 'International Isolation & Embargoes',
    intro:
      'After declaring independence in 1804, many foreign governments refuse to trade with Haiti—a policy called an Embargo.',
    steps: [
      'During an Embargo, coastal port trade drops and Supplies drain faster each turn.',
      'Diversified Inland Valleys keep your people fed without needing foreign imports.',
      'Maintain Morale and Diplomacy through this final phase to secure Haiti’s lasting sovereignty!',
    ],
    realWorldLink:
      'Real-World Skill: Self-reliance and local food systems help communities stay resilient when outside supply chains close.',
  },
};

export const HISTORICAL_EVENTS: HistoricalEvent[] = [
  {
    id: 'evt_1791_rights',
    phaseIndex: 0,
    yearLabel: 'August 1791',
    title: 'The Spark of Universal Rights',
    story:
      'The French Revolution declared that "all people are born free and equal in rights," yet Saint-Domingue remains the wealthiest sugar colony built on enslaved labor. Community leaders gather at night in the Northern Plain to decide the movement’s first priority.',
    vocabTerm: 'Universal Rights',
    vocabDef:
      'The idea that basic freedoms belong to every human being—not just citizens of one country or social class.',
    choices: [
      {
        id: 'organize_mountain_camps',
        title: 'Establish Hidden Mountain Camps',
        description:
          'Move families and food stores into the Central Mountains and Hidden Valleys so the movement cannot be easily crushed.',
        effectSummary: '+15 Defense · +12 Supplies · +5 Morale',
        apply: (state) => {
          state.resources.defense = Math.min(100, state.resources.defense + 15);
          state.resources.supplies = Math.min(100, state.resources.supplies + 12);
          state.resources.morale = Math.min(100, state.resources.morale + 5);
          state.regions.central_mountains.fortressLevel = Math.max(
            1,
            state.regions.central_mountains.fortressLevel
          );
          return 'Mountain camps secured! Central Mountains now has a Level 1 lookout.';
        },
      },
      {
        id: 'proclaim_rights_charter',
        title: 'Circulate a Charter of Universal Rights',
        description:
          'Send messengers across every parish demanding equal citizenship and rallying communities around shared ideals.',
        effectSummary: '+18 Morale · +12 Diplomacy',
        apply: (state) => {
          state.resources.morale = Math.min(100, state.resources.morale + 18);
          state.resources.diplomacy = Math.min(100, state.resources.diplomacy + 12);
          return 'Communities across Saint-Domingue rally behind the Charter of Rights!';
        },
      },
    ],
  },
  {
    id: 'evt_1794_emancipation',
    phaseIndex: 1,
    yearLabel: 'February 1794',
    title: 'Emancipation & The Diplomatic Pivot',
    story:
      'Spain offered early weapons to weaken France, while British warships eye the sugar ports. Now, France’s National Convention officially abolishes slavery across its colonies! How should Independent Forces respond?',
    vocabTerm: 'Emancipation',
    vocabDef:
      'The legal act of freeing enslaved people and ending the system of slavery.',
    choices: [
      {
        id: 'pivot_to_france',
        title: 'Pivot to Ally with Emancipation France',
        description:
          'Join forces with France to lock in legal abolition and push invading armies out of the ports.',
        effectSummary: 'France → Allied · +14 Morale · +10 Diplomacy · Spain → Hostile',
        apply: (state) => {
          state.diplomacy.france = 'allied';
          state.diplomacy.spain = 'hostile';
          state.resources.morale = Math.min(100, state.resources.morale + 14);
          state.resources.diplomacy = Math.min(100, state.resources.diplomacy + 10);
          return 'Historic pivot! France is now Allied, locking in emancipation.';
        },
      },
      {
        id: 'stay_armed_neutral',
        title: 'Maintain Independent Armed Neutrality',
        description:
          'Trust no European empire fully; keep weapons from border trade and fortify local garrisons.',
        effectSummary: '+16 Defense · +10 Supplies · France → Neutral',
        apply: (state) => {
          state.diplomacy.france = 'neutral';
          state.resources.defense = Math.min(100, state.resources.defense + 16);
          state.resources.supplies = Math.min(100, state.resources.supplies + 10);
          return 'Independent garrisons strengthened without relying on a single empire.';
        },
      },
    ],
  },
  {
    id: 'evt_1799_economy',
    phaseIndex: 2,
    yearLabel: '1799–1800',
    title: 'Rebuilding the Island Economy',
    story:
      'Years of fighting damaged coastal sugar estates, and hurricane clouds are forming in the Caribbean. Leaders debate how to feed citizens and fund defenses.',
    vocabTerm: 'Crop Diversification',
    vocabDef:
      'Growing several different food and trade crops instead of relying on only one, protecting against storms and market crashes.',
    choices: [
      {
        id: 'diversify_interior',
        title: 'Invest in Diversified Inland Farms',
        description:
          'Plant cassava, yams, plantains, and coffee in Hidden Inland Valleys so hurricanes cannot wipe out the harvest.',
        effectSummary: 'Inland Valleys Diversified · +18 Supplies · +10 Morale',
        apply: (state) => {
          state.regions.inland_valleys.cropsDiversified = true;
          state.regions.inland_valleys.farmLevel = Math.max(
            2,
            state.regions.inland_valleys.farmLevel
          );
          state.resources.supplies = Math.min(100, state.resources.supplies + 18);
          state.resources.morale = Math.min(100, state.resources.morale + 10);
          return 'Hidden Inland Valleys now thrive with storm-resilient crops!';
        },
      },
      {
        id: 'trade_truce_britain',
        title: 'Sign a Maritime Trade Truce with Britain',
        description:
          'Open Port Cities to limited neutral shipping in exchange for tools, medicine, and reduced naval hostility.',
        effectSummary: 'Britain → Neutral · +16 Diplomacy · +12 Supplies',
        apply: (state) => {
          state.diplomacy.britain = 'neutral';
          state.resources.diplomacy = Math.min(100, state.resources.diplomacy + 16);
          state.resources.supplies = Math.min(100, state.resources.supplies + 12);
          return 'Maritime truce signed! Port Cities welcome vital supplies.';
        },
      },
    ],
  },
  {
    id: 'evt_1802_expedition',
    phaseIndex: 3,
    yearLabel: '1802',
    title: 'The Imperial Expedition Arrives',
    story:
      'A vast overseas expedition sails into the harbors aiming to take back full colonial control and overturn freedom. France turns Hostile. How do you defend the island?',
    vocabTerm: 'Fortification',
    vocabDef:
      'A defensive structure—like a stone mountain fortress—built to protect defenders against stronger attacking forces.',
    choices: [
      {
        id: 'retreat_to_mountains',
        title: 'Draw Invaders into Mountain Fortresses',
        description:
          'Avoid open coastal battles; defend narrow mountain passes where stone citadels and local knowledge dominate.',
        effectSummary: 'France → Hostile · +20 Defense · +10 Morale',
        apply: (state) => {
          state.diplomacy.france = 'hostile';
          state.resources.defense = Math.min(100, state.resources.defense + 20);
          state.resources.morale = Math.min(100, state.resources.morale + 10);
          state.regions.central_mountains.fortressLevel = Math.min(
            3,
            state.regions.central_mountains.fortressLevel + 1
          );
          return 'Mountain citadels hold firm! Invading columns struggle in the highlands.';
        },
      },
      {
        id: 'unite_all_regions',
        title: 'Form a United Liberation Coalition',
        description:
          'Bridge regional divides between Northern Plain, Southern Coast, and Inland Valleys under one independence banner.',
        effectSummary: 'France → Hostile · +20 Morale · +12 Defense',
        apply: (state) => {
          state.diplomacy.france = 'hostile';
          state.resources.morale = Math.min(100, state.resources.morale + 20);
          state.resources.defense = Math.min(100, state.resources.defense + 12);
          return 'A united front forms across all five regions of Saint-Domingue!';
        },
      },
    ],
  },
  {
    id: 'evt_1804_independence',
    phaseIndex: 4,
    yearLabel: 'January 1, 1804',
    title: 'Proclaiming Independent Haiti',
    story:
      'The imperial army is defeated! Leaders gather to adopt the indigenous Taíno name "Ayiti" (Haiti)—Land of High Mountains. Foreign powers impose a diplomatic Embargo to isolate the new nation. How do you secure the republic’s first year?',
    vocabTerm: 'Embargo',
    vocabDef:
      'An official government ban on trade with another country, used to put economic pressure on it.',
    choices: [
      {
        id: 'self_reliant_farms',
        title: 'Guarantee Small Family Farms & Local Markets',
        description:
          'Support independent farmers across inland valleys and coasts so every community can feed itself despite foreign embargoes.',
        effectSummary: '+18 Supplies · +15 Morale · Sovereignty Secured',
        apply: (state) => {
          state.resources.supplies = Math.min(100, state.resources.supplies + 18);
          state.resources.morale = Math.min(100, state.resources.morale + 15);
          state.resources.sovereignty = 100;
          return 'Local food networks keep independent Haiti strong despite isolation!';
        },
      },
      {
        id: 'fortress_and_diplomacy',
        title: 'Build the Grand Citadel & Seek Recognition',
        description:
          'Keep mountain citadels vigilant against any return invasion while sending envoys to Atlantic neighbors.',
        effectSummary: '+16 Defense · +16 Diplomacy · Sovereignty Secured',
        apply: (state) => {
          state.resources.defense = Math.min(100, state.resources.defense + 16);
          state.resources.diplomacy = Math.min(100, state.resources.diplomacy + 16);
          state.resources.sovereignty = 100;
          return 'Haiti stands defended and proclaims universal freedom to the world!';
        },
      },
    ],
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 0,
    title: 'Welcome to Saint-Domingue (1791)',
    body:
      'You are the historical chronicler guiding Saint-Domingue toward 1804 independence. Watch the top bar: it tracks the Timeline (1791 → 1804) and your four key resources: Supplies, Morale, Diplomacy, and Defense.',
    vocabTerm: 'Colony',
    vocabDef:
      'A territory controlled by a distant country for wealth and trade—in 1791, Saint-Domingue was France’s richest sugar colony.',
  },
  {
    id: 1,
    title: 'Step 1: Explore the Map Regions',
    body:
      'Tap or click any glowing region pin on the map—try the Central Mountains! Every region has unique geographic strengths, like high mountain passes or hidden fertile valleys.',
    vocabTerm: 'Fortification',
    vocabDef:
      'A defensive stronghold built in high or narrow terrain so smaller forces can protect themselves.',
    highlightRegion: 'central_mountains',
  },
  {
    id: 2,
    title: 'Step 2: Spend Actions to Build & Prepare',
    body:
      'Each historical phase gives you 3 Action Points (⚡). Use the bottom panel to Upgrade a Mountain Fortress, Cultivate Inland Valleys for Supplies, or Rally Morale.',
    vocabTerm: 'Universal Rights',
    vocabDef:
      'The belief that freedom and equal dignity belong to every person, everywhere.',
    highlightRegion: 'central_mountains',
    highlightAction: 'upgrade_fortress',
  },
  {
    id: 3,
    title: 'Step 3: Diplomatic Badges & Advancing Time',
    body:
      'The circular medallions below the top bar show how France, Spain, Britain, and Independent Forces stand. When ready, click "Advance Timeline →" to face each era’s historical turning point!',
    vocabTerm: 'Alliance',
    vocabDef:
      'A formal partnership between groups or nations who agree to support each other for a shared goal.',
  },
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Colony',
    definition:
      'A territory ruled by a distant empire, often used to produce valuable exports like sugar or coffee.',
    realWorld: 'Real-World Link: Understanding who controls resources and trade rules.',
  },
  {
    term: 'Universal Rights',
    definition:
      'Basic human freedoms—such as liberty and equality—that belong to every person, not just one group.',
    realWorld: 'Real-World Link: Modern human rights charters grew out of these 18th-century debates.',
  },
  {
    term: 'Emancipation',
    definition:
      'The official end of slavery, recognizing formerly enslaved people as free citizens.',
    realWorld: 'Real-World Link: Legal milestones require both public courage and lasting institutions.',
  },
  {
    term: 'Alliance',
    definition:
      'An agreement between two groups or nations to cooperate—often shifting when goals change.',
    realWorld: 'Real-World Link: Teamwork and diplomacy depend on clear, shared interests.',
  },
  {
    term: 'Fortification',
    definition:
      'A strong defensive structure, such as a stone mountain fortress, designed to resist invasion.',
    realWorld: 'Real-World Link: Smart planning uses geography and preparation to protect communities.',
  },
  {
    term: 'Crop Diversification',
    definition:
      'Growing many types of food crops (cassava, plantains, coffee) instead of only one export crop.',
    realWorld: 'Real-World Link: Diversifying prevents one storm or market crash from ruining everything.',
  },
  {
    term: 'Embargo',
    definition:
      'A trade ban by foreign nations that blocks ships and goods from entering or leaving a country.',
    realWorld: 'Real-World Link: Local self-reliance cushions communities when outside supply chains close.',
  },
  {
    term: 'Sovereignty',
    definition:
      'The right of a nation and its people to govern themselves freely without foreign control.',
    realWorld: 'Real-World Link: Civic participation keeps independent communities resilient.',
  },
];
