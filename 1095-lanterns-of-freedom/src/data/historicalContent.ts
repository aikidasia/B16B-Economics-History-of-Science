import { GlossaryEntry, PrimaryQuote, SystemExplanation } from '../types';

export const PRIMARY_QUOTES: Record<string, PrimaryQuote> = {
  tubman_north_star: {
    id: 'tubman_north_star',
    speaker: 'Harriet Tubman (Historical Record)',
    publication: 'Underground Railroad Testimony',
    year: '1850s',
    quote:
      'I never ran my train off the track, and I never lost a passenger.',
    meaning:
      'Harriet Tubman used railroad code words to describe her work as a Conductor. She returned to Maryland about 13 times, guiding roughly 70 people to freedom through careful planning, local intelligence, and unshakable courage.',
    workflow:
      'Real-world Underground Railroad stations were decentralized: each safe-house agent knew only the next nearby stop so that if one route was compromised, the rest of the network stayed safe.',
  },
  douglass_north_star_motto: {
    id: 'douglass_north_star_motto',
    speaker: 'Frederick Douglass',
    publication: 'The North Star (Rochester, NY — Masthead Motto)',
    year: '1847',
    quote:
      'Right is of no Sex — Truth is of no Color — God is the Father of us all, and we are all brethren.',
    meaning:
      'Douglass founded The North Star to prove that formerly enslaved people could speak and publish for themselves. His motto declared that equal justice and human rights belong to everyone.',
    workflow:
      'Abolitionist newspapers were funded by community subscriptions, speaking tours, and local anti-slavery societies. Print shops also served as information hubs and quiet shelters along northern routes.',
  },
  douglass_first_issue: {
    id: 'douglass_first_issue',
    speaker: 'Frederick Douglass',
    publication: 'The North Star, Inaugural Editorial',
    year: 'December 3, 1847',
    quote:
      'It has long been our anxious wish to see, in this slave-holding, slave-trading, and Negro-hating land, a printing-press and paper, permanently established, under the complete control and direction of the immediate victims of slavery and oppression.',
    meaning:
      'Controlling a printing press meant controlling the story. Douglass argued that people who had lived through slavery must lead the public conversation to abolish it.',
    workflow:
      'Printers hand-set lead type letter by letter, inked broadsheets on wooden or iron presses, and mailed bundles across state lines to spark debates in churches, town halls, and classrooms.',
  },
  truth_akron_1851: {
    id: 'truth_akron_1851',
    speaker: 'Sojourner Truth',
    publication: 'Address to the Women’s Rights Convention (Akron, Ohio)',
    year: '1851',
    quote:
      'I am a woman’s rights. I have as much muscle as any man, and can do as much work as any man... I can’t read, but I can hear. I have heard the bible and have learned that Eve caused man to sin. Well, if woman upset the world, do give her a chance to set it right side up again.',
    meaning:
      'Recorded by journalist Marius Robinson in the Anti-Slavery Bugle in 1851, Sojourner Truth used sharp wit and lived experience to link the fight against slavery with equal rights for women.',
    workflow:
      'Abolitionist speakers traveled town to town while abolitionist newspapers printed transcripts of their speeches, carrying one voice from a single hall to thousands of readers nationwide.',
  },
  douglass_demand_1857: {
    id: 'douglass_demand_1857',
    speaker: 'Frederick Douglass',
    publication: 'West India Emancipation Speech (Canandaigua, NY)',
    year: 'August 3, 1857',
    quote:
      'If there is no struggle, there is no progress... Power concedes nothing without a demand. It never did and it never will.',
    meaning:
      'Lasting justice does not happen by accident. Douglass reminded citizens that peaceful organizing, moral courage, and persistent public advocacy are what move society forward.',
    workflow:
      'Abolitionist networks paired direct action (guiding freedom seekers to safety) with civic action (petitions, newspapers, and speeches) to change laws and public conscience.',
  },
  north_star_freedom: {
    id: 'north_star_freedom',
    speaker: 'Frederick Douglass',
    publication: 'Narrative of the Life of Frederick Douglass',
    year: '1845',
    quote:
      'Knowledge makes a man unfit to be a slave.',
    meaning:
      'Learning to read, write, and share true information empowers people to challenge unfair systems. Literacy and independent journalism were essential tools of freedom.',
    workflow:
      'Across northern border towns, abolitionist print shops, vigilance committees, and station masters coordinated letters, coded notices, and travel passes to help newcomers build free lives.',
  },
};

export const SYSTEM_EXPLANATIONS: Record<string, SystemExplanation> = {
  safehouse: {
    id: 'safehouse',
    tag: 'New Concept · Safe-House Station',
    title: 'Safe-House Stations & Checkpoints',
    body: 'A Safe-House ("Station") is a friendly home or barn where freedom seekers can rest safely. Stepping near a glowing Safe-House saves your checkpoint, restores your Resolve lanterns, and often unlocks a Primary-Quote Card.',
    history:
      'On the Underground Railroad, homeowners who offered shelter were called "Station Masters." They hung a lit lantern on a porch post or placed a subtle signal in a window to show the house was safe to approach.',
  },
  sightlines: {
    id: 'sightlines',
    tag: 'New Concept · Patrol Sightlines',
    title: 'Shadows, Sightlines & Heartbeat Cues',
    body: 'Watchful patrols sweep the roads with hooded torches shown as faint chalk-mark sightlines. Step inside dark pine groves to enter Shadow Cover — while hidden in shadows, patrols cannot spot you unless they walk right beside you. Listen for the heartbeat pulse when a patrol draws close!',
    history:
      'Freedom seekers traveled mostly at night, following the North Star (Polaris) and hiding in wooded thickets, swamps, and barns during daylight to avoid slave catchers and armed patrols.',
  },
  printshop: {
    id: 'printshop',
    tag: 'New Concept · Abolitionist Press',
    title: 'Print-Shop Nodes & Primary Quotes',
    body: 'Brick Print-Shop nodes are hubs of the Abolitionist Press. Visiting a Print-Shop collects primary-source speeches and newspaper excerpts from Frederick Douglass and Sojourner Truth for your Historical Archive.',
    history:
      'Newspapers like Frederick Douglass’s The North Star (founded in Rochester, NY in 1847) and the Anti-Slavery Bugle exposed the injustice of slavery and rallied everyday citizens to support the movement.',
  },
  lantern_signal: {
    id: 'lantern_signal',
    tag: 'Logistics Kit · Tool 1',
    title: 'Brass Lantern Signal',
    body: 'Press [1] or tap the Lantern button to switch between Dim (stealthy) and Bright Signal mode. Standing near a River Signal Post with a Bright Lantern signals the Station Agent across the water to launch the ferry bridge! Dim your lantern again near patrols so they do not spot you from farther away.',
    history:
      'Conductors used lantern flashes, bird calls, and coded songs to signal safely across rivers and fields in the dark without shouting.',
  },
  coded_map: {
    id: 'coded_map',
    tag: 'Logistics Kit · Tool 2',
    title: 'Coded Route Map',
    body: 'Press [2] or tap the Coded Map button to reveal dotted starlight routes to every Safe-House, Print-Shop, and patrol path across the whole chapter for 8 seconds. Pick up Supply Caches along the trail to replenish your maps.',
    history:
      'Because written maps could endanger station masters if captured, networks relied on memorized geography, star charts, river bends, and coded verbal directions shared from station to station.',
  },
  travel_pass: {
    id: 'travel_pass',
    tag: 'Logistics Kit · Tool 3',
    title: 'Forged Travel Pass',
    body: 'Press [3] or tap the Travel Pass button before approaching a guarded Bridge Checkpoint. For 6.5 seconds, your verified travel papers let you pass straight through the checkpoint gate safely while lowering patrol suspicion.',
    history:
      'Enslaved travelers were required by law to carry written passes. Abolitionist allies and skilled writers—including Frederick Douglass in his own 1838 escape using borrowed sailor papers—crafted travel documents to pass inspections.',
  },
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Underground Railroad',
    definition:
      'Not an actual train, but a secret, decentralized network of routes, safe houses, and brave helpers who guided enslaved people toward freedom in the northern United States and Canada.',
  },
  {
    term: 'Conductor',
    definition:
      'A guide—such as Harriet Tubman—who led freedom seekers along hidden trails from one safe house to the next.',
  },
  {
    term: 'Station & Station Master',
    definition:
      'A "Station" was a safe house, barn, church, or print shop offering shelter and food. The "Station Master" was the person who kept it safe.',
  },
  {
    term: 'Abolitionist',
    definition:
      'A person who worked to end ("abolish") slavery completely through organizing, writing, speaking, and direct aid.',
  },
  {
    term: 'The North Star (Newspaper)',
    definition:
      'An influential anti-slavery newspaper founded by Frederick Douglass in Rochester, New York in 1847, named after the star freedom seekers followed north.',
  },
  {
    term: 'Broadsheet',
    definition:
      'A large single sheet of newspaper printed on a press and distributed widely to share news, speeches, and persuasive essays.',
  },
  {
    term: 'Sightline & Shadow Cover',
    definition:
      'A sightline is the path a patrol guard can see ahead of them. Shadow cover (like dense pine trees) blocks their view so you can wait safely until they pass.',
  },
  {
    term: 'Forged Travel Pass',
    definition:
      'Written permission papers used in the 1800s at road and river checkpoints. Abolitionist allies sometimes created passes to help freedom seekers cross guarded borders.',
  },
];
