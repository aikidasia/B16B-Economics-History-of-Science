import { ConceptEntry, TutorialStep } from '../types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    kicker: 'Step 1 of 3 • Your Mission',
    title: 'Welcome to the Policy Table!',
    body: 'You are a Competition-Policy Strategist. Each industry sector has two meters on the right: Consumer Surplus (fair prices for shoppers) and R&D Innovation (money firms invest in better products). Reach both goals to unlock the next sector!',
    tip: 'Watch the white target markers on the Green and Amber bars—crossing both clears the sector.'
  },
  {
    kicker: 'Step 2 of 3 • Game Theory Basics',
    title: 'How to Read a 2×2 Payoff Matrix',
    body: 'A payoff matrix shows what happens when two rivals make choices at the same time. Inside each cell, the Cyan number is Firm A’s profit and the Amber number is Firm B’s profit.',
    tip: 'Click any cell in the 2×2 grid to inspect its outcome and see how the Market-Share Pie reacts.'
  },
  {
    kicker: 'Step 3 of 3 • Policy Tools & Guardrails',
    title: 'Equilibrium & Antitrust Power',
    body: 'As you unlock new sectors, you will gain real-world policy tools—from Price-Cap Sliders to Antitrust Merger Checklists. Be careful: approving an abusive monopoly costs Policy Funds and triggers a temporary Market Freeze!',
    tip: 'New economics terms will pop up automatically with plain-English explanations. You can review them anytime under "? Concepts".'
  }
];

export const CONCEPTS: Record<string, ConceptEntry> = {
  perfect_competition: {
    id: 'perfect_competition',
    kicker: 'Sector 1 Concept',
    title: 'Perfect Competition & Consumer Surplus',
    plainDefinition:
      'When many small sellers offer the exact same product, no single seller can jack up the price without losing all their buyers. Prices stay close to the cost of making the item, which creates high Consumer Surplus—the extra value shoppers keep when they pay less than they were willing to pay.',
    realWorldExample:
      'At a Saturday farmers’ market with 20 apple stands, if one stall charges $6 while everyone else charges $4, shoppers happily walk two steps to the next stand.'
  },
  marginal_cost: {
    id: 'marginal_cost',
    kicker: 'Pricing Concept',
    title: 'Marginal Cost & Price-Takers',
    plainDefinition:
      'Marginal Cost is the cost to grow or make one extra unit (like one more basket of apples). In a competitive market, sellers are "price-takers"—they accept the going market price near marginal cost rather than setting their own high markup.',
    realWorldExample:
      'If growing one more basket of apples costs $3.50 and the market price is $4.00, the farmer makes $0.50 per basket. Raising the price to $5.50 brings zero sales!'
  },
  prisoners_dilemma: {
    id: 'prisoners_dilemma',
    kicker: 'Sector 2 Concept',
    title: 'Cartels & The Prisoner’s Dilemma',
    plainDefinition:
      'A Cartel happens when rival companies secretly agree to keep prices high. Even though both firms would earn more by cooperating, each firm is strongly tempted to "cheat" by cutting its price slightly to steal the whole market. Because both think the same way, cartels naturally break down into price wars!',
    realWorldExample:
      'Two rival soda brands agree to sell cans for $3.00. If one cheats and drops to $2.00, it steals almost every customer—so both end up cutting prices to $2.00.'
  },
  nash_equilibrium: {
    id: 'nash_equilibrium',
    kicker: 'Game Theory Milestone',
    title: 'Nash Equilibrium',
    plainDefinition:
      'A Nash Equilibrium is a cell in the payoff matrix where neither player can earn a higher profit by changing their own choice alone. Once firms land there, nobody wants to move unilaterally—even if a different cell would have paid both of them more!',
    realWorldExample:
      'In Twin Soda Co., (Undercut, Undercut) is the Nash Equilibrium: if your rival undercuts, raising your own price back to High would lose you customers and drop your profit.'
  },
  natural_monopoly: {
    id: 'natural_monopoly',
    kicker: 'Sector 3 Concept',
    title: 'Natural Monopoly & Fair Public Oversight',
    plainDefinition:
      'Some industries—like city water pipes or power grids—have huge upfront building costs. Digging two separate water pipe networks under every street would waste billions! Instead, one utility serves the city, and public regulators set a fair Price Cap so families are protected while the utility still has funds to repair pipes.',
    realWorldExample:
      'Your local city water board sets monthly rates so water stays affordable for households while funding leak detection and clean-water filtration upgrades.'
  },
  antitrust_review: {
    id: 'antitrust_review',
    kicker: 'Sector 4 Concept',
    title: 'Antitrust Merger Review',
    plainDefinition:
      'Antitrust laws stop companies from merging into an unchecked monopoly that crushes competition, raises prices, or stalls innovation. Regulators inspect market-share concentration, shopper impact, and R&D plans before approving or blocking a merger.',
    realWorldExample:
      'If two giant streaming platforms holding 82% of the market try to merge, antitrust agencies can block the deal—while approving a smaller clean-energy partnership that lowers costs.'
  }
};
