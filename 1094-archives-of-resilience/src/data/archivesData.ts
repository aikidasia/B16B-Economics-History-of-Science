import type {
  HistoricalNode,
  NodeId,
  RouteConnection,
  TutorialStep,
  VocabTerm,
  WizardGuide,
  WizardId,
} from '../types';

export const VOCAB_GLOSSARY: Record<string, VocabTerm> = {
  hydrological: {
    id: 'hydrological',
    term: 'Hydrological',
    definition:
      'Relating to the movement, timing, and careful engineering of water—such as using river tides, canals, and gates to irrigate crops.',
    realWorldLink:
      'Modern civil engineers still use tidal gates and wetland hydrology to protect coastal cities and farms.',
  },
  trunk_gate: {
    id: 'trunk_gate',
    term: 'Trunk Gate (Sluice)',
    definition:
      'A hollow-log water gate built into an earthen dike with hanging doors on each end. Farmers raised or lowered it to let freshwater river tides flood or drain rice fields.',
    realWorldLink:
      'Designed in West Africa centuries ago, wooden trunk gates became the backbone of Carolina Lowcountry agriculture.',
  },
  embankment: {
    id: 'embankment',
    term: 'Embankment / Dike',
    definition:
      'A sturdy raised wall of packed clay and earth built along rivers and marshes to hold back saltwater and divide wetlands into manageable growing fields.',
    realWorldLink:
      'Many historic Lowcountry embankments built by enslaved engineers are still visible in South Carolina and Georgia wildlife refuges today.',
  },
  mutual_aid: {
    id: 'mutual_aid',
    term: 'Mutual Aid',
    definition:
      'People voluntarily sharing food, shelter, knowledge, and protection with one another so the whole community can survive and thrive together.',
    realWorldLink:
      'From shipmate bonds to vigilance committees, mutual aid laid the foundation for neighborhood cooperatives and community support networks today.',
  },
  primary_source: {
    id: 'primary_source',
    term: 'Primary Source',
    definition:
      'An original record created during the historical period being studied—such as a ledger, map, letter, woven basket, or eyewitness testimony.',
    realWorldLink:
      'Museum curators and historians examine primary sources closely before writing exhibition plaques so stories stay grounded in evidence.',
  },
  gullah_geechee: {
    id: 'gullah_geechee',
    term: 'Gullah Geechee',
    definition:
      'A vibrant African American culture and Creole language developed by enslaved West and Central Africans and their descendants along the Sea Islands of South Carolina, Georgia, North Carolina, and Florida.',
    realWorldLink:
      'The Gullah Geechee Cultural Heritage Corridor is a federally recognized National Heritage Area preserving living traditions, foodways, and art.',
  },
  fanner_basket: {
    id: 'fanner_basket',
    term: 'Fanner Basket',
    definition:
      'A wide, flat coiled sweetgrass basket used to toss threshed rice into the breeze so the light husks blow away while the heavy grain falls back in.',
    realWorldLink:
      'Descended from West African shukublay baskets, Lowcountry sweetgrass basketry is passed down across generations and exhibited in museums worldwide.',
  },
  maroon: {
    id: 'maroon',
    term: 'Maroon Community',
    definition:
      'A self-liberated community formed by people who escaped enslavement and built independent settlements in wetlands, swamps, mountains, or forests.',
    realWorldLink:
      'Archaeologists studying the Great Dismal Swamp have uncovered tools, ceramics, and timber cabins showing decades of organized Maroon life.',
  },
  self_liberation: {
    id: 'self_liberation',
    term: 'Self-Liberation',
    definition:
      'Taking direct, courageous action to claim one’s own freedom—whether by escaping to Maroon sanctuaries, navigating secret routes, or organizing collective resistance.',
    realWorldLink:
      'Historians use "self-liberation" to highlight the agency, planning, and leadership of people who freed themselves.',
  },
  archival_ledger: {
    id: 'archival_ledger',
    term: 'Archival Ledger',
    definition:
      'A bound record book used to track accounts, journeys, supplies, or passengers. In abolitionist networks, ledgers often used coded merchant terms to keep travelers safe.',
    realWorldLink:
      'Archivists preserve fragile ledgers in climate-controlled vaults and transcribe them so families and students can research history.',
  },
  oral_tradition: {
    id: 'oral_tradition',
    term: 'Oral Tradition',
    definition:
      'History, songs, proverbs, and practical knowledge preserved and passed from generation to generation through spoken stories, music, and craft.',
    realWorldLink:
      'When written records were denied or destroyed, oral tradition preserved family lineages, work songs, and cultural memory.',
  },
  vigilance_committee: {
    id: 'vigilance_committee',
    term: 'Vigilance Committee',
    definition:
      'An organized local network of Black and allied abolitionists who funded safe houses, provided clothing and legal aid, and guarded freedom seekers traveling north.',
    realWorldLink:
      'Vigilance committees kept careful financial records and coordinated across cities like Philadelphia, Boston, and New York.',
  },
};

export const HISTORICAL_NODES: HistoricalNode[] = [
  {
    id: 'west_africa_rice',
    title: 'West African Rice Coast',
    shortTitle: 'West African\nRice Coast',
    era: 'era1',
    eraLabel: 'Era I · Origins & Crossing',
    years: 'c. 1500s–1700s',
    region: 'Senegambia to Sierra Leone',
    spriteKey: 'node_west_africa',
    spritePath: 'assets/sprites/node_west_africa.png',
    nx: 0.83,
    ny: 0.64,
    catalogNumber: 'ARC-1680-WA',
    primarySourceQuote:
      '“Along the tidal estuaries, villagers construct earthen bunds and hollowed wooden sluices that admit fresh river water at high tide and release brackish water with remarkable precision.”',
    primarySourceCitation: 'Coastal Agricultural Survey, Senegambia Estuary Archive (Composite Primary Observation)',
    contextParagraphs: [
      'Long before the Transatlantic slave trade began, communities along the West African Rice Coast domesticated African rice (Oryza glaberrima) and perfected [[hydrological|hydrological]] wetland farming across mangrove estuaries and river floodplains.',
      'Farmers engineered clay [[embankment|embankments]] to hold back salty ocean water and carved wooden [[trunk_gate|trunk gates]] to control freshwater tides. When European planters later targeted this exact region for enslaved labor, they sought not just physical work, but centuries of specialized agricultural science.',
    ],
    featuredVocabIds: ['hydrological', 'embankment', 'trunk_gate', 'primary_source'],
    puzzleType: 'field_notes',
    puzzleTitle: 'Primary Source Field Notes: Match the Innovation',
    puzzleInstructions:
      'Review the archival field notes below and identify the agricultural purpose of each West African engineering practice.',
    questions: [
      {
        id: 'wa_q1',
        prompt: '1. Packed clay embankments (bunds) built along coastal mangrove rivers:',
        choices: [
          { id: 'salt', label: 'Block saltwater tides & enclose fertile fields' },
          { id: 'shade', label: 'Provide shade for livestock herds' },
          { id: 'roads', label: 'Serve only as stone trade highways' },
        ],
        correctChoiceId: 'salt',
        explanation:
          'Correct! Clay embankments kept salty ocean water out while trapping rain and freshwater river silt inside the rice paddies.',
      },
      {
        id: 'wa_q2',
        prompt: '2. Hollowed-out palm or timber sluice pipes set through the earthen wall:',
        choices: [
          { id: 'music', label: 'Amplify drum signals across villages' },
          { id: 'water', label: 'Regulate exact water depth as tides rise and fall' },
          { id: 'grain', label: 'Store harvested grain underground' },
        ],
        correctChoiceId: 'water',
        explanation:
          'Well reasoned! Wooden sluice pipes allowed farmers to flood fields to suppress weeds and drain them cleanly before harvest.',
      },
      {
        id: 'wa_q3',
        prompt: '3. Selecting diverse rice seed varieties for upland hills and lowland swamps:',
        choices: [
          { id: 'resilience', label: 'Protect harvests against drought and flooding' },
          { id: 'dye', label: 'Produce blue indigo pigment from rice stalks' },
          { id: 'single', label: 'Restrict farming to one season every five years' },
        ],
        correctChoiceId: 'resilience',
        explanation:
          'Preserved! Planting multiple adapted rice varieties created food security across changing rainfall patterns.',
      },
    ],
    unlocks: ['middle_passage', 'carolina_rice'],
    preservationNote:
      'Documented indigenous West African wetland agronomy and tidal engineering traditions that later transformed Atlantic agriculture.',
    realWorldConnection:
      'Historians cross-check botanical records, linguistic terms, and colonial advertisements to prove how African knowledge shaped American farming.',
  },
  {
    id: 'middle_passage',
    title: 'Middle Passage Survival & Mutual Aid',
    shortTitle: 'Middle Passage\nMutual Aid',
    era: 'era1',
    eraLabel: 'Era I · Origins & Crossing',
    years: '1600s–1807',
    region: 'Atlantic Crossing',
    spriteKey: 'node_compass',
    spritePath: 'assets/sprites/node_compass.png',
    nx: 0.56,
    ny: 0.48,
    catalogNumber: 'ARC-1739-MP',
    primarySourceQuote:
      '“Those who survived the crossing called one another shipmate—a bond held as sacred as kinship—sharing whispered songs, remembered names, and grains braided into hair for the unknown shore.”',
    primarySourceCitation: 'Atlantic Maritime Oral & Archival Testimony Collection',
    contextParagraphs: [
      'The Transatlantic system reduced human lives to ledger entries and brutal maritime economics. Yet even inside the darkest passages of history, enslaved Africans forged extraordinary networks of [[mutual_aid|mutual aid]] and cultural survival.',
      'Across different West and Central African languages, captives created new kinship bonds—known in various ports as shipmates or malungo—and carried memory through [[oral_tradition|oral tradition]], polyrhythmic cadence, and heirloom seeds concealed for planting upon arrival.',
    ],
    featuredVocabIds: ['mutual_aid', 'oral_tradition', 'primary_source'],
    puzzleType: 'witness_ledger',
    puzzleTitle: 'Archival Witness Classification',
    puzzleInstructions:
      'Examine each preserved testimony and classify the form of resilience it records for the museum catalog.',
    questions: [
      {
        id: 'mp_q1',
        prompt: '1. Captives from different regions pledging lifelong “shipmate” kinship to care for one another’s children:',
        choices: [
          { id: 'kinship', label: 'Chosen Kinship & Mutual-Aid Network' },
          { id: 'trade', label: 'Mercantile Shipping Contract' },
          { id: 'tax', label: 'Port Customs Tariff' },
        ],
        correctChoiceId: 'kinship',
        explanation:
          'Correct. Shipmate bonds created durable families and mutual-aid communities across plantations and ports.',
      },
      {
        id: 'mp_q2',
        prompt: '2. Braiding rice, okra, and sesame seeds into hair before forced embarkation:',
        choices: [
          { id: 'decoration', label: 'Purely ceremonial shipboard attire' },
          { id: 'agri', label: 'Botanical Preservation & Food Sovereignty' },
          { id: 'currency', label: 'Coinage minted by shipping companies' },
        ],
        correctChoiceId: 'agri',
        explanation:
          'Accurate! Oral histories across the Americas preserve accounts of women braiding seeds into hair to carry nourishment and ancestral crops.',
      },
      {
        id: 'mp_q3',
        prompt: '3. Preserving call-and-response melodies and shared proverbs across language barriers:',
        choices: [
          { id: 'culture', label: 'Cultural Memory & Communal Solidarity' },
          { id: 'census', label: 'Colonial Census Accounting' },
          { id: 'navigation', label: 'European Compass Calibration' },
        ],
        correctChoiceId: 'culture',
        explanation:
          'Preserved! Shared rhythms and call-and-response forms became a bridge across languages and a cornerstone of Black American music.',
      },
    ],
    unlocks: ['gullah_geechee', 'maroon_communities'],
    preservationNote:
      'Cataloged how shipmate kinship, botanical memory, and oral tradition sustained human dignity across the Atlantic crossing.',
    realWorldConnection:
      'Curators pair cold shipping ledgers with oral histories and descendant testimony so exhibitions honor human lives rather than only numbers.',
  },
  {
    id: 'carolina_rice',
    title: 'Carolina Lowcountry Hydrological Rice Cultivation',
    shortTitle: 'Carolina\nRice Hydrology',
    era: 'era2',
    eraLabel: 'Era II · Lowcountry Genius & Sanctuary',
    years: '1700s–1830s',
    region: 'South Carolina & Georgia Lowcountry',
    spriteKey: 'node_rice',
    spritePath: 'assets/sprites/node_rice.png',
    nx: 0.14,
    ny: 0.68,
    catalogNumber: 'ARC-1765-LC',
    primarySourceQuote:
      '“By opening the wooden trunk at the turn of the freshwater tide, the field is bathed to the exact inch; at ebb tide the hinged gate closes itself against the returning salt.”',
    primarySourceCitation: 'Lowcountry Tidal Plantation Engineering Memorandum, c. 1780s',
    contextParagraphs: [
      'In the coastal rivers of South Carolina and Georgia, enslaved West African engineers transformed tangled cypress swamps into one of the most profitable agricultural economies in North America through [[hydrological|hydrological]] mastery.',
      'Using river tides that push lighter freshwater upstream above heavier ocean saltwater, engineers built miles of [[embankment|embankments]], canals, and automatic [[trunk_gate|trunk gates]]. This African-origin water system generated vast regional wealth while also shaping the task-labor system that gave Lowcountry communities space to sustain cultural traditions.',
    ],
    featuredVocabIds: ['hydrological', 'trunk_gate', 'embankment'],
    puzzleType: 'hydrological',
    puzzleTitle: 'Hydrological Rice-Farming Diagram',
    puzzleInstructions:
      'Inspect the tidal cross-section diagram below and calibrate all 4 stages of the West African-engineered Lowcountry rice water system.',
    questions: [
      {
        id: 'cr_q1',
        prompt: 'Stage 1 · Outer River Wall: What stops salty ocean surges from ruining the rice field?',
        choices: [
          { id: 'dike', label: 'Packed Clay Embankment (Dike)' },
          { id: 'fence', label: 'Open Wooden Picket Fence' },
          { id: 'sail', label: 'Canvas Windbreak Sail' },
        ],
        correctChoiceId: 'dike',
        explanation:
          'Stage 1 locked! The packed clay embankment shields the low-lying rice field from brackish saltwater.',
      },
      {
        id: 'cr_q2',
        prompt: 'Stage 2 · High Freshwater Tide: How do engineers admit river water into the paddy without breaking the bank?',
        choices: [
          { id: 'buckets', label: 'Hand-carrying water across the entire marsh' },
          { id: 'trunk', label: 'Lift the River-Side Hollow-Log Trunk Gate' },
          { id: 'cut', label: 'Dig away the outer clay embankment' },
        ],
        correctChoiceId: 'trunk',
        explanation:
          'Stage 2 active! Raising the wooden trunk gate lets rising freshwater glide cleanly into the canals.',
      },
      {
        id: 'cr_q3',
        prompt: 'Stage 3 · Weed Control & Nourishment: Why is the field flooded to a shallow depth after seedlings sprout?',
        choices: [
          { id: 'weeds', label: 'Drowns dry-land weeds while aquatic rice thrives' },
          { id: 'freeze', label: 'Freezes the soil solid in summer' },
          { id: 'salt', label: 'Adds ocean salt to cure the grain early' },
        ],
        correctChoiceId: 'weeds',
        explanation:
          'Stage 3 calibrated! Controlled flooding suppresses competing weeds and deposits nutrient-rich river silt.',
      },
      {
        id: 'cr_q4',
        prompt: 'Stage 4 · Low Tide Drainage: How is the field dried out just before harvest?',
        choices: [
          { id: 'drain', label: 'Open the Field-Side Gate at Low Tide to Drain' },
          { id: 'pump', label: 'Wait six months for evaporation alone' },
          { id: 'dam', label: 'Seal both gates permanently shut' },
        ],
        correctChoiceId: 'drain',
        explanation:
          'Hydrological system complete! Opening the inner gate at low tide drains the field smoothly by gravity alone.',
      },
    ],
    unlocks: ['gullah_geechee'],
    preservationNote:
      'Reconstructed the 4-stage tidal trunk-gate hydrology pioneered by enslaved West African engineers in the Carolina Lowcountry.',
    realWorldConnection:
      'Museum educators use interactive flow diagrams like this to show students that enslaved workers were skilled engineers and scientists.',
  },
  {
    id: 'gullah_geechee',
    title: 'Gullah Geechee Language, Music & Craft',
    shortTitle: 'Gullah Geechee\nCraft & Voice',
    era: 'era2',
    eraLabel: 'Era II · Lowcountry Genius & Sanctuary',
    years: '1700s–Present',
    region: 'Sea Islands Cultural Corridor',
    spriteKey: 'node_basket',
    spritePath: 'assets/sprites/node_basket.png',
    nx: 0.33,
    ny: 0.77,
    catalogNumber: 'ARC-1812-GG',
    primarySourceQuote:
      '“Coiled tight from marsh sweetgrass, palmetto, and pine needle, the wide fanner basket carries both the grain of the harvest and the rhythm of our ancestors’ hands.”',
    primarySourceCitation: 'Sea Islands Living Heritage Oral Archive',
    contextParagraphs: [
      'On the coastal Sea Islands stretching from North Carolina to Florida, [[gullah_geechee|Gullah Geechee]] communities preserved an extraordinary tapestry of West and Central African heritage—blending languages into a rich Creole tongue, sustaining ring-shout spirituals, and mastering indigo dyeing and sweetgrass basketry.',
      'Artisans coiled marsh sweetgrass into wide [[fanner_basket|fanner baskets]] directly descended from West African shukublay baskets, while [[oral_tradition|oral tradition]] and praise-house music nurtured collective strength across generations.',
    ],
    featuredVocabIds: ['gullah_geechee', 'fanner_basket', 'oral_tradition'],
    puzzleType: 'cultural_match',
    puzzleTitle: 'Cultural Continuity Archive: Link Craft to Heritage',
    puzzleInstructions:
      'Connect each Gullah Geechee artifact or practice to its historical role in community life and cultural preservation.',
    questions: [
      {
        id: 'gg_q1',
        prompt: '1. Wide coiled sweetgrass fanner basket:',
        choices: [
          { id: 'winnow', label: 'Winnowing rice husks in the coastal breeze' },
          { id: 'anchor', label: 'Weighing down iron ship anchors' },
          { id: 'roof', label: 'Thatching lighthouse domes' },
        ],
        correctChoiceId: 'winnow',
        explanation:
          'Correct! Tossing rice in a flat fanner basket separated chaff from grain and remains an iconic living art form.',
      },
      {
        id: 'gg_q2',
        prompt: '2. The Ring Shout (counter-clockwise sacred circle with handclaps and stick rhythms):',
        choices: [
          { id: 'dance', label: 'Preserved African polyrhythm & communal worship' },
          { id: 'auction', label: 'A colonial harbor bell schedule' },
          { id: 'map', label: 'A surveying tool for timber roads' },
        ],
        correctChoiceId: 'dance',
        explanation:
          'Preserved! The Ring Shout maintained ancestral rhythm and spiritual unity, influencing gospel, jazz, and blues.',
      },
      {
        id: 'gg_q3',
        prompt: '3. Gullah Creole grammar and vocabulary (blending West African syntax with English):',
        choices: [
          { id: 'lang', label: 'Unified people from diverse African nations into one voice' },
          { id: 'code', label: 'Written only by European governors' },
          { id: 'extinct', label: 'Disappeared completely before 1750' },
        ],
        correctChoiceId: 'lang',
        explanation:
          'Well documented! Gullah Geechee remains a proud living language and cultural identity today.',
      },
    ],
    unlocks: ['underground_ledger'],
    preservationNote:
      'Preserved primary connections between West African craft lineages and living Gullah Geechee language, music, and sweetgrass artistry.',
    realWorldConnection:
      'Living-history museums collaborate directly with Gullah Geechee tradition-bearers so communities tell their own stories.',
  },
  {
    id: 'maroon_communities',
    title: 'Self-Liberated Maroon Communities',
    shortTitle: 'Maroon\nSanctuaries',
    era: 'era2',
    eraLabel: 'Era II · Lowcountry Genius & Sanctuary',
    years: '1600s–1860s',
    region: 'Great Dismal Swamp & Coastal Wetlands',
    spriteKey: 'node_maroon',
    spritePath: 'assets/sprites/node_maroon.png',
    nx: 0.21,
    ny: 0.49,
    catalogNumber: 'ARC-1824-MR',
    primarySourceQuote:
      '“Deep within the cypress hammocks where no patrol horse can pass, families raise cabins on high peat islands, tend hidden gardens, and live by their own counsel.”',
    primarySourceCitation: 'Great Dismal Swamp Historical & Archaeological Field Report',
    contextParagraphs: [
      'Across the Americas—and deep inside North America’s Great Dismal Swamp along the Virginia–North Carolina border—self-liberated people established [[maroon|Maroon communities]] that endured for generations.',
      'Through deep ecological knowledge and [[self_liberation|self-liberation]], Maroon residents transformed landscapes outsiders feared into autonomous sanctuaries. They built elevated timber shelters, carved cypress shingles for discreet trade, and shared [[mutual_aid|mutual aid]] with nearby enslaved communities and freedom seekers.',
    ],
    featuredVocabIds: ['maroon', 'self_liberation', 'mutual_aid'],
    puzzleType: 'sanctuary_survey',
    puzzleTitle: 'Sanctuary Geography Survey',
    puzzleInstructions:
      'Survey 3 archaeological features of a Great Dismal Swamp Maroon settlement to document how geography enabled self-determination.',
    questions: [
      {
        id: 'mr_q1',
        prompt: '1. Elevated dry "mesic" islands deep inside dense cypress wetlands:',
        choices: [
          { id: 'defense', label: 'Natural defense against patrols & dry ground for cabins' },
          { id: 'port', label: 'Deep-water docks for ocean warships' },
          { id: 'mine', label: 'Open-pit marble quarries' },
        ],
        correctChoiceId: 'defense',
        explanation:
          'Correct! Archaeologists found post-holes and hearth sites on remote high-ground islands inaccessible to mounted patrols.',
      },
      {
        id: 'mr_q2',
        prompt: '2. Hand-split cypress shingles and medicinal herbs traded quietly at swamp edges:',
        choices: [
          { id: 'economy', label: 'Sustained an independent cooperative economy for tools & salt' },
          { id: 'tax', label: 'Paid royal duties to European crowns' },
          { id: 'waste', label: 'Discarded as unusable brush' },
        ],
        correctChoiceId: 'economy',
        explanation:
          'Accurate! Maroon artisans exchanged hand-crafted timber goods for iron tools, cloth, and vital supplies.',
      },
      {
        id: 'mr_q3',
        prompt: '3. Secret canoe channels and lantern signals guiding newcomers through the marsh:',
        choices: [
          { id: 'sanctuary', label: 'Connected Maroon communities to wider freedom networks' },
          { id: 'tour', label: 'Marked public stagecoach turnpikes' },
          { id: 'canal', label: 'Drained the entire swamp dry' },
        ],
        correctChoiceId: 'sanctuary',
        explanation:
          'Preserved! The Great Dismal Swamp served both as permanent home and as a vital sanctuary waypoint along freedom routes.',
      },
    ],
    unlocks: ['underground_ledger'],
    preservationNote:
      'Recorded how Maroon communities combined wetland ecology, craftsmanship, and cooperative governance to sustain self-liberation.',
    realWorldConnection:
      'Modern wetland archaeology combines soil mapping, oral history, and artifact analysis to uncover communities left out of official maps.',
  },
  {
    id: 'underground_ledger',
    title: 'Underground Railroad Ledger & Coded Networks',
    shortTitle: 'Coded Ledger &\nFreedom Network',
    era: 'era3',
    eraLabel: 'Era III · Coded Networks & Living Archive',
    years: '1830s–1865',
    region: 'Mid-Atlantic & Northern Corridor',
    spriteKey: 'node_ledger',
    spritePath: 'assets/sprites/node_ledger.png',
    nx: 0.34,
    ny: 0.25,
    catalogNumber: 'ARC-1854-UR',
    primarySourceQuote:
      '“Received by evening steamboat: two ‘large bales of wool’ and one ‘small parcel’ from the Southern Depot; forwarded safely to the North Star station with provisions and winter coats.”',
    primarySourceCitation: 'Vigilance Committee Coded Dispatch Ledger, c. 1854',
    contextParagraphs: [
      'As freedom seekers journeyed north by river, rail, and footpath, [[vigilance_committee|vigilance committees]] coordinated a vast [[mutual_aid|mutual-aid]] network. Because open lists could endanger travelers, stationmasters kept each [[archival_ledger|archival ledger]] in disguised merchant language.',
      'Alongside written codes, [[oral_tradition|oral tradition]] celebrated geometric textile and quilt motifs—like the North Star, Crossroads, and Log Cabin—as memorable visual emblems teaching navigation, readiness, and safe harbor.',
    ],
    featuredVocabIds: ['archival_ledger', 'vigilance_committee', 'oral_tradition', 'mutual_aid'],
    puzzleType: 'textile_ledger',
    puzzleTitle: 'Textile Motif & Encrypted Ledger Decoder',
    puzzleInstructions:
      'Decode both the symbolic textile motifs and the encrypted merchant ledger entries to reconstruct the safe-route dispatch.',
    questions: [
      {
        id: 'ur_q1',
        prompt: 'Textile Motif A · Eight-Pointed “North Star” Quilt Block:',
        visualType: 'textile_star',
        visualCaption: 'Geometric indigo & gold compass star stitched on linen',
        choices: [
          { id: 'north', label: 'Follow the North Star (Polaris) toward northern freedom' },
          { id: 'harvest', label: 'Signal the start of autumn tobacco planting' },
          { id: 'storm', label: 'Warn fishing boats of winter ice' },
        ],
        correctChoiceId: 'north',
        explanation:
          'Decoded! The North Star motif symbolizes celestial navigation north by night.',
      },
      {
        id: 'ur_q2',
        prompt: 'Textile Motif B · “Log Cabin” Block with Indigo/Gold Center Square:',
        visualType: 'textile_cabin',
        visualCaption: 'Concentric framed strips surrounding a warm hearth center',
        choices: [
          { id: 'safe', label: 'Marks a welcoming safe house and shelter along the route' },
          { id: 'bridge', label: 'Indicates a collapsed river ferry' },
          { id: 'market', label: 'Advertises a town lumber auction' },
        ],
        correctChoiceId: 'safe',
        explanation:
          'Decoded! In oral tradition, the Log Cabin motif represented hearth, shelter, and a trusted safe-house station.',
      },
      {
        id: 'ur_q3',
        prompt: 'Ledger Entry #42 · “Forwarded 3 ‘parcels of hardware’ by night ‘conductor’ to ‘Station B’”:',
        visualType: 'ledger_entry',
        visualCaption: 'Ink ledger line · 14 Nov 1854 · Vigilance Account Book',
        choices: [
          { id: 'travelers', label: '3 freedom seekers guided by an escort to the next safe house' },
          { id: 'iron', label: 'A commercial shipment of iron plows to a foundry' },
          { id: 'mail', label: 'Three sealed letters sent to a colonial governor' },
        ],
        correctChoiceId: 'travelers',
        explanation:
          'Ledger decoded! Merchant words like “parcels,” “bales,” and “conductors” protected freedom seekers’ identities in written correspondence.',
      },
      {
        id: 'ur_q4',
        prompt: 'Textile Motif C · “Crossroads” Diamond Pattern:',
        visualType: 'textile_crossroads',
        visualCaption: 'Four intersecting indigo triangles meeting at a central junction',
        choices: [
          { id: 'hub', label: 'A major junction city where routes split toward Canada or coastal sanctuaries' },
          { id: 'anchor', label: 'A deep-sea fishing boundary' },
          { id: 'clock', label: 'A sundial pattern for noon bells' },
        ],
        correctChoiceId: 'hub',
        explanation:
          'Archive complete! The Crossroads emblem represented major meeting hubs where vigilance committees coordinated onward travel.',
      },
    ],
    unlocks: [],
    preservationNote:
      'Decoded symbolic textile traditions and encrypted vigilance-committee merchant ledgers documenting collective mutual-aid routes.',
    realWorldConnection:
      'Real archivists like William Still secretly preserved detailed freedom-seeker ledgers so separated families could reunite after emancipation.',
  },
];

export const ROUTE_CONNECTIONS: RouteConnection[] = [
  {
    from: 'west_africa_rice',
    to: 'middle_passage',
    label: 'Atlantic Crossing & Seed Memory',
    curveOffset: -42,
  },
  {
    from: 'west_africa_rice',
    to: 'carolina_rice',
    label: 'Hydrological Rice Engineering',
    curveOffset: 68,
  },
  {
    from: 'middle_passage',
    to: 'gullah_geechee',
    label: 'Shipmate Kinship & Oral Tradition',
    curveOffset: 38,
  },
  {
    from: 'middle_passage',
    to: 'maroon_communities',
    label: 'Self-Liberation & Sanctuary',
    curveOffset: -36,
  },
  {
    from: 'carolina_rice',
    to: 'gullah_geechee',
    label: 'Lowcountry Heritage Corridor',
    curveOffset: 16,
  },
  {
    from: 'gullah_geechee',
    to: 'underground_ledger',
    label: 'Coastal Mutual-Aid Network',
    curveOffset: 44,
  },
  {
    from: 'maroon_communities',
    to: 'underground_ledger',
    label: 'Swamp Waypoints to Northern Routes',
    curveOffset: -24,
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome, Public-History Curator',
    body: 'Your mission is to investigate primary sources across this Crisis Timeline Map—documenting how enslaved and self-liberated Africans preserved agricultural science, language, craft, and mutual-aid networks.',
    focusNodeId: 'west_africa_rice',
  },
  {
    title: 'Archival Glow & Connected Routes',
    body: 'Notice the warm sepia-gold glow around the West African Rice Coast medallion. Hovering or tapping any unlocked medallion illuminates its connected cultural-preservation routes across the Atlantic.',
    focusNodeId: 'west_africa_rice',
  },
  {
    title: 'Plain-Language Vocabulary & Timeline',
    body: 'Inside every record, underlined indigo terms open plain-language K–12 definitions. Use the Crisis Timeline bar at the bottom anytime to filter Eras I, II, and III.',
    focusNodeId: 'west_africa_rice',
  },
  {
    title: 'Investigate Your First Record',
    body: 'Click or tap the glowing West African Rice Coast medallion on the right side of the map to open your first Primary Source Record and begin unlocking the archive.',
    focusNodeId: 'west_africa_rice',
  },
];

export const WIZARD_GUIDES: Record<WizardId, WizardGuide> = {
  hydrological: {
    id: 'hydrological',
    eyebrow: 'New System · Hydrological Engineering',
    title: 'How Tidal Rice Hydrology Works',
    intro:
      'Before solving this diagram, here is how West African engineers harnessed ocean tides to grow freshwater rice:',
    steps: [
      '1. River vs. Ocean: Twice a day, rising ocean tides push lighter freshwater upstream along coastal rivers.',
      '2. Clay Embankment: A sturdy earthen wall surrounds the rice field so salty water cannot flood the crops.',
      '3. Trunk Gate (Sluice): A hollow wooden tunnel with hinged doors lets freshwater flow in at high tide and drain out at low tide.',
    ],
    realWorldNote:
      'Real-World Museum Skill: Curators build visual system diagrams to make complex historical engineering clear for students and families.',
  },
  textile_ledger: {
    id: 'textile_ledger',
    eyebrow: 'New System · Archival Decoding',
    title: 'Decoding Hidden Motifs & Encrypted Ledgers',
    intro:
      'Freedom networks protected travelers by combining visual symbolism with disguised business writing:',
    steps: [
      '1. Visual Textile Motifs: Geometric patterns like the North Star, Log Cabin, and Crossroads helped pass along navigation and safe-house concepts in oral tradition.',
      '2. Coded Merchant Ledgers: Abolitionist stationmasters wrote words like “parcels,” “bales,” and “conductors” instead of names so seized books would not expose families.',
      '3. Your Task: Inspect each visual swatch or ledger excerpt and choose the plain-language historical meaning.',
    ],
    realWorldNote:
      'Real-World Museum Skill: Archivists cross-reference coded diaries with newspaper notices and descendant stories to verify safe-house networks.',
  },
  curator_folio: {
    id: 'curator_folio',
    eyebrow: 'New System · Curator’s Folio',
    title: 'Artifact Preserved in Your Museum Archive!',
    intro:
      'You just cataloged your first Primary Source Record! Here is how your Curator’s Folio tracks your exhibition:',
    steps: [
      '1. Catalog Numbers: Every preserved record receives a real-style museum catalog ID (like ARC-1680-WA) so researchers can cite it.',
      '2. Unlocking Routes: Completing an archive illuminates and unlocks adjacent historical nodes along the Crisis Timeline Map.',
      '3. Exhibition Goal: Preserve all 6 interconnected archives to complete the full Archives of Resilience exhibition.',
    ],
    realWorldNote:
      'Real-World Museum Skill: Public historians organize artifacts into connected themes so visitors see how past resilience shapes our world today.',
  },
};

export function getNodeById(id: NodeId): HistoricalNode {
  const found = HISTORICAL_NODES.find((n) => n.id === id);
  if (!found) {
    throw new Error(`Unknown node id: ${id}`);
  }
  return found;
}
