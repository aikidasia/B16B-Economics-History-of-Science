import { ConceptExplanation, ConceptId, GameState, GlossaryEntry, HistoricalEvent, TutorialStep } from './types';

export const GLOSSARY: GlossaryEntry[] = [
  {
    id: 'sovereignty',
    term: 'National Sovereignty',
    definition:
      'A country’s right to govern itself, set its own laws and taxes, and stay independent without foreign powers forcing unfair treaties.',
    realWorld:
      'Meiji Japan modernized quickly so Western empires would treat it as an equal nation and end unequal trade treaties.',
  },
  {
    id: 'feudal_stipends',
    term: 'Feudal Stipends',
    definition:
      'Fixed yearly rice or money salaries paid by the government to former samurai warriors from the old feudal system.',
    realWorld:
      'Early Meiji leaders paid out nearly a third of the national budget in stipends before replacing them with one-time bonds to fund schools and railways.',
  },
  {
    id: 'emergency_bonds',
    term: 'Emergency Bonds & Debt Service',
    definition:
      'Government IOUs sold to borrow cash right away during a crisis. Debt service is the interest the government must pay every turn until the debt is manageable.',
    realWorld:
      'Countries still issue Treasury bonds today to fund emergencies or infrastructure—but too much debt eats up future tax revenue in interest.',
  },
  {
    id: 'subsidies',
    term: 'Farm Community Subsidies',
    definition:
      'Government financial support given to farming villages to keep food harvests steady, help with irrigation, and prevent rural hardship.',
    realWorld:
      'Stable food supplies keep families fed, lower social unrest, and protect the land taxes that fund a developing economy.',
  },
  {
    id: 'tariffs_shocks',
    term: 'Tariffs & Trade Shocks',
    definition:
      'A tariff is a tax on imported goods. A trade shock is a sudden drop in export prices or foreign sanctions that shrinks a country’s income overnight.',
    realWorld:
      'Because 19th-century unequal treaties capped Japan’s tariffs, Japan had to rely on high-quality silk exports to earn foreign currency.',
  },
  {
    id: 'export_quality',
    term: 'Export Silk Quality',
    definition:
      'Using mechanized silk-reeling mills and strict inspection so Japanese silk sells for top prices in world markets.',
    realWorld:
      'Raw silk became Japan’s #1 export, earning the gold and foreign currency needed to buy steamships, steel, and factory machinery.',
  },
  {
    id: 'universal_literacy',
    term: 'Universal Literacy & Centralized Academies',
    definition:
      'Teaching every child to read, write, and do math—and running uniform national schools modeled on global science and engineering curricula.',
    realWorld:
      'A literate workforce learns new factory machines, telegraph codes, and engineering blueprints far faster.',
  },
  {
    id: 'rail_telegraph',
    term: 'Rail & Telegraph Networks',
    definition:
      'Steam trains that move goods and people across provinces, paired with telegraph wires that send messages in minutes instead of weeks.',
    realWorld:
      'Faster transport and communication connect farms to ports and help governments collect taxes efficiently.',
  },
  {
    id: 'shipyards',
    term: 'Modern Shipyards & Heavy Industry',
    definition:
      'Drydocks, cranes, and steelworks capable of building and repairing modern steamships and heavy machinery at home.',
    realWorld:
      'Domestic shipyards strengthened Japan’s defense and merchant fleet, helping deter Western gunboat diplomacy.',
  },
  {
    id: 'reform_compromise',
    term: 'Reform Compromise',
    definition:
      'Temporarily slowing down rapid changes to listen to traditional communities and calm political tension.',
    realWorld:
      'Rapid change can spark rebellions; leaders often balance speed of reform against keeping society united.',
  },
  {
    id: 'treasury',
    term: 'State Treasury & Budget Ledger',
    definition:
      'The government’s bank account. A budget ledger tracks all money coming in (taxes, exports) minus all money going out (schools, rails, interest).',
    realWorld:
      'Just like a household budget, spending more than you earn requires borrowing—which adds interest costs later.',
  },
];

export const CONCEPT_EXPLANATIONS: Record<ConceptId, ConceptExplanation> = {
  feudal_stipends: {
    id: 'feudal_stipends',
    title: 'Abolishing Feudal Stipends',
    badge: 'NEW SYSTEM',
    plainExplanation:
      'In 1868, the new Meiji government inherited huge yearly payments (stipends) to former samurai. Converting stipends into modest bonds frees ¥18M every turn for schools and railways—but angers traditionalists, raising Social Unrest.',
    realWorldLink:
      'Real History: In the 1870s (Chitsuroku Shobun), Meiji leaders ended hereditary stipends so the state could afford nationwide modernization.',
  },
  study_missions: {
    id: 'study_missions',
    title: 'Overseas Study Missions',
    badge: 'HISTORICAL MILESTONE',
    plainExplanation:
      'Meiji reformers sent diplomats, engineers, and students across the United States and Europe to study public schools, factories, banking, and railways—then adapted the best blueprints for Japan.',
    realWorldLink:
      'Real History: The Iwakura Mission (1871–1873) brought back ideas that shaped Japan’s universal education and industrial policy.',
  },
  centralized_academies: {
    id: 'centralized_academies',
    title: 'Centralized Academies Activated',
    badge: 'POLICY GUIDE',
    plainExplanation:
      'Centralized Academies establish strict, uniform national schools modeled on Western science and engineering curricula. Your Literacy & Industry investments gain +35% efficiency, fast-tracking technical experts—at the cost of +5 Social Unrest per turn from rapid cultural change.',
    realWorldLink:
      'Real History: The 1872 Fundamental Code of Education aimed for "no community with an illiterate family, nor a family with an illiterate person."',
  },
  trade_shock: {
    id: 'trade_shock',
    title: 'Trade Shocks & Foreign Pressure',
    badge: 'ECONOMIC ALERT',
    plainExplanation:
      'Global markets can swing suddenly! When a Trade Shock or Western Gunboat pressure hits, your silk export earnings drop or sovereignty is tested. You can weather the storm using Treasury reserves, Export Quality upgrades, or Emergency Bonds.',
    realWorldLink:
      'Real Economics: Export-driven economies keep cash reserves or diversify industry so one price drop does not bankrupt the nation.',
  },
  emergency_bonds: {
    id: 'emergency_bonds',
    title: 'How Emergency Bonds & Debt Interest Work',
    badge: 'FINANCE GUIDE',
    plainExplanation:
      'Issuing Emergency Bonds adds +¥40M to your Treasury right now so you can survive a shock or finish a vital project. However, it adds ¥40M to National Debt, and you must pay 10% Debt Interest every turn. Keep Debt below ¥220M to avoid sovereign default!',
    realWorldLink:
      'Real Finance: Borrowing can save an economy in an emergency, but compound interest shrinks future budgets if debt grows too large.',
  },
  reform_compromise: {
    id: 'reform_compromise',
    title: 'Enacting a Reform Compromise',
    badge: 'SOCIAL POLICY',
    plainExplanation:
      'When Social Unrest climbs above 60%, rebellion threatens your reforms. A Reform Compromise slows modernization gains by 25% for one turn to appease traditionalists and calm Unrest by -14%.',
    realWorldLink:
      'Real Governance: Lasting reform requires balancing ambitious progress with social stability so citizens do not revolt.',
  },
  farm_subsidies: {
    id: 'farm_subsidies',
    title: 'Farm Community Subsidies',
    badge: 'AGRICULTURE GUIDE',
    plainExplanation:
      'Spending ¥15M on Farm Community Subsidies supports rural villages with irrigation and seed banks. It boosts Food Stability (+12%), calms Unrest (-6%), and protects steady Land Tax revenue.',
    realWorldLink:
      'Real Economics: Industrializing nations still depend on healthy farms to feed growing factory cities and keep taxes reliable.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome to 1868: The Meiji Challenge',
    text: 'Western gunboats have arrived off Japan’s coast. Over 15 two-year turns (1868–1898), guide Japan to rapid modernization—reaching 70%+ Sovereignty while keeping Social Unrest under 100% and Debt under control.',
    hint: 'Watch the live coastal panorama transform as you build!',
    highlightSelector: '#panorama-wrap',
  },
  {
    title: 'Step 1: Allocate State Revenues',
    text: 'Use the sliders or +/- buttons to divide your Treasury across 4 pillars: Universal Literacy, Rail & Telegraph, Modern Shipyards, and Export Silk Quality. Every yen spent builds real capacity on the map.',
    hint: 'Try investing in Literacy and Silk Exports early for strong growth.',
    highlightSelector: '#panel-budget',
    mobileTab: 'panel-budget',
  },
  {
    title: 'Step 2: Balance Policy & Ledger',
    text: 'Use Policy Tools when needed: Farm Subsidies protect food and taxes, Reform Compromises calm unrest, and Emergency Bonds borrow cash during trade shocks. Check the National Ledger to see Income vs. Expenses.',
    hint: 'Tap any stat pill or Glossary anytime for plain definitions.',
    highlightSelector: '#panel-policy',
    mobileTab: 'panel-policy',
  },
  {
    title: 'Step 3: Enact Your 2-Year Plan!',
    text: 'When your budget looks balanced, press the vermilion "Enact 2-Year Plan →" stamp button below to advance two years, collect revenues, and face Meiji-era historical events.',
    hint: 'Click "Got It!" or press Enact 2-Year Plan to begin!',
    highlightSelector: '#btn-enact',
  },
];

export function getScheduledOrDynamicEvent(state: GameState): HistoricalEvent | null {
  // Turn 2 (1870): Abolish Feudal Stipends
  if (state.turn === 2) {
    return {
      id: 'evt_stipends',
      year: state.year,
      title: 'The Feudal Stipend Dilemma',
      badge: '1870 • FISCAL REFORM',
      conceptId: 'feudal_stipends',
      description:
        'Paying hereditary rice stipends to former samurai drains ¥18M from the Treasury every turn. Reformers propose replacing stipends with modest government bonds to unlock funds for schools and railroads.',
      historicalNote:
        'Historically, Japan commuted samurai stipends into interest-bearing bonds in the 1870s, freeing funds for modernization while sparking samurai discontent.',
      choices: [
        {
          id: 'abolish_now',
          label: 'Abolish Feudal Stipends Immediately',
          summary: 'Saves ¥18M/turn permanently • +14% Social Unrest',
          effectText: 'Feudal stipends abolished! State revenue freed (+¥18M/turn), Unrest +14%.',
          apply: (s) => {
            s.stipendsAbolished = true;
            s.unrest = Math.min(100, s.unrest + 14);
            return 'Feudal stipends abolished! You now save ¥18M every turn, though displaced samurai raised Unrest (+14%).';
          },
        },
        {
          id: 'gradual_buyout',
          label: 'Gradual Buyout with Compensation',
          summary: 'Costs ¥20M now, saves ¥18M/turn • +5% Social Unrest',
          effectText: 'Gradual buyout eased tensions (-¥20M Treasury, Unrest +5%).',
          apply: (s) => {
            s.stipendsAbolished = true;
            s.treasury -= 20;
            s.unrest = Math.min(100, s.unrest + 5);
            return 'A negotiated stipend buyout freed future budgets while keeping samurai unrest modest (+5%).';
          },
        },
      ],
    };
  }

  // Turn 3 (1872): Overseas Study Mission & Centralized Academies unlock
  if (state.turn === 3) {
    return {
      id: 'evt_iwakura',
      year: state.year,
      title: 'Overseas Study Mission Returns',
      badge: '1872 • EDUCATION & INDUSTRY',
      conceptId: 'study_missions',
      description:
        'Your study delegation returns from America and Europe with blueprints for uniform national schools, mechanized silk mills, and telegraph networks. You may now unlock Centralized Academies!',
      historicalNote:
        'The Iwakura Mission (1871–1873) convinced Meiji leaders that universal education and domestic industry were the foundations of national sovereignty.',
      choices: [
        {
          id: 'adopt_academies',
          label: 'Launch Centralized Academies Now',
          summary: 'Unlocks & activates Centralized Academies • +8% Literacy, +4% Unrest',
          effectText: 'Centralized Academies launched! Literacy +8%, Unrest +4%.',
          apply: (s) => {
            s.academiesUnlocked = true;
            s.policies.centralizedAcademies = true;
            s.literacy = Math.min(100, s.literacy + 8);
            s.unrest = Math.min(100, s.unrest + 4);
            return 'Centralized Academies are now active! Technical experts will accelerate Literacy and Industry.';
          },
        },
        {
          id: 'focus_silk_blueprints',
          label: 'Prioritize Silk Mill Blueprints',
          summary: 'Unlocks Academies (inactive) • +10% Export Silk Quality, +¥12M',
          effectText: 'French-style silk reeling blueprints adopted! Silk Quality +10%, +¥12M.',
          apply: (s) => {
            s.academiesUnlocked = true;
            s.silkQuality = Math.min(100, s.silkQuality + 10);
            s.treasury += 12;
            return 'Mechanized silk filature blueprints boosted Export Silk Quality (+10%) and trade income (+¥12M).';
          },
        },
      ],
    };
  }

  // Turn 5 (1876): First Trade Shock / Global Silk Price Swing
  if (state.turn === 5) {
    return {
      id: 'evt_silk_shock',
      year: state.year,
      title: 'Global Silk Price Shock!',
      badge: '1876 • TRADE SHOCK',
      isCrisis: true,
      conceptId: 'trade_shock',
      description:
        'A European recession and competing silk suppliers have caused global silk prices to fall by 30% for the next two turns! Export revenues will tighten.',
      historicalNote:
        'Meiji Japan depended heavily on raw silk exports for foreign currency; strict quality inspection at mills like Tomioka helped Japanese silk outcompete rivals.',
      choices: [
        {
          id: 'quality_inspection',
          label: 'Enforce Strict Silk Quality Inspection',
          summary: 'Costs ¥12M • +8% Silk Quality, softens price drop',
          effectText: 'Quality standards protected buyers! Silk Quality +8%, milder market dip.',
          apply: (s) => {
            s.treasury -= 12;
            s.silkQuality = Math.min(100, s.silkQuality + 8);
            s.silkMarketMult = 0.85;
            return 'Strict quality seals kept European buyers loyal despite the global slowdown.';
          },
        },
        {
          id: 'absorb_shock',
          label: 'Conserve Cash & Weather the Dip',
          summary: 'No upfront cost • Silk export prices drop to 70% next turn',
          effectText: 'Treasury conserved, but silk export prices dropped to 70%.',
          apply: (s) => {
            s.silkMarketMult = 0.7;
            return 'You conserved cash; consider Emergency Bonds or Farm Subsidies if revenue tightens.';
          },
        },
      ],
    };
  }

  // Turn 7 (1880): Western Gunboat Diplomacy
  if (state.turn === 7) {
    return {
      id: 'evt_gunboat',
      year: state.year,
      title: 'Western Gunboat Diplomacy',
      badge: '1880 • SOVEREIGNTY TEST',
      isCrisis: true,
      conceptId: 'trade_shock',
      description:
        'Foreign steam frigates anchor outside the harbor, demanding extended unequal tariff treaties. Strong domestic shipyards and literacy strengthen your diplomatic hand.',
      historicalNote:
        'Western powers used naval pressure to enforce unequal treaties until Japan proved its industrial, legal, and military modernization in the 1890s.',
      choices: [
        {
          id: 'stand_firm',
          label: 'Stand Firm & Showcase Domestic Shipyards',
          summary:
            state.shipyards >= 35
              ? 'Shipyards ≥ 35%: +10% Sovereignty, +¥10M confidence'
              : 'Shipyards < 35%: Costs ¥18M diplomatic mobilization, +4% Sovereignty',
          effectText: 'Diplomatic stand enacted.',
          apply: (s) => {
            s.gunboatPressure = 2;
            if (s.shipyards >= 35) {
              s.sovereignty = Math.min(100, s.sovereignty + 10);
              s.treasury += 10;
              return 'Foreign envoys were impressed by your modern shipyards! Sovereignty rose +10%.';
            }
            s.treasury -= 18;
            s.sovereignty = Math.min(100, s.sovereignty + 4);
            return 'Emergency coastal defenses deterred pressure (-¥18M), gaining +4% Sovereignty. Invest in Shipyards!';
          },
        },
        {
          id: 'trade_concession',
          label: 'Sign Temporary Tariff Concession',
          summary: 'Avoids immediate cost • -8% Sovereignty, +6% Unrest',
          effectText: 'Concession signed: Sovereignty -8%, Unrest +6%.',
          apply: (s) => {
            s.gunboatPressure = 2;
            s.sovereignty = Math.max(0, s.sovereignty - 8);
            s.unrest = Math.min(100, s.unrest + 6);
            return 'Temporary tariff concessions bought time, but hurt National Sovereignty (-8%).';
          },
        },
      ],
    };
  }

  // Turn 10 (1886): Traditionalist Uprising / Rural Tension
  if (state.turn === 10) {
    return {
      id: 'evt_uprising',
      year: state.year,
      title: 'Traditionalist & Rural Protests',
      badge: '1886 • SOCIAL DISRUPTION',
      isCrisis: true,
      description:
        'Rapid industrialization, land taxes, and Western customs have stirred protests in rural prefectures. How will your planning bureau respond?',
      historicalNote:
        'Japan’s rapid transformation caused real hardship for farmers and former samurai, leading to the Satsuma Rebellion (1877) and Freedom and People’s Rights debates.',
      choices: [
        {
          id: 'rural_relief',
          label: 'Fund Rural Grain Relief & Local Councils',
          summary: 'Costs ¥20M • Unrest -16%, Food Stability +10%',
          effectText: 'Relief calmed provinces! Unrest -16%, Food +10%.',
          apply: (s) => {
            s.treasury -= 20;
            s.unrest = Math.max(0, s.unrest - 16);
            s.foodStability = Math.min(100, s.foodStability + 10);
            return 'Grain relief and local assemblies restored calm across the prefectures (-16% Unrest).';
          },
        },
        {
          id: 'push_through',
          label: 'Maintain Full Industrial Pace',
          summary: 'No cost • +12% Unrest, +6% Rail & Industry',
          effectText: 'Industrial pace held (+6% Rail), but Unrest rose +12%.',
          apply: (s) => {
            s.unrest = Math.min(100, s.unrest + 12);
            s.rail = Math.min(100, s.rail + 6);
            return 'Projects stayed on schedule, but rural resentment pushed Unrest up (+12%).';
          },
        },
      ],
    };
  }

  // Turn 12 (1890): Global Silk Boom & Treaty Revision Talks
  if (state.turn === 12) {
    return {
      id: 'evt_treaty_talks',
      year: state.year,
      title: 'World Exposition & Treaty Revision',
      badge: '1890 • INDUSTRIAL MILESTONE',
      description:
        'Japanese silk, steam railways, and high literacy draw international acclaim! Western diplomats open talks to revise the unequal treaties.',
      historicalNote:
        'By 1894, Britain signed the Anglo-Japanese Treaty of Commerce and Navigation—the first major step restoring Japan’s full tariff and legal sovereignty.',
      choices: [
        {
          id: 'host_showcase',
          label: 'Showcase Silk & Engineering Blueprints',
          summary: 'Costs ¥15M • Silk prices boom (+25%), +10% Sovereignty',
          effectText: 'International acclaim! Silk boom (+25% prices) & Sovereignty +10%.',
          apply: (s) => {
            s.treasury -= 15;
            s.silkMarketMult = 1.25;
            s.sovereignty = Math.min(100, s.sovereignty + 10);
            return 'Your industrial pavilion dazzled delegates! Export silk prices surged and Sovereignty climbed +10%.';
          },
        },
        {
          id: 'pay_down_debt',
          label: 'Direct Export Windfall to Debt Relief',
          summary: 'Reduces National Debt by ¥25M • +5% Sovereignty',
          effectText: 'Debt reduced by ¥25M and Sovereignty +5%.',
          apply: (s) => {
            s.debt = Math.max(0, s.debt - 25);
            s.sovereignty = Math.min(100, s.sovereignty + 5);
            return 'Fiscal discipline impressed international banks, trimming ¥25M off National Debt.';
          },
        },
      ],
    };
  }

  // Turn 14 (1894): Final Industrial Push
  if (state.turn === 14) {
    return {
      id: 'evt_final_push',
      year: state.year,
      title: 'Eve of the 20th Century',
      badge: '1894 • FINAL SPRINT',
      description:
        'Only two turns remain before 1898! Your rail lines link major ports and universal schools have graduated a new generation of engineers.',
      historicalNote:
        'Within a single 30-year generation, Japan transformed from an isolated feudal society into Asia’s first industrialized nation.',
      choices: [
        {
          id: 'national_rail_link',
          label: 'Complete the Trunk Rail & Shipyard Line',
          summary: 'Costs ¥16M • +8% Rail, +8% Shipyards, +6% Sovereignty',
          effectText: 'Trunk line completed! Rail +8%, Shipyards +8%, Sovereignty +6%.',
          apply: (s) => {
            s.treasury -= 16;
            s.rail = Math.min(100, s.rail + 8);
            s.shipyards = Math.min(100, s.shipyards + 8);
            s.sovereignty = Math.min(100, s.sovereignty + 6);
            return 'The trunk railway and ironclad shipyards stand ready for the new century!';
          },
        },
        {
          id: 'civic_stability',
          label: 'Invest in Civic Harmony & Debt Reduction',
          summary: 'Unrest -10%, Debt -¥15M, Food +8%',
          effectText: 'Civic harmony strengthened! Unrest -10%, Debt -¥15M.',
          apply: (s) => {
            s.unrest = Math.max(0, s.unrest - 10);
            s.debt = Math.max(0, s.debt - 15);
            s.foodStability = Math.min(100, s.foodStability + 8);
            return 'Broad prosperity and lower debt set a stable foundation for 1898.';
          },
        },
      ],
    };
  }

  return null;
}
