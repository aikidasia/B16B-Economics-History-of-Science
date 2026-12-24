import { ConceptPopup, GlossaryTerm, MacroEvent, TutorialStep, WorkerCase } from './types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome to the Central Statistics Bureau!',
    body: 'You are the Chief Macroeconomic Analyst. Your mission is to keep the nation\'s three main dials—Real GDP Growth, CPI Inflation, and Unemployment—inside their green target zones across 12 quarters (3 years).',
    highlight: 'dials',
    actionHint: 'Green zones earn full Stability Points. Two or more red dials at quarter-end cost 1 Bureau Trust star!'
  },
  {
    title: 'Central Bank & Fiscal Policy Levers',
    body: 'Use the Interest Rate slider to cool overheating inflation (raise rates) or boost a slow economy (lower rates). Watch Money Supply carefully: printing money faster than factories can make real goods fuels inflation without creating real output!',
    highlight: 'policy',
    actionHint: 'Adjust Interest Rate, Money Supply, or Fiscal Stance before advancing each quarter.'
  },
  {
    title: 'CPI Shopping-Basket Weights',
    body: 'The Consumer Price Index (CPI) tracks everyday household costs: Housing, Food, Energy, and Care. Adjust basket weights to see how price spikes affect measured inflation and separate Real GDP growth from Nominal price hikes.',
    highlight: 'cpi',
    actionHint: 'Real GDP = Nominal GDP − CPI Inflation. Try tweaking weights or clicking Official Basket.'
  },
  {
    title: 'Labor Market Desk & Targeted Remedies',
    body: 'Every quarter, a worker case arrives. Classify whether the job loss is Frictional, Structural, or Cyclical—then pick the matching remedy, including Regional Enterprise Zones with tax incentives for structural decline!',
    highlight: 'labor',
    actionHint: 'Solve the worker case each quarter for bonus points and lasting economic improvements.'
  }
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  real_vs_nominal: {
    id: 'real_vs_nominal',
    title: 'Nominal GDP vs. Real GDP',
    badge: 'Core Concept',
    summary: 'Nominal GDP counts total dollars spent at today\'s prices. If prices double while factories make the exact same number of pizzas and bikes, Nominal GDP looks huge—even though nothing extra was produced! Real GDP subtracts inflation so you see true production growth.',
    realWorld: 'Think of a lemonade stand: if you sell 10 cups at $2 instead of $1, your revenue doubled—but you didn\'t actually make more lemonade.',
    tip: 'Watch both numbers under the Real GDP dial: Real GDP ≈ Nominal GDP − CPI Inflation.'
  },
  cpi_basket: {
    id: 'cpi_basket',
    title: 'The CPI Shopping Basket',
    badge: 'Inflation Tool',
    summary: 'To measure inflation fairly, economists track a typical family\'s "shopping basket" of Housing, Food, Energy, and Healthcare/Education. Because families spend more on Housing than on gas, Housing carries a larger weight in the official basket.',
    realWorld: 'The U.S. Bureau of Labor Statistics surveys thousands of households every year to update how much each category weighs in the CPI.',
    tip: 'Keep your basket balanced near real household spending so your CPI readout stays accurate!'
  },
  printing_money: {
    id: 'printing_money',
    title: 'Why Printing Too Much Money Fuels Inflation',
    badge: 'Monetary Policy',
    summary: 'When the Money Supply grows much faster than factories and workers can actually produce goods, "too many dollars chase too few goods." Stores raise prices instead of making more products, pushing CPI Inflation into the red overheating zone.',
    realWorld: 'Historically, countries that printed money rapidly to cover bills saw grocery prices climb every week while workers\' paychecks bought less.',
    tip: 'Keep Money Supply Growth close to Real Production Capacity (~3–4%) unless fighting a deep slump.'
  },
  interest_rates: {
    id: 'interest_rates',
    title: 'Interest Rate Hikes Cool Overheating',
    badge: 'Central Bank',
    summary: 'When the economy overheats and inflation climbs above 4%, raising the Central Bank Interest Rate makes loans for cars, homes, and business expansion pricier. Spending cools down, bringing inflation safely back toward the ~2% target.',
    realWorld: 'Central banks like the Federal Reserve adjust interest rates eight times a year to balance steady prices with healthy employment.',
    tip: 'Raise rates gently when CPI > 3.5%; lower rates when Unemployment > 6% and inflation is calm.'
  },
  fiscal_spike: {
    id: 'fiscal_spike',
    title: 'Sudden Fiscal Stimulus Spending Spike!',
    badge: 'Fiscal Policy',
    summary: 'Lawmakers just passed a major spending package! Sudden fiscal stimulus injects billions into construction, paychecks, and orders—boosting GDP and jobs fast, but also risking overheating inflation if factories are already near full capacity.',
    realWorld: 'Large government infrastructure bills or stimulus checks can quickly lift a sluggish economy, or push a booming one into inflation.',
    tip: 'Counter a sudden stimulus surge by raising Interest Rates or shifting Fiscal Stance back toward Balanced.'
  },
  unemployment_types: {
    id: 'unemployment_types',
    title: 'Three Types of Unemployment',
    badge: 'Labor Market',
    summary: 'Not all unemployment has the same cause! Frictional happens naturally while people switch jobs. Structural happens when skills no longer match new technology or industries. Cyclical happens when a recession slows spending across the whole economy.',
    realWorld: 'Even in a booming economy, unemployment rarely hits 0% because graduates and movers are always in the middle of finding their next role.',
    tip: 'Match the remedy to the root cause—stimulus alone cannot retrain a worker whose old industry vanished!'
  },
  enterprise_zones: {
    id: 'enterprise_zones',
    title: 'Regional Enterprise Zones',
    badge: 'Structural Remedy',
    summary: 'When a town loses its main factory or industry, workers face Structural unemployment. Establishing a Regional Enterprise Zone offers tax incentives and retraining grants to attract modern industries—clean energy, logistics, or tech—right to that region.',
    realWorld: 'Cities revitalize former industrial districts using Enterprise Zones, combining local job training with business tax credits.',
    tip: 'Each Regional Enterprise Zone you launch permanently lowers the economy\'s structural unemployment floor!'
  },
  recession_idle: {
    id: 'recession_idle',
    title: 'Recessions Waste Idle Factories & Talent',
    badge: 'Business Cycle',
    summary: 'During a recessionary dip, families and businesses cut back spending all at once. Factories sit half-empty and skilled workers face Cyclical layoffs—wasting real talent and production that can never be recovered.',
    realWorld: 'Lowering interest rates and using targeted fiscal stimulus help restart spending so businesses rehire workers sooner.',
    tip: 'Lower Interest Rates and activate Targeted Stimulus during a credit crunch or recessionary dip!'
  }
};

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Real GDP Growth',
    category: 'GDP & Output',
    definition: 'The yearly percentage change in the actual volume of goods and services a country produces, after removing price inflation.',
    example: 'Healthy economies typically aim for 2.0% to 3.5% Real GDP growth per year.'
  },
  {
    term: 'Nominal GDP',
    category: 'GDP & Output',
    definition: 'Total economic output measured in current dollars without subtracting inflation. It rises both when output grows and when prices rise.',
    example: 'If Nominal GDP rises 6% while inflation is 4%, Real GDP only grew by 2%.'
  },
  {
    term: 'CPI Inflation',
    category: 'Inflation & CPI',
    definition: 'Consumer Price Index inflation measures how fast prices are rising for a typical household shopping basket of goods and services.',
    example: 'Around 2% inflation is considered stable; above 4% is overheating, and below 0% is deflation.'
  },
  {
    term: 'CPI Shopping Basket',
    category: 'Inflation & CPI',
    definition: 'A weighted mix of everyday spending categories (Housing, Food, Energy, Healthcare/Education) used to calculate the official CPI.',
    example: 'Housing usually makes up ~40% of a household budget, so rent spikes move CPI strongly.'
  },
  {
    term: 'Deflation',
    category: 'Inflation & CPI',
    definition: 'A sustained drop in overall prices (CPI below 0%). It sounds nice, but shoppers delay buying and businesses cut jobs when prices fall.',
    example: 'If laptops get cheaper every week, shoppers wait—causing factories to slow down.'
  },
  {
    term: 'Frictional Unemployment',
    category: 'Labor & Jobs',
    definition: 'Short-term unemployment while healthy workers search for a better fit, relocate, or graduate and enter the workforce.',
    example: 'A nurse moving to a new city and interviewing at local clinics for three weeks.'
  },
  {
    term: 'Structural Unemployment',
    category: 'Labor & Jobs',
    definition: 'Long-term unemployment caused by a mismatch between workers\' skills or location and the jobs modern employers need.',
    example: 'Assembly-line workers whose plant closes after new robotics arrive in another region.'
  },
  {
    term: 'Cyclical Unemployment',
    category: 'Labor & Jobs',
    definition: 'Job losses caused by an economy-wide downturn (recession) when overall customer demand drops across many industries.',
    example: 'Hotel staff and builders laid off because families pause vacations and home buying.'
  },
  {
    term: 'Natural Rate of Unemployment',
    category: 'Labor & Jobs',
    definition: 'The normal baseline rate (around 4%–5%) made up of Frictional and Structural unemployment when the economy is healthy.',
    example: 'When Cyclical unemployment is 0%, the economy is at its Natural Rate.'
  },
  {
    term: 'Central Bank Interest Rate',
    category: 'Policy Tools',
    definition: 'The benchmark borrowing rate set by the Central Bank. Higher rates cool inflation; lower rates encourage borrowing, investment, and hiring.',
    example: 'Raising rates makes mortgages and business loans pricier, slowing overheating demand.'
  },
  {
    term: 'Money Supply Growth',
    category: 'Policy Tools',
    definition: 'How quickly new money enters circulation. Printing money faster than real production expands drives up prices (inflation).',
    example: 'Growing money by 10% when factories only make 3% more goods pushes prices up.'
  },
  {
    term: 'Regional Enterprise Zone',
    category: 'Policy Tools',
    definition: 'A designated economic zone offering tax incentives, infrastructure grants, and worker retraining to attract new industries to struggling regions.',
    example: 'Turning a closed mill district into a clean-tech manufacturing and logistics hub.'
  }
];

export const MACRO_EVENTS: MacroEvent[] = [
  {
    quarter: 1,
    title: 'Q1 Baseline: New Term Begins',
    headline: 'Steady opening quarter. Review the three dials, inspect the CPI basket, and classify your first labor case.',
    category: 'baseline',
    nominalShock: 0.0,
    demandShock: 0.0,
    cyclicalShock: 0.0,
    structuralShock: 0.0,
    sectorPriceChanges: { housing: 2.4, food: 2.0, energy: 1.8, care: 2.5 },
    conceptId: 'real_vs_nominal'
  },
  {
    quarter: 2,
    title: 'Grocery & Fuel Price Shift',
    headline: 'A dry harvest pushes Food prices up while Energy dips. Check how CPI basket weights change measured inflation!',
    category: 'supply',
    nominalShock: 0.3,
    demandShock: 0.0,
    cyclicalShock: 0.0,
    structuralShock: 0.0,
    sectorPriceChanges: { housing: 2.5, food: 6.2, energy: -1.5, care: 2.8 },
    conceptId: 'cpi_basket'
  },
  {
    quarter: 3,
    title: 'Regional Factory Automation Wave',
    headline: 'Older plants in the River Valley automate assembly lines. Structural unemployment rises—targeted regional remedies needed!',
    category: 'structural',
    nominalShock: 0.1,
    demandShock: -0.2,
    cyclicalShock: 0.2,
    structuralShock: 0.7,
    sectorPriceChanges: { housing: 2.6, food: 2.4, energy: 2.0, care: 3.0 },
    conceptId: 'enterprise_zones'
  },
  {
    quarter: 4,
    title: 'Sudden Fiscal Stimulus Spending Spike!',
    headline: 'Parliament passes an unexpected +4% infrastructure & rebate surge! Demand heats up fast—watch CPI Inflation closely!',
    category: 'fiscal',
    nominalShock: 2.2,
    demandShock: 2.0,
    cyclicalShock: -0.7,
    structuralShock: 0.0,
    sectorPriceChanges: { housing: 5.4, food: 4.5, energy: 5.0, care: 4.2 },
    conceptId: 'fiscal_spike'
  },
  {
    quarter: 5,
    title: 'Global Energy Supply Shock',
    headline: 'Shipping delays send Energy prices surging +10.5%. Inflation jumps while factories slow down!',
    category: 'supply',
    nominalShock: 0.5,
    demandShock: -0.9,
    cyclicalShock: 0.8,
    structuralShock: 0.1,
    sectorPriceChanges: { housing: 3.2, food: 4.8, energy: 10.5, care: 3.1 },
    conceptId: 'interest_rates'
  },
  {
    quarter: 6,
    title: 'Clean-Tech Productivity Boom',
    headline: 'New solar grids and faster logistics expand real factory capacity. Healthy Real GDP growth without extra price spikes!',
    category: 'boom',
    nominalShock: 0.9,
    demandShock: 0.8,
    cyclicalShock: -0.5,
    structuralShock: -0.2,
    sectorPriceChanges: { housing: 2.2, food: 1.8, energy: -2.0, care: 2.4 }
  },
  {
    quarter: 7,
    title: 'Credit Crunch & Recessionary Dip',
    headline: 'Banks tighten lending abruptly. Orders fall, idle factories sit quiet, and cyclical layoffs climb sharply!',
    category: 'demand',
    nominalShock: -2.6,
    demandShock: -2.4,
    cyclicalShock: 2.1,
    structuralShock: 0.1,
    sectorPriceChanges: { housing: 0.5, food: 0.8, energy: -3.2, care: 1.6 },
    conceptId: 'recession_idle'
  },
  {
    quarter: 8,
    title: 'Recovery Momentum & Hiring',
    headline: 'Consumer confidence rebounds as stores restock shelves. Keep stimulus measured so inflation does not overshoot!',
    category: 'demand',
    nominalShock: 1.0,
    demandShock: 0.9,
    cyclicalShock: -0.8,
    structuralShock: 0.0,
    sectorPriceChanges: { housing: 3.0, food: 2.5, energy: 2.2, care: 2.8 }
  },
  {
    quarter: 9,
    title: 'Urban Housing & Rent Surge',
    headline: 'Fast city growth drives Housing costs up +7.4%. Because Housing has a large CPI weight, overall inflation feels the heat.',
    category: 'supply',
    nominalShock: 1.2,
    demandShock: 0.7,
    cyclicalShock: -0.3,
    structuralShock: 0.2,
    sectorPriceChanges: { housing: 7.4, food: 2.6, energy: 2.5, care: 3.4 }
  },
  {
    quarter: 10,
    title: 'Export Slowdown & Trade Chill',
    headline: 'Overseas buyers cut orders for manufactured goods. Real GDP cools and factory shifts shrink.',
    category: 'demand',
    nominalShock: -1.4,
    demandShock: -1.3,
    cyclicalShock: 1.1,
    structuralShock: 0.2,
    sectorPriceChanges: { housing: 1.8, food: 1.6, energy: 0.4, care: 2.2 }
  },
  {
    quarter: 11,
    title: 'Pre-Election Fiscal Spending Surge',
    headline: 'Another wave of sudden government grants hits the market! Balance Interest Rates and Fiscal Stance to prevent overheating.',
    category: 'fiscal',
    nominalShock: 1.8,
    demandShock: 1.6,
    cyclicalShock: -0.6,
    structuralShock: 0.0,
    sectorPriceChanges: { housing: 4.8, food: 4.0, energy: 4.4, care: 3.8 }
  },
  {
    quarter: 12,
    title: 'Final Quarter: Soft Landing Test',
    headline: 'Final quarter of your 3-year term! Bring Real GDP, CPI Inflation, and Unemployment cleanly into the green target zones.',
    category: 'baseline',
    nominalShock: 0.2,
    demandShock: 0.1,
    cyclicalShock: 0.0,
    structuralShock: 0.0,
    sectorPriceChanges: { housing: 2.4, food: 2.2, energy: 2.0, care: 2.5 }
  }
];

export const WORKER_CASES: WorkerCase[] = [
  {
    id: 'w1',
    name: 'Maya Lin',
    role: 'Junior Graphic Designer',
    location: 'Metro Center',
    story: 'Maya just graduated from college and turned down her first offer while interviewing for a better design role that fits her portfolio.',
    correctType: 'frictional',
    correctRemedy: 'job_portal',
    explanation: 'Maya has in-demand skills and is simply transitioning between school and the right job—classic Frictional unemployment!',
    realWorldTip: 'Online job-matching portals and career counseling speed up job searches without distorting prices.'
  },
  {
    id: 'w2',
    name: 'Carlos Vega',
    role: 'Line Cook',
    location: 'Harbor District',
    story: 'Carlos relocated across the country to live near family and is spending three weeks applying to neighborhood restaurants that are actively hiring.',
    correctType: 'frictional',
    correctRemedy: 'job_portal',
    explanation: 'Jobs are open and Carlos is qualified; he is just matching with a new local employer after moving (Frictional).',
    realWorldTip: 'Fast licensing transfers and job boards help relocating workers get hired sooner.'
  },
  {
    id: 'w3',
    name: 'Elena Brooks',
    role: 'Assembly Machinist',
    location: 'River Valley',
    story: 'Elena worked 14 years at a regional appliance plant that permanently replaced manual presses with robotic arms. Local factories no longer hire manual operators.',
    correctType: 'structural',
    correctRemedy: 'enterprise_zone',
    explanation: 'Automation permanently changed the skills needed in Elena\'s town—that is Structural unemployment.',
    realWorldTip: 'Retraining programs plus Regional Enterprise Zones with tax incentives bring new high-tech employers to the area.'
  },
  {
    id: 'w4',
    name: 'Devon Patel',
    role: 'Residential Carpenter',
    location: 'Oakridge',
    story: 'Devon\'s construction crew paused work because high borrowing costs and a nationwide slowdown made families postpone building new homes.',
    correctType: 'cyclical',
    correctRemedy: 'demand_boost',
    explanation: 'Devon\'s skills are still needed, but an economy-wide spending slump slowed construction—Cyclical unemployment.',
    realWorldTip: 'Lower interest rates or targeted fiscal stimulus boost aggregate demand so builders get back to work.'
  },
  {
    id: 'w5',
    name: 'Hannah Okafor',
    role: 'Coal Logistics Clerk',
    location: 'Pine Ridge',
    story: 'As power utilities switch permanently from coal to solar and wind farms, Hannah\'s rail depot shut down and few other employers operate nearby.',
    correctType: 'structural',
    correctRemedy: 'enterprise_zone',
    explanation: 'A permanent industry shift left Hannah\'s region without matching jobs—classic Structural unemployment.',
    realWorldTip: 'Regional Enterprise Zones attract clean-energy assembly and logistics firms while retraining local staff.'
  },
  {
    id: 'w6',
    name: 'Liam Carter',
    role: 'Tour Guide',
    location: 'Bayview',
    story: 'Liam was furloughed during a sharp credit crunch when families across the nation cut back on travel and weekend trips.',
    correctType: 'cyclical',
    correctRemedy: 'demand_boost',
    explanation: 'Tourism slowed because of a broad business-cycle recession—Cyclical unemployment.',
    realWorldTip: 'Boosting aggregate demand restores household spending and brings service jobs back.'
  },
  {
    id: 'w7',
    name: 'Priya Nair',
    role: 'Pediatric Nurse',
    location: 'Northside',
    story: 'Priya left her hospital shift to seek a daytime clinic schedule and already has two promising interviews lined up next week.',
    correctType: 'frictional',
    correctRemedy: 'job_portal',
    explanation: 'Priya is voluntarily switching to a better-fitting schedule in a field with plenty of openings (Frictional).',
    realWorldTip: 'Efficient job-matching platforms keep frictional search time short.'
  },
  {
    id: 'w8',
    name: 'Marcus Grant',
    role: 'Print Typesetter',
    location: 'Milltown',
    story: 'Local newspapers moved fully online, closing the regional printing press where Marcus worked. He needs digital media skills and local employers.',
    correctType: 'structural',
    correctRemedy: 'enterprise_zone',
    explanation: 'Digital technology permanently replaced print typesetting—Structural unemployment.',
    realWorldTip: 'Combining community-college retraining with Regional Enterprise Zone tax incentives revives former print towns.'
  },
  {
    id: 'w9',
    name: 'Sofia Morales',
    role: 'Auto Parts Welder',
    location: 'Lakeshore',
    story: 'Dealership orders dropped nationwide during a recessionary dip, so Sofia\'s factory temporarily cut the evening shift until car sales recover.',
    correctType: 'cyclical',
    correctRemedy: 'demand_boost',
    explanation: 'Her factory is idle due to a temporary nationwide slump in car buying—Cyclical unemployment.',
    realWorldTip: 'Rate cuts make auto loans affordable again, restarting factory shifts.'
  },
  {
    id: 'w10',
    name: 'Noah Kim',
    role: 'Software QA Tester',
    location: 'Tech Park',
    story: 'Noah finished a six-month contract and is comparing offers from three growing startups using the Bureau\'s career portal.',
    correctType: 'frictional',
    correctRemedy: 'job_portal',
    explanation: 'Noah is between contracts with active demand for his skills—Frictional unemployment.',
    realWorldTip: 'Healthy job-matching portals help skilled workers bridge short gaps quickly.'
  },
  {
    id: 'w11',
    name: 'Tessa Gallagher',
    role: 'Textile Mill Technician',
    location: 'Cedar Falls',
    story: 'Overseas competition and new synthetic fabrics permanently shuttered Cedar Falls\' two textile mills. Local workers need new industries.',
    correctType: 'structural',
    correctRemedy: 'enterprise_zone',
    explanation: 'The town\'s core industry disappeared permanently—Structural unemployment.',
    realWorldTip: 'Regional Enterprise Zones offer tax incentives to attract medical-device or green-manufacturing plants.'
  },
  {
    id: 'w12',
    name: 'Jordan Ellis',
    role: 'Event Caterer',
    location: 'Capital City',
    story: 'Companies paused conferences and banquets during an export slowdown, leaving Jordan\'s catering kitchen running at half capacity.',
    correctType: 'cyclical',
    correctRemedy: 'demand_boost',
    explanation: 'When businesses temporarily tighten budgets during a downturn, event layoffs are Cyclical.',
    realWorldTip: 'Stimulating aggregate demand revives business spending and rehires hospitality crews.'
  }
];
