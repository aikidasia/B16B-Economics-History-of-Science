import type {
  EvaluationResult,
  GlossaryTerm,
  Philosophy,
  ReviewPost,
  Scenario,
  StageConfig,
  TutorialStep,
} from './types';

export const GLOSSARY: Record<string, GlossaryTerm> = {
  lighting_gels: {
    id: 'lighting_gels',
    term: 'Lighting Gels',
    shortTag: 'Stage Lighting',
    plainDefinition:
      'Thin colored filters placed in front of stage spotlights to change the emotional mood. Warm amber feels cozy and lifelike; cool white or cyan feels sharp, clinical, and analytical.',
    realWorldLink:
      'Film, photography, and even classroom or home lighting use warm vs. cool light to shape how people feel.',
  },
  fourth_wall: {
    id: 'fourth_wall',
    term: 'The Fourth Wall (Stanislavski)',
    shortTag: 'Realism',
    plainDefinition:
      'The imaginary invisible wall between the actors and the audience. In Stanislavski’s Realism, actors stay completely in character and never look at the crowd so viewers feel immersed in a real moment.',
    realWorldLink:
      'Helps build deep empathy—putting yourself in someone else’s shoes to understand their feelings.',
  },
  alienation: {
    id: 'alienation',
    term: 'Alienation (Verfremdungseffekt)',
    shortTag: 'Brecht • Epic Theater',
    plainDefinition:
      'A technique created by Bertolt Brecht that intentionally reminds the audience they are watching a play—using visible light rigs, minimalist sets, and giant signs—so viewers stay alert and think critically.',
    realWorldLink:
      'Builds media literacy—stepping back from emotional storytelling to question facts, systems, and fairness.',
  },
  blocking: {
    id: 'blocking',
    term: 'Actor Blocking & Direct Address',
    shortTag: 'Staging',
    plainDefinition:
      'Where actors stand, move, and face on stage. Facing each other keeps the Fourth Wall closed; turning to face the audience (Direct Address) breaks the wall to ask viewers a question directly.',
    realWorldLink:
      'Body language and eye contact change how persuasive or personal a conversation feels in real life.',
  },
  placards: {
    id: 'placards',
    term: 'Placards & Projected Stats',
    shortTag: 'Brecht • Epic Theater',
    plainDefinition:
      'Signs, titles, or giant projected real-world facts displayed above the actors. Instead of letting the audience get lost in drama, placards highlight the bigger social issue behind the story.',
    realWorldLink:
      'Similar to documentaries, infographics, and civic presentations that combine human stories with real data.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'lighting_test',
    title: 'Step 1: Lighting Mood Test',
    instruction:
      'Drag the Warm or Cool spotlight slider to see how lighting gels change the mood on stage.',
    conceptId: 'lighting_gels',
    highlightTarget: 'lighting-section',
  },
  {
    id: 'set_toggle',
    title: 'Step 2: Realism vs. Brechtian Set',
    instruction:
      'Switch between Realistic Set and Minimalist + Placards (or toggle Projected Stats) to compare styles.',
    conceptId: 'alienation',
    highlightTarget: 'stage-section',
  },
  {
    id: 'actor_blocking',
    title: 'Step 3: Blocking & Direct Address',
    instruction:
      'Tap an actor on stage or click Face Partner / Direct Address to control the invisible Fourth Wall.',
    conceptId: 'blocking',
    highlightTarget: 'blocking-section',
  },
  {
    id: 'run_scene',
    title: 'Step 4: Direct & Test!',
    instruction:
      'Match the Scenario Target above, then press Run Scene to watch the performance and read audience reactions.',
    conceptId: 'fourth_wall',
    highlightTarget: 'run-scene-btn',
  },
];

export const SCENARIOS: Scenario[] = [
  {
    id: 'arts_budget_realism',
    index: 0,
    title: 'Scene 1: The School Arts Budget',
    subtitle: 'Build emotional empathy behind the invisible Fourth Wall',
    targetPhilosophy: 'stanislavski',
    brief:
      'Maya (Drama Club) and Leo (Student Treasurer) debate cutting the theater budget for new laptops. Direct this in Stanislavski Realism so the audience feels their personal stakes.',
    realWorldSkill: 'Empathy & Active Listening',
    realWorldNote:
      'Realism helps an audience step inside another person’s shoes and feel why an issue matters personally.',
    projectedStatHeadline: '62% OF SCHOOLS CUT ARTS FIRST',
    projectedStatSubline: 'WHEN ANNUAL BUDGETS TIGHTEN',
    easelPlacardText: 'SCENE 1: BUDGET CUTS',
    activeActors: ['maya', 'leo'],
    actorRoles: {
      maya: 'Maya • Drama Club',
      leo: 'Leo • Treasurer',
      jordan: 'Jordan • Reporter',
    },
    realismScript: [
      {
        actorId: 'maya',
        text: 'Leo, if you cut the drama fund, thirty kids lose the only place they feel heard.',
        gesture: 'appeal',
      },
      {
        actorId: 'leo',
        text: 'I hear you, Maya—truly. Half our science classes are sharing broken laptops.',
        gesture: 'talk',
      },
      {
        actorId: 'maya',
        text: 'We spent all semester building this show. Don’t turn off our stage lights.',
        gesture: 'appeal',
      },
    ],
    brechtScript: [
      {
        actorId: 'maya',
        text: 'Notice how we are arguing over crumbs while the district budget stays offstage!',
        gesture: 'point',
      },
      {
        actorId: 'leo',
        text: 'Ask yourself, audience: why must students choose between laptops and art?',
        gesture: 'appeal',
      },
      {
        actorId: 'maya',
        text: 'Don’t just feel sorry for us—look at the chart above and decide what needs to change.',
        gesture: 'point',
      },
    ],
    initialConfig: {
      warmLight: 45,
      coolLight: 55,
      warmGel: '#ffad5c',
      coolGel: '#8cc9ff',
      setMode: 'minimalist',
      visibleRig: true,
      projectedStats: false,
      blockingSpread: 'spread',
    },
  },
  {
    id: 'arts_budget_brecht',
    index: 1,
    title: 'Scene 2: Arts Budget — Brecht Remix',
    subtitle: 'Break the Fourth Wall so viewers question the system',
    targetPhilosophy: 'brecht',
    brief:
      'Same debate—new philosophy! Use Brecht’s Epic Theater: crisp cool light, visible light rigs, minimalist placards, giant projected statistics, and Direct Address to the audience.',
    realWorldSkill: 'Critical Thinking & Media Literacy',
    realWorldNote:
      'Stepping back from pure emotion lets us spot hidden rules, budgets, and policies behind everyday conflicts.',
    projectedStatHeadline: '62% OF SCHOOLS CUT ARTS FIRST',
    projectedStatSubline: 'YET ARTS STUDENTS SHOW +18% ENGAGEMENT',
    easelPlacardText: 'WHO SETS THE BUDGET?',
    activeActors: ['maya', 'leo'],
    actorRoles: {
      maya: 'Maya • Drama Club',
      leo: 'Leo • Treasurer',
      jordan: 'Jordan • Reporter',
    },
    realismScript: [
      {
        actorId: 'maya',
        text: 'It just hurts seeing our rehearsal room treated like an extra luxury.',
        gesture: 'appeal',
      },
      {
        actorId: 'leo',
        text: 'I stayed up till midnight trying to balance the spreadsheet, Maya.',
        gesture: 'talk',
      },
      {
        actorId: 'maya',
        text: 'Maybe we can talk to the principal together before Friday’s vote.',
        gesture: 'appeal',
      },
    ],
    brechtScript: [
      {
        actorId: 'maya',
        text: 'Stop and look at the lights above us—this isn’t a cozy drama, it’s a public choice.',
        gesture: 'point',
      },
      {
        actorId: 'leo',
        text: 'Audience: if a school must cut art or tech, is the problem the students—or the funding?',
        gesture: 'appeal',
      },
      {
        actorId: 'maya',
        text: 'Read the stat above our heads. What would you propose at the next school board meeting?',
        gesture: 'point',
      },
    ],
    initialConfig: {
      warmLight: 80,
      coolLight: 20,
      warmGel: '#ffad5c',
      coolGel: '#8cc9ff',
      setMode: 'realism',
      visibleRig: false,
      projectedStats: false,
      blockingSpread: 'intimate',
    },
  },
  {
    id: 'park_bench_brecht',
    index: 2,
    title: 'Scene 3: The Neighborhood Park',
    subtitle: 'Use Epic Theater to spark community civic action',
    targetPhilosophy: 'brecht',
    brief:
      'Three neighbors (Maya, Leo, and Jordan) face a plan to replace their free pocket park with paid parking. Stage a bold Brechtian showcase with facts, exposed rigs, and direct audience appeal.',
    realWorldSkill: 'Civic Advocacy & Data Storytelling',
    realWorldNote:
      'Combining clear public data with direct questions invites neighbors to become active problem-solvers.',
    projectedStatHeadline: '1 IN 3 KIDS LACK A WALKABLE PARK',
    projectedStatSubline: 'GREEN SPACES COOL STREETS BY UP TO 7°F',
    easelPlacardText: 'PUBLIC SPACE VS. PROFIT',
    activeActors: ['maya', 'leo', 'jordan'],
    actorRoles: {
      maya: 'Maya • Student',
      leo: 'Leo • Shop Owner',
      jordan: 'Jordan • City Planner',
    },
    realismScript: [
      {
        actorId: 'maya',
        text: 'My little brother learned to ride his bike on that grass path.',
        gesture: 'appeal',
      },
      {
        actorId: 'leo',
        text: 'My customers circle the block for twenty minutes looking for a spot.',
        gesture: 'talk',
      },
      {
        actorId: 'jordan',
        text: 'We only have one lot left on Oak Street, and everyone wants something different.',
        gesture: 'talk',
      },
    ],
    brechtScript: [
      {
        actorId: 'jordan',
        text: 'Welcome to Oak Street! Watch closely—every neighbor has a valid need, and a price tag.',
        gesture: 'appeal',
      },
      {
        actorId: 'maya',
        text: 'Check the projection: one in three kids has no safe park nearby. Should play cost money?',
        gesture: 'point',
      },
      {
        actorId: 'leo',
        text: 'Audience, don’t pick a villain—design a better city! Could shared transit save the park?',
        gesture: 'appeal',
      },
    ],
    initialConfig: {
      warmLight: 75,
      coolLight: 25,
      warmGel: '#ffad5c',
      coolGel: '#9be2ff',
      setMode: 'realism',
      visibleRig: false,
      projectedStats: false,
      blockingSpread: 'intimate',
    },
  },
  {
    id: 'viral_rumor_dual',
    index: 3,
    title: 'Scene 4: The Viral Rumor (Dual Contrast)',
    subtitle: 'Direct Act A (Realism) then Act B (Epic Theater) side-by-side!',
    targetPhilosophy: 'stanislavski',
    isDualAct: true,
    dualActPhase: 'A',
    brief:
      'A misleading clip about a classmate goes viral. First, direct Act A in Stanislavski Realism to show the human hurt—then you’ll immediately restage Act B in Brechtian style to expose how algorithms spread rumors.',
    realWorldSkill: 'Digital Citizenship & Perspective',
    realWorldNote:
      'Great communicators know when to zoom in for human empathy (Realism) and when to zoom out to question media systems (Epic Theater).',
    projectedStatHeadline: 'FALSE POSTS SPREAD 6X FASTER',
    projectedStatSubline: 'OUTRAGE CLICKS DRIVE VIRAL FEEDS',
    easelPlacardText: 'ACT B: WHO AMPLIFIED IT?',
    activeActors: ['maya', 'leo', 'jordan'],
    actorRoles: {
      maya: 'Maya • Target of Rumor',
      leo: 'Leo • Reposter',
      jordan: 'Jordan • Moderator',
    },
    realismScript: [
      {
        actorId: 'maya',
        text: 'Everyone stared at me in the hallway today, Leo. You didn’t even ask if it was true.',
        gesture: 'appeal',
      },
      {
        actorId: 'leo',
        text: 'I thought it was just a joke post… I didn’t think two hundred people would share it.',
        gesture: 'talk',
      },
      {
        actorId: 'jordan',
        text: 'It’s already in three group chats. We need to fix this right now.',
        gesture: 'appeal',
      },
    ],
    brechtScript: [
      {
        actorId: 'jordan',
        text: 'Freeze the scene! Look above us—why did a fake clip beat the truth by six to one?',
        gesture: 'point',
      },
      {
        actorId: 'maya',
        text: 'You felt my hurt in Act A. Now step back: who profits when you hit Share without checking?',
        gesture: 'appeal',
      },
      {
        actorId: 'leo',
        text: 'Audience, your thumb is a spotlight too. Pause, verify, and break the viral loop!',
        gesture: 'point',
      },
    ],
    initialConfig: {
      warmLight: 50,
      coolLight: 50,
      warmGel: '#ffad5c',
      coolGel: '#8cc9ff',
      setMode: 'realism',
      visibleRig: false,
      projectedStats: false,
      blockingSpread: 'balanced',
    },
  },
];

export function evaluateStaging(
  config: StageConfig,
  target: Philosophy,
  scenario: Scenario
): EvaluationResult {
  const activeActors = config.actors.filter((a) => a.active);
  const directCount = activeActors.filter((a) => a.facing === 'audience').length;
  const partnerCount = activeActors.length - directCount;
  const directRatio = activeActors.length > 0 ? directCount / activeActors.length : 0;

  // 1. Lighting Score (0..100)
  let lightingScore = 0;
  if (target === 'stanislavski') {
    // Wants warm light dominant (>= 65), cool light soft (<= 45)
    const warmFit = Math.min(1, config.warmLight / 70);
    const coolPenalty = Math.max(0, (config.coolLight - 40) / 60);
    lightingScore = Math.round(Math.max(15, Math.min(100, (warmFit * 0.78 + (1 - coolPenalty) * 0.22) * 100)));
  } else {
    // Brecht wants crisp cool/stark light dominant (>= 65), warm light lower or balanced high-contrast
    const coolFit = Math.min(1, config.coolLight / 70);
    const starkBonus = config.warmLight <= 45 ? 1 : Math.max(0.25, 1 - (config.warmLight - 45) / 70);
    lightingScore = Math.round(Math.max(15, Math.min(100, (coolFit * 0.75 + starkBonus * 0.25) * 100)));
  }

  // 2. Set & Placards Score (0..100)
  let setScore = 0;
  if (target === 'stanislavski') {
    if (config.setMode === 'realism') setScore += 50;
    if (!config.visibleRig) setScore += 25;
    if (!config.projectedStats) setScore += 25;
  } else {
    if (config.setMode === 'minimalist') setScore += 40;
    if (config.visibleRig) setScore += 30;
    if (config.projectedStats) setScore += 30;
  }

  // 3. Blocking Score (0..100)
  let blockingScore = 0;
  if (target === 'stanislavski') {
    const facingPts = Math.round((1 - directRatio) * 75);
    const spreadPts = config.blockingSpread === 'intimate' ? 25 : config.blockingSpread === 'balanced' ? 18 : 8;
    blockingScore = facingPts + spreadPts;
  } else {
    const facingPts = Math.round(directRatio * 75);
    const spreadPts = config.blockingSpread === 'spread' ? 25 : config.blockingSpread === 'balanced' ? 18 : 8;
    blockingScore = facingPts + spreadPts;
  }

  const totalScore = Math.round(lightingScore * 0.34 + setScore * 0.34 + blockingScore * 0.32);
  const matchedTarget = totalScore >= 72;

  // Determine which style the staging actually felt closer to
  const realismIndex =
    (config.warmLight > config.coolLight ? 1 : 0) +
    (config.setMode === 'realism' ? 1 : 0) +
    (!config.projectedStats ? 1 : 0) +
    (partnerCount >= directCount ? 1 : 0);
  const dominantStyle: Philosophy = realismIndex >= 2 ? 'stanislavski' : 'brecht';

  const tips: string[] = [];
  if (target === 'stanislavski') {
    if (lightingScore < 75) tips.push('Raise the Warm spotlight gel and dial back the Cool light for natural emotional warmth.');
    if (config.setMode !== 'realism') tips.push('Switch to the Realistic Set so the room feels lived-in and believable.');
    if (config.visibleRig || config.projectedStats) tips.push('Hide the Overhead Light Rig and Projected Stats so nothing breaks the Fourth Wall.');
    if (directCount > 0) tips.push('Turn all actors to Face Partner so they stay immersed in character.');
  } else {
    if (lightingScore < 75) tips.push('Boost the Cool spotlight for crisp, analytical Brechtian clarity.');
    if (config.setMode !== 'minimalist') tips.push('Switch to Minimalist + Placards so the audience focuses on ideas, not cozy furniture.');
    if (!config.visibleRig) tips.push('Expose the Visible Light Rig to remind viewers they are in a theater.');
    if (!config.projectedStats) tips.push('Turn on Projected Stats to display real-world social facts above the actors.');
    if (directCount < activeActors.length) tips.push('Set actors to Direct Address so they speak straight to the audience!');
  }

  if (tips.length === 0) {
    tips.push(
      target === 'stanislavski'
        ? 'Masterful Fourth Wall craft! Every cue pulled the audience deeper into the characters’ shoes.'
        : 'Sharp Epic Theater directing! Your staging turned passive viewers into active thinkers.'
    );
  }

  const headline = matchedTarget
    ? target === 'stanislavski'
      ? 'Standing Ovation — Deep Realism!'
      : 'Electric Debate — Pure Brecht!'
    : 'Mixed Opening Night — Almost There!';

  const summary = matchedTarget
    ? target === 'stanislavski'
      ? `Your warm pools of light, realistic set, and natural blocking sealed the Fourth Wall. Viewers felt every word of "${scenario.title}".`
      : `Your stark lighting, exposed rig, projected statistics, and direct address broke the illusion and sparked real critical discussion!`
    : `Your staging blended both philosophies. Check the feedback bars below to tune lighting, set, or blocking closer to ${
        target === 'stanislavski' ? 'Stanislavski Realism' : 'Brechtian Epic Theater'
      }.`;

  // Generate dynamic social-media-style audience review feed reacting to exact choices
  const reviews: ReviewPost[] = [];

  if (target === 'stanislavski') {
    reviews.push({
      handle: '@DramaKid_Sam',
      displayName: 'Sam R.',
      roleTag: '8th Grade Theater Fan',
      avatarColor: '#c9564e',
      avatarInitials: 'SR',
      sentiment: lightingScore >= 75 ? 'positive' : 'mixed',
      text:
        lightingScore >= 75
          ? 'That warm amber spotlight made it feel like I was eavesdropping on a real room! Total goosebumps.'
          : 'The cool clinical lighting felt a little like a science lab—I wanted warmer light to feel the characters’ emotions.',
      likes: lightingScore >= 75 ? 48 : 14,
      tag: lightingScore >= 75 ? '#WarmRealism' : '#LightingMood',
    });

    reviews.push({
      handle: '@Parent_Elena',
      displayName: 'Elena M.',
      roleTag: 'Parent in Row 3',
      avatarColor: '#4c8c78',
      avatarInitials: 'EM',
      sentiment: !config.projectedStats && config.setMode === 'realism' ? 'positive' : 'critical',
      text:
        !config.projectedStats && config.setMode === 'realism'
          ? 'The table, lamp, and natural conversation had me completely immersed. My kid and I talked about empathy the whole drive home!'
          : config.projectedStats
            ? 'Whoa—I was totally absorbed in the story until that giant projected stat popped up above their heads! It broke the spell!'
            : 'The bare minimalist crates felt more like an experiment than a real school room.',
      likes: !config.projectedStats && config.setMode === 'realism' ? 62 : 19,
      tag: !config.projectedStats ? '#FourthWallIntact' : '#SpellBroken',
    });

    reviews.push({
      handle: '@StageCritic_Mo',
      displayName: 'Mo Chen',
      roleTag: 'Youth Arts Blogger',
      avatarColor: '#d49a3a',
      avatarInitials: 'MC',
      sentiment: directCount === 0 ? 'positive' : 'mixed',
      text:
        directCount === 0
          ? 'Text-book Stanislavski blocking! Keeping the actors locked in eye contact made every pause feel painfully real.'
          : 'When an actor suddenly turned and stared right at the audience, it shattered the invisible Fourth Wall!',
      likes: directCount === 0 ? 54 : 21,
      tag: directCount === 0 ? '#Stanislavski' : '#DirectAddressAlert',
    });
  } else {
    reviews.push({
      handle: '@CivicTeen_Zoe',
      displayName: 'Zoe K.',
      roleTag: 'Student Council Rep',
      avatarColor: '#3b82b8',
      avatarInitials: 'ZK',
      sentiment: config.projectedStats ? 'positive' : 'critical',
      text:
        config.projectedStats
          ? `Seeing "${scenario.projectedStatHeadline}" projected giant above the actors hit hard! Now I want to research our real city budget.`
          : 'The dialogue was interesting, but adding a giant projected social statistic above the actors would really connect it to real life!',
      likes: config.projectedStats ? 71 : 18,
      tag: config.projectedStats ? '#FactsOnStage' : '#NeedsPlacards',
    });

    reviews.push({
      handle: '@TechCrew_Kai',
      displayName: 'Kai T.',
      roleTag: 'Lighting Designer',
      avatarColor: '#7a63b8',
      avatarInitials: 'KT',
      sentiment: config.visibleRig && lightingScore >= 75 ? 'positive' : 'mixed',
      text:
        config.visibleRig && lightingScore >= 75
          ? 'Love seeing the bare overhead light rig and crisp cool beams! Brecht would cheer—no hiding how the theater magic works.'
          : !config.visibleRig
            ? 'For Epic Theater, try lowering/exposing the overhead light rig so the audience remembers they’re in a theater!'
            : 'The lighting felt a bit too cozy and warm—crank up the Cool spotlight for that sharp Brechtian edge.',
      likes: config.visibleRig && lightingScore >= 75 ? 59 : 16,
      tag: '#VisibleRig',
    });

    reviews.push({
      handle: '@Parent_Marcus',
      displayName: 'Marcus D.',
      roleTag: 'Community Parent',
      avatarColor: '#2d9387',
      avatarInitials: 'MD',
      sentiment: directCount === activeActors.length ? 'positive' : 'mixed',
      text:
        directCount === activeActors.length
          ? 'When the actors turned straight toward us and asked what WE would vote for, the whole row started debating! Pure Alienation effect.'
          : 'Have the actors turn toward the audience (Direct Address) so we feel challenged to think, not just watch quietly!',
      likes: directCount === activeActors.length ? 64 : 22,
      tag: '#EpicTheater',
    });
  }

  return {
    totalScore,
    lightingScore,
    setScore,
    blockingScore,
    dominantStyle,
    matchedTarget,
    headline,
    summary,
    tips,
    reviews,
  };
}
