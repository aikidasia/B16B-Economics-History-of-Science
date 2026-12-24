import type { EraDef, MatrixRowDef, VocabEntry } from './types';

export const ERAS: EraDef[] = [
  {
    id: 'print',
    name: 'Printing Press',
    shortName: 'Print',
    span: 'c. 1440s–1550',
    color: '#c44a3c',
    icon: 'assets/sprites/era_print.png',
  },
  {
    id: 'science',
    name: 'Scientific Revolution',
    shortName: 'Science',
    span: 'c. 1540s–1700',
    color: '#3a7bb8',
    icon: 'assets/sprites/era_science.png',
  },
  {
    id: 'steam',
    name: 'Industrial Steam Age',
    shortName: 'Steam',
    span: 'c. 1760s–1870s',
    color: '#c9862c',
    icon: 'assets/sprites/era_steam.png',
  },
  {
    id: 'digital',
    name: 'Modern Digital Era',
    shortName: 'Digital',
    span: 'c. 1970s–Present',
    color: '#27947d',
    icon: 'assets/sprites/era_digital.png',
  },
];

export const VOCABULARY: Record<string, VocabEntry> = {
  diffusion: {
    term: 'diffusion',
    plainDefinition:
      'How quickly a new invention, tool, or idea spreads from its birthplace to everyday people.',
    realWorldExample:
      'Real-world example: Smartphones diffused to billions of people in under 15 years, while early printing took about 50 years to cross Europe.',
  },
  literacy: {
    term: 'literacy',
    plainDefinition:
      'The ability to read, write, and evaluate information thoughtfully—including books, charts, and online media.',
    realWorldExample:
      'Real-world example: Checking whether a viral news post cites reliable evidence is modern media literacy.',
  },
  empiricism: {
    term: 'empiricism',
    plainDefinition:
      'Learning by direct observation, measurement, and repeatable experiments rather than guessing or relying only on old authority.',
    realWorldExample:
      'Real-world example: Testing which paper airplane wing shape flies farthest and recording the distances.',
  },
  automation: {
    term: 'automation',
    plainDefinition:
      'Using machines, engines, or software to perform tasks that human workers used to do by hand.',
    realWorldExample:
      'Real-world example: Power looms weaving cloth automatically, or software sorting warehouse packages.',
  },
  backlash: {
    term: 'backlash',
    plainDefinition:
      'Strong public pushback or protest from people who feel threatened, left behind, or harmed by rapid change.',
    realWorldExample:
      'Real-world example: Skilled artisans protesting new machines that suddenly cut their wages or jobs.',
  },
  'civic institution': {
    term: 'civic institution',
    plainDefinition:
      'A shared public system, law, or organization—like public schools, libraries, courts, or safety boards—that helps society stay fair and stable.',
    realWorldExample:
      'Real-world example: Public libraries give every student free access to books and computers regardless of family income.',
  },
  'peer review': {
    term: 'peer review',
    plainDefinition:
      'Having independent experts check a claim or experiment before it is published so errors and bias get caught early.',
    realWorldExample:
      'Real-world example: Medical researchers sharing data with outside labs before approving a new treatment.',
  },
  guild: {
    term: 'guild',
    plainDefinition:
      'A historic association of skilled craftspeople who trained apprentices, set quality rules, and protected their trade.',
    realWorldExample:
      'Real-world example: Medieval book-copying scribes belonged to guilds that controlled how manuscripts were made.',
  },
  standardization: {
    term: 'standardization',
    plainDefinition:
      'Agreeing on shared measurements, parts, or rules so tools and systems work together smoothly everywhere.',
    realWorldExample:
      'Real-world example: Standard railway track widths and USB-C cables let different makers connect seamlessly.',
  },
  algorithm: {
    term: 'algorithm',
    plainDefinition:
      'A step-by-step set of rules a computer follows to sort, recommend, or decide what appears on your screen.',
    realWorldExample:
      'Real-world example: A video app deciding which clip to play next based on what keeps viewers watching.',
  },
  monopoly: {
    term: 'monopoly',
    plainDefinition:
      'When one company or group controls almost an entire market, leaving consumers and workers with few alternatives.',
    realWorldExample:
      'Real-world example: When a single railroad or digital platform sets fees with no real competitors.',
  },
};

export const MATRIX_ROWS: MatrixRowDef[] = [
  {
    id: 'causal_drivers',
    index: 0,
    title: 'Causal Drivers',
    shortSubtitle: 'What sparked the leap?',
    thesisPrompt:
      'Link the breakthrough in each era that dramatically lowered the cost of copying ideas or scaling human work.',
    harmonySummary:
      'Every revolution begins when a new tool collapses the cost of repeating a vital task—whether printing words, testing nature, powering machines, or transmitting data.',
    cardsByEra: {
      print: [
        {
          id: 'cd_print_match',
          eraId: 'print',
          title: 'Movable Metal Type',
          description:
            'Reusable metal letters let workshops print hundreds of sheets a day, boosting {literacy} and {diffusion}.',
          isMatch: true,
          impactHint: 'Slashes book cost by ~80%',
        },
        {
          id: 'cd_print_decoy',
          eraId: 'print',
          title: 'Royal Wax Seals',
          description:
            'Ornate wax stamps proved a letter came from a ruler, keeping official documents rare and tightly guarded.',
          isMatch: false,
          impactHint: 'Restricts copying to palaces',
          mismatchReason:
            'Wax seals verified rarity rather than lowering the cost of making copies for everyday readers.',
          debateSpeakerA: {
            role: 'Master Scribe',
            quote: 'Rare, hand-sealed scrolls protect accuracy! Cheap copies will flood the town with errors.',
          },
          debateSpeakerB: {
            role: 'Town Printer',
            quote: 'Only movable metal type makes books affordable enough for students and merchants to own.',
          },
          debateResolutions: [
            {
              title: 'Focus on Cost-Cutting Replication',
              description: 'Acknowledge that the Printing Press revolutionized history by making copies fast and affordable.',
              clue: 'Look for the tool in the Printing Press column that multiplies pages rapidly.',
              trustDelta: 4,
            },
            {
              title: 'Keep Seals for Ceremonies Only',
              description: 'Separate legal authentication from mass publishing so both stay clear.',
              clue: 'Movable Metal Type is the true cost-cutting causal driver here.',
              trustDelta: 3,
            },
          ],
        },
      ],
      science: [
        {
          id: 'cd_science_decoy',
          eraId: 'science',
          title: 'Secret Alchemical Ciphers',
          description:
            'Private coded notebooks hid mystical recipes so rival scholars could never repeat the work.',
          isMatch: false,
          impactHint: 'Blocks repeatable testing',
          mismatchReason:
            'Secrecy kept knowledge locked away; the Scientific Revolution surged because experiments became open and repeatable.',
          debateSpeakerA: {
            role: 'Secret Alchemist',
            quote: 'Why share hard-won formulas with strangers when coded journals protect my prestige?',
          },
          debateSpeakerB: {
            role: 'Natural Philosopher',
            quote: 'Without open measurements and repeatable tests, nobody can verify what is actually true!',
          },
          debateResolutions: [
            {
              title: 'Champion Open Repeatable Tests',
              description: 'Agree that shared tools and observable evidence drove the scientific leap.',
              clue: 'In Scientific Revolution, pick the card featuring shared instruments and empiricism.',
              trustDelta: 4,
            },
            {
              title: 'Publish Clear Lab Notebooks',
              description: 'Require scholars to record measurements clearly so others can test them.',
              clue: 'Choose "Shared Instruments & Method" to match the cross-era pattern.',
              trustDelta: 3,
            },
          ],
        },
        {
          id: 'cd_science_match',
          eraId: 'science',
          title: 'Shared Instruments & Method',
          description:
            'Telescopes, barometers, and {empiricism} let scholars test nature and replicate results anywhere.',
          isMatch: true,
          impactHint: 'Turns discovery into a repeatable system',
        },
      ],
      steam: [
        {
          id: 'cd_steam_match',
          eraId: 'steam',
          title: 'Coal-Powered Steam Engines',
          description:
            'Converting coal heat into steady rotary power drove {automation} in mills far from river rapids.',
          isMatch: true,
          impactHint: 'Scales mechanical power anywhere',
        },
        {
          id: 'cd_steam_decoy',
          eraId: 'steam',
          title: 'Seasonal Windmill Tolls',
          description:
            'Local wooden windmills depended on calm or gusty weather and ground grain for one village at a time.',
          isMatch: false,
          impactHint: 'Limited by weather & location',
          mismatchReason:
            'Weather-bound windmills existed for centuries; steam engines broke geographic limits by supplying power on demand.',
          debateSpeakerA: {
            role: 'Parish Mill Warden',
            quote: 'Our village windmill has served generations without coal smoke or iron boilers!',
          },
          debateSpeakerB: {
            role: 'Steam Engineer',
            quote: 'Wind stops when skies go calm—coal-fired steam runs pumps and looms day and night.',
          },
          debateResolutions: [
            {
              title: 'Identify On-Demand Power',
              description: 'Recognize that reliable rotary steam power is what scaled industrial production.',
              clue: 'Select "Coal-Powered Steam Engines" in the Industrial Steam Age column.',
              trustDelta: 4,
            },
            {
              title: 'Compare Output & Reliability',
              description: 'Track how steady fuel energy multiplied output compared to seasonal wind.',
              clue: 'Match the energy breakthrough that freed workshops from weather.',
              trustDelta: 3,
            },
          ],
        },
      ],
      digital: [
        {
          id: 'cd_digital_decoy',
          eraId: 'digital',
          title: 'Locked Filing Cabinets',
          description:
            'Steel paper-archive rooms kept records in one building where only on-site clerks could read them.',
          isMatch: false,
          impactHint: 'Slow physical retrieval',
          mismatchReason:
            'Paper filing rooms kept data stationary; microchips and packet networks collapsed the cost of copying information globally.',
          debateSpeakerA: {
            role: 'Paper Archivist',
            quote: 'Physical folders never crash and stay safe behind a brass lock and key.',
          },
          debateSpeakerB: {
            role: 'Network Architect',
            quote: 'Digital packets let a classroom across the world read the same library in milliseconds.',
          },
          debateResolutions: [
            {
              title: 'Trace Digital Cost Collapse',
              description: 'Confirm that silicon chips and global networks drove the digital leap.',
              clue: 'Choose "Microchips & Packet Networks" in the Modern Digital Era column.',
              trustDelta: 4,
            },
            {
              title: 'Bridge Archives & Networks',
              description: 'Digitize records so communities keep reliability while gaining instant sharing.',
              clue: 'Look for the card about silicon circuits and global fiber cables.',
              trustDelta: 3,
            },
          ],
        },
        {
          id: 'cd_digital_match',
          eraId: 'digital',
          title: 'Microchips & Packet Networks',
          description:
            'Silicon circuits and global cables run {algorithm} code and copy data worldwide for pennies.',
          isMatch: true,
          impactHint: 'Near-zero cost to copy data',
        },
      ],
    },
    stabilizationTitle: 'Stabilize Knowledge Access',
    stabilizationPrompt:
      'Your first cross-era pattern is locked! Now apply a real-world civic policy to keep newly affordable tools open and trustworthy.',
    policies: [
      {
        id: 'pol_row1_open',
        title: 'Public Reading Rooms & Open Charters',
        description:
          'Fund community access points so students and workers—not just wealthy patrons—can learn the new tools.',
        realWorldLink: 'Real-World Parallel: Public libraries and school broadband grants.',
        literacyDelta: 14,
        laborDelta: 6,
        trustDelta: 10,
        insightBonus: 120,
        isRecommended: true,
      },
      {
        id: 'pol_row1_guild',
        title: 'Strict License Fees on Workshops',
        description:
          'Charge steep permits for every new press, lab, or server to slow down disruption.',
        realWorldLink: 'Real-World Parallel: Heavy licensing barriers that slow small innovators.',
        literacyDelta: 4,
        laborDelta: 10,
        trustDelta: -4,
        insightBonus: 80,
        isRecommended: false,
      },
    ],
    rewardBuff: {
      id: 'archival_lens',
      name: 'Archival Lens',
      shortDesc: '+25% Insight on locks',
      wizardExplanation:
        'Stabilizing an institution earns permanent Research Buffs! Your new Archival Lens boosts Insight points by +25% on all future pattern locks.',
    },
  },
  {
    id: 'speed_diffusion',
    index: 1,
    title: 'Speed of Diffusion',
    shortSubtitle: 'How fast did it spread?',
    thesisPrompt:
      'Link how each revolution accelerated {diffusion}—jumping from isolated elites to wide public networks faster than before.',
    harmonySummary:
      'Each era compressed distance and time: decades by print trade routes, weeks by science journals, hours by rail and telegraph, and seconds by digital networks.',
    cardsByEra: {
      print: [
        {
          id: 'sd_print_match',
          eraId: 'print',
          title: 'Decades Along Trade Routes',
          description:
            'Within 50 years, workshops opened across 200+ towns, spreading books in everyday spoken languages.',
          isMatch: true,
          impactHint: '200+ towns in 50 years',
        },
        {
          id: 'sd_print_decoy',
          eraId: 'print',
          title: 'Chained Abbey Volumes',
          description:
            'Hand-copied Latin books stayed chained to quiet monastery desks for centuries.',
          isMatch: false,
          impactHint: 'Stagnant circulation',
          mismatchReason:
            'Chained manuscripts describe the slow pre-print world, not the rapid trade-route diffusion of printed books.',
          debateSpeakerA: {
            role: 'Abbey Librarian',
            quote: 'Chaining rare volumes keeps them safe from theft for generations.',
          },
          debateSpeakerB: {
            role: 'Book Peddler',
            quote: 'Printed pamphlets travel down river markets in weeks—ordinary families can finally read!',
          },
          debateResolutions: [
            {
              title: 'Track Active Trade Diffusion',
              description: 'Compare how printed books jumped from city to city along commercial routes.',
              clue: 'Pick "Decades Along Trade Routes" in the Printing Press column.',
              trustDelta: 4,
            },
            {
              title: 'Support Vernacular Reading',
              description: 'Note how printing in everyday languages sped up literacy across towns.',
              clue: 'Choose the card showing 200+ towns adopting presses.',
              trustDelta: 3,
            },
          ],
        },
      ],
      science: [
        {
          id: 'sd_science_match',
          eraId: 'science',
          title: 'Printed Journals & Letters',
          description:
            'Academy journals and {peer review} letters shared new star charts and lab notes across borders in weeks.',
          isMatch: true,
          impactHint: 'Cross-border updates in weeks',
        },
        {
          id: 'sd_science_decoy',
          eraId: 'science',
          title: 'Unverified Tavern Rumors',
          description:
            'Word-of-mouth tales drifted from harbor to harbor with no measurements or diagrams.',
          isMatch: false,
          impactHint: 'Distorted & slow',
          mismatchReason:
            'Rumors distorted facts; printed scientific journals and letter networks sped up accurate diffusion.',
          debateSpeakerA: {
            role: 'Harbor Storyteller',
            quote: 'Everyone loves a dramatic tale—who needs tedious charts and diagrams?',
          },
          debateSpeakerB: {
            role: 'Journal Editor',
            quote: 'Published diagrams let distant labs check the exact same numbers within a month.',
          },
          debateResolutions: [
            {
              title: 'Value Published Evidence',
              description: 'Recognize that shared journals turned isolated scholars into a fast network.',
              clue: 'Select "Printed Journals & Letters" in the Scientific Revolution column.',
              trustDelta: 4,
            },
            {
              title: 'Encourage Peer Verification',
              description: 'Pair fast sharing with careful review so speed does not spread errors.',
              clue: 'Look for the card mentioning academy journals and peer review.',
              trustDelta: 3,
            },
          ],
        },
      ],
      steam: [
        {
          id: 'sd_steam_decoy',
          eraId: 'steam',
          title: 'Muddy Seasonal Cart Tracks',
          description:
            'Horse-drawn wagons bogged down in winter rain, keeping goods trapped inside nearby counties.',
          isMatch: false,
          impactHint: 'Blocked by rain & mud',
          mismatchReason:
            'Muddy cart roads were the old bottleneck that steam railways and telegraphs overcame.',
          debateSpeakerA: {
            role: 'Turnpike Collector',
            quote: 'Wooden wagons have carried our wool for ages—why lay iron rails through farmland?',
          },
          debateSpeakerB: {
            role: 'Rail Dispatcher',
            quote: 'Steam locomotives and telegraph wires link ports to inland factories in hours, rain or shine!',
          },
          debateResolutions: [
            {
              title: 'Recognize Rail & Wire Speed',
              description: 'Connect how iron rail networks and telegraphs compressed national travel.',
              clue: 'Choose "Railways & Telegraph Wires" in the Industrial Steam Age column.',
              trustDelta: 4,
            },
            {
              title: 'Plan Shared Rail Schedules',
              description: 'Standardized timetables turned regional towns into one connected economy.',
              clue: 'Pick the card highlighting rail lines and standardization.',
              trustDelta: 3,
            },
          ],
        },
        {
          id: 'sd_steam_match',
          eraId: 'steam',
          title: 'Railways & Telegraph Wires',
          description:
            'Iron rails, {standardization}, and telegraph signals moved goods and market news in hours.',
          isMatch: true,
          impactHint: 'National reach in hours',
        },
      ],
      digital: [
        {
          id: 'sd_digital_match',
          eraId: 'digital',
          title: 'Instant Viral Broadcast',
          description:
            'Smartphones and {algorithm} feeds carry lessons, software, and breaking news to billions in seconds.',
          isMatch: true,
          impactHint: 'Global reach in seconds',
        },
        {
          id: 'sd_digital_decoy',
          eraId: 'digital',
          title: 'Annual Print Almanacs',
          description:
            'Once-a-year reference books updated slowly and arrived by postal carriage.',
          isMatch: false,
          impactHint: '1-year lag time',
          mismatchReason:
            'Annual almanacs move on a yearly cycle; digital networks diffuse updates in seconds.',
          debateSpeakerA: {
            role: 'Almanac Publisher',
            quote: 'Once a year is plenty—constant updates just overwhelm readers!',
          },
          debateSpeakerB: {
            role: 'Civic Technologist',
            quote: 'Instant feeds share emergency alerts and lessons worldwide in seconds, though we must manage accuracy.',
          },
          debateResolutions: [
            {
              title: 'Compare Speed & Safeguards',
              description: 'Acknowledge instant digital reach while noting why fact-checking matters more than ever.',
              clue: 'Select "Instant Viral Broadcast" in the Modern Digital Era column.',
              trustDelta: 4,
            },
            {
              title: 'Track Network Velocity',
              description: 'Notice the cascade: decades → weeks → hours → seconds.',
              clue: 'Choose the card describing global reach in seconds.',
              trustDelta: 3,
            },
          ],
        },
      ],
    },
    stabilizationTitle: 'Stabilize Rapid Information Flow',
    stabilizationPrompt:
      'Faster diffusion spreads both breakthroughs and rumors. Pick a civic tool to keep high-speed networks reliable.',
    policies: [
      {
        id: 'pol_row2_peer',
        title: 'Independent Fact-Check & Peer Standards',
        description:
          'Support transparent source citations, open {peer review}, and clear labels for verified research.',
        realWorldLink: 'Real-World Parallel: Academic peer review and community fact-checking desks.',
        literacyDelta: 12,
        laborDelta: 6,
        trustDelta: 14,
        insightBonus: 140,
        isRecommended: true,
      },
      {
        id: 'pol_row2_unfiltered',
        title: 'Speed-First Engagement Boost',
        description:
          'Reward the fastest-spreading posts without checking accuracy, driving clicks but straining trust.',
        realWorldLink: 'Real-World Parallel: Unmoderated viral feeds that prioritize outrage.',
        literacyDelta: 6,
        laborDelta: 4,
        trustDelta: -8,
        insightBonus: 90,
        isRecommended: false,
      },
    ],
    rewardBuff: {
      id: 'pattern_compass',
      name: 'Pattern Compass',
      shortDesc: 'Unlocks 1-click Hint & -50% friction loss',
      wizardExplanation:
        'You unlocked the Pattern Compass! You can now tap "Pattern Compass" once per row to spotlight a verified card, and friction debates cost half as much Civic Trust.',
    },
  },
  {
    id: 'winners_losers',
    index: 2,
    title: 'Winners & Losers',
    shortSubtitle: 'Who gained & who faced disruption?',
    thesisPrompt:
      'Link the recurring social tension: new innovators and consumers rise while displaced trades organize {backlash}.',
    harmonySummary:
      'No major revolution lifts everyone evenly at first. Recognizing who loses livelihoods explains why public backlash happens—and why fair transition policies matter.',
    cardsByEra: {
      print: [
        {
          id: 'wl_print_decoy',
          eraId: 'print',
          title: 'Zero Complaints from Scribes',
          description:
            'Hand-copying workshops smoothly doubled their wages with no friction or protests.',
          isMatch: false,
          impactHint: 'Ignores real job disruption',
          mismatchReason:
            'Many traditional hand-copyists lost work as presses spread, sparking real guild protests.',
          debateSpeakerA: {
            role: 'Guild Scribe',
            quote: 'My apprentices spent seven years mastering calligraphy—now a press undercuts us overnight!',
          },
          debateSpeakerB: {
            role: 'Historian',
            quote: 'History is clearer when we study both the new readers who won and the craftspeople who struggled.',
          },
          debateResolutions: [
            {
              title: 'Acknowledge Both Sides',
              description: 'Record both the rise of town printers and the real anxiety of displaced scribes.',
              clue: 'Select "Printers Rise, Scribes Protest" in the Printing Press column.',
              trustDelta: 4,
            },
            {
              title: 'Study Guild Transitions',
              description: 'Notice how some scribes retrained as editors and bookbinders after early protests.',
              clue: 'Pick the card that mentions guild scribes and backlash.',
              trustDelta: 3,
            },
          ],
        },
        {
          id: 'wl_print_match',
          eraId: 'print',
          title: 'Printers Rise, Scribes Protest',
          description:
            'Type-founders and town readers thrived, while hand-copying {guild} scribes organized {backlash}.',
          isMatch: true,
          impactHint: 'New readers vs. displaced scribes',
        },
      ],
      science: [
        {
          id: 'wl_science_match',
          eraId: 'science',
          title: 'Experimenters vs. Old Authority',
          description:
            'Lens makers and navigators gained influence, provoking {backlash} from guardians of ancient dogma.',
          isMatch: true,
          impactHint: 'Empirical evidence challenges dogma',
        },
        {
          id: 'wl_science_decoy',
          eraId: 'science',
          title: 'Instant Unanimous Agreement',
          description:
            'Every council immediately retired old star charts without a single debate or objection.',
          isMatch: false,
          impactHint: 'Erases historical debates',
          mismatchReason:
            'New astronomical and medical evidence triggered intense public debates with entrenched institutions.',
          debateSpeakerA: {
            role: 'Traditional Dean',
            quote: 'These classical texts have anchored our curriculum for a thousand years—do not overturn them lightly!',
          },
          debateSpeakerB: {
            role: 'Observatory Scholar',
            quote: 'Look through the telescope yourself! Real measurements force us to update old assumptions.',
          },
          debateResolutions: [
            {
              title: 'Document the Institutional Clash',
              description: 'Show how empirical findings challenged established authorities before gaining acceptance.',
              clue: 'Choose "Experimenters vs. Old Authority" in the Scientific Revolution column.',
              trustDelta: 4,
            },
            {
              title: 'Encourage Open Demonstration',
              description: 'Public experiments helped turn heated backlash into shared curiosity.',
              clue: 'Pick the card mentioning lens makers, navigators, and backlash.',
              trustDelta: 3,
            },
          ],
        },
      ],
      steam: [
        {
          id: 'wl_steam_match',
          eraId: 'steam',
          title: 'Mill Owners vs. Hand Weavers',
          description:
            'Factory investors scaled cheap cloth while displaced weavers protested harsh {automation} and long shifts.',
          isMatch: true,
          impactHint: 'Cheap goods vs. artisan hardship',
        },
        {
          id: 'wl_steam_decoy',
          eraId: 'steam',
          title: 'Short Leisurely Mill Shifts',
          description:
            'Early steam factories immediately offered four-hour days and generous pensions to every weaver.',
          isMatch: false,
          impactHint: 'Historically inaccurate',
          mismatchReason:
            'Early industrial mills had grueling hours and low pay until workers and reformers won labor protections.',
          debateSpeakerA: {
            role: 'Textile Weaver',
            quote: 'Power looms produce cloth ten times faster, leaving our cottage families unable to pay rent.',
          },
          debateSpeakerB: {
            role: 'Mill Owner',
            quote: 'Affordable cloth helps families afford warm coats—but we must address worker conditions.',
          },
          debateResolutions: [
            {
              title: 'Face the Labor Tension',
              description: 'Recognize that industrial productivity came with painful displacement for hand-weavers.',
              clue: 'Select "Mill Owners vs. Hand Weavers" in the Industrial Steam Age column.',
              trustDelta: 4,
            },
            {
              title: 'Connect Backlash to Reform',
              description: 'Understanding worker protests explains why labor laws came next.',
              clue: 'Choose the card about displaced weavers protesting harsh automation.',
              trustDelta: 3,
            },
          ],
        },
      ],
      digital: [
        {
          id: 'wl_digital_decoy',
          eraId: 'digital',
          title: 'Zero Change to Local Trades',
          description:
            'Local print newspapers and neighborhood video shops kept record sales with no disruption.',
          isMatch: false,
          impactHint: 'Overlooks platform disruption',
          mismatchReason:
            'Digital platforms reshaped advertising, retail, and routine office jobs just as earlier revolutions reshaped older trades.',
          debateSpeakerA: {
            role: 'Local Editor',
            quote: 'Online platforms captured our ad revenue—how does a small town keep local journalism alive?',
          },
          debateSpeakerB: {
            role: 'Software Builder',
            quote: 'Global apps created millions of new remote jobs, but we need fair rules so local communities thrive too.',
          },
          debateResolutions: [
            {
              title: 'Compare Platform Tradeoffs',
              description: 'Spot both the boom in digital creators and the strain on local media and routine jobs.',
              clue: 'Select "Platforms Scale, Local Trades Shift" in the Modern Digital Era column.',
              trustDelta: 4,
            },
            {
              title: 'Address Market Concentration',
              description: 'Watch how digital monopolies echo earlier industrial trusts.',
              clue: 'Pick the card mentioning software builders, automation, and local trades.',
              trustDelta: 3,
            },
          ],
        },
        {
          id: 'wl_digital_match',
          eraId: 'digital',
          title: 'Platforms Scale, Local Trades Shift',
          description:
            'Software creators and remote learners boomed while local print shops and routine roles faced {automation} and {monopoly} pressure.',
          isMatch: true,
          impactHint: 'Global scale vs. local disruption',
        },
      ],
    },
    stabilizationTitle: 'Stabilize Disrupted Workers',
    stabilizationPrompt:
      'Backlash grows when workers feel abandoned. Choose a real-world policy workflow to help communities adapt fairly.',
    policies: [
      {
        id: 'pol_row3_retrain',
        title: 'Public Retraining & Safety Compacts',
        description:
          'Create paid apprenticeships, night schools, and fair workplace safety codes so displaced workers transition into new roles.',
        realWorldLink: 'Real-World Parallel: Community college retraining grants & workplace safety boards.',
        literacyDelta: 10,
        laborDelta: 18,
        trustDelta: 12,
        insightBonus: 160,
        isRecommended: true,
      },
      {
        id: 'pol_row3_ignore',
        title: 'Hands-Off Market Shock',
        description:
          'Leave displaced families to fend for themselves while maximizing short-term output.',
        realWorldLink: 'Real-World Parallel: Unbuffered layoffs that deepen community distrust.',
        literacyDelta: 2,
        laborDelta: -10,
        trustDelta: -6,
        insightBonus: 95,
        isRecommended: false,
      },
    ],
    rewardBuff: {
      id: 'civic_foresight',
      name: 'Civic Foresight',
      shortDesc: '+50% Meter gains & Impact Previews',
      wizardExplanation:
        'You unlocked Civic Foresight! Every future civic reform grants +50% stronger meter boosts, and evidence cards now reveal their real-world impact preview.',
    },
  },
  {
    id: 'institutional_reforms',
    index: 3,
    title: 'Institutional Reforms',
    shortSubtitle: 'What civic rules stabilized society?',
    thesisPrompt:
      'Link the lasting {civic institution} each era built to turn disruption into broad public trust and shared opportunity.',
    harmonySummary:
      'Technology alone never guarantees progress. Each revolution only became broadly beneficial once communities built civic institutions—libraries, peer review, labor & school laws, and digital rights.',
    cardsByEra: {
      print: [
        {
          id: 'ir_print_match',
          eraId: 'print',
          title: 'Public Libraries & Copyright',
          description:
            'Towns built public lending libraries, local schools, and author copyright as a lasting {civic institution}.',
          isMatch: true,
          impactHint: 'Shared access + creator rights',
        },
        {
          id: 'ir_print_decoy',
          eraId: 'print',
          title: 'Permanent Ban on Metal Type',
          description:
            'Cities outlawed printing presses forever and ordered all printed books destroyed.',
          isMatch: false,
          impactHint: 'Suppresses innovation',
          mismatchReason:
            'Bans could not stop printing; lasting stability came from libraries, schools, and fair publishing laws.',
          debateSpeakerA: {
            role: 'Censor Official',
            quote: 'Outlawing every press is the only way to keep public peace!',
          },
          debateSpeakerB: {
            role: 'Town Councilor',
            quote: 'Bans drive pamphlets underground. Public libraries and clear copyright rules build real civic trust.',
          },
          debateResolutions: [
            {
              title: 'Build Constructive Guardrails',
              description: 'Choose public education and fair author rights over total bans.',
              clue: 'Select "Public Libraries & Copyright" in the Printing Press column.',
              trustDelta: 4,
            },
            {
              title: 'Expand Civic Literacy',
              description: 'Libraries turned printing into a foundation for informed citizens.',
              clue: 'Pick the card about public lending libraries and copyright.',
              trustDelta: 3,
            },
          ],
        },
      ],
      science: [
        {
          id: 'ir_science_decoy',
          eraId: 'science',
          title: 'Private Royal Astrology',
          description:
            'Courts replaced public observatories with secret fortune-telling advisors.',
          isMatch: false,
          impactHint: 'Abandons public verification',
          mismatchReason:
            'The Scientific Revolution stabilized through chartered academies and open peer review, not secret fortune-telling.',
          debateSpeakerA: {
            role: 'Court Astrologer',
            quote: 'Why let the public inspect our charts when private predictions flatter rulers?',
          },
          debateSpeakerB: {
            role: 'Academy Fellow',
            quote: 'Open societies and peer review let anyone verify facts and build safer bridges and medicine.',
          },
          debateResolutions: [
            {
              title: 'Uphold Open Academies',
              description: 'Chartered scientific societies made evidence a shared public asset.',
              clue: 'Select "Open Academies & Peer Review" in the Scientific Revolution column.',
              trustDelta: 4,
            },
            {
              title: 'Institutionalize Verification',
              description: 'Peer review protects society from biased or unverified claims.',
              clue: 'Pick the card mentioning chartered science societies and peer review.',
              trustDelta: 3,
            },
          ],
        },
        {
          id: 'ir_science_match',
          eraId: 'science',
          title: 'Open Academies & Peer Review',
          description:
            'Chartered science societies built {peer review}, shared measurements, and public lectures.',
          isMatch: true,
          impactHint: 'Trustworthy open science',
        },
      ],
      steam: [
        {
          id: 'ir_steam_match',
          eraId: 'steam',
          title: 'Labor Laws & Public Schools',
          description:
            'Communities won child-labor bans, factory safety boards, unions, and free public K–12 schooling.',
          isMatch: true,
          impactHint: 'Protects families & educates youth',
        },
        {
          id: 'ir_steam_decoy',
          eraId: 'steam',
          title: 'Abolish Safety Inspections',
          description:
            'Lawmakers closed public classrooms and removed all limits on dangerous mill work.',
          isMatch: false,
          impactHint: 'Deepens social crisis',
          mismatchReason:
            'Removing safeguards worsened unrest; industrial societies stabilized by building labor standards and public schools.',
          debateSpeakerA: {
            role: 'Unregulated Speculator',
            quote: 'Safety inspections and classrooms cost money—let factories run without rules!',
          },
          debateSpeakerB: {
            role: 'Civic Reformer',
            quote: 'Healthy, educated citizens build a stronger economy than exhausted child laborers ever could.',
          },
          debateResolutions: [
            {
              title: 'Invest in Schools & Safety',
              description: 'Recognize public schools and labor laws as the stabilizing pillars of the Steam Age.',
              clue: 'Select "Labor Laws & Public Schools" in the Industrial Steam Age column.',
              trustDelta: 4,
            },
            {
              title: 'Protect Long-Term Stability',
              description: 'Fair standards raised living conditions across entire nations.',
              clue: 'Pick the card with child-labor bans and free public schooling.',
              trustDelta: 3,
            },
          ],
        },
      ],
      digital: [
        {
          id: 'ir_digital_match',
          eraId: 'digital',
          title: 'Data Privacy & Digital Literacy',
          description:
            'Societies build student privacy laws, {algorithm} audits, and K–12 media {literacy} programs.',
          isMatch: true,
          impactHint: 'Empowering digital citizens',
        },
        {
          id: 'ir_digital_decoy',
          eraId: 'digital',
          title: 'Zero Online Safeguards',
          description:
            'Nations ended all consumer privacy protections and cut computer education from schools.',
          isMatch: false,
          impactHint: 'Leaves citizens vulnerable',
          mismatchReason:
            'Just like earlier eras needed libraries and safety laws, the digital era needs privacy rules and digital literacy.',
          debateSpeakerA: {
            role: 'Data Broker',
            quote: 'Collecting every click with no rules is easier for business—why bother teaching privacy?',
          },
          debateSpeakerB: {
            role: 'Civic Educator',
            quote: 'Just like public schools answered the Steam Age, digital literacy and privacy laws protect today’s families.',
          },
          debateResolutions: [
            {
              title: 'Modernize Civic Guardrails',
              description: 'Connect historical reforms directly to today’s privacy and media-literacy institutions.',
              clue: 'Select "Data Privacy & Digital Literacy" in the Modern Digital Era column.',
              trustDelta: 4,
            },
            {
              title: 'Empower Students & Parents',
              description: 'Transparent algorithms and strong digital literacy build lasting public trust.',
              clue: 'Pick the card about student privacy laws and K–12 media literacy.',
              trustDelta: 3,
            },
          ],
        },
      ],
    },
    stabilizationTitle: 'Ratify the Global Civic Atlas',
    stabilizationPrompt:
      'All four historical patterns are linked! Choose the guiding principle for your final Macro-Historian Charter.',
    policies: [
      {
        id: 'pol_row4_commons',
        title: 'Open Knowledge & Shared Opportunity Charter',
        description:
          'Pair every major technological leap with free public learning, fair worker transitions, and transparent civic oversight.',
        realWorldLink: 'Real-World Parallel: Modern K–12 STEM + civics curricula and open public data standards.',
        literacyDelta: 18,
        laborDelta: 16,
        trustDelta: 18,
        insightBonus: 220,
        isRecommended: true,
      },
      {
        id: 'pol_row4_cautious',
        title: 'Incremental Regional Pilots',
        description:
          'Test new civic institutions town by town, measuring literacy and trust before scaling nationally.',
        realWorldLink: 'Real-World Parallel: Municipal broadband and local citizen-assembly trials.',
        literacyDelta: 12,
        laborDelta: 12,
        trustDelta: 14,
        insightBonus: 180,
        isRecommended: false,
      },
    ],
    rewardBuff: {
      id: 'open_commons',
      name: 'Open Knowledge Commons',
      shortDesc: 'Grand Macro-Historian Mastery',
      wizardExplanation:
        'You have mapped all four world-transforming eras side by side and stabilized their civic institutions!',
    },
  },
];

export const TUTORIAL_STEPS = [
  {
    kicker: 'Welcome, Macro-Historian (1 / 3)',
    title: 'Four Revolutions, Side by Side',
    body: 'This interactive atlas compares four world-changing eras across four rows: Causal Drivers, Speed of Diffusion, Winners & Losers, and Institutional Reforms. Your goal is to uncover the recurring pattern that connects all four columns in each row.',
  },
  {
    kicker: 'How to Link Patterns (2 / 3)',
    title: 'Select 1 Card Per Era & Lock the Gold Line',
    body: 'In the active row, pick one historical card in each of the 4 era columns. Glowing gold connection lines will arc between your selections. Tap any dotted-underlined word like {diffusion} or {empiricism} anytime for a plain-English definition!',
  },
  {
    kicker: 'Debates, Meters & Research Buffs (3 / 3)',
    title: 'Resolve Friction & Stabilize Institutions',
    body: 'When all 4 cards match the historical pattern, the row locks in harmony and unlocks a Civic Policy choice that raises Literacy, Labor Stability, and Civic Trust—plus a permanent Research Buff. If cards conflict, a brief Public Debate lets you resolve the tension and learn why!',
  },
];
