import { ScenarioConfig } from '../types';

export const SCENARIOS: ScenarioConfig[] = [
  {
    id: 'tech_contract',
    index: 0,
    title: 'Scenario 1: Tech Launch Contract',
    shortTitle: '1. Tech Contract',
    maxTurns: 6,
    playerBatnaTitle: 'Bootstrap funding using personal savings (steady solo project).',
    playerBatnaScore: 60,
    counterpartName: 'Maya Chen',
    counterpartRole: 'Founder, LumenSpark Apps',
    counterpartPortrait: 'assets/sprites/portrait_maya.png',
    counterpartBatnaTitle: 'Hire a slow template agency with no custom support.',
    counterpartBatnaScore: 60,
    openingDialogue:
      '"Thanks for meeting! I love your software portfolio, though my budget only allows a modest flat fee right now."',
    priorities: [
      {
        id: 'p_demo',
        title: 'Early Investor Launch Demo',
        hint: 'Ask about Maya\'s upcoming deadlines or milestones.',
        description:
          'Maya pitches investors in 3 weeks and desperately needs a working early demo to unlock her next funding round.',
      },
      {
        id: 'p_support',
        title: 'Reliable Ongoing Support',
        hint: 'Ask what worries Maya after the software launches.',
        description:
          'Her startup has no full-time engineer yet—she is happy to pay a strong monthly retainer once funded.',
      },
      {
        id: 'p_cashflow',
        title: 'Milestone Cash-Flow Flexibility',
        hint: 'Ask how her budget changes between this month and next quarter.',
        description:
          'Cash is tight today, but splitting payment into launch milestones eases her short-term pressure.',
      },
    ],
    questions: [
      {
        id: 'q_timeline',
        label: 'Curiosity Question',
        text: '"What upcoming milestone or deadline matters most to your team right now?"',
        kind: 'curiosity',
        trustDelta: 15,
        reply:
          '"Honestly? We have an investor showcase in 3 weeks. Having a live early demo would be huge for us!"',
        unlocksPriorityId: 'p_demo',
        unlocksTermId: 't_fast_demo',
      },
      {
        id: 'q_support',
        label: 'Curiosity Question',
        text: '"Once the app goes live, what worries you most about keeping it running?"',
        kind: 'curiosity',
        trustDelta: 15,
        reply:
          '"We don\'t have an in-house developer yet! After our investor round closes, I\'d gladly invest in a strong ongoing support retainer."',
        unlocksPriorityId: 'p_support',
        unlocksTermId: 't_retainer',
      },
      {
        id: 'q_budget',
        label: 'Curiosity Question',
        text: '"How does your budget look between this month and after your launch?"',
        kind: 'curiosity',
        trustDelta: 12,
        reply:
          '"Upfront cash is tight right now, so splitting payments across clear milestones makes saying yes much easier."',
        unlocksPriorityId: 'p_cashflow',
        unlocksTermId: 't_milestones',
      },
      {
        id: 'q_scope',
        label: 'Curiosity Question',
        text: '"Could we start with a focused Phase-1 feature set so you launch faster?"',
        kind: 'curiosity',
        trustDelta: 10,
        reply:
          '"Yes! Focusing on the 3 hero features first would save us both time and impress our investors."',
        unlocksTermId: 't_phased',
      },
      {
        id: 'q_haggle',
        label: 'Hardball Haggle (Risky)',
        text: '"Pay my full flat fee upfront or I\'m walking away right now."',
        kind: 'haggle',
        trustDelta: -22,
        reply:
          '"Whoa—I can\'t stretch our upfront cash that far. If we only argue over one flat price, we\'re stuck."',
      },
    ],
    terms: [
      {
        id: 't_base_flat',
        name: 'Basic Flat-Fee Build',
        description: 'Standard 8-week build for a single modest payment. Safe baseline, but small pie.',
        unlockedByDefault: true,
        playerValue: 48,
        counterpartValue: 46,
      },
      {
        id: 't_fast_demo',
        name: 'Accelerated 3-Week Demo',
        description: 'Deliver a clickable MVP demo before Maya\'s investor pitch.',
        unlockedByHint: 'Uncover Maya\'s deadline priority',
        playerValue: -6,
        counterpartValue: 34,
        isValueTrade: true,
      },
      {
        id: 't_retainer',
        name: 'Higher Long-Term Retainer',
        description: '12-month ongoing support & updates paid after funding closes.',
        unlockedByHint: 'Uncover Maya\'s post-launch worry',
        playerValue: 38,
        counterpartValue: -4,
        isValueTrade: true,
      },
      {
        id: 't_milestones',
        name: 'Milestone Split Payment',
        description: 'Pay 30% now, 70% after the investor demo succeeds.',
        unlockedByHint: 'Ask about her budget timing',
        playerValue: 6,
        counterpartValue: 16,
      },
      {
        id: 't_phased',
        name: 'Focused Phase-1 Roadmap',
        description: 'Trim low-impact extras so both sides ship cleaner, faster work.',
        unlockedByHint: 'Ask about a focused Phase-1 scope',
        playerValue: 12,
        counterpartValue: 10,
      },
    ],
    winLesson:
      'Awesome value trade! By trading an accelerated investor demo (high value to Maya) for a higher long-term support retainer (high value to you), you expanded the pie and beat both BATNAs!',
  },
  {
    id: 'community_sponsor',
    index: 1,
    title: 'Scenario 2: Makers Fair Sponsorship',
    shortTitle: '2. Community Sponsor',
    maxTurns: 6,
    playerBatnaTitle: 'Host a small gym showcase funded by club bake sales.',
    playerBatnaScore: 65,
    counterpartName: 'Marcus Vance',
    counterpartRole: 'Owner, Oak & Bean Roasters',
    counterpartPortrait: 'assets/sprites/portrait_marcus.png',
    counterpartBatnaTitle: 'Spend the same budget on standard online banner ads.',
    counterpartBatnaScore: 65,
    openingDialogue:
      '"I love supporting local students, but my advertising budget is pretty tight for big cash sponsorships this season."',
    priorities: [
      {
        id: 'p_foottraffic',
        title: 'Weekend Family Foot Traffic',
        hint: 'Ask what helps Marcus grow his neighborhood cafe.',
        description:
          'Marcus opened a second patio and wants local families to visit on Saturdays—not just see a tiny logo on a flyer.',
      },
      {
        id: 'p_mentor',
        title: 'Hands-On Youth Mentorship',
        hint: 'Ask what makes community events meaningful to him.',
        description:
          'He used to be a robotics kid himself and would love to judge projects and mentor teams!',
      },
      {
        id: 'p_multiyear',
        title: 'Multi-Year Neighborhood Partner',
        hint: 'Ask how he thinks about one-time ads vs. lasting partnerships.',
        description:
          'One-day banners are forgotten quickly; a 2-year Founding Partner title builds real neighborhood trust.',
      },
    ],
    questions: [
      {
        id: 'q2_traffic',
        label: 'Curiosity Question',
        text: '"What kind of neighborhood connection actually helps your cafe thrive?"',
        kind: 'curiosity',
        trustDelta: 15,
        reply:
          '"When families stop by on weekends and experience the space! A live robot demo on our patio would draw a joyful crowd."',
        unlocksPriorityId: 'p_foottraffic',
        unlocksTermId: 't2_popup',
      },
      {
        id: 'q2_mentor',
        label: 'Curiosity Question',
        text: '"Beyond a logo, how would you enjoy being involved with our student makers?"',
        kind: 'curiosity',
        trustDelta: 15,
        reply:
          '"I actually built bots in high school! Hosting a student mentor Q&A and judging awards would mean the world to me."',
        unlocksPriorityId: 'p_mentor',
        unlocksTermId: 't2_mentor_role',
      },
      {
        id: 'q2_multiyear',
        label: 'Curiosity Question',
        text: '"Do you prefer one-off event promos or steady seasonal partnerships?"',
        kind: 'curiosity',
        trustDelta: 12,
        reply:
          '"Steady partnerships! If we spread support across two years as Founding Partner, I can budget much more generously."',
        unlocksPriorityId: 'p_multiyear',
        unlocksTermId: 't2_multiyear',
      },
      {
        id: 'q2_inkind',
        label: 'Curiosity Question',
        text: '"Could we swap part of the cash ask for snacks and meeting space at your cafe?"',
        kind: 'curiosity',
        trustDelta: 10,
        reply:
          '"Oh, absolutely! Providing cocoa, pastries, and workshop tables costs me way less than writing a big check."',
        unlocksTermId: 't2_inkind',
      },
      {
        id: 'q2_haggle',
        label: 'Hardball Haggle (Risky)',
        text: '"Every other business gives us $2,000 cash—can you match it or not?"',
        kind: 'haggle',
        trustDelta: -22,
        reply:
          '"Pressuring me on a flat cash number doesn\'t fit how a small neighborhood shop operates."',
      },
    ],
    terms: [
      {
        id: 't2_base',
        name: 'Standard Banner Cash Tier',
        description: 'Modest cash donation with a small logo printed on the gym banner.',
        unlockedByDefault: true,
        playerValue: 44,
        counterpartValue: 42,
      },
      {
        id: 't2_popup',
        name: 'Saturday Cafe Robot Pop-Up',
        description: 'Students showcase mini-bots at Oak & Bean, bringing local families in.',
        unlockedByHint: 'Ask what helps his cafe thrive',
        playerValue: 4,
        counterpartValue: 32,
        isValueTrade: true,
      },
      {
        id: 't2_multiyear',
        name: '2-Year Founding Partner Grant',
        description: 'Predictable two-year funding commitment that secures next year\'s fair too.',
        unlockedByHint: 'Ask about one-off vs. steady partnerships',
        playerValue: 32,
        counterpartValue: 10,
        isValueTrade: true,
      },
      {
        id: 't2_inkind',
        name: 'In-Kind Refreshments & Space',
        description: 'Marcus supplies event snacks and build-night tables at low wholesale cost.',
        unlockedByHint: 'Ask about swapping cash for snacks/space',
        playerValue: 22,
        counterpartValue: -4,
        isValueTrade: true,
      },
      {
        id: 't2_mentor_role',
        name: 'Lead Mentor & Judge Spotlight',
        description: 'Marcus mentors teams and presents the Innovation Award.',
        unlockedByHint: 'Ask how he wants to be involved',
        playerValue: 10,
        counterpartValue: 18,
      },
    ],
    winLesson:
      'Brilliant! Instead of demanding pure cash, you traded Saturday foot traffic and mentorship for in-kind resources and multi-year stability—a textbook Win-Win!',
  },
  {
    id: 'studio_commission',
    index: 2,
    title: 'Scenario 3: Youth Studio Exhibit Site',
    shortTitle: '3. Studio Design',
    maxTurns: 6,
    playerBatnaTitle: 'Take a quick freelance flyer job with no portfolio credit.',
    playerBatnaScore: 70,
    counterpartName: 'Elena Navarro',
    counterpartRole: 'Director, Solstice Youth Studio',
    counterpartPortrait: 'assets/sprites/portrait_elena.png',
    counterpartBatnaTitle: 'Keep last year\'s clunky website for another season.',
    counterpartBatnaScore: 68,
    openingDialogue:
      '"Our youth art studio badly needs a fresh online gallery, though our nonprofit grant can\'t pay big agency rates."',
    priorities: [
      {
        id: 'p3_upload',
        title: 'Easy Student Art Uploads',
        hint: 'Ask what slows Elena\'s staff down on their current website.',
        description:
          'Teachers spend hours formatting student art photos—an easy upload tool saves their team every week.',
      },
      {
        id: 'p3_credit',
        title: 'Public Spotlight & Portfolio Credit',
        hint: 'Ask what recognition or connections the studio can offer.',
        description:
          'The studio\'s spring gallery gets local press coverage and museum board visits—huge visibility for your portfolio!',
      },
      {
        id: 'p3_grant',
        title: '2-Year Grant Maintenance Stipend',
        hint: 'Ask how her nonprofit arts grants are renewed each year.',
        description:
          'Her annual tech grant easily covers a recurring 2-year maintenance stipend even if upfront funds are small.',
      },
    ],
    questions: [
      {
        id: 'q3_upload',
        label: 'Curiosity Question',
        text: '"What is the biggest headache for your teachers when updating the current gallery?"',
        kind: 'curiosity',
        trustDelta: 15,
        reply:
          '"Formatting student artwork takes forever! A simple drag-and-drop upload page would save our teachers hours every week."',
        unlocksPriorityId: 'p3_upload',
        unlocksTermId: 't3_uploader',
      },
      {
        id: 'q3_credit',
        label: 'Curiosity Question',
        text: '"Besides the fee, are there ways we could share credit at the spring showcase?"',
        kind: 'curiosity',
        trustDelta: 15,
        reply:
          '"Yes! We can feature your name in the press release, credit you on the site footer, and write a glowing recommendation letter."',
        unlocksPriorityId: 'p3_credit',
        unlocksTermId: 't3_credit',
      },
      {
        id: 'q3_grant',
        label: 'Curiosity Question',
        text: '"How does your nonprofit grant schedule work across the next two years?"',
        kind: 'curiosity',
        trustDelta: 12,
        reply:
          '"Our annual digital arts grant renews every fall, so I can guarantee a steady 2-year upkeep stipend!"',
        unlocksPriorityId: 'p3_grant',
        unlocksTermId: 't3_stipend',
      },
      {
        id: 'q3_template',
        label: 'Curiosity Question',
        text: '"Would you mind if I build reusable gallery templates I can showcase in my portfolio?"',
        kind: 'curiosity',
        trustDelta: 10,
        reply:
          '"Not at all—as long as student privacy is protected, you can proudly showcase the design system!"',
        unlocksTermId: 't3_template',
      },
      {
        id: 'q3_haggle',
        label: 'Hardball Haggle (Risky)',
        text: '"Nonprofit or not, double your upfront budget or find someone else."',
        kind: 'haggle',
        trustDelta: -24,
        reply:
          '"I wish I could, truly, but our grant rules cap upfront spending. Pushing harder won\'t create money that isn\'t there."',
      },
    ],
    terms: [
      {
        id: 't3_base',
        name: 'Basic Gallery Redesign',
        description: 'Clean visual refresh funded by this semester\'s small grant.',
        unlockedByDefault: true,
        playerValue: 45,
        counterpartValue: 46,
      },
      {
        id: 't3_uploader',
        name: 'Simple Student Upload Tool',
        description: 'One-click gallery uploader that saves teachers hours every week.',
        unlockedByHint: 'Ask about teachers\' biggest headache',
        playerValue: -5,
        counterpartValue: 34,
        isValueTrade: true,
      },
      {
        id: 't3_stipend',
        name: '2-Year Grant Upkeep Stipend',
        description: 'Reliable recurring seasonal pay funded by the annual arts grant.',
        unlockedByHint: 'Ask about her grant renewal schedule',
        playerValue: 30,
        counterpartValue: 6,
        isValueTrade: true,
      },
      {
        id: 't3_credit',
        name: 'Press Credit & Recommendation',
        description: 'Featured designer bio at the city showcase plus a director referral.',
        unlockedByHint: 'Ask about shared credit at the showcase',
        playerValue: 22,
        counterpartValue: 4,
        isValueTrade: true,
      },
      {
        id: 't3_template',
        name: 'Reusable Portfolio Case Study',
        description: 'Permission to publish the gallery layout as a flagship portfolio piece.',
        unlockedByHint: 'Ask about reusing the design system',
        playerValue: 14,
        counterpartValue: 6,
      },
    ],
    winLesson:
      'Masterful negotiation! When upfront cash is capped, combining grant-cycle stability, portfolio credit, and teacher-saving tools creates huge value for both sides!',
  },
];
