import type { EraDef, GlossaryEntry, Ideology } from '../types';

export const START_YEAR = 1815;
export const END_YEAR = 1871;
export const REFORM_GOAL_TARGET = 10;

export const IDEOLOGY_COLORS: Record<
  Ideology,
  { main: string; glow: string; fill: string; label: string }
> = {
  conservative: {
    main: '#5b4b7a',
    glow: 'rgba(110, 90, 150, 0.55)',
    fill: 'rgba(91, 75, 122, 0.24)',
    label: 'Conservatism',
  },
  liberal: {
    main: '#c88a1e',
    glow: 'rgba(224, 165, 50, 0.62)',
    fill: 'rgba(200, 138, 30, 0.27)',
    label: 'Liberalism',
  },
  nationalist: {
    main: '#c24136',
    glow: 'rgba(218, 82, 70, 0.60)',
    fill: 'rgba(194, 65, 54, 0.25)',
    label: 'Nationalism',
  },
};

export const ERAS: EraDef[] = [
  {
    id: 'vienna',
    startYear: 1815,
    name: 'Congress of Vienna',
    shortName: 'Congress of Vienna',
    eyebrow: 'Era I · 1815–1829',
    title: 'The Congress of Vienna',
    body: 'After decades of war, European monarchs met in Vienna to redraw borders and restore royal rule. Yet new ideas—free speech, written constitutions, and national identity—were already circulating in coffeehouses and print shops.',
    callout:
      'Goal: Guide Europe from 1815 to 1871 by spreading Liberalism or Nationalism to at least 4 of the 5 Target Capitals (starred on the map) and keeping reform alive for 10 years, while protecting Political Freedom and Economic Growth.',
  },
  {
    id: 'railways',
    startYear: 1830,
    name: 'Age of Reform & Railways',
    shortName: 'Reform & Railways',
    eyebrow: 'Era II · 1830–1847 · New Tool Unlocked',
    title: 'Railways, Telegraphs & Crackdowns',
    body: 'In 1830, street protests in Paris toppled an absolutist king and sent shockwaves across Europe. At the same time, steam railways and telegraph wires began linking distant capitals—carrying both commerce and news in hours instead of weeks!',
    callout:
      'Unlocked: Rail & Telegraph Links! Build rail corridors between neighboring capitals to speed up ideological ripples (+60% spread) and boost Economic Growth. Watch out: conservative monarchies can now launch Crackdowns & Censorship.',
  },
  {
    id: 'springtime',
    startYear: 1848,
    name: 'Springtime of Nations',
    shortName: 'Springtime of Nations',
    eyebrow: 'Era III · 1848–1858 · Historic Wave',
    title: '1848: The Springtime of Nations!',
    body: 'Synchronized revolutions have erupted from Paris to Vienna, Berlin, Budapest, and Milan! Printers, students, artisans, and middle-class reformers are demanding written constitutions, parliaments, and national self-rule.',
    callout:
      'Unlocked: Constitutional Convention! Use it in any capital where Liberalism + Nationalism is at least 45% to lock in constitutional reform, boost Political Freedom, and resist Conservative Crackdowns.',
  },
  {
    id: 'unification',
    startYear: 1859,
    name: 'Era of Unification',
    shortName: 'Era of Unification',
    eyebrow: 'Era IV · 1859–1871 · Final Chapter',
    title: 'Italian & German Unification',
    body: 'Even after conservative backlash slowed the 1848 revolutions, Nationalism kept reshaping the map. Between 1859 and 1871, scattered Italian kingdoms and German states forged unified nation-states that transformed modern Europe.',
    callout:
      'Final Push: Nationalist ripples now carry extra momentum in the Italian States, Prussia, and Frankfurt. Keep Political Freedom strong and hold reformed capitals through 1871!',
  },
];

export const CRACKDOWN_POPUP = {
  eyebrow: 'Monarchy Counter-Pressure',
  title: 'Conservative Crackdown & Censorship',
  body: 'Royal ministers have ordered police censorship and closed independent newspapers to quiet unrest. Crackdowns temporarily raise Conservatism, but silencing citizens and restricting commerce causes lasting harm.',
  callout:
    'Key Takeaway: Every suppressed region loses Political Freedom and Economic Growth over time. Counter crackdowns with Printing Presses, Rail Links, and Constitutional Conventions!',
};

export const GLOSSARY: Record<string, GlossaryEntry> = {
  'Concert of Europe': {
    term: 'Concert of Europe',
    definition:
      'An agreement made in 1815 by Europe’s great monarchies (Austria, Prussia, Russia, Britain, and France) to cooperate and stop new revolutions from upsetting royal borders.',
  },
  Conservatism: {
    term: 'Conservatism',
    definition:
      'A political outlook favoring monarchy, traditional institutions, social order, and slow change—often using censorship to prevent rapid upheaval.',
  },
  Liberalism: {
    term: 'Liberalism',
    definition:
      'A 19th-century movement calling for written constitutions, elected parliaments, free speech, a free press, and legal equality for citizens.',
  },
  Nationalism: {
    term: 'Nationalism',
    definition:
      'The belief that people who share a common language, culture, or history should govern themselves in a unified nation-state rather than live under a distant empire.',
  },
  'Constitutional Monarchy': {
    term: 'Constitutional Monarchy',
    definition:
      'A government where a king or queen remains head of state, but their power is limited by a written constitution and an elected parliament.',
  },
  Suffrage: {
    term: 'Suffrage',
    definition:
      'The legal right to vote in public elections. In the 1800s, middle-class citizens and later working-class people campaigned to expand suffrage.',
  },
  Censorship: {
    term: 'Censorship',
    definition:
      'Official government control over newspapers, pamphlets, and speeches to ban ideas that challenge the rulers.',
  },
  'Self-Determination': {
    term: 'Self-Determination',
    definition:
      'The idea that a community or cultural group should decide its own laws and political future instead of being ruled by an outside empire.',
  },
  Unification: {
    term: 'Unification',
    definition:
      'Joining separate small kingdoms, duchies, or states into one shared country—such as the unification of Italy (1861) and Germany (1871).',
  },
  'Industrial Railways': {
    term: 'Industrial Railways',
    definition:
      'Steam-powered train networks built across 19th-century Europe that connected cities, boosted trade, and carried newspapers and ideas rapidly across borders.',
  },
};

export function getEraForYear(year: number): EraDef {
  let current = ERAS[0];
  for (const era of ERAS) {
    if (year >= era.startYear) current = era;
  }
  return current;
}
