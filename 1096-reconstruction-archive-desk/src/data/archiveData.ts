import type {
  AmendmentFolderInfo,
  EraInfo,
  EvidenceCard,
  GlossaryTerm,
  SchoolProject,
} from '../types';

export const AMENDMENT_FOLDERS: AmendmentFolderInfo[] = [
  {
    id: '13th',
    shortLabel: '13th Amendment',
    title: 'Abolition of Slavery',
    ratifiedYear: '1865',
    plainSummary: 'Ended slavery across the entire United States and opened the door to freedom and community schools.',
  },
  {
    id: '14th',
    shortLabel: '14th Amendment',
    title: 'Birthright Citizenship & Equal Protection',
    ratifiedYear: '1868',
    plainSummary: 'Made everyone born in the U.S. a full citizen and guaranteed equal protection under the law.',
  },
  {
    id: '15th',
    shortLabel: '15th Amendment',
    title: 'Voting Rights Protection',
    ratifiedYear: '1870',
    plainSummary: 'Forbade denying a citizen the right to vote because of race, color, or past enslavement.',
  },
];

export const ERAS: EraInfo[] = [
  {
    index: 0,
    title: 'Era I: Foundations of Freedom',
    years: '1865–1868',
    introSummary:
      'After the Civil War, lawmakers and newly freed citizens began rewriting the U.S. Constitution to abolish slavery and guarantee equal citizenship.',
    completionTakeaway:
      'You authenticated the opening pillars of Reconstruction: abolishing slavery (13th Amendment) and enshrining Birthright Citizenship and Equal Protection (14th Amendment). Now invest your School Funding before advancing!',
  },
  {
    index: 1,
    title: 'Era II: Civic Leadership & HBCUs',
    years: '1867–1877',
    introSummary:
      'With constitutional protections in place, Black Americans founded colleges, built statewide public schools, and won election to the U.S. Congress.',
    completionTakeaway:
      'Remarkable archiving! During this decade, Historically Black Colleges and Universities flourished and Black lawmakers helped reshape American democracy.',
  },
  {
    index: 2,
    title: 'Era III: Jim Crow & Civil Rights Legacy',
    years: '1877–1965',
    introSummary:
      'When federal protections retreated, Jim Crow laws tried to roll back Reconstruction gains—yet the 14th and 15th Amendments became the legal bedrock for 20th-century Civil Rights victories.',
    completionTakeaway:
      'You traced the full arc of constitutional history—from 1865 Freedmen’s classrooms to the Supreme Court and the Voting Rights Act of 1965.',
  },
];

export const GLOSSARY_TERMS: Record<string, GlossaryTerm> = {
  ratification: {
    id: 'ratification',
    term: 'Ratification',
    shortDef:
      'The official approval of a constitutional amendment. In the U.S., three-fourths of all states must approve an amendment for it to become part of the Constitution.',
    whyItMatters:
      'Ratifying the 13th, 14th, and 15th Amendments turned promises of freedom into permanent supreme law.',
  },
  freedmens_bureau: {
    id: 'freedmens_bureau',
    term: "Freedmen's Bureau",
    shortDef:
      'A federal agency created in 1865 to help formerly enslaved people transition to freedom by supporting community schools, hospitals, and fair work contracts.',
    whyItMatters:
      'Working alongside Black communities who raised their own funds, it helped launch over 4,000 schools across the South.',
  },
  birthright_citizenship: {
    id: 'birthright_citizenship',
    term: 'Birthright Citizenship',
    shortDef:
      'The constitutional rule in the 14th Amendment stating that anyone born or naturalized in the United States is automatically a full U.S. citizen.',
    whyItMatters:
      'It overturned earlier court rulings that denied citizenship to Black Americans and still protects every child born in the U.S. today.',
  },
  equal_protection: {
    id: 'equal_protection',
    term: 'Equal Protection Clause',
    shortDef:
      'A key promise in the 14th Amendment requiring state governments to treat all people fairly and apply the laws equally to everyone.',
    whyItMatters:
      'Lawyers later used this exact clause in 1954 to prove that racially segregated public schools were unconstitutional.',
  },
  hbcu: {
    id: 'hbcu',
    term: 'HBCUs (Historically Black Colleges & Universities)',
    shortDef:
      'Colleges and universities founded mainly during and right after Reconstruction to provide higher education when most existing colleges excluded Black students.',
    whyItMatters:
      'Schools like Howard, Fisk, and Morehouse trained generations of teachers, doctors, scientists, and Civil Rights attorneys.',
  },
  suffrage: {
    id: 'suffrage',
    term: 'Suffrage (Right to Vote)',
    shortDef:
      'The legal right of citizens to cast ballots in elections and choose the leaders who write and enforce the laws.',
    whyItMatters:
      'Protected by the 15th Amendment, Black voters quickly elected hundreds of state lawmakers and the first Black U.S. Senators.',
  },
  jim_crow: {
    id: 'jim_crow',
    term: 'Jim Crow Laws',
    shortDef:
      'State and local laws passed mainly between the 1880s and 1960s that enforced racial segregation and used unfair barriers like poll taxes to block Black citizens from voting.',
    whyItMatters:
      'Understanding Jim Crow shows why 20th-century Civil Rights leaders fought in courtrooms to enforce the 14th and 15th Amendments.',
  },
};

export const EVIDENCE_CARDS: EvidenceCard[] = [
  // ================= ERA 1: 1865–1868 =================
  {
    id: 'card_13th_ratified',
    eraIndex: 0,
    docNumber: 'DOC-1865-01',
    year: 'Dec 6, 1865',
    category: 'Constitutional Decree',
    title: 'Abolition of Slavery Across the Union',
    quote: '"Neither slavery nor involuntary servitude... shall exist within the United States."',
    summary:
      'Georgia became the 27th state to approve this amendment, completing ratification and legally ending chattel slavery nationwide.',
    isForgery: false,
    correctAmendment: '13th',
    fundingReward: 100,
    resolutionNote:
      'Authenticated! The 13th Amendment permanently abolished slavery throughout the United States.',
    gentleHint:
      'Look closely at the quote: which Reconstruction Amendment abolished slavery across the entire country in 1865?',
    termIds: ['ratification'],
  },
  {
    id: 'card_freedmens_schools',
    eraIndex: 0,
    docNumber: 'DOC-1866-02',
    year: '1865–1869',
    category: 'Education Ledger',
    title: 'Freedmen’s Community Schoolhouses Open',
    quote: '"In churches, barns, and newly built cabins, grandparents and children sit side by side learning to read."',
    summary:
      'Immediately after emancipation ended slavery, formerly enslaved families pooled savings and partnered with the Freedmen’s Bureau to open thousands of schools.',
    isForgery: false,
    correctAmendment: '13th',
    fundingReward: 100,
    resolutionNote:
      'Authenticated! Emancipation under the 13th Amendment sparked one of the fastest grassroots literacy movements in history.',
    gentleHint:
      'This ledger describes the immediate wave of schools built right after emancipation ended slavery in 1865. Which Amendment ended slavery?',
    termIds: ['freedmens_bureau'],
  },
  {
    id: 'card_14th_birthright',
    eraIndex: 0,
    docNumber: 'DOC-1868-03',
    year: 'July 9, 1868',
    category: 'Constitutional Clause',
    title: 'Birthright Citizenship Enshrined',
    quote: '"All persons born or naturalized in the United States... are citizens of the United States."',
    summary:
      'This landmark clause guaranteed that formerly enslaved people and everyone born on U.S. soil held full, undeniable citizenship.',
    isForgery: false,
    correctAmendment: '14th',
    fundingReward: 100,
    resolutionNote:
      'Authenticated! The 14th Amendment established Birthright Citizenship as a permanent constitutional right.',
    gentleHint:
      'Notice the phrase "born or naturalized... are citizens." Which Amendment created Birthright Citizenship in 1868?',
    termIds: ['birthright_citizenship'],
  },
  {
    id: 'card_forgery_1742',
    eraIndex: 0,
    docNumber: 'DOC-1742-XX',
    year: 'May 4, 1742',
    category: 'Suspect Parchment',
    title: 'Colonial Charter Declaring 14th Amendment Complete',
    quote: '"By royal decree in the year 1742, the 14th Amendment is hereby sealed for all thirteen colonies."',
    summary:
      'A weathered sheet claiming the 14th Amendment was passed by colonial governors more than a century before the Civil War.',
    isForgery: true,
    correctAmendment: null,
    fundingReward: 120,
    resolutionNote:
      'Forgery caught! The year 1742 was over 120 years before Reconstruction—and before the U.S. Constitution even existed.',
    gentleHint:
      'Check the date at the top right: 1742! Could a U.S. Reconstruction Amendment be ratified in 1742? Try "Flag Forgery".',
    termIds: [],
  },
  {
    id: 'card_14th_equal_protection',
    eraIndex: 0,
    docNumber: 'DOC-1868-04',
    year: 'July 9, 1868',
    category: 'Constitutional Clause',
    title: 'Equal Protection Under State Laws',
    quote: '"Nor shall any State... deny to any person within its jurisdiction the equal protection of the laws."',
    summary:
      'Designed to strike down unfair Black Codes, this clause requires every state to apply its laws fairly to all residents.',
    isForgery: false,
    correctAmendment: '14th',
    fundingReward: 110,
    resolutionNote:
      'Authenticated! The 14th Amendment’s Equal Protection Clause remains one of the most cited guarantees in American law.',
    gentleHint:
      'Look for the words "equal protection of the laws." Which Amendment guarantees Birthright Citizenship & Equal Protection?',
    termIds: ['equal_protection'],
  },

  // ================= ERA 2: 1867–1877 =================
  {
    id: 'card_hbcu_founding',
    eraIndex: 1,
    docNumber: 'DOC-1867-05',
    year: '1866–1867',
    category: 'University Charter',
    title: 'Founding of Howard, Fisk & Morehouse',
    quote: '"A university open to all scholars seeking training in law, medicine, and teaching."',
    summary:
      'Claiming their equal rights as citizens, communities and educators established Historically Black Colleges and Universities (HBCUs) that still thrive today.',
    isForgery: false,
    correctAmendment: '14th',
    fundingReward: 110,
    resolutionNote:
      'Authenticated! HBCUs expanded equal educational opportunity and later trained the legal minds behind the Civil Rights Movement.',
    gentleHint:
      'This charter focuses on equal citizenship and educational rights—match it to the 14th Amendment (Equal Protection & Citizenship).',
    termIds: ['hbcu'],
  },
  {
    id: 'card_15th_voting',
    eraIndex: 1,
    docNumber: 'DOC-1870-06',
    year: 'Feb 3, 1870',
    category: 'Constitutional Decree',
    title: 'Constitutional Right to Vote Protected',
    quote: '"The right of citizens of the United States to vote shall not be denied... on account of race, color, or previous condition of servitude."',
    summary:
      'Ratified in 1870, this amendment affirmed suffrage for Black men nationwide and protected their voice at the ballot box.',
    isForgery: false,
    correctAmendment: '15th',
    fundingReward: 110,
    resolutionNote:
      'Authenticated! The 15th Amendment wrote racial voting-rights protections directly into the Constitution.',
    gentleHint:
      'Notice the focus on "the right of citizens... to vote." Which Amendment protects voting rights?',
    termIds: ['suffrage'],
  },
  {
    id: 'card_congress_senators',
    eraIndex: 1,
    docNumber: 'DOC-1870-07',
    year: '1870–1875',
    category: 'Congressional Roll',
    title: 'Hiram Revels & Blanche K. Bruce Enter the Senate',
    quote: '"Voters across Mississippi and the South elect the first Black Americans to serve in the U.S. Congress."',
    summary:
      'Backed by newly protected ballot access, Hiram Revels (1870), Blanche K. Bruce (1875), and 14 Black U.S. Representatives took office during Reconstruction.',
    isForgery: false,
    correctAmendment: '15th',
    fundingReward: 120,
    resolutionNote:
      'Authenticated! Ballot access under the 15th Amendment enabled Black voters to elect historic leaders to Congress and state legislatures.',
    gentleHint:
      'Elected representatives win office through citizen voting! Match this milestone to the Voting Rights Amendment.',
    termIds: ['suffrage'],
  },
  {
    id: 'card_forgery_schools_banned',
    eraIndex: 1,
    docNumber: 'DOC-1871-XX',
    year: 'Oct 12, 1871',
    category: 'Suspect Pamphlet',
    title: 'Claim: 15th Amendment Closed All Public Schools',
    quote: '"Under the 15th Amendment, Reconstruction legislatures voted to abolish public schools across the South."',
    summary:
      'An unsigned leaflet claiming that Reconstruction lawmakers shut down public education in 1871.',
    isForgery: true,
    correctAmendment: null,
    fundingReward: 130,
    resolutionNote:
      'Forgery caught! The exact opposite happened: Reconstruction legislatures actually created the South’s first statewide public school systems.',
    gentleHint:
      'Wait—did Reconstruction lawmakers abolish public schools? No! They built the South’s first public school systems. Try "Flag Forgery".',
    termIds: [],
  },
  {
    id: 'card_civil_rights_1875',
    eraIndex: 1,
    docNumber: 'DOC-1875-08',
    year: 'Mar 1, 1875',
    category: 'Federal Statute',
    title: 'Civil Rights Act of 1875',
    quote: '"All persons within the jurisdiction of the United States shall be entitled to full and equal enjoyment of public accommodations."',
    summary:
      'Congress used its 14th Amendment authority to pass an early federal law protecting equal access to inns, transit, theaters, and jury service.',
    isForgery: false,
    correctAmendment: '14th',
    fundingReward: 120,
    resolutionNote:
      'Authenticated! Though weakened by courts in 1883, this law laid the blueprint for the Civil Rights Act of 1964.',
    gentleHint:
      'This statute enforced "equal enjoyment" and fair treatment in public life—rooted in which Amendment’s Equal Protection Clause?',
    termIds: ['equal_protection'],
  },

  // ================= ERA 3: 1877–1965 =================
  {
    id: 'card_jim_crow_poll_tax',
    eraIndex: 2,
    docNumber: 'DOC-1890-09',
    year: '1890s',
    category: 'Historical Case File',
    title: 'Jim Crow Poll Taxes & Literacy Tests Challenge Ballots',
    quote: '"New state fees and unfair tests were designed to block Black citizens from casting votes."',
    summary:
      'After federal Reconstruction ended in 1877, Jim Crow laws attempted to undermine the 15th Amendment by placing unfair hurdles in front of Black voters.',
    isForgery: false,
    correctAmendment: '15th',
    fundingReward: 120,
    resolutionNote:
      'Authenticated! Filing this under the 15th Amendment shows how Jim Crow laws directly targeted constitutional voting rights.',
    gentleHint:
      'Poll taxes and unfair tests were aimed at blocking citizens from voting. Which Amendment protects voting rights?',
    termIds: ['jim_crow'],
  },
  {
    id: 'card_howard_law_strategy',
    eraIndex: 2,
    docNumber: 'DOC-1950-10',
    year: '1930s–1954',
    category: 'Legal Brief',
    title: 'HBCU-Trained Attorneys Challenge School Segregation',
    quote: '"Separate schools are never truly equal under the Constitution."',
    summary:
      'Charles Hamilton Houston, Thurgood Marshall, and Howard University Law School teams built courtroom cases using the 14th Amendment to dismantle Jim Crow.',
    isForgery: false,
    correctAmendment: '14th',
    fundingReward: 130,
    resolutionNote:
      'Authenticated! Howard University—an HBCU founded during Reconstruction—trained the legal pioneers who enforced the 14th Amendment.',
    gentleHint:
      'These attorneys argued that segregated schools violated "equal" treatment under the law—which Amendment contains the Equal Protection Clause?',
    termIds: ['hbcu', 'equal_protection'],
  },
  {
    id: 'card_brown_v_board',
    eraIndex: 2,
    docNumber: 'DOC-1954-11',
    year: 'May 17, 1954',
    category: 'Supreme Court Ruling',
    title: 'Brown v. Board of Education Strikes Down Segregation',
    quote: '"Separate educational facilities are inherently unequal... plaintiffs are deprived of the equal protection of the laws."',
    summary:
      'In a unanimous 9–0 decision, the U.S. Supreme Court ruled that racial segregation in public schools violates the 14th Amendment.',
    isForgery: false,
    correctAmendment: '14th',
    fundingReward: 140,
    resolutionNote:
      'Authenticated! Eighty-six years after 1868, the 14th Amendment’s Equal Protection Clause overturned "separate but equal" in public schools.',
    gentleHint:
      'Look at the exact phrase from the ruling: "deprived of the equal protection of the laws." Which Amendment is that?',
    termIds: ['equal_protection'],
  },
  {
    id: 'card_forgery_13th_repealed',
    eraIndex: 2,
    docNumber: 'DOC-1920-XX',
    year: 'Aug 2, 1920',
    category: 'Suspect Memo',
    title: 'Claim: 13th Amendment Repealed by State Vote',
    quote: '"Notice: A single state legislature has voted to cancel the 13th Amendment nationwide."',
    summary:
      'A dubious memo claiming that one state canceled the 13th Amendment in 1920.',
    isForgery: true,
    correctAmendment: null,
    fundingReward: 140,
    resolutionNote:
      'Forgery caught! A single state cannot repeal a U.S. Constitutional Amendment—and the 13th Amendment has never been repealed.',
    gentleHint:
      'Can a single state cancel a U.S. Constitutional Amendment? And was the 13th Amendment ever repealed? Flag this Forgery!',
    termIds: ['ratification'],
  },
  {
    id: 'card_voting_rights_1965',
    eraIndex: 2,
    docNumber: 'DOC-1965-12',
    year: 'Aug 6, 1965',
    category: 'Federal Milestone',
    title: 'Voting Rights Act Enforces the 15th Amendment',
    quote: '"An Act to enforce the fifteenth amendment to the Constitution of the United States."',
    summary:
      'Following marches in Selma and decades of organizing, Congress banned discriminatory literacy tests and restored federal enforcement of 15th Amendment ballot protections.',
    isForgery: false,
    correctAmendment: '15th',
    fundingReward: 150,
    resolutionNote:
      'Authenticated! The Voting Rights Act of 1965 fulfilled the promise written into the 15th Amendment nearly a century earlier.',
    gentleHint:
      'Read the opening line of the law itself: it was passed to enforce the voting protections of which Amendment?',
    termIds: ['suffrage', 'jim_crow'],
  },
];

export const SCHOOL_PROJECTS: SchoolProject[] = [
  {
    id: 'school_freedmens_cabin',
    name: "Freedmen's Community Schoolhouse",
    locationYear: 'Rural South • 1865',
    cost: 150,
    shortDesc: 'Supply primers, chalkboards, and desks for newly built community classrooms.',
    milestoneTitle: 'Thousands of Classrooms Rise',
    milestoneStory:
      'By 1870, over 200,000 students of all ages were learning to read and write in Freedmen’s schools—many funded directly by Black families who saved dimes and dollars from their very first wages.',
    termId: 'freedmens_bureau',
  },
  {
    id: 'school_fisk',
    name: 'Fisk University',
    locationYear: 'Nashville, TN • 1866',
    cost: 200,
    shortDesc: 'Support classrooms and the student choir that toured to build Jubilee Hall.',
    milestoneTitle: 'Fisk University & The Jubilee Singers',
    milestoneStory:
      'Opened in former Union hospital barracks, Fisk faced closure until its student choir—the Fisk Jubilee Singers—toured the U.S. and Europe, raising funds to build historic Jubilee Hall and introducing spirituals to the world.',
    termId: 'hbcu',
  },
  {
    id: 'school_howard',
    name: 'Howard University & Law School',
    locationYear: 'Washington, D.C. • 1867',
    cost: 250,
    shortDesc: 'Fund the nation’s first predominantly Black law department and medical college.',
    milestoneTitle: 'Training Constitutional Champions',
    milestoneStory:
      'Chartered by Congress in 1867, Howard University established a pioneering Law School in 1869. Decades later, its dean Charles Hamilton Houston and graduate Thurgood Marshall used the 14th Amendment to win Brown v. Board of Education.',
    termId: 'equal_protection',
  },
  {
    id: 'school_morehouse',
    name: 'Morehouse College',
    locationYear: 'Augusta / Atlanta, GA • 1867',
    cost: 250,
    shortDesc: 'Expand liberal arts seminars and civic leadership fellowships.',
    milestoneTitle: 'Civic Leaders & Educators',
    milestoneStory:
      'Founded in the basement of Springfield Baptist Church in 1867 to educate teachers and ministers, Morehouse moved to Atlanta and educated generations of civic leaders, including Dr. Martin Luther King Jr.',
    termId: 'hbcu',
  },
  {
    id: 'school_teachers_institute',
    name: 'Hampton & Tuskegee Teacher Institutes',
    locationYear: 'VA & AL • 1868–1881',
    cost: 300,
    shortDesc: 'Train public school teachers and agricultural scientists for rural counties.',
    milestoneTitle: 'A Generation of Teachers',
    milestoneStory:
      'Teacher-training institutes prepared thousands of educators who fanned out across rural Southern counties, helping raise Black literacy rates from under 20% in 1870 to over 55% by 1900.',
  },
  {
    id: 'school_civic_law_archive',
    name: 'Constitutional Legacy Library',
    locationYear: 'National Archive • 1954–1965',
    cost: 350,
    shortDesc: 'Preserve Reconstruction briefs that inspired 20th-century Civil Rights victories.',
    milestoneTitle: 'From 1865 to the Modern Courtroom',
    milestoneStory:
      'Every time citizens cite Birthright Citizenship, Equal Protection, or the right to vote free from discrimination, they stand on the constitutional foundation forged during Reconstruction.',
    termId: 'jim_crow',
  },
];
