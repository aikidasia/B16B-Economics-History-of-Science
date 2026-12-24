import type { ActConfig, PopupDialogueData, PropElementDef, TraditionDef, TraditionId, TutorialStep } from '../types';

export const TRADITIONS: Record<TraditionId, TraditionDef> = {
  wayang: {
    id: 'wayang',
    name: 'Wayang Kulit',
    shortName: 'Wayang Kulit',
    region: 'Southeast Asia',
    colorHex: '#E59A3A',
    colorInt: 0xe59a3a,
    hotkey: 1,
    boothKey: 'booth_wayang',
    icon: '🏮',
    summary:
      'Traditional Indonesian and Southeast Asian shadow-puppet theater where intricately carved leather puppets dance behind a glowing oil-lamp screen to live gamelan music.',
    realWorldRole:
      'Master Dalang (storyteller-puppeteer), leather carvers, and Gamelan percussion ensemble coordinating light, shadow, and music all night.',
  },
  noh: {
    id: 'noh',
    name: 'Noh & Kabuki',
    shortName: 'Noh & Kabuki',
    region: 'Japan',
    colorHex: '#D9534F',
    colorInt: 0xd9534f,
    hotkey: 2,
    boothKey: 'booth_noh',
    icon: '🎭',
    summary:
      'Classical Japanese theater blending poetic, slow-motion masked drama (Noh) with bold, kinetic stagecraft, dramatic frozen poses, and audience-crossing runways (Kabuki).',
    realWorldRole:
      'Hinoki-wood stage carpenters, traditional Noh mask sculptors, and choreographers timing every gliding step and dramatic strike.',
  },
  natya: {
    id: 'natya',
    name: 'Natyashastra',
    shortName: 'Natyashastra',
    region: 'South Asia (Sanskrit)',
    colorHex: '#2CA58D',
    colorInt: 0x2ca58d,
    hotkey: 3,
    boothKey: 'booth_natya',
    icon: '🪷',
    summary:
      'Ancient Sanskrit classical performance handbook uniting dance, music, facial expressions (rasas), and symbolic hand gestures (mudras) to awaken shared emotions.',
    realWorldRole:
      'Classical dance-drama directors, expressive acting coaches, and sacred stage designers who preserve centuries-old movement vocabularies.',
  },
  commedia: {
    id: 'commedia',
    name: "Commedia dell'arte",
    shortName: 'Commedia',
    region: 'Italy',
    colorHex: '#48A868',
    colorInt: 0x48a868,
    hotkey: 4,
    boothKey: 'booth_commedia',
    icon: '🃏',
    summary:
      'Lively Italian Renaissance improvisational comedy performed by traveling troupes wearing expressive leather half-masks, improvising witty jokes and physical gags.',
    realWorldRole:
      'Ensemble improv directors, leather mask makers, and prop masters crafting safe comedic slapsticks and backstage scenario cue boards.',
  },
};

export const TRADITION_ORDER: TraditionId[] = ['wayang', 'noh', 'natya', 'commedia'];

export const PROP_ELEMENTS: PropElementDef[] = [
  // Wayang Kulit (props_wayang_4x1)
  {
    id: 'blencong',
    name: 'Oil-Lamp Screen (Blencong)',
    shortCue: 'Blencong Lamp',
    tradition: 'wayang',
    sheetKey: 'props_wayang',
    frameIndex: 0,
    rareCapable: true,
    plainDefinition:
      'A hanging brass oil lamp (blencong) casts flickering shadows of leather puppets onto a stretched white cloth screen.',
    realWorldWorkflow:
      'Festival lighting designers carefully balance warm flicker lamps so puppet shadows stay sharp without overheating the screen.',
    wrongMatchHint:
      'The Blencong oil-lamp screen casts flickering shadow puppets — it belongs to Wayang Kulit!',
  },
  {
    id: 'shadow_puppet',
    name: 'Leather Shadow Puppet',
    shortCue: 'Shadow Puppet',
    tradition: 'wayang',
    sheetKey: 'props_wayang',
    frameIndex: 1,
    rareCapable: false,
    plainDefinition:
      'Hand-carved from buffalo hide with tiny lacy cutouts so lantern light shines through the puppet’s silhouette.',
    realWorldWorkflow:
      'Museum curators store leather puppets flat in climate-controlled trays so the carved hide never warps.',
    wrongMatchHint:
      'Carved leather shadow puppets are the stars of Southeast Asian Wayang Kulit!',
  },
  {
    id: 'dalang_rod',
    name: "Dalang's Control Rod",
    shortCue: 'Dalang Rod',
    tradition: 'wayang',
    sheetKey: 'props_wayang',
    frameIndex: 2,
    rareCapable: false,
    plainDefinition:
      'A smooth curved horn rod used by the Dalang (master puppeteer) to move a shadow puppet’s arms and bring characters to life.',
    realWorldWorkflow:
      'Puppetry technicians inspect and tie horn joints before every show so the puppeteer has effortless wrist control.',
    wrongMatchHint:
      'The Dalang uses curved control rods to animate puppets in Wayang Kulit!',
  },
  {
    id: 'gamelan_gong',
    name: 'Gamelan Bronze Gong',
    shortCue: 'Gamelan Gong',
    tradition: 'wayang',
    sheetKey: 'props_wayang',
    frameIndex: 3,
    rareCapable: true,
    plainDefinition:
      'A deep resonant bronze gong played in a Javanese gamelan orchestra to signal scene changes and dramatic entrances.',
    realWorldWorkflow:
      'Sound engineers and ensemble leaders place bronze gongs behind the Dalang so musical cues stay tightly synced to the story.',
    wrongMatchHint:
      'Resonant Gamelan bronze gongs accompany Southeast Asian Wayang Kulit!',
  },

  // Noh & Kabuki (props_noh_4x1)
  {
    id: 'hanamichi',
    name: 'Wooden Hanamichi Runway',
    shortCue: 'Hanamichi',
    tradition: 'noh',
    sheetKey: 'props_noh',
    frameIndex: 0,
    rareCapable: true,
    plainDefinition:
      'A raised wooden walkway ("flower path") stretching right through the audience so Kabuki actors make dramatic close-up entrances.',
    realWorldWorkflow:
      'Stage carpenters build and polish the hanamichi planks to support energetic footwork right beside the audience seats.',
    wrongMatchHint:
      'The wooden Hanamichi runway is a signature walkway of Japanese Noh & Kabuki!',
  },
  {
    id: 'noh_mask',
    name: 'Carved Noh Mask',
    shortCue: 'Noh Mask',
    tradition: 'noh',
    sheetKey: 'props_noh',
    frameIndex: 1,
    rareCapable: true,
    plainDefinition:
      'A hand-carved cypress wood mask whose expression seems to shift from joy to sorrow simply when the actor tilts their head.',
    realWorldWorkflow:
      'Backstage dressers handle Noh masks only by their silk cords to protect the delicate natural pigments.',
    wrongMatchHint:
      'Serene carved wooden masks that shift mood with head tilt belong to Japanese Noh & Kabuki!',
  },
  {
    id: 'suriashi',
    name: 'Slow Suriashi Glide',
    shortCue: 'Suriashi Step',
    tradition: 'noh',
    sheetKey: 'props_noh',
    frameIndex: 2,
    rareCapable: false,
    plainDefinition:
      'A smooth sliding walk in white tabi socks where the actor’s heels stay low to the cypress floor, creating a floating, dreamlike motion.',
    realWorldWorkflow:
      'Stagehands sweep and buff the hinoki wood floor before curtain so actors can glide silently in cotton tabi.',
    wrongMatchHint:
      'Gliding in white tabi socks (suriashi) is a signature movement of Japanese Noh & Kabuki!',
  },
  {
    id: 'mie_pose',
    name: 'Kabuki Mie Pose Fan',
    shortCue: 'Mie Pose Fan',
    tradition: 'noh',
    sheetKey: 'props_noh',
    frameIndex: 3,
    rareCapable: false,
    plainDefinition:
      'A bold folding fan used during a "mie"—a dramatic frozen pose at the peak of a Kabuki scene to spotlight intense emotion.',
    realWorldWorkflow:
      'Percussionists strike wooden clappers (hyoshigi) right on the actor’s mie freeze to heighten audience applause.',
    wrongMatchHint:
      'Bold folding fans and frozen Mie poses belong to Japanese Noh & Kabuki!',
  },

  // Natyashastra (props_natya_4x1)
  {
    id: 'rasa_face',
    name: 'Rasa Facial Expression',
    shortCue: 'Rasa Expression',
    tradition: 'natya',
    sheetKey: 'props_natya',
    frameIndex: 0,
    rareCapable: true,
    plainDefinition:
      'Rasa means "flavor" or emotional essence—like joy, wonder, or courage—shared clearly through the performer’s eyes and eyebrows.',
    realWorldWorkflow:
      'Acting teachers use the nine classical rasas to help students communicate clear feelings even to the back row.',
    wrongMatchHint:
      'Rasa ("emotional flavor") expressions come from Sanskrit Natyashastra!',
  },
  {
    id: 'mudra_hand',
    name: 'Hand Mudra Gesture',
    shortCue: 'Mudra Gesture',
    tradition: 'natya',
    sheetKey: 'props_natya',
    frameIndex: 1,
    rareCapable: false,
    plainDefinition:
      'A symbolic hand position (mudra) that acts like visual poetry, representing a blooming lotus, a bird, a river, or a feeling.',
    realWorldWorkflow:
      'Choreographers rehearse mudra sequences with lighting cues so every finger shape reads crisply from across the hall.',
    wrongMatchHint:
      'Symbolic hand gestures called Mudras belong to Sanskrit Natyashastra!',
  },
  {
    id: 'abhinaya_scroll',
    name: 'Abhinaya Story Scroll',
    shortCue: 'Abhinaya Scroll',
    tradition: 'natya',
    sheetKey: 'props_natya',
    frameIndex: 2,
    rareCapable: false,
    plainDefinition:
      'Abhinaya is the art of "leading the audience toward" a story by combining movement, voice, costume, and genuine emotion.',
    realWorldWorkflow:
      'Archivists and directors study illustrated treatises to keep classical storytelling gestures accurate across generations.',
    wrongMatchHint:
      'Abhinaya storytelling diagrams come from the Sanskrit Natyashastra tradition!',
  },
  {
    id: 'stage_mandala',
    name: 'Sacred Stage Mandala',
    shortCue: 'Stage Mandala',
    tradition: 'natya',
    sheetKey: 'props_natya',
    frameIndex: 3,
    rareCapable: true,
    plainDefinition:
      'A geometric design laid out before performance to honor the theater space and organize where musicians and dancers stand.',
    realWorldWorkflow:
      'Stage managers use floor geometry and markings to keep ensemble spacing balanced during complex dance-dramas.',
    wrongMatchHint:
      'Sacred geometric stage mandalas are part of Sanskrit Natyashastra!',
  },

  // Commedia dell'arte (props_commedia_4x1)
  {
    id: 'lazzi_hat',
    name: 'Lazzi Comedy Bit',
    shortCue: 'Lazzi Bit',
    tradition: 'commedia',
    sheetKey: 'props_commedia',
    frameIndex: 0,
    rareCapable: true,
    plainDefinition:
      'A rehearsed physical comedy gag—like tripping over a hat or juggling snacks—dropped into an improvised scene for big laughs.',
    realWorldWorkflow:
      'Improv comedy coaches still teach physical "bits" so actors can keep a scene lively if someone forgets a line.',
    wrongMatchHint:
      'Playful Lazzi comedy bits are a hallmark of Italian Commedia dell\'arte!',
  },
  {
    id: 'half_mask',
    name: 'Leather Half-Mask',
    shortCue: 'Half-Mask',
    tradition: 'commedia',
    sheetKey: 'props_commedia',
    frameIndex: 1,
    rareCapable: false,
    plainDefinition:
      'A sculpted leather mask covering only the upper face so the comedian’s mouth stays free to speak fast, witty improvised dialogue.',
    realWorldWorkflow:
      'Artisans mold wet leather over wooden forms so each stock character (like Harlequin) has an unmistakable silhouette.',
    wrongMatchHint:
      'Expressive leather half-masks for fast comedic speech belong to Commedia dell\'arte!',
  },
  {
    id: 'canovaccio',
    name: 'Canovaccio Scenario',
    shortCue: 'Canovaccio',
    tradition: 'commedia',
    sheetKey: 'props_commedia',
    frameIndex: 2,
    rareCapable: false,
    plainDefinition:
      'A brief outline pinned backstage listing entrances, exits, and plot twists—actors invent all the actual spoken lines on the spot!',
    realWorldWorkflow:
      'Stage managers still post scene-by-scene cue sheets backstage so every actor knows when to enter without a full script.',
    wrongMatchHint:
      'Pinned backstage improv outlines (Canovaccio) belong to Italian Commedia dell\'arte!',
  },
  {
    id: 'battocchio',
    name: 'Slapstick Battocchio',
    shortCue: 'Slapstick Prop',
    tradition: 'commedia',
    sheetKey: 'props_commedia',
    frameIndex: 3,
    rareCapable: true,
    plainDefinition:
      'Two hinged wooden paddles that clap together with a loud "SLAP!" without hurting anyone—this prop gave "slapstick comedy" its name!',
    realWorldWorkflow:
      'Prop masters design safe noisemaker props so stage fights sound dramatic while keeping performers completely safe.',
    wrongMatchHint:
      'The wooden Battocchio ("slapstick") comedy clapper comes from Commedia dell\'arte!',
  },
];

export const ACTS: ActConfig[] = [
  {
    actNumber: 1,
    roman: 'Act I',
    title: 'Opening Lanterns',
    subtitle: 'Southeast Asian Wayang Kulit & Japanese Noh/Kabuki',
    traditions: ['wayang', 'noh'],
    targetMatches: 6,
    durationSeconds: 70,
    conveyorSpeed: 64,
    spawnIntervalSec: 3.1,
    maxOnBelt: 4,
    vipIntervalSec: 999,
    vipDurationSec: 0,
    rareChance: 0,
    realWorldFocus:
      'Stagehand Prop Check-In: Real festival crews sort incoming crates by cultural troupe before tech rehearsal begins.',
  },
  {
    actNumber: 2,
    roman: 'Act II',
    title: 'Masks & Improv',
    subtitle: "Introducing Commedia dell'arte & VIP Scholar Visits",
    traditions: ['wayang', 'noh', 'commedia'],
    targetMatches: 9,
    durationSeconds: 80,
    conveyorSpeed: 76,
    spawnIntervalSec: 2.7,
    maxOnBelt: 4,
    vipIntervalSec: 14,
    vipDurationSec: 16,
    rareChance: 0.35,
    realWorldFocus:
      'Curator Program Review: Visiting theater historians inspect rare classical artifacts and award festival honors for authentic staging.',
  },
  {
    actNumber: 3,
    roman: 'Act III',
    title: 'The Sacred Stage',
    subtitle: 'All Four Global Traditions — Introducing Natyashastra',
    traditions: ['wayang', 'noh', 'natya', 'commedia'],
    targetMatches: 12,
    durationSeconds: 90,
    conveyorSpeed: 84,
    spawnIntervalSec: 2.45,
    maxOnBelt: 5,
    vipIntervalSec: 15,
    vipDurationSec: 16,
    rareChance: 0.36,
    realWorldFocus:
      'Cross-Cultural Stage Management: International festivals coordinate props, floor geometry, and sound cues across four living traditions at once.',
  },
  {
    actNumber: 4,
    roman: 'Act IV',
    title: 'Grand World Encore',
    subtitle: 'Full Festival Finale — Master Curator Challenge',
    traditions: ['wayang', 'noh', 'natya', 'commedia'],
    targetMatches: 15,
    durationSeconds: 95,
    conveyorSpeed: 96,
    spawnIntervalSec: 2.15,
    maxOnBelt: 5,
    vipIntervalSec: 13,
    vipDurationSec: 18,
    rareChance: 0.42,
    realWorldFocus:
      'Master Festival Archivist: Keeping every tradition’s signature craft authentic under live opening-night pressure.',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    eyebrow: 'Welcome, Festival Curator!',
    title: 'Theater Around the World',
    body: 'Great theater didn’t begin or end in one place! As our World Stage Curator, you’ll match signature staging props moving along the backstage conveyor to their living cultural booths before the curtain closes.',
    vocabTerm: 'Stagecraft',
    vocabDef:
      'All the creative tools that bring a performance to life—lighting, masks, runways, music, movement, and props.',
    icon: '🏮',
    imageSrc: 'assets/sprites/vip_scholar.png',
  },
  {
    eyebrow: 'How to Sort Props',
    title: 'Drag, Tap, or Press Keys 1–4',
    body: 'Grab any prop card off the moving conveyor and drop it onto its matching tradition booth—or simply tap a prop, then tap its booth! On a keyboard, keys 1–4 send the front or selected prop straight to a booth.',
    vocabTerm: 'Audience Approval & Curtain Timer',
    vocabDef:
      'Every right match earns applause and points. Mistakes lower Audience Approval, so read the friendly hint if you slip—and reach the Act’s match goal before the Curtain Timer runs out!',
    icon: '🎭',
  },
  {
    eyebrow: 'Act I Spotlight',
    title: 'Wayang Kulit & Noh / Kabuki',
    body: 'In Act I, you’ll sort between two rich Asian traditions: Southeast Asian Wayang Kulit (oil-lamp shadow screens, carved leather puppets, gamelan gongs) and Japanese Noh & Kabuki (wooden hanamichi runways, carved masks, gliding tabi steps). Let’s try your first match!',
    vocabTerm: 'Wayang Kulit & Hanamichi',
    vocabDef:
      'Wayang Kulit means "leather shadow puppetry." A Hanamichi ("flower path") is a wooden runway connecting the stage right through the audience.',
    icon: '✨',
  },
];

export const CONCEPT_POPUPS: Record<string, PopupDialogueData> = {
  new_tradition_commedia: {
    id: 'new_tradition_commedia',
    eyebrow: 'New Tradition Unlocked — Act II',
    title: "Italian Commedia dell'arte",
    body: "Welcome a third booth to the festival! Commedia dell'arte was lively Renaissance street comedy where masked actors improvised hilarious scenes using pinned backstage outlines instead of full scripts.",
    vocabTerm: 'Lazzi & Canovaccio',
    vocabDef:
      'Lazzi are rehearsed physical comedy bits (like tumbling or slapstick gags), and a Canovaccio is the short plot outline pinned backstage.',
    icon: '🃏',
    imageSrc: 'assets/sprites/booth_commedia.png',
    ctaLabel: 'Open Act II!',
  },
  vip_scholar_first: {
    id: 'vip_scholar_first',
    eyebrow: 'Special Guest Arriving!',
    title: 'VIP Scholar & Rare Classical Props',
    body: 'A visiting Theater Scholar has arrived in the festival box! While they are watching, keep an eye out for Rare Classical Elements marked with a golden crown and sparkle halo. Matching them awards huge bonus points and restores Audience Approval!',
    vocabTerm: 'Rare Classical Element',
    vocabDef:
      'An iconic historical centerpiece—like a Blencong oil-lamp screen, Carved Noh Mask, or Slapstick Battocchio—treasured by theater historians.',
    icon: '👑',
    imageSrc: 'assets/sprites/vip_scholar.png',
    ctaLabel: 'Impress the Scholar!',
  },
  new_tradition_natya: {
    id: 'new_tradition_natya',
    eyebrow: 'New Tradition Unlocked — Act III',
    title: 'Sanskrit Natyashastra',
    body: 'All four global stages are now open! The Natyashastra is an ancient South Asian encyclopedia of theater teaching how expressive faces, hand gestures, and sacred stage geometry unite dance and drama.',
    vocabTerm: 'Rasa & Mudra',
    vocabDef:
      'Rasa is the emotional "flavor" (like joy, wonder, or courage) a performer shares; Mudras are symbolic hand gestures that tell stories without words.',
    icon: '🪷',
    imageSrc: 'assets/sprites/booth_natya.png',
    ctaLabel: 'Open Act III!',
  },
  act_iv_encore: {
    id: 'act_iv_encore',
    eyebrow: 'Festival Finale — Act IV',
    title: 'Grand World Encore',
    body: 'It’s opening night of the International Festival! All four traditions are performing at full tempo with frequent VIP Scholar visits. Use everything you’ve learned—and check the Glossary anytime if you want a refresher.',
    vocabTerm: 'Real-World Stage Management',
    vocabDef:
      'Professional festival curators keep backstage workflows calm and organized so diverse artists from around the world shine together.',
    icon: '🌟',
    imageSrc: 'assets/sprites/vip_scholar.png',
    ctaLabel: 'Begin the Encore!',
  },
};

export function getPropById(id: string): PropElementDef | undefined {
  return PROP_ELEMENTS.find((p) => p.id === id);
}

export function getPropsForTraditions(traditions: TraditionId[]): PropElementDef[] {
  return PROP_ELEMENTS.filter((p) => traditions.includes(p.tradition));
}
