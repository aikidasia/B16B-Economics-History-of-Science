import type {
  ConceptId,
  ConceptPopupData,
  GlossaryEntry,
  LevelData,
  TutorialTryCard,
} from '../types';

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'sbi',
    term: 'SBI Model (Situation–Behavior–Impact)',
    shortTag: '3-Step Feedback',
    definition:
      'A clear, blame-free way to share feedback in 3 parts: When/Where it happened (Situation), What you observed (Behavior), and How it affected the team or project (Impact).',
    example:
      '"In today\'s robotics check-in (S), the sensor test wasn\'t run yet (B), so we don\'t know if the bot will stop before Friday\'s demo (I)."',
  },
  {
    id: 'psych_safety',
    term: 'Psychological Safety',
    shortTag: 'Trust Gauge',
    definition:
      'Feeling safe to speak up, admit mistakes, and ask for help on a team without worrying about being embarrassed or blamed.',
    example:
      'When teammates feel safe, they share blockers early instead of hiding them.',
  },
  {
    id: 'project_quality',
    term: 'Project Quality',
    shortTag: 'Clarity Gauge',
    definition:
      'How clear, complete, and dependable your team\'s shared work is — from robot code and science slides to event posters.',
    example:
      'Honest, specific feedback helps teams fix real problems fast so the final project shines.',
  },
  {
    id: 'open_ended',
    term: 'Open-Ended Question',
    shortTag: 'Coaching Tool',
    definition:
      'A curious question starting with "What..." or "How..." that invites your teammate to think and co-create a solution, instead of a "Yes/No" or blaming "Why did you...?" question.',
    example:
      '"What support would make it easiest to test the sensor together before tomorrow?"',
  },
  {
    id: 'care_challenge',
    term: 'Care Personally + Challenge Directly',
    shortTag: 'The Balance Point',
    definition:
      'The sweet spot of high-trust leadership: showing you genuinely care about your teammate as a person while still being honest and clear about the work.',
    example:
      'Both Psychological Safety and Project Quality rise together when you stay on the fulcrum!',
  },
  {
    id: 'polite_silence',
    term: 'Polite Silence',
    shortTag: 'Too Vague',
    definition:
      'Staying quiet or saying "No worries, it\'s fine!" to avoid an awkward moment. It feels nice for a second, but leaves problems unfixed and teammates guessing.',
    example:
      'Saying "Don\'t stress about the slides!" when the presentation is due tomorrow morning.',
  },
  {
    id: 'harsh_attack',
    term: 'Harsh Attack',
    shortTag: 'Too Blaming',
    definition:
      'Judging someone\'s personality or blaming them ("You\'re always careless!"). It hurts Psychological Safety and makes people defensive instead of helpful.',
    example:
      'Saying "You never pull your weight" instead of describing one specific task.',
  },
];

export const CONCEPT_POPUPS: Record<ConceptId, ConceptPopupData> = {
  fulcrum_intro: {
    id: 'fulcrum_intro',
    badge: 'Core Principle',
    title: 'Balance Care + Clarity on the Fulcrum',
    summary:
      'Great team leaders keep two things in balance: Psychological Safety (feeling respected and safe) and Project Quality (doing great work together).',
    bullets: [
      {
        label: 'Harsh Attack',
        text: 'Pushes hard without care — hurts trust and makes teammates shut down.',
      },
      {
        label: 'Polite Silence',
        text: 'Stays vague to avoid awkwardness — feels polite, but lets mistakes slide.',
      },
      {
        label: 'Balanced Feedback',
        text: 'Cares personally AND challenges directly — both gauges rise together!',
      },
    ],
    buttonLabel: 'Got It — Let\'s Practice!',
  },
  sbi_model: {
    id: 'sbi_model',
    badge: 'New Tool Unlocked',
    title: 'Meet the SBI Feedback Model',
    summary:
      'Instead of guessing or blaming, build your feedback in 3 simple, plain-language steps:',
    bullets: [
      {
        label: 'S — Situation',
        text: 'Name the exact time and place (e.g. "At yesterday\'s robotics build...").',
      },
      {
        label: 'B — Behavior',
        text: 'Describe only what you saw or heard — facts, never labels or insults.',
      },
      {
        label: 'I — Impact',
        text: 'Share how it affected the team or project so everyone sees why it matters.',
      },
    ],
    buttonLabel: 'Start Level 1',
  },
  open_ended: {
    id: 'open_ended',
    badge: 'Workflow & Coaching',
    title: 'Open-Ended Questions in Shared Docs',
    summary:
      'In real school and studio projects, feedback often starts inside a shared doc comment. Pair clear SBI facts with an Open-Ended Question so your teammate helps build the fix.',
    bullets: [
      {
        label: 'Avoid "Why didn\'t you...?"',
        text: '"Why" questions can sound like an interrogation and trigger defensiveness.',
      },
      {
        label: 'Ask "What..." or "How..."',
        text: 'Example: "How can we split the final charts so it feels doable tonight?"',
      },
      {
        label: 'Shared Doc Workflow',
        text: 'Watch the live Shared Doc Comment card update as your feedback turns tension into a clear action plan!',
      },
    ],
    buttonLabel: 'Start Level 2',
  },
  mediation: {
    id: 'mediation',
    badge: 'Advanced Leadership',
    title: 'Mediating a Creative Disagreement',
    summary:
      'When two teammates clash over creative ideas, a high-trust leader doesn\'t pick a favorite. You use neutral SBI + bridging questions to help them align on a shared goal.',
    bullets: [
      {
        label: 'Stay Neutral',
        text: 'Describe what happened in the meeting without blaming either teammate.',
      },
      {
        label: 'Name the Shared Goal',
        text: 'Remind everyone what the whole team wants to achieve together.',
      },
      {
        label: 'Team Retro Note',
        text: 'Capture the final agreement on the live Team Retro board so both voices are honored.',
      },
    ],
    buttonLabel: 'Start Level 3',
  },
};

export const TUTORIAL_TRY_CARDS: TutorialTryCard[] = [
  {
    id: 'tut_harsh',
    label: 'Harsh Attack',
    quote: '"Maya, you\'re so disorganized — you always forget to test your code!"',
    tone: 'harsh',
    safety: 22,
    quality: 54,
    mayaExpression: 0,
    resultTitle: 'Scale Tilts Hard — Trust Drops!',
    resultText:
      'Labeling Maya as "disorganized" makes her feel attacked. Psychological Safety crashes, so she shuts down instead of fixing the bug.',
  },
  {
    id: 'tut_vague',
    label: 'Polite Silence',
    quote: '"Oh, don\'t worry about the robot sensor at all, I\'m sure it\'ll be fine!"',
    tone: 'vague',
    safety: 64,
    quality: 26,
    mayaExpression: 1,
    resultTitle: 'Scale Tilts Left — Quality Drops!',
    resultText:
      'Hiding the problem avoids awkwardness right now, but the robot might fail at Friday\'s demo — and Maya never learns what was needed.',
  },
  {
    id: 'tut_balanced',
    label: 'Balanced SBI + Question',
    quote:
      '"In today\'s lab (S), the distance sensor wasn\'t tested yet (B), so we\'re unsure if the bot stops on time (I). What would help us test it together?"',
    tone: 'balanced',
    safety: 86,
    quality: 86,
    mayaExpression: 2,
    resultTitle: 'Perfect Fulcrum Balance!',
    resultText:
      'You cared personally AND challenged directly! Both Psychological Safety and Project Quality rise together, and Maya feels ready to team up.',
  },
];

export const LEVELS: LevelData[] = [
  {
    id: 1,
    code: 'LEVEL 1',
    title: 'Robotics Club Check-In',
    setting: 'After-School Robotics Lab • 2 Days Before Demo',
    skillFocus: 'SBI Model Basics + Team Standup Board',
    conceptPopupId: 'sbi_model',
    startSafety: 48,
    startQuality: 46,
    workflow: {
      toolType: 'standup_board',
      title: 'Robotics Standup Board',
      subtitle: 'Sprint: Regional Demo Bot',
      items: [
        { label: 'Chassis Assembly', status: 'Done', tone: 'good' },
        { label: 'Sensor Stop Test (Maya)', status: 'Blocked / Unchecked', tone: 'warn' },
        { label: 'Demo Run-Through', status: 'Waiting', tone: 'neutral' },
      ],
    },
    trophyTitle: 'SBI Builder Trophy',
    trophyTakeaway:
      'You transformed a tense check-in into a crisp Situation–Behavior–Impact statement and invited Maya to co-create the fix!',
    rounds: [
      {
        id: 'l1_r1',
        stepBadge: 'Step 1 of 3 • Situation & Behavior',
        promptTitle: 'Transform this vague/harsh draft into clear facts (S + B):',
        vagueDraftLabel: 'Rough First Thought',
        vagueDraftText: '"You\'ve been slacking on the robot sensor all week."',
        speaker: 'maya',
        speakerName: 'Maya',
        speakerRole: 'Robotics Programmer',
        speakerLine:
          '"Hey... I know I got quiet in standup. The sensor code was acting weird, so I just moved on to something else."',
        initialExpression: 0,
        options: [
          {
            id: 'l1_r1_balanced',
            text: '"During today\'s standup check-in (S), I noticed the sensor stop test stayed unchecked on our board (B)."',
            tone: 'balanced',
            styleLabel: 'Clear Situation + Behavior',
            safetyDelta: 18,
            qualityDelta: 18,
            teammateReply:
              '"Yeah, that\'s fair. Seeing it on the board like that makes sense — I didn\'t realize it was holding things up."',
            teammateExpression: 1,
            coachTip:
              'Great! You named the exact moment (Situation) and what you observed (Behavior) with zero blame.',
            sbiSnippet: {
              part: 'S',
              text: 'In today\'s standup, the sensor stop test stayed unchecked on the board.',
            },
            workflowPatch: [
              { label: 'Chassis Assembly', status: 'Done', tone: 'good' },
              { label: 'Sensor Stop Test (Maya)', status: 'Reviewing Together', tone: 'neutral' },
              { label: 'Demo Run-Through', status: 'Waiting', tone: 'neutral' },
            ],
          },
          {
            id: 'l1_r1_harsh',
            text: '"You always bail whenever the code gets hard, Maya. That\'s not being a team player."',
            tone: 'harsh',
            styleLabel: 'Harsh Attack',
            safetyDelta: -16,
            qualityDelta: 4,
            teammateReply:
              '"I\'m not bailing! I stayed late yesterday fixing the wheel motor. Never mind, I\'ll just work alone."',
            teammateExpression: 0,
            coachTip:
              'Words like "always" attack character instead of naming one specific behavior. Try focusing on the exact fact!',
          },
          {
            id: 'l1_r1_vague',
            text: '"No worries at all! Coding is tricky, just get to it whenever you feel like it."',
            tone: 'vague',
            styleLabel: 'Polite Silence',
            safetyDelta: 4,
            qualityDelta: -14,
            teammateReply:
              '"Oh, okay! I guess it\'s not urgent then — I\'ll look at it next week."',
            teammateExpression: 1,
            coachTip:
              'Polite silence feels friendly, but leaves Maya thinking the test isn\'t urgent before Friday\'s demo.',
          },
        ],
      },
      {
        id: 'l1_r2',
        stepBadge: 'Step 2 of 3 • Impact',
        promptTitle: 'Explain the Impact (I) clearly so Maya sees why it matters:',
        vagueDraftLabel: 'Rough First Thought',
        vagueDraftText: '"It\'s going to ruin everything for all of us."',
        speaker: 'maya',
        speakerName: 'Maya',
        speakerRole: 'Robotics Programmer',
        speakerLine:
          '"I figured the drive team could still practice turns even without the distance sensor tested, right?"',
        initialExpression: 1,
        options: [
          {
            id: 'l1_r2_vague',
            text: '"Yeah, maybe! Let\'s just hope the bot doesn\'t bump anything on Friday."',
            tone: 'vague',
            styleLabel: 'Polite Silence',
            safetyDelta: 2,
            qualityDelta: -14,
            teammateReply:
              '"Cool, fingers crossed then!"',
            teammateExpression: 1,
            coachTip:
              'Hoping for the best hides the real impact on the team\'s safety and demo score.',
          },
          {
            id: 'l1_r2_balanced',
            text: '"Without that test, the drive team can\'t practice safe braking, so we risk losing demo points on Friday (I)."',
            tone: 'balanced',
            styleLabel: 'Clear Impact',
            safetyDelta: 17,
            qualityDelta: 18,
            teammateReply:
              '"Oh! I didn\'t connect that to the braking drills. I definitely want the drive team to feel ready."',
            teammateExpression: 1,
            coachTip:
              'Spot on! Connecting the behavior to the team\'s shared goal builds clarity without making it personal.',
            sbiSnippet: {
              part: 'I',
              text: 'Without it, the drive team can\'t practice safe braking before Friday\'s demo.',
            },
            workflowPatch: [
              { label: 'Chassis Assembly', status: 'Done', tone: 'good' },
              { label: 'Sensor Stop Test (Maya)', status: 'Priority Agreed', tone: 'good' },
              { label: 'Demo Run-Through', status: 'Scheduled', tone: 'neutral' },
            ],
          },
          {
            id: 'l1_r2_harsh',
            text: '"If we lose at the demo, everyone will know it was because your sensor wasn\'t ready."',
            tone: 'harsh',
            styleLabel: 'Harsh Attack',
            safetyDelta: -16,
            qualityDelta: 3,
            teammateReply:
              '"Wow, okay... I didn\'t realize I was the only person responsible for the whole demo."',
            teammateExpression: 0,
            coachTip:
              'Threatening blame makes teammates anxious instead of focused on solving the problem together.',
          },
        ],
      },
      {
        id: 'l1_r3',
        stepBadge: 'Step 3 of 3 • Open-Ended Question',
        promptTitle: 'Ask an Open-Ended Question to help Maya find her own solution:',
        vagueDraftLabel: 'Rough First Thought',
        vagueDraftText: '"Just give me the laptop and I\'ll fix it myself."',
        speaker: 'maya',
        speakerName: 'Maya',
        speakerRole: 'Robotics Programmer',
        speakerLine:
          '"I really do want to get it working, I just kept getting stuck on the calibration loop."',
        initialExpression: 1,
        options: [
          {
            id: 'l1_r3_harsh',
            text: '"Why didn\'t you ask for help two days ago instead of sitting on it?"',
            tone: 'harsh',
            styleLabel: 'Blaming "Why" Question',
            safetyDelta: -12,
            qualityDelta: 4,
            teammateReply:
              '"I didn\'t want to look clueless in front of the club... sorry."',
            teammateExpression: 0,
            coachTip:
              'Starting with "Why didn\'t you..." looks backward at fault. Forward-looking "What/How" questions invite solutions!',
          },
          {
            id: 'l1_r3_vague',
            text: '"Can you just promise to finish it tonight?"',
            tone: 'vague',
            styleLabel: 'Closed Yes/No Question',
            safetyDelta: -4,
            qualityDelta: -6,
            teammateReply:
              '"Uh... I guess? Even though I\'m still stuck on the calibration bug."',
            teammateExpression: 0,
            coachTip:
              'A yes/no question doesn\'t uncover what\'s blocking Maya. Try an open-ended "What" or "How" question!',
          },
          {
            id: 'l1_r3_balanced',
            text: '"What part of the calibration loop feels trickiest, and how could we pair up for 15 minutes to unblock it?"',
            tone: 'balanced',
            styleLabel: 'Open-Ended Coaching',
            safetyDelta: 17,
            qualityDelta: 18,
            teammateReply:
              '"That would help so much! If you watch the sensor readout while I tweak the threshold, we can finish before lab ends!"',
            teammateExpression: 2,
            coachTip:
              'Awesome leadership! Open-ended coaching helps teammates own the solution while feeling supported.',
            sbiSnippet: {
              part: 'Q',
              text: 'What part feels trickiest, and how could we pair up for 15 minutes to unblock it?',
            },
            workflowPatch: [
              { label: 'Chassis Assembly', status: 'Done', tone: 'good' },
              { label: 'Sensor Stop Test (Maya)', status: 'Paired & Tested!', tone: 'good' },
              { label: 'Demo Run-Through', status: 'Ready for Friday!', tone: 'good' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 2,
    code: 'LEVEL 2',
    title: 'Science Fair Shared Doc Review',
    setting: 'Group Study Table • Shared Slide Deck Due Tomorrow',
    skillFocus: 'De-Escalating Defensiveness + Shared Doc Comments',
    conceptPopupId: 'open_ended',
    startSafety: 46,
    startQuality: 44,
    workflow: {
      toolType: 'doc_comment',
      title: 'Shared Deck: Solar_Water_Filter.deck',
      subtitle: 'Comment on Slide 4 — Results Graph',
      items: [
        { label: 'Slide 4 Draft', status: 'Missing Data Chart', tone: 'warn' },
        { label: 'Comment Thread', status: 'Unresolved Flag', tone: 'warn' },
        { label: 'Speaker Notes', status: 'Pending', tone: 'neutral' },
      ],
    },
    trophyTitle: 'Clarity Coach Trophy',
    trophyTakeaway:
      'You turned a stressful missed deadline in a shared doc into a calm SBI check-in and helped Leo build a realistic plan!',
    rounds: [
      {
        id: 'l2_r1',
        stepBadge: 'Step 1 of 3 • Objective Situation & Behavior',
        promptTitle: 'Leo feels defensive after missing a deadline. Ground the feedback in SBI facts:',
        vagueDraftLabel: 'Harsh Doc Comment Draft',
        vagueDraftText: '"Slide 4 is a mess. Did you even read the rubric?"',
        speaker: 'leo',
        speakerName: 'Leo',
        speakerRole: 'Science Fair Partner',
        speakerLine:
          '"Look, I\'ve had two quizzes and band practice. I threw bullet notes on Slide 4 — I guess I\'m just terrible at science slides."',
        initialExpression: 0,
        options: [
          {
            id: 'l2_r1_harsh',
            text: '"Everyone is busy, Leo. Leaving half-done bullet notes at the last minute is super unfair to us."',
            tone: 'harsh',
            styleLabel: 'Harsh Attack',
            safetyDelta: -16,
            qualityDelta: 4,
            teammateReply:
              '"Fine, take my name off the slide then. I was trying to keep up."',
            teammateExpression: 0,
            coachTip:
              'When someone is already stressed, piling on guilt shuts down problem-solving. Separate the person from the slide!',
          },
          {
            id: 'l2_r1_balanced',
            text: '"I know this week has been packed. On Slide 4 in our shared deck today (S), there are rough bullets but the test graph isn\'t added yet (B)."',
            tone: 'balanced',
            styleLabel: 'Care + Clear S & B',
            safetyDelta: 18,
            qualityDelta: 18,
            teammateReply:
              '"Thanks for understanding the crazy week. Yeah, I haven\'t turned the lab table into a chart yet."',
            teammateExpression: 1,
            coachTip:
              'Brilliant! Acknowledging his busy week shows personal care, while naming Slide 4\'s missing chart keeps it crystal clear.',
            sbiSnippet: {
              part: 'S',
              text: 'On Slide 4 in our shared deck today, rough bullets are up but the test graph isn\'t added yet.',
            },
            workflowPatch: [
              { label: 'Slide 4 Draft', status: 'Chart Identified', tone: 'neutral' },
              { label: 'Comment Thread', status: 'Constructive SBI', tone: 'good' },
              { label: 'Speaker Notes', status: 'Pending', tone: 'neutral' },
            ],
          },
          {
            id: 'l2_r1_vague',
            text: '"Don\'t say you\'re terrible! The bullets look totally fine, we\'ll wing it tomorrow."',
            tone: 'vague',
            styleLabel: 'Polite Silence',
            safetyDelta: 6,
            qualityDelta: -15,
            teammateReply:
              '"Really? Phew, okay, I\'ll close the doc then!"',
            teammateExpression: 2,
            coachTip:
              'Reassuring Leo is kind, but skipping the missing data chart hurts the whole group\'s Science Fair rubric score.',
          },
        ],
      },
      {
        id: 'l2_r2',
        stepBadge: 'Step 2 of 3 • Shared Impact',
        promptTitle: 'Share the Impact (I) on the presentation without blaming Leo:',
        vagueDraftLabel: 'Rough First Thought',
        vagueDraftText: '"The judges are going to fail our whole table."',
        speaker: 'leo',
        speakerName: 'Leo',
        speakerRole: 'Science Fair Partner',
        speakerLine:
          '"Do we really need a full graph? I wrote the three filtration numbers in the bullets already."',
        initialExpression: 1,
        options: [
          {
            id: 'l2_r2_balanced',
            text: '"Judges scan the visuals first — without the comparison chart, they might miss how much cleaner our water filter got (I)."',
            tone: 'balanced',
            styleLabel: 'Clear Project Impact',
            safetyDelta: 18,
            qualityDelta: 19,
            teammateReply:
              '"Ooh, good point. Our filter jumped from 40% to 92% clarity — a bar chart would actually make that pop!"',
            teammateExpression: 1,
            coachTip:
              'Nicely framed! You showed how the chart highlights the team\'s real achievement, turning feedback into motivation.',
            sbiSnippet: {
              part: 'I',
              text: 'Without the comparison chart, judges might miss how much cleaner our filter got.',
            },
            workflowPatch: [
              { label: 'Slide 4 Draft', status: 'Bar Chart Planned', tone: 'good' },
              { label: 'Comment Thread', status: 'Aligned on Goal', tone: 'good' },
              { label: 'Speaker Notes', status: 'In Progress', tone: 'neutral' },
            ],
          },
          {
            id: 'l2_r2_vague',
            text: '"I mean, the bullets are okay-ish, maybe just add a sticker or something?"',
            tone: 'vague',
            styleLabel: 'Polite Silence',
            safetyDelta: 2,
            qualityDelta: -12,
            teammateReply:
              '"Haha, alright, I\'ll drop a water-drop clipart on it."',
            teammateExpression: 1,
            coachTip:
              'Softening the standard to avoid pushback leaves the project weaker than what Leo is capable of.',
          },
          {
            id: 'l2_r2_harsh',
            text: '"Obviously we need a graph! Nobody wants to read boring text walls."',
            tone: 'harsh',
            styleLabel: 'Harsh Attack',
            safetyDelta: -14,
            qualityDelta: 4,
            teammateReply:
              '"Okay, sorry my notes are boring... I\'ll just copy-paste something."',
            teammateExpression: 0,
            coachTip:
              'Calling a teammate\'s draft "boring" stings and lowers Psychological Safety.',
          },
        ],
      },
      {
        id: 'l2_r3',
        stepBadge: 'Step 3 of 3 • Open-Ended Coaching',
        promptTitle: 'Ask an Open-Ended Question to help Leo own the next step in the shared doc:',
        vagueDraftLabel: 'Rough First Thought',
        vagueDraftText: '"Just finish it by 8 PM, okay?"',
        speaker: 'leo',
        speakerName: 'Leo',
        speakerRole: 'Science Fair Partner',
        speakerLine:
          '"I get why the chart matters now. I\'m just not sure how to format it cleanly before band rehearsal."',
        initialExpression: 1,
        options: [
          {
            id: 'l2_r3_vague',
            text: '"Do you think you can finish it before band?"',
            tone: 'vague',
            styleLabel: 'Closed Yes/No Question',
            safetyDelta: -2,
            qualityDelta: -6,
            teammateReply:
              '"Probably not... I\'m still stuck on the spreadsheet tool."',
            teammateExpression: 0,
            coachTip:
              'Yes/no questions don\'t unlock creative ways to collaborate. Try asking "How..." or "What..."!',
          },
          {
            id: 'l2_r3_harsh',
            text: '"Why didn\'t you tell us earlier that you didn\'t know how to make charts?"',
            tone: 'harsh',
            styleLabel: 'Blaming "Why" Question',
            safetyDelta: -14,
            qualityDelta: 2,
            teammateReply:
              '"Because I didn\'t want to sound slow..."',
            teammateExpression: 0,
            coachTip:
              'Looking backward with "Why didn\'t you..." creates shame instead of momentum.',
          },
          {
            id: 'l2_r3_balanced',
            text: '"How would you like to tackle it — would starting a quick chart template together right now make the rest easy to finish?"',
            tone: 'balanced',
            styleLabel: 'Open-Ended Coaching',
            safetyDelta: 18,
            qualityDelta: 19,
            teammateReply:
              '"Yes! If we set up the two axes together in 5 minutes, I can plug in all the data and add speaker notes right after!"',
            teammateExpression: 2,
            coachTip:
              'Masterful! You gave Leo ownership and a concrete starting ramp, raising both trust and quality.',
            sbiSnippet: {
              part: 'Q',
              text: 'How would you like to tackle it — would starting a quick chart template together help?',
            },
            workflowPatch: [
              { label: 'Slide 4 Draft', status: 'Chart Complete!', tone: 'good' },
              { label: 'Comment Thread', status: 'Resolved ✓', tone: 'good' },
              { label: 'Speaker Notes', status: 'Ready for Fair!', tone: 'good' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 3,
    code: 'LEVEL 3',
    title: 'Mediating a Creative Disagreement',
    setting: 'Student Media & Showcase Studio • Team Planning',
    skillFocus: 'Neutral SBI Mediation + Team Retro Agreement',
    conceptPopupId: 'mediation',
    startSafety: 44,
    startQuality: 46,
    workflow: {
      toolType: 'team_retro',
      title: 'Team Retro & Decision Note',
      subtitle: 'Event: Spring Student Showcase',
      items: [
        { label: 'Visual Poster Theme (Zoe)', status: 'Minimalist Warm Ink', tone: 'neutral' },
        { label: 'Stage Lighting Mood (Leo)', status: 'Bold Neon Sync', tone: 'neutral' },
        { label: 'Team Alignment', status: 'Clashing Ideas', tone: 'warn' },
      ],
    },
    trophyTitle: 'Master Fulcrum Leader Trophy',
    trophyTakeaway:
      'You mediated a real creative clash without taking sides — using neutral SBI and bridging questions so Zoe & Leo created a stronger vision together!',
    rounds: [
      {
        id: 'l3_r1',
        stepBadge: 'Step 1 of 3 • Neutral Situation & Behavior',
        promptTitle: 'Zoe and Leo are talking over each other. Name what\'s happening without taking sides:',
        vagueDraftLabel: 'One-Sided Draft',
        vagueDraftText: '"Zoe, stop being so stubborn and let Leo do the lights."',
        speaker: 'zoe',
        speakerName: 'Zoe',
        speakerRole: 'Design Lead',
        speakerLine:
          '"Leo keeps cutting me off! If we blast neon lights on stage, it\'ll clash completely with our warm showcase posters!"',
        initialExpression: 0,
        secondarySpeaker: {
          id: 'leo',
          name: 'Leo',
          role: 'Stage & Audio Lead',
          initialExpression: 0,
          line: '"And Zoe won\'t even listen! A quiet poster vibe will put the audience to sleep!"',
        },
        options: [
          {
            id: 'l3_r1_balanced',
            text: '"In the last five minutes of planning (S), both of you started interrupting each other to defend your styles (B). Let\'s pause and hear each goal."',
            tone: 'balanced',
            styleLabel: 'Neutral SBI Reset',
            safetyDelta: 19,
            qualityDelta: 18,
            teammateReply:
              '"Okay... yeah, I did cut in too fast. I just care a lot about making the showcase look cohesive."',
            teammateExpression: 1,
            secondaryExpression: 1,
            coachTip:
              'Excellent mediation! Naming the shared behavior neutrally cools the room without making either teammate the villain.',
            sbiSnippet: {
              part: 'S',
              text: 'In the last five minutes, both teammates interrupted each other while defending their creative styles.',
            },
            workflowPatch: [
              { label: 'Visual Poster Theme (Zoe)', status: 'Goal: Cohesive Look', tone: 'good' },
              { label: 'Stage Lighting Mood (Leo)', status: 'Goal: High Energy', tone: 'good' },
              { label: 'Team Alignment', status: 'Listening Mode', tone: 'neutral' },
            ],
          },
          {
            id: 'l3_r1_harsh',
            text: '"Both of you are acting immature. Stop arguing right now or I\'m deciding the whole theme myself!"',
            tone: 'harsh',
            styleLabel: 'Harsh Takeover',
            safetyDelta: -18,
            qualityDelta: 2,
            teammateReply:
              '"Whatever, do it yourself then." (Both Zoe and Leo cross their arms and go silent.)',
            teammateExpression: 0,
            secondaryExpression: 0,
            coachTip:
              'Shutting teammates down with labels ("immature") kills Psychological Safety and loses both of their best ideas.',
          },
          {
            id: 'l3_r1_vague',
            text: '"Haha, creative sparks! Just work it out later, I\'m sure both ideas are awesome."',
            tone: 'vague',
            styleLabel: 'Polite Avoidance',
            safetyDelta: -4,
            qualityDelta: -14,
            teammateReply:
              '"No, we need an answer today or I can\'t print the posters!"',
            teammateExpression: 0,
            secondaryExpression: 0,
            coachTip:
              'Walking away from a real disagreement leaves tension simmering and stalls the project.',
          },
        ],
      },
      {
        id: 'l3_r2',
        stepBadge: 'Step 2 of 3 • Shared Team Impact',
        promptTitle: 'Connect the stalemate to the shared Impact (I) on the Showcase Event:',
        vagueDraftLabel: 'Rough First Thought',
        vagueDraftText: '"You two are wasting everyone\'s time."',
        speaker: 'zoe',
        speakerName: 'Zoe',
        speakerRole: 'Design Lead',
        speakerLine:
          '"I want people to recognize our showcase identity the moment they walk in — and Leo wants the crowd energized."',
        initialExpression: 1,
        secondarySpeaker: {
          id: 'leo',
          name: 'Leo',
          role: 'Stage & Audio Lead',
          initialExpression: 1,
        },
        options: [
          {
            id: 'l3_r2_vague',
            text: '"Maybe we just flip a coin so nobody feels bad?"',
            tone: 'vague',
            styleLabel: 'Polite Shortcut',
            safetyDelta: -4,
            qualityDelta: -12,
            teammateReply:
              '"A coin flip means one of us gets totally ignored..."',
            teammateExpression: 0,
            secondaryExpression: 0,
            coachTip:
              'Coin flips create a winner and a loser instead of blending the team\'s strengths!',
          },
          {
            id: 'l3_r2_harsh',
            text: '"If you don\'t compromise in two minutes, the whole showcase is going to look messy."',
            tone: 'harsh',
            styleLabel: 'Harsh Pressure',
            safetyDelta: -14,
            qualityDelta: 4,
            teammateReply:
              '"That\'s not fair — we\'re trying to figure it out!"',
            teammateExpression: 0,
            secondaryExpression: 0,
            coachTip:
              'Ultimatums add stress instead of clarity. Focus on the shared audience experience!',
          },
          {
            id: 'l3_r2_balanced',
            text: '"When design and lighting pull in opposite directions, guests feel confused and we miss the print deadline — whereas uniting both gives the show energy AND polish (I)."',
            tone: 'balanced',
            styleLabel: 'Shared Goal Impact',
            safetyDelta: 19,
            qualityDelta: 18,
            teammateReply:
              '"Honestly, energy plus polish is exactly what we both want! We\'re on the same side."',
            teammateExpression: 2,
            secondaryExpression: 2,
            coachTip:
              'Spot on! Highlighting the shared audience impact turns "me vs. you" into "us vs. the creative puzzle."',
            sbiSnippet: {
              part: 'I',
              text: 'Pulling apart stalls printing, while uniting warmth + energy gives guests an unforgettable show.',
            },
            workflowPatch: [
              { label: 'Visual Poster Theme (Zoe)', status: 'Warm + Bold Accent', tone: 'good' },
              { label: 'Stage Lighting Mood (Leo)', status: 'Amber + Coral Pulse', tone: 'good' },
              { label: 'Team Alignment', status: 'Shared Vision!', tone: 'good' },
            ],
          },
        ],
      },
      {
        id: 'l3_r3',
        stepBadge: 'Step 3 of 3 • Bridging Open-Ended Question',
        promptTitle: 'Ask a bridging Open-Ended Question so Zoe & Leo co-create the final Team Retro decision:',
        vagueDraftLabel: 'Rough First Thought',
        vagueDraftText: '"Can you both just agree to use orange?"',
        speaker: 'zoe',
        speakerName: 'Zoe',
        speakerRole: 'Design Lead',
        speakerLine:
          '"Wait — what if we use warm amber and coral spotlights during the upbeat music cues? That matches my poster palette!"',
        initialExpression: 2,
        secondarySpeaker: {
          id: 'leo',
          name: 'Leo',
          role: 'Stage & Audio Lead',
          initialExpression: 1,
          line: '"Ooh, warm amber + electric coral pulses! That actually looks way cooler than random neon."',
        },
        options: [
          {
            id: 'l3_r3_harsh',
            text: '"See? Why couldn\'t you two just think of that ten minutes ago?"',
            tone: 'harsh',
            styleLabel: 'Sarcastic Jab',
            safetyDelta: -15,
            qualityDelta: 2,
            teammateReply:
              '"Ouch... kind of kills the excitement."',
            teammateExpression: 0,
            secondaryExpression: 0,
            coachTip:
              'Never undercut a breakthrough with a sarcastic "why couldn\'t you earlier?" Celebrate and lock in the plan!',
          },
          {
            id: 'l3_r3_balanced',
            text: '"Love that blend! What next step should we write on our Team Retro note so you can test the lighting + poster colors together?"',
            tone: 'balanced',
            styleLabel: 'Bridging Open-Ended Question',
            safetyDelta: 18,
            qualityDelta: 18,
            teammateReply:
              '"Let\'s put a 10-minute color test after school tomorrow on the Retro board — we\'re going to crush this showcase!"',
            teammateExpression: 2,
            secondaryExpression: 2,
            coachTip:
              'Phenomenal! Your bridging question turned a creative clash into a real, shared action item with maximum trust and quality!',
            sbiSnippet: {
              part: 'Q',
              text: 'What next step should we write on our Team Retro note to test the colors together?',
            },
            workflowPatch: [
              { label: 'Visual Poster Theme (Zoe)', status: 'Approved ✓', tone: 'good' },
              { label: 'Stage Lighting Mood (Leo)', status: 'Amber + Coral Sync ✓', tone: 'good' },
              { label: 'Team Alignment', status: 'Retro Locked In ★', tone: 'good' },
            ],
          },
          {
            id: 'l3_r3_vague',
            text: '"Cool, sounds good. Are we done?"',
            tone: 'vague',
            styleLabel: 'Rushed Wrap-Up',
            safetyDelta: 2,
            qualityDelta: -8,
            teammateReply:
              '"Wait — who\'s bringing the color swatches tomorrow?"',
            teammateExpression: 1,
            secondaryExpression: 1,
            coachTip:
              'Ending too quickly skips the concrete next step! A quick open-ended check-in locks in ownership.',
          },
        ],
      },
    ],
  },
];
