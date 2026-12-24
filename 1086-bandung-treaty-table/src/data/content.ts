import {
  ActionCardDef,
  ConceptEntry,
  ConceptId,
  DiplomaticEvent,
  EventChoice,
  NeighborNation,
  Province,
  RailRoute,
  TutorialStep,
} from '../types';

export const TIMELINE_YEARS: number[] = [
  1945, 1947, 1950, 1952, 1955, 1958, 1961, 1964, 1967, 1970, 1973, 1975,
];

export const ERA_LABELS: Record<number, string> = {
  1945: 'Dawn of Independence',
  1947: 'Building Public Institutions',
  1950: 'Post-Colonial Borders',
  1952: 'Regional Trade & Heritage',
  1955: '★ 1955 Bandung Conference ★',
  1958: 'Non-Aligned Solidarity',
  1961: 'Cold War Crossroads',
  1964: 'Five-Year Infrastructure Plan',
  1967: 'Civic & Scientific Growth',
  1970: 'Regional Cooperation Charter',
  1973: 'Sovereign Resilience',
  1975: 'Generation of Independence',
};

export const MILESTONE_TARGET = 75;

export function createInitialProvinces(): Province[] {
  return [
    {
      id: 'harbor',
      name: 'Harbor Capital',
      subtitle: 'Former Colonial Port',
      nx: 0.44,
      ny: 0.60,
      buildings: [],
      hasBorderDispute: false,
    },
    {
      id: 'highlands',
      name: 'Highland Mines',
      subtitle: 'Mineral Interior',
      nx: 0.30,
      ny: 0.36,
      buildings: [],
      hasBorderDispute: false,
    },
    {
      id: 'delta',
      name: 'Delta Farmlands',
      subtitle: 'Central River Basin',
      nx: 0.47,
      ny: 0.43,
      buildings: [],
      hasBorderDispute: false,
    },
    {
      id: 'frontier',
      name: 'Northern Frontier',
      subtitle: 'Inherited Border Zone',
      nx: 0.57,
      ny: 0.30,
      buildings: [],
      hasBorderDispute: true,
    },
    {
      id: 'valley',
      name: 'Eastern Valley',
      subtitle: 'Artisan & Farm Plains',
      nx: 0.70,
      ny: 0.38,
      buildings: [],
      hasBorderDispute: false,
    },
    {
      id: 'coast',
      name: 'Southern Coast',
      subtitle: 'Maritime Heritage Shore',
      nx: 0.71,
      ny: 0.71,
      buildings: [],
      hasBorderDispute: false,
    },
  ];
}

export function createInitialRoutes(): RailRoute[] {
  return [
    {
      id: 'route_highlands_harbor',
      from: 'highlands',
      to: 'harbor',
      label: 'Highland–Harbor Line',
      status: 'colonial_export',
    },
    {
      id: 'route_delta_harbor',
      from: 'delta',
      to: 'harbor',
      label: 'Delta–Harbor Line',
      status: 'colonial_export',
    },
    {
      id: 'route_highlands_delta',
      from: 'highlands',
      to: 'delta',
      label: 'Inland Highland Corridor',
      status: 'unbuilt',
    },
    {
      id: 'route_delta_valley',
      from: 'delta',
      to: 'valley',
      label: 'Eastern Valley Line',
      status: 'unbuilt',
    },
    {
      id: 'route_frontier_valley',
      from: 'frontier',
      to: 'valley',
      label: 'Northern Unity Railway',
      status: 'unbuilt',
    },
    {
      id: 'route_harbor_coast',
      from: 'harbor',
      to: 'coast',
      label: 'Southern Coastal Link',
      status: 'unbuilt',
    },
  ];
}

export const NEIGHBORS: NeighborNation[] = [
  {
    id: 'deccan',
    name: 'Deccan Union',
    region: 'South Asia Partner',
    nx: 0.22,
    ny: 0.19,
    exportGood: 'Textbooks & Steel Rail',
    offers: [
      {
        id: 'deccan_books',
        title: 'Barter Grain for University Textbooks',
        description: 'Swap surplus delta rice for engineering manuals and science lab equipment.',
        diplomacyCost: 10,
        effects: { education: 12, treasury: 8, sovereignty: 4 },
        impactSummary: '+12 Education, +8 Treasury, +4 Sovereignty',
      },
      {
        id: 'deccan_steel',
        title: 'Barter Timber for Railway Steel',
        description: 'Exchange sustainably harvested timber for domestic steel rails without foreign debt.',
        diplomacyCost: 10,
        effects: { treasury: 22, sovereignty: 6 },
        impactSummary: '+22 Treasury, +6 Sovereignty',
      },
    ],
  },
  {
    id: 'nusantara',
    name: 'Nusantara Delegation',
    region: 'Southeast Asia • Bandung Host',
    nx: 0.77,
    ny: 0.21,
    exportGood: 'Medical Herbs & Archival Paper',
    offers: [
      {
        id: 'nusantara_meds',
        title: 'Barter Cotton for Essential Medicines',
        description: 'Trade local textiles for malaria treatments and rural clinic supplies.',
        diplomacyCost: 10,
        effects: { health: 14, sovereignty: 4 },
        impactSummary: '+14 Health, +4 Sovereignty',
      },
      {
        id: 'nusantara_culture',
        title: 'Cultural Archival Exchange',
        description: 'Share historians, folk music recordings, and museum preservation tools.',
        diplomacyCost: 10,
        effects: { culture: 14, diplomacy: 6, sovereignty: 4 },
        impactSummary: '+14 Culture, +6 Diplomacy, +4 Sovereignty',
      },
    ],
  },
  {
    id: 'goldcoast',
    name: 'Gold Coast Commonwealth',
    region: 'West Africa Partner',
    nx: 0.22,
    ny: 0.75,
    exportGood: 'Cocoa & Civic Fellowships',
    offers: [
      {
        id: 'goldcoast_fellows',
        title: 'Joint Engineering & Medical Fellowships',
        description: 'Co-train doctors and civil engineers with shared public service scholarships.',
        diplomacyCost: 10,
        effects: { skilledCorps: 2, education: 8, health: 8 },
        impactSummary: '+2 Skilled Corps, +8 Education, +8 Health',
      },
      {
        id: 'goldcoast_trade',
        title: 'South–South Maritime Barter Pact',
        description: 'Trade refined minerals directly for cocoa and port equipment.',
        diplomacyCost: 10,
        effects: { treasury: 20, diplomacy: 8, sovereignty: 5 },
        impactSummary: '+20 Treasury, +8 Diplomacy, +5 Sovereignty',
      },
    ],
  },
];

export const ACTION_CARDS: ActionCardDef[] = [
  {
    id: 'domestic_rail',
    title: 'Domestic Rail',
    shortEffect: '+10 Sov • +Income',
    costLabel: '20 Treasury',
    treasuryCost: 20,
    diplomacyCost: 0,
    needsMapTarget: 'route',
    conceptId: 'export_economy',
  },
  {
    id: 'build_university',
    title: 'Public University',
    shortEffect: '+16 Edu • +2 Corps',
    costLabel: '25 Treasury',
    treasuryCost: 25,
    diplomacyCost: 0,
    needsMapTarget: 'province',
    conceptId: 'public_institutions',
  },
  {
    id: 'build_clinic',
    title: 'Health Clinic',
    shortEffect: '+16 Health • +1 Corps',
    costLabel: '20 Treasury',
    treasuryCost: 20,
    diplomacyCost: 0,
    needsMapTarget: 'province',
    conceptId: 'public_institutions',
  },
  {
    id: 'fund_archive',
    title: 'National Archive',
    shortEffect: '+18 Culture • +6 Sov',
    costLabel: '20 Treas • 10 Dip',
    treasuryCost: 20,
    diplomacyCost: 10,
    needsMapTarget: 'province',
    conceptId: 'national_archives',
  },
  {
    id: 'civic_bonds',
    title: 'Civic Service Bonds',
    shortEffect: 'Stops Brain Drain',
    costLabel: '15 Treas • 5 Dip',
    treasuryCost: 15,
    diplomacyCost: 5,
    needsMapTarget: 'none',
    conceptId: 'civic_service_bonds',
  },
  {
    id: 'bilateral_barter',
    title: 'Bilateral Barter',
    shortEffect: 'Trade w/ Neighbors',
    costLabel: '10 Diplomacy',
    treasuryCost: 0,
    diplomacyCost: 10,
    needsMapTarget: 'none',
    conceptId: 'bilateral_barter',
  },
  {
    id: 'regional_arbitration',
    title: 'Border Arbitration',
    shortEffect: '+18 Sov • Peace',
    costLabel: '15 Diplomacy',
    treasuryCost: 0,
    diplomacyCost: 15,
    needsMapTarget: 'none',
    conceptId: 'regional_arbitration',
  },
];

export const CONCEPTS: Record<ConceptId, ConceptEntry> = {
  export_economy: {
    id: 'export_economy',
    title: 'Colonial Export Rail vs. Domestic Infrastructure',
    plainDefinition:
      'Colonial railways were built like straight straws—pulling raw minerals and crops directly to coastal ports for overseas shipment, instead of connecting inland towns to each other.',
    realWorldHistory:
      'After 1945, newly independent nations like India, Ghana, Indonesia, and Burma/Myanmar inherited rail networks designed for colonial extraction. Rebuilding domestic rail and roads let local farmers, schools, and factories trade inside their own country.',
    tableTip:
      'Tap any dashed red Export Rail line to convert it into a golden Domestic Rail line. Each domestic route stops wealth drain and boosts your Treasury every turn!',
  },
  public_institutions: {
    id: 'public_institutions',
    title: 'Public Universities & Health Clinics',
    plainDefinition:
      'Public universities train local teachers, doctors, and engineers, while public health clinics bring clean water, vaccines, and care to both cities and rural villages.',
    realWorldHistory:
      'Colonial rulers often trained only a tiny local elite. Newly independent governments invested heavily in national universities and rural health networks so citizens could lead their own economy and double life expectancy.',
    tableTip:
      'Select Public University or Health Clinic, then tap any province on the map to place the building token and grow your Skilled Corps.',
  },
  civic_service_bonds: {
    id: 'civic_service_bonds',
    title: 'Civic Service Bonds (Preventing Brain Drain)',
    plainDefinition:
      'A Civic Service Bond is an agreement where the government funds a student’s university education in exchange for several years of paid public service at home as a doctor, teacher, or engineer.',
    realWorldHistory:
      'When wealthier countries recruited newly trained doctors and engineers away—a trend called "Brain Drain"—developing nations used scholarships tied to civic service bonds and better domestic pay to keep talent serving local communities.',
    tableTip:
      'Issue Civic Service Bonds to protect your Skilled Corps for 3 turns while raising both Education and Health!',
  },
  regional_arbitration: {
    id: 'regional_arbitration',
    title: 'Regional Arbitration for Inherited Borders',
    plainDefinition:
      'Regional Arbitration means inviting neutral neighboring nations to help settle a border disagreement peacefully through maps, treaties, and shared commissions instead of conflict.',
    realWorldHistory:
      'Colonial empires often drew straight-line borders across rivers, farms, and communities without consulting local people. Organizations like the Bandung delegates and the Organization of African Unity championed peaceful arbitration.',
    tableTip:
      'Use Border Arbitration (or tap the pulsing Northern Frontier seal) to peacefully settle the inherited border dispute for a major Sovereignty boost.',
  },
  bilateral_barter: {
    id: 'bilateral_barter',
    title: 'Bilateral Barter Trade',
    plainDefinition:
      'Bilateral Barter is a direct two-nation trade agreement—swapping goods like rice, timber, or cotton directly for textbooks, medicine, or steel—without needing foreign loans.',
    realWorldHistory:
      'Newly independent countries often lacked hard foreign currency reserves. By trading directly with fellow Asian and African nations ("South–South cooperation"), they built factories and schools without falling into debt traps.',
    tableTip:
      'Use Bilateral Barter (or tap a neighbor medallion at the map edge) once per turn to trade Diplomacy for Treasury, Education, Health, or Culture.',
  },
  national_archives: {
    id: 'national_archives',
    title: 'National Archives & Cultural Museums',
    plainDefinition:
      'National Archives and Museums safeguard local languages, historical manuscripts, oral histories, art, and music so future generations know their own story.',
    realWorldHistory:
      'Decolonization was cultural as well as political. Nations across Asia and Africa opened national museums, preserved indigenous scripts, and celebrated regional arts to foster shared civic pride.',
    tableTip:
      'Fund a National Archive on a province to raise Cultural Identity and strengthen national Sovereignty.',
  },
  bandung_summit: {
    id: 'bandung_summit',
    title: 'The 1955 Bandung Conference & Non-Alignment',
    plainDefinition:
      'In April 1955, 29 newly independent Asian and African nations met in Bandung, Indonesia, to pledge mutual respect, peaceful cooperation, and independence from Cold War military blocs.',
    realWorldHistory:
      'Hosted by Indonesia with leaders from India, Burma/Myanmar, Ceylon, Pakistan, and delegations across Africa and Asia, the Bandung Conference adopted the "Ten Principles of Peace" and sparked the Non-Aligned Movement.',
    tableTip:
      'At the Bandung Summit, choose a dignified non-aligned path to earn lasting Diplomatic Capital and Sovereignty!',
  },
  cold_war_pressures: {
    id: 'cold_war_pressures',
    title: 'Navigating Cold War Diplomatic Pressures',
    plainDefinition:
      'During the Cold War (1947–1991), rival superpowers offered money and machinery to newly independent nations—often demanding military bases or political loyalty in return.',
    realWorldHistory:
      'Non-aligned diplomats practiced careful balance: accepting fair technical help when no strings were attached, while rejecting deals that compromised their nation’s sovereignty or dragged them into distant conflicts.',
    tableTip:
      'Read Cold War offers carefully! Short-term cash may look tempting, but protecting Sovereignty is essential to win by 1975.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    index: 0,
    tag: 'Step 1 of 4 • Welcome to 1945',
    instruction:
      'Your nation is newly independent! Reach 75 in Education, Health, Culture, and Sovereignty by 1975. First, select "Domestic Rail" below.',
    highlightCardId: 'domestic_rail',
  },
  {
    index: 1,
    tag: 'Step 2 of 4 • Redesign Colonial Rail',
    instruction:
      'Tap a dashed red Colonial Export Rail line on the map to convert it into a golden Domestic Rail corridor.',
    highlightCardId: 'domestic_rail',
  },
  {
    index: 2,
    tag: 'Step 3 of 4 • Invest in People',
    instruction:
      'Great work! Now select "Public University" or "Health Clinic" below, then tap any province circle on the map to build it.',
    highlightCardId: 'build_university',
  },
  {
    index: 3,
    tag: 'Step 4 of 4 • Advance the Timeline',
    instruction:
      'Press "Advance Year" on the bottom right to collect income and move toward the 1955 Bandung Conference!',
  },
];

export const SCHEDULED_EVENTS: Record<number, DiplomaticEvent> = {
  1947: {
    id: 'evt_brain_drain_1947',
    year: 1947,
    eyebrow: 'Domestic Policy • 1947',
    title: 'Overseas Recruitment & Skilled Professionals',
    body: 'Foreign corporations are offering high salaries to recruit your newly graduated doctors and civil engineers abroad. How will your ministry respond?',
    conceptId: 'civic_service_bonds',
    choices: [
      {
        id: 'bonds_launch',
        title: 'Launch Civic Service Bonds',
        description: 'Fund university tuition paired with a 5-year domestic public service commitment.',
        impactLabel: '-15 Treasury • +2 Skilled Corps, +10 Education, +8 Health (3-turn protection)',
        treasuryCost: 15,
        effects: { skilledCorps: 2, education: 10, health: 8 },
        activateCivicBonds: 3,
        toastText: 'Civic Service Bonds enacted! Skilled Corps retained.',
      },
      {
        id: 'pay_raise',
        title: 'Raise Rural Clinic & Faculty Stipends',
        description: 'Offer modest stipends to encourage graduates to stay voluntarily.',
        impactLabel: '-10 Treasury • +1 Skilled Corps, +6 Health',
        treasuryCost: 10,
        effects: { skilledCorps: 1, health: 6 },
        toastText: 'Rural stipends approved.',
      },
      {
        id: 'do_nothing_1947',
        title: 'Hold Treasury Reserves',
        description: 'Save funds for now, risking the departure of several specialists.',
        impactLabel: '-1 Skilled Corps, -5 Health, +5 Treasury',
        effects: { skilledCorps: -1, health: -5, treasury: 5 },
        toastText: 'Several specialists departed overseas.',
      },
    ],
  },
  1950: {
    id: 'evt_border_1950',
    year: 1950,
    eyebrow: 'Post-Colonial Borders • 1950',
    title: 'Northern Frontier Boundary Dispute',
    body: 'An arbitrary border drawn in the colonial era splits a farming valley in the Northern Frontier. Tensions are rising near the rail junction.',
    conceptId: 'regional_arbitration',
    choices: [
      {
        id: 'joint_commission',
        title: 'Convene Regional Arbitration Panel',
        description: 'Invite neutral Asian and African jurists to map a fair, peaceful shared valley.',
        impactLabel: '-10 Diplomacy • Resolves Dispute, +16 Sovereignty, +8 Culture',
        diplomacyCost: 10,
        effects: { sovereignty: 16, culture: 8 },
        resolveBorderDispute: true,
        toastText: 'Northern Frontier dispute peacefully arbitrated!',
      },
      {
        id: 'customs_accord',
        title: 'Sign Temporary Open-Market Truce',
        description: 'Allow farmers to cross freely while deferring final border talks.',
        impactLabel: '+6 Sovereignty, +6 Treasury',
        effects: { sovereignty: 6, treasury: 6 },
        toastText: 'Open-market border truce signed.',
      },
    ],
  },
  1955: {
    id: 'evt_bandung_1955',
    year: 1955,
    isBandungSummit: true,
    eyebrow: '★ Historic Summit • Bandung, April 1955 ★',
    title: 'The 1955 Bandung Conference',
    body: 'Delegates from 29 newly independent Asian and African nations have gathered under glowing Bandung banners to chart a Non-Aligned future. What pledge will your delegation champion?',
    conceptId: 'bandung_summit',
    choices: [
      {
        id: 'ten_principles',
        title: 'Co-Sign the Ten Principles of Bandung',
        description: 'Pledge peaceful coexistence, mutual sovereignty, and non-alignment from Cold War blocs.',
        impactLabel: '+20 Sovereignty, +20 Diplomacy, +10 Culture',
        effects: { sovereignty: 20, diplomacy: 20, culture: 10 },
        toastText: 'Ten Principles of Bandung signed! Non-Aligned prestige surges.',
      },
      {
        id: 'bandung_scholar_exchange',
        title: 'Champion the Afro-Asian University & Health Compact',
        description: 'Propose shared medical faculties, textbook exchanges, and non-aligned trade.',
        impactLabel: '+14 Education, +14 Health, +12 Sovereignty, +12 Diplomacy',
        effects: { education: 14, health: 14, sovereignty: 12, diplomacy: 12 },
        toastText: 'Afro-Asian Education & Health Compact adopted!',
      },
    ],
  },
  1961: {
    id: 'evt_cold_war_1961',
    year: 1961,
    eyebrow: 'Cold War Pressure • 1961',
    title: 'Superpower Loan with Military Strings Attached',
    body: 'A Cold War superpower offers a massive 45-Treasury infrastructure loan—but demands exclusive naval base access in your Harbor Capital and alignment at the United Nations.',
    conceptId: 'cold_war_pressures',
    choices: [
      {
        id: 'non_aligned_refusal',
        title: 'Decline Strings & Form Non-Aligned Trade Pool',
        description: 'Uphold the Bandung spirit by pooling domestic savings with neighboring republics.',
        impactLabel: '+16 Sovereignty, +14 Diplomacy, +12 Treasury',
        effects: { sovereignty: 16, diplomacy: 14, treasury: 12 },
        toastText: 'Sovereignty preserved! Non-Aligned partners applaud.',
      },
      {
        id: 'no_strings_counter',
        title: 'Negotiate Strict No-Base Technical Grant',
        description: 'Use Diplomatic Capital to accept civilian engineers only, with zero military ties.',
        impactLabel: '-15 Diplomacy • +25 Treasury, +8 Education, +4 Sovereignty',
        diplomacyCost: 15,
        effects: { treasury: 25, education: 8, sovereignty: 4 },
        toastText: 'Civilian-only technical agreement secured!',
      },
      {
        id: 'accept_strings',
        title: 'Accept Full Superpower Loan',
        description: 'Take the immediate cash injection at a steep cost to national independence.',
        impactLabel: '+45 Treasury • -22 Sovereignty, -10 Diplomacy',
        effects: { treasury: 45, sovereignty: -22, diplomacy: -10 },
        toastText: 'Foreign base treaty signed. Sovereignty sharply declined.',
      },
    ],
  },
  1967: {
    id: 'evt_five_year_plan_1967',
    year: 1967,
    eyebrow: 'Real-World Nation Planning • 1967',
    title: 'Five-Year National Development Charter',
    body: 'Your cabinet is drafting a realistic 5-Year National Charter to coordinate ministries, universities, and regional rail hubs. Which priority anchors the charter?',
    choices: [
      {
        id: 'charter_rural_health',
        title: 'Rural Clinics & Clean Water Initiative',
        description: 'Coordinate civil engineers and medical graduates to serve every district.',
        impactLabel: '-15 Treasury • +16 Health, +8 Education, +6 Sovereignty',
        treasuryCost: 15,
        effects: { health: 16, education: 8, sovereignty: 6 },
        toastText: 'Rural Clinics & Clean Water Charter launched!',
      },
      {
        id: 'charter_heritage',
        title: 'National Languages & Living Heritage Act',
        description: 'Fund regional libraries, radio broadcasts, and archival museums across all provinces.',
        impactLabel: '-15 Treasury • +18 Culture, +10 Education, +6 Sovereignty',
        treasuryCost: 15,
        effects: { culture: 18, education: 10, sovereignty: 6 },
        toastText: 'Living Heritage Act enacted nationwide!',
      },
      {
        id: 'charter_industrial',
        title: 'Domestic Manufacturing Cooperative',
        description: 'Invest in locally owned workshops supplied by your domestic rail network.',
        impactLabel: '+26 Treasury, +8 Sovereignty',
        effects: { treasury: 26, sovereignty: 8 },
        toastText: 'Domestic Manufacturing Cooperative thriving!',
      },
    ],
  },
  1973: {
    id: 'evt_oil_shock_1973',
    year: 1973,
    eyebrow: 'Global Economy • 1973',
    title: 'Global Commodity & Fuel Price Shock',
    body: 'Global shipping and fuel prices have spiked worldwide. Nations still relying on foreign currency face shortages, while diversified domestic economies weather the storm.',
    choices: [
      {
        id: 'barter_shield',
        title: 'Activate Regional Barter & Rail Reserves',
        description: 'Use your domestic rail links and bilateral barter partners to keep supplies flowing.',
        impactLabel: '-10 Diplomacy • +14 Sovereignty, +10 Health, +10 Treasury',
        diplomacyCost: 10,
        effects: { sovereignty: 14, health: 10, treasury: 10 },
        toastText: 'Regional barter shielded the economy!',
      },
      {
        id: 'civic_austerity',
        title: 'Protect Schools & Clinics First',
        description: 'Redirect emergency reserves to keep universities and hospitals fully staffed.',
        impactLabel: '-10 Treasury • +10 Education, +10 Health, +8 Culture',
        treasuryCost: 10,
        effects: { education: 10, health: 10, culture: 8 },
        toastText: 'Public schools and clinics protected through the shock.',
      },
    ],
  },
};

export const ARBITRATION_CASES: EventChoice[] = [
  {
    id: 'arb_shared_river',
    title: 'Joint River & Valley Commission',
    description: 'Create a shared water-and-rail board with neighboring elders and neutral Asian-African observers.',
    impactLabel: '+18 Sovereignty, +10 Diplomacy, +8 Culture (Resolves Border Dispute)',
    effects: { sovereignty: 18, diplomacy: 10, culture: 8 },
    resolveBorderDispute: true,
    toastText: 'Joint River Commission signed! Border peacefully settled.',
  },
  {
    id: 'arb_customs_corridor',
    title: 'Cross-Border Free Market Corridor',
    description: 'Keep the historic frontier market open to families on both sides under joint regional arbitration.',
    impactLabel: '+15 Sovereignty, +16 Treasury (Resolves Border Dispute)',
    effects: { sovereignty: 15, treasury: 16 },
    resolveBorderDispute: true,
    toastText: 'Cross-Border Free Market established peacefully!',
  },
  {
    id: 'arb_bandung_charter',
    title: 'Invoke Bandung Non-Aggression Charter',
    description: 'Formalize the border peacefully under the Ten Principles of Mutual Respect.',
    impactLabel: '+20 Sovereignty, +12 Diplomacy (Resolves Border Dispute)',
    effects: { sovereignty: 20, diplomacy: 12 },
    resolveBorderDispute: true,
    toastText: 'Bandung Non-Aggression Charter ratified!',
  },
];
