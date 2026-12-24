import { MergerCase, SectorConfig } from '../types';

export const SECTORS: Record<1 | 2 | 3 | 4, SectorConfig> = {
  1: {
    id: 1,
    shortName: '1. Farmers',
    title: "Farmers' Market",
    subtitle: 'Perfect Competition — Many small growers, price-taking, high consumer surplus.',
    conceptId: 'perfect_competition',
    firmAName: 'Valley Farm',
    firmBName: '19 Rival Farms',
    rowHeaders: ['Match $4 Price', 'Raise to $6'],
    rowSubs: ['Near $3.50 marginal cost', 'High markup attempt'],
    colHeaders: ['Market at $4', 'Market at $3.80'],
    colSubs: ['Normal harvest', 'Bumper harvest'],
    cells: [
      {
        id: '0-0',
        row: 0,
        col: 0,
        payoffA: 40,
        payoffB: 40,
        labelA: '+$40',
        labelB: '+$40',
        note: 'Steady sales, fair prices',
        isNash: true,
        surplusDelta: 14,
        rdDelta: 8,
        advisorHint:
          'Competitive Equilibrium! Matching the $4 market price keeps customers happy and lets Valley Farm earn a steady margin above its $3.50 marginal cost.'
      },
      {
        id: '0-1',
        row: 0,
        col: 1,
        payoffA: 25,
        payoffB: 35,
        labelA: '+$25',
        labelB: '+$35',
        note: 'Slightly undercut by harvest',
        isNash: false,
        surplusDelta: 10,
        rdDelta: 4,
        advisorHint:
          'When other farms have a bumper harvest at $3.80, Valley Farm sells fewer baskets at $4.00—buyers always notice lower prices.'
      },
      {
        id: '1-0',
        row: 1,
        col: 0,
        payoffA: 0,
        payoffB: 55,
        labelA: '$0',
        labelB: '+$55',
        note: 'Shoppers walk to rivals!',
        isNash: false,
        surplusDelta: 0,
        rdDelta: -4,
        advisorHint:
          'Price-taker lesson: Raising apples to $6 when 19 neighboring stalls sell them for $4 drops Valley Farm sales to $0!'
      },
      {
        id: '1-1',
        row: 1,
        col: 1,
        payoffA: 0,
        payoffB: 60,
        labelA: '$0',
        labelB: '+$60',
        note: 'Zero buyers at $6',
        isNash: false,
        surplusDelta: 0,
        rdDelta: -6,
        advisorHint:
          'Even worse! Nobody pays $6 during a $3.80 bumper harvest. No single farmer can raise prices in perfect competition.'
      }
    ],
    targetSurplus: 80,
    targetRd: 55,
    baseSurplus: 68,
    baseRd: 48,
    baseSlices: [
      { name: 'Valley Farm', share: 15, color: '#38bdf8' },
      { name: 'Oak Orchard', share: 18, color: '#22c55e' },
      { name: 'River Growers', share: 17, color: '#f59e0b' },
      { name: 'Sunny Acres', share: 16, color: '#a855f7' },
      { name: '16 Other Stalls', share: 34, color: '#64748b', aggregateCount: 16 }
    ],
    rewardFunds: 250,
    rewardScore: 300
  },

  2: {
    id: 2,
    shortName: '2. Twin Soda',
    title: 'Twin Soda Co.',
    subtitle: "Duopoly & Cartel Prisoner's Dilemma — Fill the matrix & expose the Nash Equilibrium.",
    conceptId: 'prisoners_dilemma',
    firmAName: 'FizzCo',
    firmBName: 'PopStar',
    rowHeaders: ['Cooperate ($3)', 'Undercut ($2)'],
    rowSubs: ['Cartel high price', 'Cheat & slash price'],
    colHeaders: ['Cooperate ($3)', 'Undercut ($2)'],
    colSubs: ['Cartel high price', 'Cheat & slash price'],
    cells: [
      {
        id: '0-0',
        row: 0,
        col: 0,
        payoffA: 80,
        payoffB: 80,
        labelA: '$80M',
        labelB: '$80M',
        note: 'Cartel markup hurts shoppers',
        isNash: false,
        surplusDelta: -22,
        rdDelta: -8,
        advisorHint:
          'Cartel Trap! Both earn $80M, but shoppers overpay ($3/can) AND each firm is tempted to cheat for $110M.'
      },
      {
        id: '0-1',
        row: 0,
        col: 1,
        payoffA: 20,
        payoffB: 110,
        labelA: '$20M',
        labelB: '$110M',
        note: 'PopStar cheats & steals buyers',
        isNash: false,
        surplusDelta: 6,
        rdDelta: 4,
        advisorHint:
          'PopStar cheated! By dropping to $2 while FizzCo stayed at $3, PopStar grabbed 80% of soda buyers.'
      },
      {
        id: '1-0',
        row: 1,
        col: 0,
        payoffA: 110,
        payoffB: 20,
        labelA: '$110M',
        labelB: '$20M',
        note: 'FizzCo cheats & steals buyers',
        isNash: false,
        isMystery: true,
        surplusDelta: 6,
        rdDelta: 4,
        advisorHint:
          'FizzCo undercut PopStar! Because $110M beats $80M, FizzCo always has an incentive to break the cartel.'
      },
      {
        id: '1-1',
        row: 1,
        col: 1,
        payoffA: 45,
        payoffB: 45,
        labelA: '$45M',
        labelB: '$45M',
        note: 'Price war — Nash Equilibrium!',
        isNash: true,
        surplusDelta: 22,
        rdDelta: 14,
        advisorHint:
          'Nash Equilibrium found! Neither soda brand can earn more by raising its price alone, so $2 competition sticks and shoppers win.'
      }
    ],
    mysteryPrompt:
      'Fill the missing cell: If FizzCo cheats by undercutting to $2 while PopStar keeps its Cartel price at $3, what are their profits?',
    mysteryOptions: [
      {
        label: 'FizzCo $110M / PopStar $20M',
        payoffA: 110,
        payoffB: 20,
        correct: true,
        feedback:
          'Spot on! FizzCo steals most shoppers and surges to $110M, leaving PopStar with just $20M. Now click the Nash Equilibrium cell!'
      },
      {
        label: 'FizzCo $80M / PopStar $80M',
        payoffA: 80,
        payoffB: 80,
        correct: false,
        feedback:
          'Not quite — when one rival undercuts to $2, shoppers rush to the cheaper brand instead of splitting evenly.'
      },
      {
        label: 'FizzCo $20M / PopStar $110M',
        payoffA: 20,
        payoffB: 110,
        correct: false,
        feedback:
          'Flipped! Here FizzCo (Cyan) is the one offering the lower $2 price, so FizzCo wins the bigger profit.'
      }
    ],
    targetSurplus: 75,
    targetRd: 60,
    baseSurplus: 48,
    baseRd: 44,
    baseSlices: [
      { name: 'FizzCo', share: 48, color: '#38bdf8' },
      { name: 'PopStar', share: 47, color: '#f59e0b' },
      { name: 'Craft Sodas', share: 5, color: '#22c55e' }
    ],
    rewardFunds: 300,
    rewardScore: 400
  },

  3: {
    id: 3,
    shortName: '3. Metro Water',
    title: 'Metro Water Pipes',
    subtitle: 'Natural Monopoly & Public Oversight — Balance fair water rates with pipe R&D.',
    conceptId: 'natural_monopoly',
    firmAName: 'Metro Water Co.',
    firmBName: 'Rival Pipe Co.',
    rowHeaders: ['Build Network', 'Stay Out'],
    rowSubs: ['Huge $500M pipe cost', 'No duplicate pipes'],
    colHeaders: ['Build Network', 'Stay Out'],
    colSubs: ['Huge $500M pipe cost', 'Leave to 1 utility'],
    cells: [
      {
        id: '0-0',
        row: 0,
        col: 0,
        payoffA: -90,
        payoffB: -90,
        labelA: '-$90M',
        labelB: '-$90M',
        note: 'Duplicate pipes lose money',
        isNash: false,
        surplusDelta: -10,
        rdDelta: -15,
        advisorHint:
          'Digging two sets of water pipes under every street costs too much—both companies lose $90M!'
      },
      {
        id: '0-1',
        row: 0,
        col: 1,
        payoffA: 120,
        payoffB: 0,
        labelA: '+$120M',
        labelB: '$0',
        note: 'Single natural monopoly',
        isNash: true,
        surplusDelta: 8,
        rdDelta: 8,
        advisorHint:
          'Natural Monopoly Equilibrium! One pipe network is efficient, so now use the Public Price-Cap Slider below to protect families AND fund pipe maintenance.'
      },
      {
        id: '1-0',
        row: 1,
        col: 0,
        payoffA: 0,
        payoffB: 120,
        labelA: '$0',
        labelB: '+$120M',
        note: 'Rival serves city alone',
        isNash: true,
        surplusDelta: 8,
        rdDelta: 8,
        advisorHint:
          'Natural Monopoly Equilibrium! Only one utility can profitably run the city water pipes. Set a fair Price Cap below!'
      },
      {
        id: '1-1',
        row: 1,
        col: 1,
        payoffA: 0,
        payoffB: 0,
        labelA: '$0',
        labelB: '$0',
        note: 'City has no running water',
        isNash: false,
        surplusDelta: -40,
        rdDelta: -20,
        advisorHint:
          'Nobody builds pipes—the city has no running water! Public oversight is needed to make a single utility serve everyone fairly.'
      }
    ],
    targetSurplus: 75,
    targetRd: 70,
    baseSurplus: 35,
    baseRd: 78,
    baseSlices: [
      { name: 'Metro Water (Regulated)', share: 92, color: '#38bdf8' },
      { name: 'Local Well Co-ops', share: 8, color: '#22c55e' }
    ],
    rewardFunds: 350,
    rewardScore: 450
  },

  4: {
    id: 4,
    shortName: '4. Tech Mergers',
    title: 'Tech & Merger Review',
    subtitle: 'Antitrust Guardrails — Inspect proposed mergers and block abusive monopolies.',
    conceptId: 'antitrust_review',
    firmAName: 'Dominant Platform',
    firmBName: 'Startup Challenger',
    rowHeaders: ['Fair Compete', 'Predatory Cut'],
    rowSubs: ['Innovate on quality', 'Sell below cost to crush'],
    colHeaders: ['Enter Market', 'Stay Out'],
    colSubs: ['Launch new app', 'Avoid price war'],
    cells: [
      {
        id: '0-0',
        row: 0,
        col: 0,
        payoffA: 65,
        payoffB: 45,
        labelA: '$65M',
        labelB: '$45M',
        note: 'Healthy rivalry & R&D',
        isNash: true,
        surplusDelta: 12,
        rdDelta: 12,
        advisorHint:
          'With antitrust guardrails banning below-cost predatory pricing, fair competition becomes the Nash Equilibrium—boosting both shoppers and startups!'
      },
      {
        id: '0-1',
        row: 0,
        col: 1,
        payoffA: 95,
        payoffB: 0,
        labelA: '$95M',
        labelB: '$0',
        note: 'No challenger enters',
        isNash: false,
        surplusDelta: -10,
        rdDelta: -8,
        advisorHint:
          'Without a challenger, the big platform keeps $95M and slows down R&D.'
      },
      {
        id: '1-0',
        row: 1,
        col: 0,
        payoffA: -30,
        payoffB: -40,
        labelA: '-$30M',
        labelB: '-$40M',
        note: 'Illegal predatory price war',
        isNash: false,
        surplusDelta: -15,
        rdDelta: -18,
        advisorHint:
          'Predatory pricing loses money short-term just to drive a startup bankrupt—antitrust law forbids this tactic.'
      },
      {
        id: '1-1',
        row: 1,
        col: 1,
        payoffA: 100,
        payoffB: 0,
        labelA: '$100M',
        labelB: '$0',
        note: 'Threat scares startup away',
        isNash: false,
        surplusDelta: -18,
        rdDelta: -14,
        advisorHint:
          'When monopolies intimidate rivals out of entering, consumers lose choices and innovation stalls.'
      }
    ],
    targetSurplus: 80,
    targetRd: 75,
    baseSurplus: 44,
    baseRd: 46,
    baseSlices: [
      { name: 'MegaStream', share: 48, color: '#38bdf8' },
      { name: 'CloudPlay', share: 34, color: '#f59e0b' },
      { name: 'IndieStream', share: 10, color: '#22c55e' },
      { name: 'Others', share: 8, color: '#64748b' }
    ],
    rewardFunds: 500,
    rewardScore: 600
  }
};

export const MERGER_CASES: MergerCase[] = [
  {
    id: 'megastream_cloudplay',
    title: 'Case 1 of 2: MegaStream + CloudPlay Merger',
    firms: 'MegaStream (48%) wants to buy rival CloudPlay (34%)',
    summary:
      'Combined market share would jump to 82%. Internal memos show plans to raise subscription fees by 35% and pause new feature R&D.',
    beforeSlices: [
      { name: 'MegaStream', share: 48, color: '#38bdf8' },
      { name: 'CloudPlay', share: 34, color: '#f59e0b' },
      { name: 'IndieStream', share: 10, color: '#22c55e' },
      { name: 'Others', share: 8, color: '#64748b' }
    ],
    afterSlices: [
      { name: 'MegaCloud (Merged)', share: 82, color: '#ef4444' },
      { name: 'IndieStream', share: 10, color: '#22c55e' },
      { name: 'Others', share: 8, color: '#64748b' }
    ],
    checklist: [
      {
        id: 'c1_share',
        label: 'Check Market Share Concentration',
        finding: 'RED FLAG: Combined share hits 82% — near-monopoly control!',
        isRisk: true
      },
      {
        id: 'c1_surplus',
        label: 'Check Consumer Surplus Impact',
        finding: 'RED FLAG: Prices projected to jump +35% for families.',
        isRisk: true
      },
      {
        id: 'c1_rd',
        label: 'Check R&D Innovation Incentives',
        finding: 'RED FLAG: Rival pressure disappears; R&D budget cut by 40%.',
        isRisk: true
      }
    ],
    correctDecision: 'block',
    passFeedback:
      'Antitrust Win! Blocking the MegaStream + CloudPlay merger kept rivalry alive, protected family budgets, and forced both platforms to keep innovating.',
    failFeedback:
      'Antitrust Failure! Approving an 82% monopoly caused prices to spike and R&D to stall. -$300M Policy Funds & 5s Market Freeze!',
    surplusGain: 22,
    rdGain: 16
  },
  {
    id: 'greengrid_solarcraft',
    title: 'Case 2 of 2: GreenGrid + SolarCraft Alliance',
    firms: 'GreenGrid (15%) wants to partner with SolarCraft (13%)',
    summary:
      'Combined share is only 28%, facing four larger rivals. Sharing battery labs cuts clean-energy panel costs by 20% for homeowners.',
    beforeSlices: [
      { name: 'GreenGrid', share: 15, color: '#38bdf8' },
      { name: 'SolarCraft', share: 13, color: '#22c55e' },
      { name: 'VoltCorp', share: 30, color: '#f59e0b' },
      { name: 'HelioMax', share: 24, color: '#a855f7' },
      { name: 'Other Solar', share: 18, color: '#64748b' }
    ],
    afterSlices: [
      { name: 'GreenSolar Alliance', share: 28, color: '#22c55e' },
      { name: 'VoltCorp', share: 30, color: '#f59e0b' },
      { name: 'HelioMax', share: 24, color: '#a855f7' },
      { name: 'Other Solar', share: 18, color: '#64748b' }
    ],
    checklist: [
      {
        id: 'c2_share',
        label: 'Check Market Share Concentration',
        finding: 'SAFE: Combined share is 28%, keeping a healthy 4-firm race.',
        isRisk: false
      },
      {
        id: 'c2_surplus',
        label: 'Check Consumer Surplus Impact',
        finding: 'POSITIVE: Shared supply chain lowers home solar prices by 20%.',
        isRisk: false
      },
      {
        id: 'c2_rd',
        label: 'Check R&D Innovation Incentives',
        finding: 'POSITIVE: Joint battery lab accelerates next-gen storage R&D.',
        isRisk: false
      }
    ],
    correctDecision: 'approve',
    passFeedback:
      'Smart Antitrust Judgment! Approving a pro-consumer, low-concentration merger boosts clean-energy R&D and gives larger rivals healthy competition.',
    failFeedback:
      'Antitrust Overreach! Blocking a 28% pro-consumer clean-tech merger hurt R&D and kept prices higher. -$300M Policy Funds & 5s Market Freeze!',
    surplusGain: 16,
    rdGain: 16
  }
];
