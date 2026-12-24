import type { ActConfig, ConceptCard } from '../types';

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  acoustics: {
    id: 'acoustics',
    tag: 'Physics of Sound',
    title: 'Limestone Acoustics & Corrugation',
    pronunciation: 'uh-KOO-stiks  •  kor-uh-GAY-shun',
    maskIndex: 3,
    summary:
      'In ancient Epidaurus, 14,000 spectators sat up to 60 meters from the stage without a single microphone. The secret was stepped limestone rows! Their regular corrugated pattern acts like an acoustic filter: it absorbs low-frequency crowd murmur and wind rumble (below 500 Hz) while bouncing crisp human speech frequencies (1,000–4,000 Hz) cleanly up to the top seats.',
    realWorldTitle: 'Real-World Connection: Modern Concert Halls',
    realWorldBody:
      'Acoustic engineers still use stepped stone ridges, wooden diffusers, and sloped seating in modern symphony halls, movie theaters, and school auditoriums to cancel muddy echoes and keep voices clear.'
  },
  chorus: {
    id: 'chorus',
    tag: 'Greek Theater Element',
    title: 'The Chorus & Orchestra',
    pronunciation: 'KOR-us  •  OR-kes-truh',
    maskIndex: 3,
    summary:
      'The circular stage floor is called the Orchestra ("dancing place"). Here, the Chorus—a group of masked citizens—speaks and sings as the voice of the community, questioning the hero’s choices and reminding the audience of civic duty.',
    realWorldTitle: 'Real-World Connection: Community Dialogue',
    realWorldBody:
      'Greek drama wasn’t just entertainment; it was a civic town hall where thousands of citizens reflected together on fairness, leadership, and responsibility.'
  },
  hamartia: {
    id: 'hamartia',
    tag: 'Act I • Aristotle’s Tragic Arc',
    title: 'Hamartia (Tragic Flaw)',
    pronunciation: 'ha-mar-TEE-ah',
    maskIndex: 0,
    summary:
      'Aristotle described Hamartia as a noble character’s fateful mistake or blind spot—often driven by Hubris (excessive pride). Rather than being pure villains, tragic heroes make relatable errors in judgment that set the whole story in motion.',
    realWorldTitle: 'Real-World Connection: Everyday Decision-Making',
    realWorldBody:
      'Recognizing our own blind spots—like refusing advice when we feel overconfident—is a practical life skill in teamwork, science, and leadership.'
  },
  anagnorisis: {
    id: 'anagnorisis',
    tag: 'Act II • Aristotle’s Tragic Arc',
    title: 'Anagnorisis (Recognition)',
    pronunciation: 'an-ag-NOR-ih-sis',
    maskIndex: 1,
    summary:
      'Anagnorisis is the dramatic turning point when the protagonist suddenly sees the truth about their own actions. The mask shifts from proud certainty to startled realization—often delivered in a hushed, breathless whisper that must still reach the back row!',
    realWorldTitle: 'Real-World Connection: Critical Thinking',
    realWorldBody:
      'In both drama and real life, owning up to a mistake when new evidence appears takes courage and opens the door to repairing harm.'
  },
  catharsis: {
    id: 'catharsis',
    tag: 'Act III • Aristotle’s Tragic Arc',
    title: 'Catharsis (Emotional Release)',
    pronunciation: 'kuh-THAR-sis',
    maskIndex: 2,
    summary:
      'Catharsis is the deep emotional release and renewal the audience feels at the end of a tragedy. By sharing pity and awe together, spectators leave feeling wiser, calmer, and more connected to their fellow citizens.',
    realWorldTitle: 'Real-World Connection: Empathy Through Storytelling',
    realWorldBody:
      'Books, films, and theater today still use catharsis to help people process big emotions safely and build empathy for others.'
  }
};

export const GLOSSARY_ORDER = ['acoustics', 'chorus', 'hamartia', 'anagnorisis', 'catharsis'];

export const ACTS: ActConfig[] = [
  {
    index: 0,
    shortLabel: 'Act I: Hamartia',
    title: 'Act I — The Proud Decree (Hamartia)',
    greekTerm: 'Hamartia',
    conceptId: 'hamartia',
    maskIndex: 0,
    minClarityPct: 78,
    crowdRumbleLevel: 0.55,
    targetParams: { slopeDeg: 26, stepHeightCm: 38, rowSpacingCm: 80 },
    initialParams: { slopeDeg: 18, stepHeightCm: 26, rowSpacingCm: 62 },
    acousticBrief:
      'Afternoon breezes rustle the cypress trees. Tune the limestone rows to at least 78% Clarity so Archon Lykos’s proud decree reaches all 14,000 citizens.',
    chorusPrompt:
      'Chorus of Elders: "Archon Lykos! The mountain springs run low. If you divert the valley river to gild your marble palace, the hillside farms will thirst. Will you hear the city’s counsel?"',
    choices: [
      {
        id: 'act1_hubris',
        label: 'Proud Hubris (Fits Hamartia)',
        line: '"No council binds my hand! My monument will shine across Greece—the river shall obey its ruler!"',
        isCanonical: true,
        feedback:
          'Spot on! Archon Lykos’s overconfidence (Hubris) creates his Hamartia—a fatal error in judgment that sets the tragedy in motion.'
      },
      {
        id: 'act1_cancel',
        label: 'Immediately Agree & Cancel',
        line: '"You are right, Elders. Let us pause the palace today and hold a budget meeting instead."',
        isCanonical: false,
        feedback:
          'Wise governance in real life, but in Aristotle’s tragic arc, Act I needs a fateful mistake (Hamartia) so the audience can witness the cost of unchecked pride.'
      },
      {
        id: 'act1_joke',
        label: 'Lighthearted Comedy',
        line: '"Perhaps we should build a giant water slide for the goats instead!"',
        isCanonical: false,
        feedback:
          'That fits an ancient Greek Comedy! For a Civic Tragedy, choose the dramatic beat that reveals Lykos’s proud blind spot.'
      }
    ],
    successBanner: 'Act I Staged! The crowd gasps as Archon Lykos’s hubris echoes cleanly across the marble tiers.'
  },
  {
    index: 1,
    shortLabel: 'Act II: Anagnorisis',
    title: 'Act II — The Whispered Truth (Anagnorisis)',
    greekTerm: 'Anagnorisis',
    conceptId: 'anagnorisis',
    maskIndex: 1,
    minClarityPct: 84,
    crowdRumbleLevel: 0.72,
    targetParams: { slopeDeg: 27, stepHeightCm: 40, rowSpacingCm: 82 },
    initialParams: { slopeDeg: 35, stepHeightCm: 54, rowSpacingCm: 98 },
    acousticBrief:
      'The terraces are restless! Lykos delivers his moment of recognition in a fragile whisper. Reach 84% Clarity to silence dissonant echoes.',
    chorusPrompt:
      'Chorus of Elders: "Look to the dry cisterns, Lykos. Even your own orchard withers. Whose hand brought drought upon Epidaurus?"',
    choices: [
      {
        id: 'act2_blame',
        label: 'Deny & Blame the Weather',
        line: '"It is mere bad luck! Surely the clouds simply forgot their schedule this summer."',
        isCanonical: false,
        feedback:
          'Denial delays the turning point. Anagnorisis happens when the hero finally sees the truth clearly.'
      },
      {
        id: 'act2_recognition',
        label: 'Startled Recognition (Fits Anagnorisis)',
        line: '"Wait... my own canal drained the hillside! I built stone for my name and stole water from my neighbors..."',
        isCanonical: true,
        feedback:
          'Powerful Anagnorisis! In a hushed whisper, Lykos recognizes that his own hubris caused the crisis—and the limestone steps carry every syllable.'
      },
      {
        id: 'act2_flee',
        label: 'Sneak Away Silently',
        line: '"I will leave the stage quietly before anyone asks another question."',
        isCanonical: false,
        feedback:
          'A tragic hero must face the moment of realization in front of the Chorus so the audience feels the turning point.'
      }
    ],
    successBanner: 'Act II Staged! Even the highest row hears Lykos’s whispered realization in breathless silence.'
  },
  {
    index: 2,
    shortLabel: 'Act III: Catharsis',
    title: 'Act III — The Civic Oath (Catharsis)',
    greekTerm: 'Catharsis',
    conceptId: 'catharsis',
    maskIndex: 2,
    minClarityPct: 88,
    crowdRumbleLevel: 0.9,
    targetParams: { slopeDeg: 27, stepHeightCm: 39, rowSpacingCm: 81 },
    initialParams: { slopeDeg: 20, stepHeightCm: 52, rowSpacingCm: 64 },
    acousticBrief:
      'All 14,000 festival spectators murmur at once! Dial in Epidaurus’s true corrugated limestone geometry to achieve 88% Clarity and total Catharsis.',
    chorusPrompt:
      'Chorus of Elders: "Pride cracked the earth, yet truth still stands. How shall a humbled leader restore trust with the citizens?"',
    choices: [
      {
        id: 'act3_catharsis',
        label: 'Humility & Civic Renewal (Fits Catharsis)',
        line: '"Break my marble sluice and return the river to every field. Let our law—not one ruler’s pride—guard Epidaurus forever."',
        isCanonical: true,
        feedback:
          'True Catharsis! Lykos accepts responsibility, heals the city, and leaves all 14,000 spectators united in emotional release and civic wisdom.'
      },
      {
        id: 'act3_stubborn',
        label: 'Double Down on Pride',
        line: '"Never mind the farms—build the marble palace twice as tall!"',
        isCanonical: false,
        feedback:
          'Repeating hubris prevents emotional resolution. Catharsis requires hard-won wisdom and renewal.'
      },
      {
        id: 'act3_riddle',
        label: 'Leave an Unrelated Riddle',
        line: '"What walks on four legs at dawn? Ask me again next festival!"',
        isCanonical: false,
        feedback:
          'A classic Greek riddle, but Act III needs a heartfelt civic resolution that brings emotional release to the audience.'
      }
    ],
    successBanner: 'Act III Staged! Thunderous applause rolls down all 55 tiers of Epidaurus—14,000 hearts moved as one!'
  }
];
