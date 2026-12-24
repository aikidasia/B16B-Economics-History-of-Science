import { ConceptCard, RoundConfig, TutorialStep } from '../types';

export const CONCEPTS: Record<string, ConceptCard> = {
  negative_externality: {
    id: 'negative_externality',
    kicker: 'Market Failure #1 • Negative Externality',
    title: 'Factory Smoke & Pigouvian Taxes',
    body: 'When a factory makes goods, it pays for steel and electricity—but not for the smoke drifting over town homes. That hidden cost to neighbors is a Negative Externality. A Pigouvian Pollution Fee charges the factory for each ton of smoke, making its private cost match the true social cost!',
    realWorld: 'Many cities and countries put a price on carbon emissions or industrial air pollution. Factories then install cleaner filters or cut waste, and the town can spend the fee revenue on parks, transit, or clean energy.'
  },
  public_good: {
    id: 'public_good',
    kicker: 'Market Failure #2 • Public Goods',
    title: 'The Lighthouse & Free-Rider Problem',
    body: 'Once a lighthouse shines its beam, every ship sees it for free—you cannot block one boat from using the light (non-excludable). Because every captain hopes someone else will pay, nobody pays solo! That is the Free-Rider Problem. A shared District Levy funds the lighthouse so every ship docks safely.',
    realWorld: 'Streetlights, flood levees, neighborhood parks, and national weather radar are all public goods funded through shared community taxes because private businesses cannot easily charge each person individually.'
  },
  positive_externality: {
    id: 'positive_externality',
    kicker: 'Market Failure #3 • Positive Externality',
    title: 'Vaccines, Schools & Cash Rebates',
    body: 'When one family gets vaccinated or finishes a class at the Community Clinic, they benefit—AND their neighbors stay healthier and the whole town thrives! Because families only count their own private benefit, too few people sign up. A Cash Rebate (subsidy) lowers the price so community health reaches its social sweet spot.',
    realWorld: 'Public libraries, free childhood vaccines, and solar-panel rebates all encourage choices that spill over with extra benefits for the entire neighborhood.'
  },
  cap_and_trade: {
    id: 'cap_and_trade',
    kicker: 'Real-World Policy Tool • Cap-and-Trade',
    title: 'Pollution Permits That Trade',
    body: 'Instead of setting a fixed dollar tax, the town can set a strict total Smoke Cap and issue permits. Factories that can clean up cheaply cut extra smoke and sell their spare permits to heavier factories! The town hits the exact same clean-air goal at a lower total cost.',
    realWorld: 'The U.S. Acid Rain Program and the European Union Emissions Trading System (EU ETS) used cap-and-trade markets to slash industrial pollution faster and cheaper than flat rules alone.'
  },
  double_dividend: {
    id: 'double_dividend',
    kicker: 'Master Architect • Full Equilibrium',
    title: 'The Double Dividend & Fiscal Balance',
    body: 'Harbor Town is booming—more ships, busier factories, and a seasonal flu wave! Notice how revenue from your Pollution Fee can help pay for the Lighthouse and Clinic Rebates. Economists call this a Double Dividend: cleaner air AND funding for public goods!',
    realWorld: 'Cities often recycle congestion tolls or carbon fees directly into public buses, community clinics, and clean-energy rebates for families.'
  }
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 1,
    tag: 'Step 1 of 3 • Meet Harbor Town',
    text: 'Look at the three factories in the upper-left: dark smoke is drifting toward the cottages because pollution is currently free ($0/ton).',
    highlightElementId: 'block-pollution'
  },
  {
    id: 2,
    tag: 'Step 2 of 3 • Watch the Glowing Curves',
    text: 'On the right, the coral Private curve sits far from the glowing cyan Social curve. The shaded gap between them is wasted town welfare (Deadweight Loss).',
    highlightElementId: 'chart-panel'
  },
  {
    id: 3,
    tag: 'Step 3 of 3 • Internalize the Cost',
    text: 'Slide the Pigouvian Pollution Fee up until the coral and cyan curves align and the Balance Scale turns emerald! Hold 82%+ Welfare for 4 seconds to win Round 1.',
    highlightElementId: 'block-pollution'
  }
];

export const ROUNDS: RoundConfig[] = [
  {
    id: 0,
    tag: 'Round 1 / 4',
    title: 'Factory Smoke & Pigouvian Tax',
    subtitle: 'Price the hidden cost of industrial smoke so private and social costs match.',
    targetWelfare: 82,
    holdDurationSec: 4.0,
    unlockLighthouse: false,
    unlockClinic: false,
    unlockCapTrade: false,
    externalDamagePerUnit: 26,
    baselineDemand: 100,
    lighthouseOptimalCost: 0,
    clinicExternalBenefit: 0,
    shipTrafficRate: 0.4,
    introConceptIds: ['negative_externality'],
    clearSummary: 'Clean breezes are back over Harbor Town! By charging a Pigouvian fee near the true social damage of smoke, factories cut excess pollution without shutting down the economy.',
    clearTakeaway: 'When a Pigouvian tax equals external damage, Private Cost + Tax = Social Cost—eliminating Deadweight Loss.'
  },
  {
    id: 1,
    tag: 'Round 2 / 4',
    title: 'The Free-Rider Lighthouse',
    subtitle: 'Ships are arriving! Fund the non-excludable lighthouse while keeping air clean.',
    targetWelfare: 85,
    holdDurationSec: 4.5,
    unlockLighthouse: true,
    unlockClinic: false,
    unlockCapTrade: false,
    externalDamagePerUnit: 28,
    baselineDemand: 105,
    lighthouseOptimalCost: 100,
    clinicExternalBenefit: 0,
    shipTrafficRate: 0.85,
    introConceptIds: ['public_good'],
    clearSummary: 'The lighthouse beam sweeps safely across the rocky shoals, guiding cargo ships to port while factories stay clean!',
    clearTakeaway: 'Public goods are non-excludable, so shared community funding solves the Free-Rider Problem.'
  },
  {
    id: 2,
    tag: 'Round 3 / 4',
    title: 'Vaccines & Cap-and-Trade',
    subtitle: 'Subsidize the community clinic and try tradable pollution permits!',
    targetWelfare: 88,
    holdDurationSec: 5.0,
    unlockLighthouse: true,
    unlockClinic: true,
    unlockCapTrade: true,
    externalDamagePerUnit: 30,
    baselineDemand: 112,
    lighthouseOptimalCost: 100,
    clinicExternalBenefit: 24,
    shipTrafficRate: 0.95,
    introConceptIds: ['positive_externality', 'cap_and_trade'],
    clearSummary: 'Herd immunity is protecting every neighborhood cottage, and factories can hit clean-air targets efficiently via Pigouvian fees or Cap-and-Trade permits!',
    clearTakeaway: 'Cash rebates align Private Benefit with Social Benefit for positive externalities like vaccines and education.'
  },
  {
    id: 3,
    tag: 'Round 4 / 4',
    title: 'Full Harbor Equilibrium',
    subtitle: 'Booming trade, heavy industry, and a seasonal flu wave—balance the whole harbor!',
    targetWelfare: 90,
    holdDurationSec: 5.5,
    unlockLighthouse: true,
    unlockClinic: true,
    unlockCapTrade: true,
    externalDamagePerUnit: 36,
    baselineDemand: 125,
    lighthouseOptimalCost: 110,
    clinicExternalBenefit: 30,
    shipTrafficRate: 1.25,
    introConceptIds: ['double_dividend'],
    clearSummary: 'Bravo, Master Welfare Architect! Harbor Town achieved full social equilibrium: sparkling skies, safe shipping lanes, thriving community health, and a balanced public budget.',
    clearTakeaway: 'Combining Pigouvian pricing, public good funding, and positive-externality rebates turns market failures into shared prosperity.'
  }
];
