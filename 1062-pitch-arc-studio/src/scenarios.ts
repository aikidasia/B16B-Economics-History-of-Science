import type { ConceptGuide, Scenario } from './types';

export interface TutorialStep {
  kicker: string;
  title: string;
  body: string;
  vocabTerm: string;
  vocabDefinition: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    kicker: 'Welcome to Pitch Arc Studio (1 of 3)',
    title: 'Why Stories Beat Data Dumps',
    body: 'Imagine stepping onto a stage for 3 minutes to ask your town for support. If you start by reading a wall of spreadsheets, people tune out fast! Instead, great speakers open with a real human story, build tension, prove their idea works, and finish with one clear ask.',
    vocabTerm: 'What is a "Pitch"?',
    vocabDefinition:
      'A short, focused talk (here, 3 minutes) that explains a real problem, shows your solution, and asks an audience to support a next step.',
  },
  {
    kicker: 'Your 3-Step Studio Workflow (2 of 3)',
    title: 'Plan, Trim, and Take the Stage',
    body: 'You will build your pitch in three hands-on stations: (1) Sequence 6 story beats on the Engagement Curve, (2) Trim cluttered 80-word slides into crisp single-insight visuals, and (3) Answer 3 tough audience questions on stage with calm honesty.',
    vocabTerm: 'What is a "Data Dump"?',
    vocabDefinition:
      'Throwing too many raw numbers and paragraphs at listeners before they care about the human problem—causing audience attention to drop.',
  },
  {
    kicker: 'Your Final Scoreboard (3 of 3)',
    title: 'Build Real Executive Presence',
    body: 'After Q&A, the Coordinate Radar Plotter scores your pitch across 5 real-world communication skills: Story Arc, Visual Clarity, Metric Credibility, Poise & Honesty, and Clear Ask. Ready to craft a talk the room will remember?',
    vocabTerm: 'What is "Executive Presence"?',
    vocabDefinition:
      'Calm, clear, honest confidence—explaining ideas simply and staying steady even when someone asks a tough question.',
  },
];

export const CONCEPT_GUIDES: Record<string, ConceptGuide> = {
  phase1_beats: {
    id: 'phase1_beats',
    kicker: 'Phase 1 • Slide Sorter',
    title: 'The Engagement Curve',
    body: 'Your 6 pitch cards are currently scrambled into a sleepy "Data Dump" order. Tap two cards to swap them (or use the ◀ ▶ buttons) so the Engagement Curve climbs smoothly from a relatable human hook to a clear closing ask.',
    vocabTerm: 'Problem–Tension–Solution Arc',
    vocabDefinition:
      'A classic story shape: introduce a relatable person, show the real problem and why it hurts (tension), reveal your solution and proof, then make your ask.',
  },
  phase2_slides: {
    id: 'phase2_slides',
    kicker: 'Phase 2 • Visual Slides',
    title: 'Slide-Trimming Studio',
    body: 'Audiences cannot listen to you and read an 80-word paragraph at the same time! Tap filler sentences to snip them out (keep the core insight!), then choose a clean single-insight visual so even the back row gets the point in 3 seconds.',
    vocabTerm: 'Single-Insight Slide',
    vocabDefinition:
      'A slide designed around ONE clear takeaway—under 25 words—paired with a bold number or simple graphic instead of a crowded wall of text.',
  },
  phase3_qa: {
    id: 'phase3_qa',
    kicker: 'Phase 3 • Auditorium Stage',
    title: 'Handling Tough Q&A',
    body: 'Your 3-minute pitch landed! Now three community panelists have tough, realistic questions. Pick the response that stays calm, honest, and grounded—avoid getting defensive, bluffing, or rambling through technical jargon.',
    vocabTerm: 'Grounded & Non-Defensive Q&A',
    vocabDefinition:
      'Acknowledging a tough question respectfully, explaining how you got your numbers honestly, and admitting limits while sharing your next test.',
  },
  phase4_results: {
    id: 'phase4_results',
    kicker: 'Phase 4 • Coaching Debrief',
    title: 'Executive Presence Radar Plotter',
    body: 'Your Coordinate Radar Plotter maps all 5 pitch skills onto one star chart. A wider, balanced shape means your story, visuals, and poise worked together. Check your coaching tip below, then replay or try a new scenario!',
    vocabTerm: 'Pilot Program Ask',
    vocabDefinition:
      'A small, low-risk trial run (like 6 weeks with 200 riders) that lets a city or school test your idea and measure real results before spending big.',
  },
};

export const SCENARIOS: Scenario[] = [
  {
    id: 'commutecalm',
    name: 'CommuteCalm',
    shortTag: 'Featured • Commuter Relief',
    hookMetric: '42 min/day lost',
    askSummary: '6-Week Pilot ($15k / 200 riders)',
    description:
      'Help overwhelmed bus & train commuters recover 42 lost minutes every day with a 6-week neighborhood pilot program.',
    beats: [
      {
        id: 'cc_hook',
        role: 'hook',
        title: 'Relatable Hook',
        durationSec: 25,
        summary: 'Meet Maya, standing in the rain after missing her second bus transfer by 90 seconds.',
        idealIndex: 0,
      },
      {
        id: 'cc_problem',
        role: 'problem',
        title: 'The 42-Minute Problem',
        durationSec: 35,
        summary: 'Local riders lose 42 minutes every weekday to unpredictable transfers—170+ hours a year.',
        idealIndex: 1,
      },
      {
        id: 'cc_tension',
        role: 'tension',
        title: 'Rising Tension',
        durationSec: 30,
        summary: 'Those 42 minutes mean missed family dinners, stressed students, and docked shift pay.',
        idealIndex: 2,
      },
      {
        id: 'cc_solution',
        role: 'solution',
        title: 'Crisp Solution',
        durationSec: 35,
        summary: 'CommuteCalm pairs live bus GPS with simple transfer alerts via app or free SMS text.',
        idealIndex: 3,
      },
      {
        id: 'cc_proof',
        role: 'proof',
        title: 'Verified Proof',
        durationSec: 25,
        summary: 'In a 2-week test with 40 neighborhood riders, missed transfers dropped by 31%.',
        idealIndex: 4,
      },
      {
        id: 'cc_ask',
        role: 'ask',
        title: 'Pilot Program Ask',
        durationSec: 30,
        summary: 'Approve a 6-week, 200-rider neighborhood pilot backed by a $15,000 community grant.',
        idealIndex: 5,
      },
    ],
    // Intentionally scrambled "Data Dump" order to teach the Engagement Curve!
    initialOrder: ['cc_proof', 'cc_ask', 'cc_solution', 'cc_problem', 'cc_tension', 'cc_hook'],
    slides: [
      {
        id: 'cc_slide_1',
        slideNumber: 1,
        kicker: 'Slide 1 of 3 • The Problem',
        headline: 'The Daily 42-Minute Commute Drain',
        targetMaxWords: 22,
        chunks: [
          {
            id: 'c1_a',
            text: 'Local commuters lose 42 minutes every weekday waiting on missed bus-to-train transfers.',
            isCore: true,
            reason: 'Core verified metric in plain language.',
          },
          {
            id: 'c1_b',
            text: 'According to our comprehensive multi-modal urban mobility assessment framework conducted across regional corridors, systemic latency variances occur.',
            isCore: false,
            reason: 'Heavy corporate jargon that puts listeners to sleep.',
          },
          {
            id: 'c1_c',
            text: 'That adds up to over 170 lost hours every year—nearly a full month of family evenings.',
            isCore: true,
            reason: 'Makes the 42-minute stat relatable to parents and students.',
          },
          {
            id: 'c1_d',
            text: 'Furthermore, historical municipal transit schedules from 2014 through 2023 indicate recurring seasonal fluctuations across twelve distinct route zones.',
            isCore: false,
            reason: 'Extra background trivia—save it for Q&A if asked.',
          },
          {
            id: 'c1_e',
            text: 'In addition, riders often check three separate websites and still cannot tell whether to walk or wait at the stop.',
            isCore: false,
            reason: 'Better spoken aloud as part of your story than written on the slide.',
          },
        ],
        visuals: [
          {
            id: 'paragraph',
            label: 'Dense Paragraph',
            subtitle: 'Wall of text',
            clarityBonus: 4,
            previewStat: '82 Words',
            previewDetail: 'Hard to read from the back row—audience stops listening to read.',
          },
          {
            id: 'table',
            label: '12-Row Data Table',
            subtitle: 'Tiny numbers',
            clarityBonus: 16,
            previewStat: '12 Routes × 6 Cols',
            previewDetail: 'Crowded spreadsheet—viewers squint instead of feeling the problem.',
          },
          {
            id: 'callout',
            label: 'Single-Insight Stat',
            subtitle: 'Big 42-min visual',
            clarityBonus: 38,
            previewStat: '42 MIN / DAY LOST',
            previewDetail: '170+ hours/year lost to missed transfers • Instant back-row clarity.',
          },
        ],
      },
      {
        id: 'cc_slide_2',
        slideNumber: 2,
        kicker: 'Slide 2 of 3 • Verified Proof',
        headline: 'Real Results From Our 2-Week Test',
        targetMaxWords: 22,
        chunks: [
          {
            id: 'c2_a',
            text: 'In our 2-week test with 40 local riders, CommuteCalm cut missed transfers by 31%.',
            isCore: true,
            reason: 'Specific, verified proof from a real test group.',
          },
          {
            id: 'c2_b',
            text: 'Our backend cloud microservice ingests GTFS-RT telemetry feeds every 4.2 seconds using asynchronous pub-sub worker queues.',
            isCore: false,
            reason: 'Overly technical jargon—does not help a community board decide.',
          },
          {
            id: 'c2_c',
            text: 'Riders received simple alerts by app or free SMS text 5 minutes before each transfer.',
            isCore: true,
            reason: 'Shows how simple and accessible the solution is.',
          },
          {
            id: 'c2_d',
            text: 'We also designed seventeen future roadmap features including gamified commuter badges, social leaderboards, and podcast integrations.',
            isCore: false,
            reason: 'Distracting wishlist clutter—stay focused on what works today.',
          },
          {
            id: 'c2_e',
            text: 'Participants filled out a fourteen-page feedback packet covering font sizes, battery usage, and color preferences.',
            isCore: false,
            reason: 'Unnecessary detail that dilutes your main proof.',
          },
        ],
        visuals: [
          {
            id: 'paragraph',
            label: 'Dense Paragraph',
            subtitle: 'Wall of text',
            clarityBonus: 4,
            previewStat: '78 Words',
            previewDetail: 'Buries the 31% improvement inside technical filler.',
          },
          {
            id: 'table',
            label: 'Raw Test Log',
            subtitle: '40 rider rows',
            clarityBonus: 16,
            previewStat: '40-Row Log',
            previewDetail: 'Too granular—listeners cannot spot the big takeaway fast.',
          },
          {
            id: 'callout',
            label: 'Before / After Bar',
            subtitle: '31% fewer misses',
            clarityBonus: 38,
            previewStat: '−31% MISSED TRANSFERS',
            previewDetail: '40 riders • 2-week trial • Works on app + free SMS text.',
          },
        ],
      },
      {
        id: 'cc_slide_3',
        slideNumber: 3,
        kicker: 'Slide 3 of 3 • The Ask',
        headline: 'Our 6-Week Neighborhood Pilot Ask',
        targetMaxWords: 22,
        chunks: [
          {
            id: 'c3_a',
            text: 'We are asking for a $15,000 grant to run a 6-week pilot for 200 neighborhood commuters.',
            isCore: true,
            reason: 'Crystal-clear ask with exact scope, timeline, and budget.',
          },
          {
            id: 'c3_b',
            text: 'This funding will help us eventually revolutionize regional transportation ecosystems and disrupt legacy transit paradigms nationwide.',
            isCore: false,
            reason: 'Empty buzzwords—audiences trust grounded goals, not hype.',
          },
          {
            id: 'c3_c',
            text: 'Goal: save each rider 20+ minutes daily and report open, verified results to the board.',
            isCore: true,
            reason: 'Shows accountability and a measurable success target.',
          },
          {
            id: 'c3_d',
            text: 'Included in our appendix are line-item vendor invoices, office supply estimates, and potential Phase 4 expansion plans for 2029.',
            isCore: false,
            reason: 'Keep appendix details off the main ask slide.',
          },
          {
            id: 'c3_e',
            text: 'We would also love to chat sometime about maybe partnering with local coffee shops for commuter coupons if possible.',
            isCore: false,
            reason: 'Weak, unfocused side-request that muddies your main ask.',
          },
        ],
        visuals: [
          {
            id: 'paragraph',
            label: 'Dense Paragraph',
            subtitle: 'Wall of text',
            clarityBonus: 4,
            previewStat: '80 Words',
            previewDetail: 'The board cannot even tell what you are asking for!',
          },
          {
            id: 'table',
            label: '20-Line Budget',
            subtitle: 'Tiny receipts',
            clarityBonus: 16,
            previewStat: '20 Line Items',
            previewDetail: 'Too microscopic for a closing ask slide.',
          },
          {
            id: 'callout',
            label: '3-Pill Pilot Ask',
            subtitle: '$15k • 6 Wks • 200 Riders',
            clarityBonus: 38,
            previewStat: '$15K • 6 WEEKS • 200 RIDERS',
            previewDetail: 'Clear goal: save 20+ min/day with transparent board report.',
          },
        ],
      },
    ],
    questions: [
      {
        id: 'cc_q1',
        panelistIndex: 0,
        panelistName: 'Elena Vance',
        panelistRole: 'Community Grant Director',
        topicTag: 'Budget & Pilot Scope',
        question:
          'Fifteen thousand dollars is real neighborhood money. Why should we fund a 200-rider pilot right now instead of waiting another year?',
        responses: [
          {
            id: 'cc_q1_grounded',
            style: 'grounded',
            text: 'That is a fair question. We kept the pilot tight at 6 weeks and $15,000—covering SMS costs and bus-stop outreach—so you can see verified time-saved data before ever considering a larger rollout.',
            poisePoints: 98,
            credibilityPoints: 95,
            askPoints: 100,
            audienceReaction: 'Panelists nod warmly—clear, low-risk pilot logic!',
            coachNote:
              'Great poise! You validated her concern, explained exactly where the money goes, and framed the pilot as a smart, low-risk test.',
          },
          {
            id: 'cc_q1_defensive',
            style: 'defensive',
            text: 'Honestly, $15,000 is tiny compared to what the city wastes every month. If you wait a year, commuters will just stay angry and we will take our app to another town.',
            poisePoints: 30,
            credibilityPoints: 45,
            askPoints: 35,
            audienceReaction: 'Awkward silence—panelists lean back defensively.',
            coachNote:
              'Watch out! Criticizing the board or threatening to leave breaks trust immediately. Stay collaborative even under budget pressure.',
          },
          {
            id: 'cc_q1_datadump',
            style: 'datadump',
            text: 'Well, if you look at amortization row 14, SMS gateway API rates are $0.0079 per segment multiplied by 1.4 segments times 30 weekdays plus cloud egress fees of 11.4%...',
            poisePoints: 58,
            credibilityPoints: 65,
            askPoints: 50,
            audienceReaction: 'Eyes glaze over as the room loses the big picture.',
            coachNote:
              'Too deep in the weeds! Summarize the budget cleanly in 1–2 sentences, and offer to share the full spreadsheet afterward.',
          },
        ],
      },
      {
        id: 'cc_q2',
        panelistIndex: 1,
        panelistName: 'Marcus Reid',
        panelistRole: 'Transit Operations Lead',
        topicTag: 'Metric Credibility',
        question:
          'Forty-two minutes lost every day sounds high to me. Where did that number actually come from, and could it be exaggerated?',
        responses: [
          {
            id: 'cc_q2_grounded',
            style: 'grounded',
            text: 'I appreciate you checking that. We timed 120 weekday trips across Routes 14 and 22 with volunteer riders—42 minutes was the average round-trip delay, though off-peak routes are lower around 18 minutes.',
            poisePoints: 96,
            credibilityPoints: 100,
            askPoints: 92,
            audienceReaction: 'Marcus smiles and jots a check mark on his pad!',
            coachNote:
              'Textbook credibility! Sharing your exact measurement method—and honestly noting where the number is lower—makes people trust you.',
          },
          {
            id: 'cc_q2_defensive',
            style: 'defensive',
            text: 'It is definitely not exaggerated—everyone knows the buses are terrible. In fact, it is probably closer to an hour if you ask most riders!',
            poisePoints: 32,
            credibilityPoints: 25,
            askPoints: 45,
            audienceReaction: 'Marcus frowns—guessing higher hurts your credibility.',
            coachNote:
              'Never inflate a number on the spot! When questioned on data, explain your real source calmly instead of exaggerating.',
          },
          {
            id: 'cc_q2_datadump',
            style: 'datadump',
            text: 'We ran a two-tailed standard deviation regression with p-value 0.041 across bimodal rush-hour histograms and normalized the interquartile outlier variance...',
            poisePoints: 55,
            credibilityPoints: 62,
            askPoints: 55,
            audienceReaction: 'The audience looks confused by the heavy statistics jargon.',
            coachNote:
              'Plain language wins! Explain how you measured the 42 minutes in everyday words anyone in the room can verify.',
          },
        ],
      },
      {
        id: 'cc_q3',
        panelistIndex: 2,
        panelistName: 'Priya Nair',
        panelistRole: 'Neighborhood Parent Advocate',
        topicTag: 'Adoption & Access',
        question:
          'Many parents and older neighbors do not have fancy smartphones or unlimited data. How do we know people will actually use CommuteCalm?',
        responses: [
          {
            id: 'cc_q3_grounded',
            style: 'grounded',
            text: 'Great point—that was our biggest lesson in our 40-rider test. That is why every alert works by plain text message with no app required, and we will sign riders up in person at bus stops.',
            poisePoints: 98,
            credibilityPoints: 96,
            askPoints: 96,
            audienceReaction: 'Warm applause from the parent section!',
            coachNote:
              'Empathetic and practical! You showed that you listened to real riders and built an accessible path (plain SMS + in-person help).',
          },
          {
            id: 'cc_q3_defensive',
            style: 'defensive',
            text: 'Almost everybody has a smartphone nowadays. If someone does not want to download an app, they probably are not our target user anyway.',
            poisePoints: 28,
            credibilityPoints: 40,
            askPoints: 32,
            audienceReaction: 'A disappointed murmur ripples through the audience.',
            coachNote:
              'Dismissing community needs signals poor executive presence. Great founders design for real-world barriers.',
          },
          {
            id: 'cc_q3_datadump',
            style: 'datadump',
            text: 'Our cross-platform progressive web architecture supports ES2022 polyfills, 4G LTE fallback caching, and WCAG 2.1 AA contrast ratios across 14 viewport breakpoints...',
            poisePoints: 54,
            credibilityPoints: 58,
            askPoints: 52,
            audienceReaction: 'Priya blinks—she still does not know if her neighbor can use it.',
            coachNote:
              'Answer the human question first ("Does it work without a smartphone? Yes—plain text message!"), not the tech stack.',
          },
        ],
      },
    ],
  },

  // Scenario 2: Replay / Try Another Scenario
  {
    id: 'lunchbox',
    name: 'LunchBox Loop',
    shortTag: 'Bonus • School Cafeteria',
    hookMetric: '18 min lost in line',
    askSummary: '4-Week 2-School Pilot ($6.5k)',
    description:
      'Cut 18-minute cafeteria lunch lines and 30% wasted meals with a 4-week, 2-school fast-lane pre-order pilot.',
    beats: [
      {
        id: 'lb_hook',
        role: 'hook',
        title: 'Relatable Hook',
        durationSec: 25,
        summary: 'Meet Leo, holding a cold tray with only 7 minutes left before the 5th-period bell rings.',
        idealIndex: 0,
      },
      {
        id: 'lb_problem',
        role: 'problem',
        title: 'The 18-Minute Line',
        durationSec: 35,
        summary: 'Students lose 18 minutes of a 30-minute lunch waiting in line—and 30% of fresh trays go untouched.',
        idealIndex: 1,
      },
      {
        id: 'lb_tension',
        role: 'tension',
        title: 'Rising Tension',
        durationSec: 30,
        summary: 'Hungry students rush back to class unfocused, while kitchens throw out hundreds of meals weekly.',
        idealIndex: 2,
      },
      {
        id: 'lb_solution',
        role: 'solution',
        title: 'Crisp Solution',
        durationSec: 35,
        summary: 'LunchBox Loop lets students tap their meal choice at homeroom for a 30-second express shelf pickup.',
        idealIndex: 3,
      },
      {
        id: 'lb_proof',
        role: 'proof',
        title: 'Verified Proof',
        durationSec: 25,
        summary: 'A 1-week trial with 60 seventh-graders cut wait times to 4 minutes and halved tray waste.',
        idealIndex: 4,
      },
      {
        id: 'lb_ask',
        role: 'ask',
        title: 'Pilot Program Ask',
        durationSec: 30,
        summary: 'Approve a 4-week pilot across 2 middle schools for $6,500 to fund express shelves and tablets.',
        idealIndex: 5,
      },
    ],
    initialOrder: ['lb_ask', 'lb_proof', 'lb_tension', 'lb_solution', 'lb_hook', 'lb_problem'],
    slides: [
      {
        id: 'lb_slide_1',
        slideNumber: 1,
        kicker: 'Slide 1 of 3 • The Problem',
        headline: '18 Minutes Waiting, 7 Minutes Eating',
        targetMaxWords: 34,
        chunks: [
          {
            id: 'l1_a',
            text: 'Students spend 18 minutes of a 30-minute lunch waiting in line—leaving barely 7 minutes to eat.',
            isCore: true,
            reason: 'Clear, vivid human problem with exact numbers.',
          },
          {
            id: 'l1_b',
            text: 'District-wide nutritional throughput diagnostics reveal queuing bottlenecks correlated with legacy point-of-sale keypad latency.',
            isCore: false,
            reason: 'Clunky jargon—say "slow lunch lines" instead.',
          },
          {
            id: 'l1_c',
            text: 'Because kitchens must guess demand, 30% of prepared meals end up wasted every week.',
            isCore: true,
            reason: 'Connects student pain to school food waste.',
          },
          {
            id: 'l1_d',
            text: 'Historically, cafeteria floor plans constructed in the 1990s were designed for smaller enrollment cohorts across three staggered bell periods.',
            isCore: false,
            reason: 'Background history that crowds the slide.',
          },
          {
            id: 'l1_e',
            text: 'Furthermore, students often drop napkins or forget their PIN numbers while chatting with friends near the milk cooler.',
            isCore: false,
            reason: 'Small anecdote—tell it aloud if needed, keep it off the slide.',
          },
        ],
        visuals: [
          {
            id: 'paragraph',
            label: 'Dense Paragraph',
            subtitle: 'Wall of text',
            clarityBonus: 4,
            previewStat: '79 Words',
            previewDetail: 'Principals stop listening while trying to read every line.',
          },
          {
            id: 'table',
            label: 'Cafeteria Log',
            subtitle: 'Tiny timestamps',
            clarityBonus: 16,
            previewStat: '15-Row Timing Table',
            previewDetail: 'Too dense to scan in 3 seconds.',
          },
          {
            id: 'callout',
            label: 'Single-Insight Stat',
            subtitle: '18 Min Lost + 30% Waste',
            clarityBonus: 38,
            previewStat: '18 MIN LOST • 30% WASTE',
            previewDetail: 'Only 7 minutes left to eat • Clean back-row impact.',
          },
        ],
      },
      {
        id: 'lb_slide_2',
        slideNumber: 2,
        kicker: 'Slide 2 of 3 • Verified Proof',
        headline: '1-Week Student Trial Results',
        targetMaxWords: 34,
        chunks: [
          {
            id: 'l2_a',
            text: 'In a 1-week test with 60 students, average wait time fell from 18 minutes to 4 minutes.',
            isCore: true,
            reason: 'Concrete before-and-after proof.',
          },
          {
            id: 'l2_b',
            text: 'Kitchen staff knew exact meal counts by 9:00 AM, cutting leftover tray waste by 48%.',
            isCore: true,
            reason: 'Proves value for both students and school staff.',
          },
          {
            id: 'l2_c',
            text: 'The homeroom kiosk tablet synchronizes over TLS 1.3 encrypted REST endpoints to a containerized SQL ledger.',
            isCore: false,
            reason: 'Technical jargon that distracts from the school benefit.',
          },
          {
            id: 'l2_d',
            text: 'Later next year we could also build an allergy recipe blog, parent merch store, and school garden tracker.',
            isCore: false,
            reason: 'Unrelated future ideas cluttering your proof slide.',
          },
        ],
        visuals: [
          {
            id: 'paragraph',
            label: 'Dense Paragraph',
            subtitle: 'Wall of text',
            clarityBonus: 4,
            previewStat: '74 Words',
            previewDetail: 'Hides the 18→4 minute win in a paragraph.',
          },
          {
            id: 'table',
            label: 'Daily Tally Sheet',
            subtitle: 'Raw meal counts',
            clarityBonus: 16,
            previewStat: '5 Days × 10 Items',
            previewDetail: 'Hard to read from the audience.',
          },
          {
            id: 'callout',
            label: 'Before / After Bar',
            subtitle: '18m → 4m Wait',
            clarityBonus: 38,
            previewStat: '18 MIN → 4 MIN WAIT',
            previewDetail: '48% less tray waste • Tested with 60 seventh-graders.',
          },
        ],
      },
      {
        id: 'lb_slide_3',
        slideNumber: 3,
        kicker: 'Slide 3 of 3 • The Ask',
        headline: 'Our 4-Week Two-School Pilot Ask',
        targetMaxWords: 34,
        chunks: [
          {
            id: 'l3_a',
            text: 'We ask for $6,500 to run a 4-week LunchBox Loop pilot across 2 local middle schools.',
            isCore: true,
            reason: 'Specific, achievable pilot ask.',
          },
          {
            id: 'l3_b',
            text: 'Funds cover insulated pickup shelves and homeroom check-in tablets—saving $1,200/month in food waste.',
            isCore: true,
            reason: 'Ties the cost directly to practical items and real savings.',
          },
          {
            id: 'l3_c',
            text: 'Together we will transform K-12 culinary synergy and pioneer next-generation cafeteria innovation.',
            isCore: false,
            reason: 'Empty buzzwords—cut them!',
          },
          {
            id: 'l3_d',
            text: 'Attached in our 30-page binder are warranty manuals, cleaning schedules, and district procurement codes.',
            isCore: false,
            reason: 'Keep appendix paperwork off the closing slide.',
          },
        ],
        visuals: [
          {
            id: 'paragraph',
            label: 'Dense Paragraph',
            subtitle: 'Wall of text',
            clarityBonus: 4,
            previewStat: '75 Words',
            previewDetail: 'Audience cannot quickly see the budget or timeline.',
          },
          {
            id: 'table',
            label: 'Vendor Quotes',
            subtitle: 'Tiny price list',
            clarityBonus: 16,
            previewStat: '18 Hardware SKUs',
            previewDetail: 'Too detailed for a 3-minute pitch.',
          },
          {
            id: 'callout',
            label: '3-Pill Pilot Ask',
            subtitle: '$6.5k • 4 Wks • 2 Schools',
            clarityBonus: 38,
            previewStat: '$6.5K • 4 WEEKS • 2 SCHOOLS',
            previewDetail: 'Express shelves + tablets • Measurable waste savings.',
          },
        ],
      },
    ],
    questions: [
      {
        id: 'lb_q1',
        panelistIndex: 0,
        panelistName: 'Elena Vance',
        panelistRole: 'District Budget Director',
        topicTag: 'Budget & Pilot Scope',
        question:
          'Why do we need $6,500 for hardware when we could just print paper lunch slips for free?',
        responses: [
          {
            id: 'lb_q1_grounded',
            style: 'grounded',
            text: 'Great question! We actually tested paper slips on Day 1, and sorting 300 slips took kitchen staff 45 extra minutes. The tablets tally totals instantly, and we can start with just 2 schools to prove the savings.',
            poisePoints: 98,
            credibilityPoints: 96,
            askPoints: 100,
            audienceReaction: 'Elena nods—real-world testing beats guesswork!',
            coachNote:
              'Brilliant answer! Showing you already tested the cheaper option and learned from it builds huge executive credibility.',
          },
          {
            id: 'lb_q1_defensive',
            style: 'defensive',
            text: 'Paper slips are totally outdated and nobody uses paper anymore. You cannot expect modern results with 1980s tools!',
            poisePoints: 30,
            credibilityPoints: 42,
            askPoints: 35,
            audienceReaction: 'Tense silence—dismissing a fair budget question backfires.',
            coachNote:
              'Never mock a panelist’s suggestion. Explain calmly what happens in practice instead.',
          },
          {
            id: 'lb_q1_datadump',
            style: 'datadump',
            text: 'Paper costs $0.008 per sheet plus toner depreciation of $0.032 per page across 180 instructional days times 1,400 students...',
            poisePoints: 56,
            credibilityPoints: 62,
            askPoints: 50,
            audienceReaction: 'Listeners lose focus during the rapid math monologue.',
            coachNote:
              'Lead with the human time saved for kitchen staff, not fractional cent math.',
          },
        ],
      },
      {
        id: 'lb_q2',
        panelistIndex: 1,
        panelistName: 'Marcus Reid',
        panelistRole: 'School Nutrition Lead',
        topicTag: 'Metric Credibility',
        question:
          'You said tray waste dropped by 48% in your trial. Was that measured by weight, or just a rough guess?',
        responses: [
          {
            id: 'lb_q2_grounded',
            style: 'grounded',
            text: 'Honest answer: we counted untouched full trays returned to the dish window before and after—not exact ounce weights yet. In the 4-week pilot, we will weigh waste bins daily with your kitchen team.',
            poisePoints: 98,
            credibilityPoints: 100,
            askPoints: 94,
            audienceReaction: 'Marcus grins—he loves honest science and teamwork!',
            coachNote:
              'Gold-standard honesty! Admitting the limit of an early test and proposing a better measurement builds deep trust.',
          },
          {
            id: 'lb_q2_defensive',
            style: 'defensive',
            text: 'Oh, it was definitely exact! We tracked every single crumb and I guarantee you will see at least 60% savings next month.',
            poisePoints: 26,
            credibilityPoints: 20,
            askPoints: 38,
            audienceReaction: 'Marcus raises an eyebrow—over-promising sounds like a bluff.',
            coachNote:
              'Never bluff about how you measured data. Experienced panelists spot exaggeration right away.',
          },
          {
            id: 'lb_q2_datadump',
            style: 'datadump',
            text: 'Our volumetric tray-discard ratio utilized a five-day moving average normalized against caloric menu distribution curves...',
            poisePoints: 52,
            credibilityPoints: 60,
            askPoints: 54,
            audienceReaction: 'Confused looks—jargon makes a simple answer sound evasive.',
            coachNote:
              'Keep it plain and direct: "We counted untouched trays, and next we will weigh the bins."',
          },
        ],
      },
      {
        id: 'lb_q3',
        panelistIndex: 2,
        panelistName: 'Priya Nair',
        panelistRole: 'Parent Council Chair',
        topicTag: 'Adoption & Access',
        question:
          'What happens if a student forgets to pre-order in homeroom or arrives late to school? Will they still get lunch?',
        responses: [
          {
            id: 'lb_q3_grounded',
            style: 'grounded',
            text: '100% yes—no student ever misses lunch. The regular line stays open for walk-ups and late arrivals, while express shelves simply take half the crowd out of that line so everyone moves faster.',
            poisePoints: 98,
            credibilityPoints: 96,
            askPoints: 96,
            audienceReaction: 'Parents applaud—thoughtful, student-first design!',
            coachNote:
              'Direct, reassuring, and crystal clear! You answered the core worry in the very first sentence.',
          },
          {
            id: 'lb_q3_defensive',
            style: 'defensive',
            text: 'Students just need to be responsible and remember during homeroom. If we keep making exceptions, the system will never work.',
            poisePoints: 25,
            credibilityPoints: 40,
            askPoints: 30,
            audienceReaction: 'Parents shake their heads—too rigid for real middle schools.',
            coachNote:
              'Always show empathy for edge cases. Rigid answers make audiences worry your plan will fail in real life.',
          },
          {
            id: 'lb_q3_datadump',
            style: 'datadump',
            text: 'Our attendance API webhook reconciles tardy flags at 9:17 AM and recalculates buffer inventory elasticity coefficients...',
            poisePoints: 54,
            credibilityPoints: 60,
            askPoints: 52,
            audienceReaction: 'Priya still looks unsure whether a late kid gets fed.',
            coachNote:
              'Start with the human answer ("Yes, the regular line stays open for everyone!") before any technical details.',
          },
        ],
      },
    ],
  },
];
