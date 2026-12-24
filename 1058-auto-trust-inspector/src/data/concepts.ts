import { ConceptEntry, TutorialStep } from '../types';

export const ECON_CONCEPTS: Record<string, ConceptEntry> = {
  asymmetric_info: {
    id: 'asymmetric_info',
    tag: 'Core Concept',
    title: 'Asymmetric Information',
    definition:
      'Asymmetric information happens when one side of a trade knows much more than the other. Here, used-car sellers know if their car has hidden engine trouble, while buyers only see shiny paint!',
    realWorld:
      'Whenever you shop online for used electronics, bicycles, or cars, you cannot inspect them in person first. Independent inspections and verified seller ratings help close that information gap.',
  },
  adverse_selection: {
    id: 'adverse_selection',
    tag: 'Market Problem',
    title: 'Adverse Selection ("Market for Lemons")',
    definition:
      'When buyers cannot tell good cars ("peaches") from bad cars ("lemons"), they refuse to pay top dollar. Owners of great cars leave the market because offers are too low—leaving mostly lemons behind!',
    realWorld:
      'Economist George Akerlof won a Nobel Prize for explaining this exact pattern. Without trust, whole markets can shrink or collapse even when honest buyers and sellers want to trade.',
  },
  quality_signaling: {
    id: 'quality_signaling',
    tag: 'Trust Builder',
    title: 'Credible Quality Signaling',
    definition:
      'A quality signal is trustworthy proof that a product really is good. Your Independent Mechanic Seal proves a car passed inspection, so buyers happily pay a higher verified price!',
    realWorld:
      'Certified Pre-Owned (CPO) car programs, safety labels on bike helmets, and independent restaurant health grades are all credible signals that help buyers shop with confidence.',
  },
  warranty: {
    id: 'warranty',
    tag: 'New Tool Unlocked — Day 2',
    title: 'Money-Back Guarantee (Warranty)',
    definition:
      'A warranty promises buyers their money back if a hidden flaw breaks the car. Because offering a warranty is expensive for bad cars, it acts as a strong signal that a car is truly healthy!',
    realWorld:
      'If you certify a lemon with a warranty, you must pay a big refund penalty—just like real dealerships and brands that stand behind 30-day return guarantees.',
  },
  escrow_moral_hazard: {
    id: 'escrow_moral_hazard',
    tag: 'New Tool Unlocked — Day 3',
    title: 'Moral Hazard & Escrow Protection',
    definition:
      'Moral hazard happens when someone takes risky shortcuts after a deal is signed—like a sneaky seller swapping out good tires before handing over the keys. Escrow holds the buyer\'s money safely until final delivery passes!',
    realWorld:
      'Online marketplaces and home buyers use escrow accounts to hold payment until the item arrives as promised, keeping both sides honest.',
  },
  expansion_bay: {
    id: 'expansion_bay',
    tag: 'Plaza Upgrade Available',
    title: 'Specialized Heavy Machinery Bay',
    definition:
      'High-value commercial trucks and work rigs cost much more than everyday sedans, so information gaps are even scarier for buyers. Unlocking a specialized bay brings top-tier commercial sellers to your plaza!',
    realWorld:
      'Real-world heavy equipment auctions use certified heavy-duty inspectors to verify hydraulics, frames, and service logs before construction companies bid tens of thousands of dollars.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    stepNum: 1,
    title: 'Step 1: Uncover Hidden Info',
    body: 'Right now buyers fear hidden "lemons," so they only offer a low price. Click "Scan ($35)" on the Diagnostic Scanner to check this car\'s hidden engine and brakes!',
    highlightId: 'btn-scan',
    requireAction: true,
  },
  {
    stepNum: 2,
    title: 'Step 2: Check the Rest of the Story',
    body: 'Great scan! A shiny engine can still hide a bent frame or rolled-back odometer. Try the "History Report ($45)" to verify mileage and accidents.',
    highlightId: 'btn-history',
    requireAction: true,
  },
  {
    stepNum: 3,
    title: 'Step 3: Watch the Price Meter',
    body: 'This sedan is a healthy "peach"! Look at the Live Price Meter: issuing your Verified Seal raises buyer willingness-to-pay and earns you a certification fee.',
    highlightId: 'btn-certify',
    requireAction: false,
  },
  {
    stepNum: 4,
    title: 'Step 4: Stamp Your First Seal!',
    body: 'Click "CERTIFY & STAMP" to issue an Independent Mechanic Certificate. (If you ever find a hidden flaw on a future car, click "REJECT LEMON" instead!)',
    highlightId: 'btn-certify',
    requireAction: true,
  },
];
