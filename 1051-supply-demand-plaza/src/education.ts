export interface TutorialStep {
  id: string;
  targetSelector: string;
  title: string;
  body: string;
}

export interface ConceptInfo {
  id: string;
  badge: string;
  title: string;
  body: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'plaza',
    targetSelector: '#plaza-stage',
    title: 'Welcome to Supply & Demand Plaza!',
    body: 'Watch the live neighborhood market here! Shoppers walk up to buy goods. When prices are too low, lines stretch out the door; when prices are too high, unsold crates pile up.',
  },
  {
    id: 'supply',
    targetSelector: '#svg-supply-curve',
    title: 'The Supply Curve (Green)',
    body: 'This upward green line shows Sellers. Higher prices give farmers and shops a reason to bring MORE goods to the plaza.',
  },
  {
    id: 'demand',
    targetSelector: '#svg-demand-curve',
    title: 'The Demand Curve (Blue)',
    body: 'This downward blue line shows Buyers. Lower prices encourage more neighbors to buy. Notice how steep it gets for essentials like Insulin!',
  },
  {
    id: 'equilibrium',
    targetSelector: '#svg-eq-dot',
    title: 'The Equilibrium Dot (Gold E)',
    body: 'Where Supply meets Demand is the sweet spot! Every buyer willing to pay the market price gets what they want, and zero crates are wasted.',
  },
  {
    id: 'policy',
    targetSelector: '#policy-panel',
    title: 'Try a Price Ceiling or Floor!',
    body: 'As market regulator, switch from Free Market to Price Ceiling (a max price) or Price Floor (a min price), then drag the slider—or drag the line right on the graph!',
  },
  {
    id: 'shocks',
    targetSelector: '#shocks-and-day',
    title: 'Weather Shocks & Market Day',
    body: 'Trigger a Rainstorm, Trendy Craze, or Bumper Supply to shift the curves, then press "Run Market Day" to see whether leftover crates rot or go on clearance!',
  },
];

export const CONCEPT_CARDS: Record<string, ConceptInfo> = {
  elasticity: {
    id: 'elasticity',
    badge: 'ELASTICITY',
    title: 'Elastic vs. Inelastic Essentials',
    body: 'Elastic goods (Strawberries, Cinema Tickets) have flatter curves—buyers easily switch to something else if prices rise. Inelastic essentials (Insulin, Housing) have steep curves because families still need them even when prices climb!',
  },
  ceiling_shortage: {
    id: 'ceiling_shortage',
    badge: 'PRICE CEILING',
    title: 'Why Did Lines Form? (Shortage)',
    body: 'A Price Ceiling caps prices below Equilibrium. More shoppers want the bargain, but sellers bring fewer crates—creating a Shortage and lines out the door!',
  },
  floor_surplus: {
    id: 'floor_surplus',
    badge: 'PRICE FLOOR',
    title: 'Why Are Crates Piling Up? (Surplus)',
    body: 'A Price Floor forces prices above Equilibrium. Sellers bring lots of goods, but fewer shoppers want to pay that much—leaving a Surplus of unsold crates!',
  },
  dwl: {
    id: 'dwl',
    badge: 'EFFICIENCY',
    title: 'What Is the Purple DWL Triangle?',
    body: 'Deadweight Loss (DWL) measures helpful trades that never happened because a price cap or floor got in the way. The bigger the purple triangle, the lower the Market Efficiency!',
  },
  shock: {
    id: 'shock',
    badge: 'MARKET SHOCK',
    title: 'Shifting the Whole Curve!',
    body: 'Weather and trends shift the entire Supply or Demand curve left or right (shown against the faded dashed original line), moving Equilibrium to a brand-new price!',
  },
  nonbinding: {
    id: 'nonbinding',
    badge: 'NON-BINDING',
    title: 'Non-Binding Price Control',
    body: 'Right now your cap or floor does not block Equilibrium, so the market still trades smoothly at P*! Move the slider across P* to see a binding control in action.',
  },
};

export const GLOSSARY_ITEMS: Array<{ term: string; def: string }> = [
  {
    term: 'Equilibrium (E, P*, Q*)',
    def: 'The balance price (P*) where the number of items sellers bring (Supply) exactly matches the number buyers want (Demand).',
  },
  {
    term: 'Elastic Good (Flatter Demand)',
    def: 'A treat or flexible item (like Gourmet Strawberries or Cinema Tickets) where a small price change causes a big swing in how many people buy.',
  },
  {
    term: 'Inelastic Essential (Steeper Demand)',
    def: 'A vital necessity (like Insulin or Housing) that people still have to buy even when prices rise.',
  },
  {
    term: 'Price Ceiling & Shortage',
    def: 'A legal maximum price. When set below Equilibrium, buyers want more than sellers offer, causing a Shortage (long queues).',
  },
  {
    term: 'Price Floor & Surplus',
    def: 'A legal minimum price. When set above Equilibrium, sellers bring more than buyers want, causing a Surplus (unsold crates that rot or need clearance discounts).',
  },
  {
    term: 'Deadweight Loss (DWL)',
    def: 'The purple triangle of lost value from mutually beneficial trades that could not happen because of a price restriction.',
  },
];
