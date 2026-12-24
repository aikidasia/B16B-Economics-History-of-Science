import {
  BoycottDayConfig,
  ClauseItem,
  ConceptId,
  ConceptNote,
  HubConfig,
  LegalChainSolution,
  LegalPrecedentItem,
  LegislationItem,
  SitInStageConfig,
} from '../types';

export const CONCEPTS: Record<ConceptId, ConceptNote> = {
  carpool_grid: {
    id: 'carpool_grid',
    term: 'Carpool Dispatch Grid',
    eraTag: 'PHASE I • MONTGOMERY (1955)',
    plainDefinition:
      'A neighborhood ride-sharing network organized by volunteers so people could get to work, school, and errands without riding segregated city buses.',
    whyItMattered:
      'More than 40,000 residents stayed off the buses for 381 days. Without scheduled pickup hubs and volunteer drivers, families could not have sustained the boycott.',
    realWorldTool:
      'Dispatch Manifest: Real organizers ran over 40 pickup stations with written schedules, driver rosters, and central dispatch phone lines.',
  },
  gas_rationing: {
    id: 'gas_rationing',
    term: 'Gas Rationing & Logistics',
    eraTag: 'PHASE I • SUPPLY MANAGEMENT',
    plainDefinition:
      'Carefully planning how much fuel and vehicle wear to use each day so essential routes stay covered even when money, tires, or gas supplies run tight.',
    whyItMattered:
      'When local insurers canceled carpool policies and fuel costs climbed, communities pooled donations and organized fuel co-ops to keep cars rolling.',
    realWorldTool:
      'Community Supply Ledger: Tracking gas rations, driver stamina, and backup routes mirrors real-world emergency and nonprofit logistics.',
  },
  community_meetings: {
    id: 'community_meetings',
    term: 'Community Meetings & Morale',
    eraTag: 'PHASE I • CIVIC SOLIDARITY',
    plainDefinition:
      'Twice-weekly neighborhood gatherings in local churches and halls where residents shared updates, sang together, raised funds, and recruited new volunteer drivers.',
    whyItMattered:
      'Long civic campaigns are exhausting. Regular meetings kept neighbors informed, discouraged rumors, and lifted community morale during setbacks.',
    realWorldTool:
      'Town Hall Agenda: Scheduling a Community Meeting at Holt Street Hall restores Morale (+18) and recruits +1 permanent Volunteer Driver.',
  },
  nonviolent_discipline: {
    id: 'nonviolent_discipline',
    term: 'Nonviolent Discipline',
    eraTag: 'PHASE II • SIT-IN WORKSHOPS (1960)',
    plainDefinition:
      'A deliberate, trained strategy of peaceful protest where participants practice staying calm, respectful, and unified even when facing insults or hostility.',
    whyItMattered:
      'Nonviolent discipline was not passive—it took intense preparation. Students held roleplay workshops beforehand so their message stayed focused on fairness and justice.',
    realWorldTool:
      'Nonviolent Discipline Checklist: Clear ground rules, trained observers, and backup shifts kept sit-ins safe, peaceful, and persuasive to the wider public.',
  },
  coalition_building: {
    id: 'coalition_building',
    term: 'Coalition Building',
    eraTag: 'PHASE II • BROAD CIVIC ALLIANCE',
    plainDefinition:
      'Bringing different groups together—students, families, faith leaders, local businesses, and national observers—to work toward a shared civic goal.',
    whyItMattered:
      'Local protests gained national momentum when economic boycotts, peaceful marches, and diverse community allies united around clear constitutional rights.',
    realWorldTool:
      'Coalition Charter: Aligning diverse community partners multiplies public support and creates durable pressure for national lawmakers.',
  },
  legal_precedent: {
    id: 'legal_precedent',
    term: 'Legal Precedent',
    eraTag: 'PHASE III • COURTS TO CONGRESS (1954–1965)',
    plainDefinition:
      'A court decision that sets an official rule or example that judges use when deciding similar future cases.',
    whyItMattered:
      'Civil rights attorneys built a step-by-step legal chain: winning earlier cases like Brown v. Board of Education gave courts the legal foundation to strike down bus segregation and back federal laws.',
    realWorldTool:
      'Legal Precedent Chain: Linking court rulings to Constitutional Amendments (14th & 15th) and grassroots evidence unlocked the 1964 Civil Rights Act and 1965 Voting Rights Act.',
  },
};

export const MONTGOMERY_HUBS: HubConfig[] = [
  {
    id: 'oak_park',
    name: 'Oak Park',
    neighborhood: 'East Side Hub',
    nx: 0.54,
    ny: 0.34,
  },
  {
    id: 'centennial_hill',
    name: 'Centennial Hill',
    neighborhood: 'South-Central Hub',
    nx: 0.45,
    ny: 0.72,
  },
  {
    id: 'west_side',
    name: 'West Side',
    neighborhood: 'West Neighborhood Hub',
    nx: 0.16,
    ny: 0.56,
  },
  {
    id: 'holt_street',
    name: 'Holt Street Hall',
    neighborhood: 'Community Meeting Hub',
    nx: 0.25,
    ny: 0.27,
    isMeetingHall: true,
  },
];

export const DOWNTOWN_DEST = {
  id: 'downtown',
  name: 'Downtown Square',
  nx: 0.35,
  ny: 0.48,
};

export const BOYCOTT_DAYS: BoycottDayConfig[] = [
  {
    dayNumber: 1,
    dateLabel: 'DEC 5, 1955',
    headline: 'First Morning of the Bus Boycott',
    eventSummary:
      'Empty buses roll past downtown stops. Volunteers have organized station wagons and family sedans at four pickup hubs. Cover as many commuters as you can!',
    demands: {
      oak_park: 16,
      centennial_hill: 14,
      west_side: 12,
      holt_street: 10,
    },
    gasBonus: 0,
    conceptTrigger: 'carpool_grid',
  },
  {
    dayNumber: 45,
    dateLabel: 'JAN 19, 1956',
    headline: 'Winter Rain & Tightening Gas Supplies',
    eventSummary:
      'Heavy rain increases demand at Oak Park and West Side, while local stations restrict credit. Watch your Gas Supply carefully—use the Gas Co-op if needed.',
    demands: {
      oak_park: 24,
      centennial_hill: 16,
      west_side: 22,
      holt_street: 12,
    },
    gasBonus: 0,
    conceptTrigger: 'gas_rationing',
  },
  {
    dayNumber: 120,
    dateLabel: 'APR 3, 1956',
    headline: 'Insurance Canceled — Community Rally Needed',
    eventSummary:
      'City pressure leads local insurers to cancel carpool policies. Scheduling a Community Meeting at Holt Street Hall will lift Morale and recruit a new volunteer driver!',
    demands: {
      oak_park: 20,
      centennial_hill: 24,
      west_side: 18,
      holt_street: 14,
    },
    gasBonus: 1,
    conceptTrigger: 'community_meetings',
  },
  {
    dayNumber: 240,
    dateLabel: 'AUG 1, 1956',
    headline: 'August Heat Wave — Peak Commuter Load',
    eventSummary:
      'Summer heat tests every volunteer driver. Prioritize the busiest hubs so neighborhood coverage stays above 70% while keeping enough fuel for the final stretch.',
    demands: {
      oak_park: 26,
      centennial_hill: 22,
      west_side: 24,
      holt_street: 16,
    },
    gasBonus: 1,
  },
  {
    dayNumber: 381,
    dateLabel: 'DEC 20, 1956',
    headline: 'Day 381 — Federal Court Mandate Arrives',
    eventSummary:
      'The federal ruling in Browder v. Gayle has reached city hall! Complete one final disciplined dispatch shift to close out the 381-day boycott in triumph.',
    demands: {
      oak_park: 20,
      centennial_hill: 20,
      west_side: 18,
      holt_street: 14,
    },
    gasBonus: 2,
  },
];

export const SITIN_STAGES: SitInStageConfig[] = [
  {
    id: 'workshop',
    stepNumber: 1,
    yearLabel: 'FEB 1960',
    title: 'Youth Nonviolent Roleplay Workshop',
    location: 'Community Training Basement',
    briefing:
      'College and high school students want to challenge segregated lunch counters tomorrow. Before anyone takes a seat, how should organizers prepare the team?',
    checklist: [
      'Practice staying calm under verbal provocation',
      'Assign trained legal observers & backup shifts',
      'Agree on a clear, shared code of conduct',
    ],
    conceptTrigger: 'nonviolent_discipline',
    choices: [
      {
        id: 'roleplay_drills',
        title: 'Run Structured Roleplay & De-escalation Drills',
        description:
          'Volunteers take turns practicing calm posture, quiet dignity, and buddy-system check-ins before entering the public counter.',
        toolTag: 'Tool: Training Workshop',
        supportDelta: 14,
        coalitionDelta: 12,
        disciplineDelta: 20,
        feedbackTitle: 'Disciplined Foundation Built',
        feedbackBody:
          'In real 1960 workshops, students practiced for weeks so no one was caught off guard. Their calm poise earned immediate respect from journalists and citizens.',
        isOptimal: true,
      },
      {
        id: 'rush_immediate',
        title: 'Skip Training and Go Directly to the Counter',
        description:
          'Head downtown right away to surprise store managers, relying on each student to improvise in the moment.',
        toolTag: 'Risk: Unprepared Team',
        supportDelta: 4,
        coalitionDelta: -6,
        disciplineDelta: -10,
        feedbackTitle: 'Improvisation Raised Risks',
        feedbackBody:
          'Without shared ground rules or backup shifts, confusion made it harder to keep the group safe and unified. Organizers quickly paused to hold proper workshops.',
        isOptimal: false,
      },
      {
        id: 'flyers_only',
        title: 'Distribute Pamphlets Without Direct Training',
        description:
          'Hand out printed guidelines at the door but skip hands-on roleplay practice to save time.',
        toolTag: 'Tool: Printed Handout',
        supportDelta: 8,
        coalitionDelta: 5,
        disciplineDelta: 8,
        feedbackTitle: 'Helpful Rules, Partial Readiness',
        feedbackBody:
          'Written rules helped clarify goals, though live practice was still needed to prepare students for tense real-world moments.',
        isOptimal: false,
      },
    ],
  },
  {
    id: 'lunch_counter',
    stepNumber: 2,
    yearLabel: 'SPRING 1960',
    title: 'Downtown Lunch Counter Sit-In',
    location: 'Main Street Department Store',
    briefing:
      'Students sit politely at the counter and ask for service. A heckling crowd gathers behind them and store managers threaten to close the counter. What is the strongest tactical move?',
    checklist: [
      'Maintain calm silence and study textbooks',
      'Rotate fresh student shifts on schedule',
      'Document events accurately for local press',
    ],
    choices: [
      {
        id: 'calm_rotation',
        title: 'Hold Calm Composure & Rotate Trained Shifts',
        description:
          'Students stay courteous, read study notes, and swap shifts cleanly while observers keep accurate notes for reporters.',
        toolTag: 'Tool: Shift Roster & Press Log',
        supportDelta: 16,
        coalitionDelta: 15,
        disciplineDelta: 18,
        feedbackTitle: 'Moral Clarity Won Public Sympathy',
        feedbackBody:
          'Photographs of poised, well-prepared students contrasted sharply with hostility. Within months, dozens of cities agreed to desegregate downtown counters.',
        isOptimal: true,
      },
      {
        id: 'argue_back',
        title: 'Debate Hecklers Loudly at the Counter',
        description:
          'Encourage students to argue back so onlookers hear every point of frustration immediately.',
        toolTag: 'Risk: Escalation',
        supportDelta: -4,
        coalitionDelta: -8,
        disciplineDelta: -12,
        feedbackTitle: 'Escalation Clouded the Message',
        feedbackBody:
          'Shouting matches gave critics an excuse to portray the sit-in as disorderly. Returning to calm discipline helped refocus attention on equal rights.',
        isOptimal: false,
      },
      {
        id: 'quiet_withdrawal',
        title: 'End the Sit-In Early and Wait for Next Month',
        description:
          'Leave before reporters arrive to avoid any confrontation at all.',
        toolTag: 'Caution: Lost Momentum',
        supportDelta: 4,
        coalitionDelta: 4,
        disciplineDelta: 6,
        feedbackTitle: 'Safe, But Momentum Slowed',
        feedbackBody:
          'Safety mattered deeply, yet consistent, scheduled presence was what persuaded store owners to negotiate fair service.',
        isOptimal: false,
      },
    ],
  },
  {
    id: 'coalition_march',
    stepNumber: 3,
    yearLabel: '1961–1963',
    title: 'Economic Boycott & Broad Civic Coalition',
    location: 'Regional Organizing Council',
    briefing:
      'Local sit-ins have sparked national attention. Now organizers want to turn neighborhood courage into lasting federal civil rights laws. How do you broaden the movement?',
    checklist: [
      'Unite youth organizers, clergy, labor & families',
      'Pair peaceful marches with economic boycotts',
      'Present clear constitutional demands to lawmakers',
    ],
    conceptTrigger: 'coalition_building',
    choices: [
      {
        id: 'broad_coalition',
        title: 'Form a Multi-Group Moral & Economic Coalition',
        description:
          'Coordinate downtown consumer boycotts with faith leaders, student networks, and peaceful civic marches calling for federal legislation.',
        toolTag: 'Tool: Coalition Charter',
        supportDelta: 18,
        coalitionDelta: 22,
        disciplineDelta: 16,
        feedbackTitle: 'National Coalition Achieved!',
        feedbackBody:
          'By combining disciplined marches, consumer boycotts, and broad community alliances, organizers placed equal rights squarely on Congress’s agenda.',
        isOptimal: true,
      },
      {
        id: 'single_group',
        title: 'Keep Organizing Limited to One Campus Club',
        description:
          'Avoid coordinating with outside community groups so decisions stay fast and small.',
        toolTag: 'Limit: Narrow Reach',
        supportDelta: 6,
        coalitionDelta: 4,
        disciplineDelta: 8,
        feedbackTitle: 'Dedicated, Yet Too Small Alone',
        feedbackBody:
          'Student energy was vital, but passing national legislation required families, workers, faith groups, and legal teams pulling together.',
        isOptimal: false,
      },
      {
        id: 'petitions_only',
        title: 'Mail Private Letters Without Public Marches',
        description:
          'Send quiet letters to city officials without organizing public demonstrations or economic pressure.',
        toolTag: 'Tool: Written Petition',
        supportDelta: 8,
        coalitionDelta: 8,
        disciplineDelta: 10,
        feedbackTitle: 'Respectful, Slow Impact',
        feedbackBody:
          'Petitions built a written record, yet pairing them with visible, peaceful public coalitions proved essential to winning national reform.',
        isOptimal: false,
      },
    ],
  },
];

export const LEGAL_PRECEDENTS: LegalPrecedentItem[] = [
  {
    id: 'brown_1954',
    year: '1954',
    title: 'Brown v. Board of Education',
    summary:
      'Supreme Court ruled that "separate but equal" public schools are unconstitutional.',
  },
  {
    id: 'browder_1956',
    year: '1956',
    title: 'Browder v. Gayle',
    summary:
      'Federal courts struck down Alabama’s segregated city bus laws after the Montgomery Boycott.',
  },
  {
    id: 'smith_1944',
    year: '1944',
    title: 'Smith v. Allwright',
    summary:
      'Supreme Court banned whites-only primary elections that shut Black citizens out of voting.',
  },
];

export const CONSTITUTIONAL_CLAUSES: ClauseItem[] = [
  {
    id: 'clause_14th_equal',
    tag: '14TH AMENDMENT',
    title: 'Equal Protection & Grassroots Evidence',
    summary:
      'Guarantees every citizen equal protection under the law—proving segregation harms schools and opportunity.',
  },
  {
    id: 'clause_commerce_coalition',
    tag: 'COMMERCE + COALITION',
    title: 'Interstate Commerce & Public Boycotts',
    summary:
      'Empowers Congress to bar segregation in public transit, restaurants, and businesses serving the public.',
  },
  {
    id: 'clause_15th_voting',
    tag: '15TH AMENDMENT',
    title: 'Right to Vote & Civic Marches',
    summary:
      'Forbids denying the ballot because of race—backed by peaceful marches exposing unfair voting barriers.',
  },
];

export const LEGISLATION_ITEMS: LegislationItem[] = [
  {
    id: 'cra_1964_equal',
    year: '1964',
    title: 'Civil Rights Act — Schools & Employment',
    summary:
      'Enforced school desegregation (Title IV) and outlawed workplace discrimination (Title VII).',
  },
  {
    id: 'cra_1964_public',
    year: '1964',
    title: 'Civil Rights Act — Public Accommodations',
    summary:
      'Outlawed segregation in hotels, lunch counters, theaters, and public facilities nationwide (Title II).',
  },
  {
    id: 'vra_1965',
    year: '1965',
    title: '1965 Voting Rights Act',
    summary:
      'Banned discriminatory literacy tests and authorized federal oversight to protect ballot access.',
  },
];

export const LEGAL_CHAINS: LegalChainSolution[] = [
  {
    id: 'chain_brown_cra',
    precedentId: 'brown_1954',
    clauseId: 'clause_14th_equal',
    legislationId: 'cra_1964_equal',
    explanation:
      'Brown v. Board of Education used the 14th Amendment’s Equal Protection Clause to overturn "separate but equal," laying the constitutional groundwork for the 1964 Civil Rights Act’s school and workplace protections.',
  },
  {
    id: 'chain_browder_public',
    precedentId: 'browder_1956',
    clauseId: 'clause_commerce_coalition',
    legislationId: 'cra_1964_public',
    explanation:
      'Browder v. Gayle extended desegregation from schools to Montgomery’s public buses; combined with sit-ins and Congress’s Commerce Clause power, it led directly to Title II of the 1964 Civil Rights Act.',
  },
  {
    id: 'chain_smith_vra',
    precedentId: 'smith_1944',
    clauseId: 'clause_15th_voting',
    legislationId: 'vra_1965',
    explanation:
      'Smith v. Allwright enforced the 15th Amendment against whites-only primaries, and decades of grassroots voter drives and marches culminated in the landmark 1965 Voting Rights Act.',
  },
];
