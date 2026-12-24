import type {
  CityNode,
  ExplanationContent,
  GlossaryTerm,
  RailCorridor,
  ShowcaseWork,
} from '../types';

export const CITIES: CityNode[] = [
  // Southern Origin Hubs
  {
    id: 'mississippi_delta',
    name: 'Mississippi Delta',
    shortName: 'Mississippi Delta',
    kind: 'origin',
    u: 0.59,
    v: 0.65,
    regionLabel: 'Southern Origin Hub',
    historicalNote:
      'Thousands of families boarded northbound Illinois Central trains from Delta depots seeking industrial jobs, voting rights, and better schools.',
  },
  {
    id: 'atlanta',
    name: 'Atlanta',
    shortName: 'Atlanta',
    kind: 'origin',
    u: 0.685,
    v: 0.635,
    regionLabel: 'Southern Origin Hub',
    historicalNote:
      'A major rail junction where Southern families connected to Atlantic Coast trains bound for Washington, Philadelphia, and Harlem.',
  },
  {
    id: 'new_orleans',
    name: 'New Orleans',
    shortName: 'New Orleans',
    kind: 'origin',
    u: 0.59,
    v: 0.745,
    regionLabel: 'Southern Origin Hub',
    historicalNote:
      'Birthplace of jazz; musicians and families traveled both north toward Detroit and west along the Southern Pacific toward Los Angeles.',
  },

  // Northern & Western Destination Cities
  {
    id: 'chicago',
    name: 'Chicago',
    shortName: 'Chicago',
    kind: 'destination',
    u: 0.615,
    v: 0.405,
    regionLabel: 'Midwest Destination',
    historicalNote:
      'Home to the Black Metropolis (Bronzeville) and the Chicago Defender, whose Pullman porter network carried job listings and letters across the South.',
    milestoneGoal: 80,
    baseTrainDemand: 2,
    baseInkDemand: 1,
    branchRewardText: '+1 Train Car capacity & unlocks Great Lakes Corridor',
    branchRewardType: 'train',
  },
  {
    id: 'harlem',
    name: 'Harlem / New York',
    shortName: 'Harlem, NY',
    kind: 'destination',
    u: 0.785,
    v: 0.415,
    regionLabel: 'East Coast Destination',
    historicalNote:
      'The vibrant heart of the Harlem Renaissance, where poets, novelists, jazz bands, and civic institutions reshaped American culture.',
    milestoneGoal: 85,
    baseTrainDemand: 2,
    baseInkDemand: 2,
    branchRewardText: '+1 Press Ink capacity & boosts Showcase Cultural Reach',
    branchRewardType: 'ink',
  },
  {
    id: 'detroit',
    name: 'Detroit',
    shortName: 'Detroit',
    kind: 'destination',
    u: 0.682,
    v: 0.388,
    regionLabel: 'Great Lakes Destination',
    historicalNote:
      'Booming auto factories drew skilled workers and families who built thriving neighborhoods, churches, and mutual-aid leagues.',
    milestoneGoal: 95,
    baseTrainDemand: 2,
    baseInkDemand: 1,
    branchRewardText: '+1 Train Car capacity & unlocks Western Corridor',
    branchRewardType: 'train',
  },
  {
    id: 'los_angeles',
    name: 'Los Angeles',
    shortName: 'Los Angeles',
    kind: 'destination',
    u: 0.22,
    v: 0.615,
    regionLabel: 'West Coast Destination',
    historicalNote:
      'During the Second Great Migration, Central Avenue became a West Coast beacon for jazz, Black-owned businesses, and journalism.',
    milestoneGoal: 100,
    baseTrainDemand: 3,
    baseInkDemand: 2,
    branchRewardText: '+1 Train Car & +1 Press Ink (Full National Network)',
    branchRewardType: 'both',
  },
];

export const RAIL_CORRIDORS: RailCorridor[] = [
  {
    id: 'illinois_central',
    name: 'Illinois Central Line',
    fromCityId: 'mississippi_delta',
    toCityId: 'chicago',
    curveOffsetU: -0.025,
    curveOffsetV: -0.01,
    unlockBranchesRequired: 0,
    historicalSummary:
      'The famed steel highway linking the Mississippi Delta directly to Chicago’s South Side.',
  },
  {
    id: 'atlantic_coast',
    name: 'Atlantic Coast Corridor',
    fromCityId: 'atlanta',
    toCityId: 'harlem',
    curveOffsetU: 0.04,
    curveOffsetV: 0.02,
    unlockBranchesRequired: 0,
    historicalSummary:
      'Carried families, scholars, and artists from Georgia and the Carolinas straight into Harlem.',
  },
  {
    id: 'great_lakes',
    name: 'Great Lakes Express',
    fromCityId: 'new_orleans',
    toCityId: 'detroit',
    curveOffsetU: 0.03,
    curveOffsetV: -0.02,
    unlockBranchesRequired: 1,
    unlockTurnFallback: 4,
    historicalSummary:
      'Connected Gulf Coast communities to Detroit’s booming factories and vibrant music halls.',
  },
  {
    id: 'southern_pacific',
    name: 'Southern Pacific Sunset',
    fromCityId: 'new_orleans',
    toCityId: 'los_angeles',
    curveOffsetU: -0.02,
    curveOffsetV: 0.08,
    unlockBranchesRequired: 2,
    unlockTurnFallback: 6,
    historicalSummary:
      'Opened the Western wave of the Great Migration, linking Louisiana and Texas to Los Angeles.',
  },
];

export const SHOWCASE_WORKS: ShowcaseWork[] = [
  {
    id: 'chicago_defender',
    title: 'The Chicago Defender',
    creator: 'Robert S. Abbott & Pullman Porters',
    category: 'Journalism',
    spritePath: 'assets/sprites/printing_press.png',
    description:
      'A national Black-owned newspaper that published rail schedules, job openings, and family notices—carried into Southern towns by Pullman sleeping-car porters.',
    realWorldConnection:
      'Shows how independent journalism acts as an information network connecting families across hundreds of miles.',
    requiredBranches: 0,
    inkCost: 1,
    reachBonus: 120,
    perkLabel: '+1 Press Ink capacity each turn',
    perkType: 'ink_cap',
  },
  {
    id: 'weary_blues',
    title: 'The Weary Blues',
    creator: 'Langston Hughes',
    category: 'Literature',
    spritePath: 'assets/sprites/harlem_lit.png',
    description:
      'Groundbreaking jazz-inflected poetry that celebrated everyday Black voices, resilience, and the rhythms of Lenox Avenue in Harlem.',
    realWorldConnection:
      'Connects written literature directly to spoken rhythm and community identity.',
    requiredBranches: 1,
    inkCost: 1,
    reachBonus: 160,
    perkLabel: '+25 Cultural Reach bonus every turn',
    perkType: 'reach_per_turn',
  },
  {
    id: 'harlem_jazz',
    title: 'Harlem Stride & Big Band Jazz',
    creator: 'Savoy Ballroom & Renaissance Ensembles',
    category: 'Music',
    spritePath: 'assets/sprites/harlem_jazz.png',
    description:
      'Musicians migrating from New Orleans and the Delta blended blues, ragtime, and brass improvisation into a sound heard around the world.',
    realWorldConnection:
      'Illustrates how migration mixes regional traditions to invent new cultural art forms.',
    requiredBranches: 1,
    inkCost: 2,
    reachBonus: 180,
    perkLabel: '+1 Train Car capacity each turn',
    perkType: 'train_cap',
  },
  {
    id: 'their_eyes',
    title: 'Their Eyes Were Watching God',
    creator: 'Zora Neale Hurston',
    category: 'Literature',
    spritePath: 'assets/sprites/harlem_lit.png',
    description:
      'An acclaimed novel and anthropological celebration of Southern folklore, dialect, and self-determination rooted in Hurston’s fieldwork.',
    realWorldConnection:
      'Demonstrates why preserving oral history and local dialects matters in historical archives.',
    requiredBranches: 2,
    inkCost: 2,
    reachBonus: 210,
    perkLabel: '+20% City Milestone progress on inked routes',
    perkType: 'morale_boost',
  },
  {
    id: 'crisis_opportunity',
    title: 'The Crisis & Opportunity',
    creator: 'Harlem Literary Magazines',
    category: 'Journalism',
    spritePath: 'assets/sprites/printing_press.png',
    description:
      'Civic magazines that hosted literary contests, published emerging Black poets and essayists, and documented civil rights milestones.',
    realWorldConnection:
      'Highlights how community-run publications mentor and launch new generations of creators.',
    requiredBranches: 2,
    inkCost: 1,
    reachBonus: 190,
    perkLabel: '+1 Press Ink capacity each turn',
    perkType: 'ink_cap',
  },
  {
    id: 'migration_series',
    title: 'Great Migration Visual Chronicles',
    creator: 'Harlem Studio Storytellers',
    category: 'Visual Art',
    spritePath: 'assets/sprites/city_hub_north.png',
    description:
      'Bold narrative panel paintings capturing crowded train stations, northern factories, schoolrooms, and the determination of six million travelers.',
    realWorldConnection:
      'Shows how visual storytelling helps students and families understand complex history at a glance.',
    requiredBranches: 3,
    inkCost: 2,
    reachBonus: 260,
    perkLabel: '+35 Cultural Reach bonus every turn',
    perkType: 'reach_per_turn',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'great_migration',
    term: 'Great Migration',
    definition:
      'The movement of about six million Black Americans from the rural Southern United States to Northern, Midwestern, and Western cities between 1916 and 1970.',
    realWorldContext:
      'Families moved to escape Jim Crow segregation, seek better-paying jobs, and gain educational and voting opportunities.',
  },
  {
    id: 'rail_corridor',
    term: 'Rail Corridor',
    definition:
      'A main train route connecting Southern departure towns to specific Northern or Western cities.',
    realWorldContext:
      'Because rail lines ran straight north or west, people from Mississippi often settled in Chicago, while people from Georgia often moved to Harlem.',
  },
  {
    id: 'dispatch',
    term: 'Printing Press Dispatch',
    definition:
      'A newspaper edition or bulletin printed and sent along rail lines to share job openings, housing advice, and family news.',
    realWorldContext:
      'Papers like the Chicago Defender helped families coordinate travel and stay connected across regions.',
  },
  {
    id: 'mutual_aid',
    term: 'Mutual Aid',
    definition:
      'Neighbors and local community groups—such as churches, fraternal lodges, and aid leagues—pooling money, food, and housing to help newcomers.',
    realWorldContext:
      'In this game, when you cannot send enough trains or ink to a city, local Mutual-Aid groups step in to cover part of the shortfall!',
  },
  {
    id: 'city_branch',
    term: 'City Branch',
    definition:
      'A permanent community hub established in a destination city once enough families and dispatches arrive.',
    realWorldContext:
      'Established branches expand your network by adding extra Train Cars or Printing Press Ink and unlocking new corridors.',
  },
  {
    id: 'harlem_renaissance',
    term: 'Harlem Renaissance',
    definition:
      'A 1920s–1930s cultural flowering centered in Harlem, New York, featuring extraordinary achievements in poetry, novels, jazz music, visual art, and theater.',
    realWorldContext:
      'Writers like Langston Hughes and Zora Neale Hurston and pioneering jazz musicians reshaped American culture forever.',
  },
  {
    id: 'pullman_porters',
    term: 'Pullman Porters',
    definition:
      'Black railroad attendants who worked on luxury sleeper trains and became trusted messengers carrying newspapers, letters, and travel advice.',
    realWorldContext:
      'They later formed the Brotherhood of Sleeping Car Porters, one of the most influential Black labor unions in U.S. history.',
  },
  {
    id: 'cultural_reach',
    term: 'Cultural Reach',
    definition:
      'Your archive score measuring how widely families, journalism, literature, and music are connected across the nation.',
    realWorldContext:
      'Dispatching trains, establishing City Branches, and curating Harlem Renaissance Showcase works all increase Cultural Reach.',
  },
];

export const EXPLANATIONS: Record<string, ExplanationContent> = {
  mutual_aid: {
    id: 'mutual_aid',
    title: 'Mutual-Aid Network Activated!',
    bodyHtml: `
      <p>One of your active destination cities did not receive its full share of Train Cars or Printing Press Ink this turn—creating a temporary <strong>shortfall</strong>.</p>
      <p>Just like in history, local <span class="vocab-term" data-term="mutual_aid">Mutual Aid</span> groups—community churches, lodges, and welcome leagues—stepped in to cover part of the gap with temporary housing, hot meals, and job referrals!</p>
      <p style="font-size:13.5px; color:#3A4A63;"><em>Tip:</em> Mutual Aid keeps communities moving forward, but allocating full Train Cars and Ink reaches City Branches much faster.</p>
    `,
  },
  city_branch: {
    id: 'city_branch',
    title: 'New City Branch Established!',
    bodyHtml: `
      <p>Congratulations! By connecting enough families and dispatches, you established a permanent <span class="vocab-term" data-term="city_branch">City Branch</span>.</p>
      <p>In real life, newcomers turned arrival neighborhoods into thriving cultural and civic centers—which in turn helped relatives and friends make the journey next.</p>
      <p><strong>Network Reward:</strong> Your permanent Train Car or Printing Press Ink capacity has increased, and new <span class="vocab-term" data-term="harlem_renaissance">Harlem Renaissance</span> works or rail corridors may now be unlocked!</p>
    `,
  },
  harlem_showcase: {
    id: 'harlem_showcase',
    title: 'Harlem Renaissance Showcase',
    bodyHtml: `
      <p>Welcome to the <span class="vocab-term" data-term="harlem_renaissance">Harlem Renaissance</span> Studio! As families arrived in Northern and Western cities, writers, journalists, and jazz musicians sparked an unforgettable cultural renaissance.</p>
      <p>Spend spare <strong>Printing Press Ink</strong> here to curate landmark works by Langston Hughes, Zora Neale Hurston, Harlem jazz ensembles, and Black newspapers like the <em>Chicago Defender</em>.</p>
      <p>Every curated work earns a major <span class="vocab-term" data-term="cultural_reach">Cultural Reach</span> bonus and grants a permanent upgrade to your atlas network!</p>
    `,
  },
};

export function getCityById(id: string): CityNode {
  const found = CITIES.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Unknown city id: ${id}`);
  }
  return found;
}

export function getCorridorById(id: string): RailCorridor {
  const found = RAIL_CORRIDORS.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Unknown corridor id: ${id}`);
  }
  return found;
}
