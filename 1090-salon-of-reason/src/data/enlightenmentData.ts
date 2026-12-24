import { ActConfig, EnlightenmentPair, ThinkerId } from '../types';

export const ENLIGHTENMENT_PAIRS: Record<ThinkerId, EnlightenmentPair> = {
  locke: {
    id: 'locke',
    thinkerName: 'John Locke',
    thinkerDates: '1632–1704 · England',
    thinkerShort: 'John Locke',
    portraitFrame: 0,
    thinkerBio:
      'Argued that every person is born with natural rights to life, liberty, and property—and governments only rule with the consent of the people.',
    reformTitle: 'Natural Rights & Social Contract',
    reformShort: 'Natural Rights &\nSocial Contract',
    reformSummary:
      'Governments are an agreement ("social contract") with citizens. If a ruler violates people’s basic rights, citizens have the right to change the government.',
    modernConnection:
      'Today: Directly inspired the U.S. Declaration of Independence, modern human rights charters, and democratic elections.',
    mismatchHint:
      'Hint: John Locke focused on people’s natural rights and the agreement between citizens and government.',
    sealFact:
      'Locke’s Two Treatises of Government shifted power from "divine right of kings" to the consent of the governed.'
  },
  montesquieu: {
    id: 'montesquieu',
    thinkerName: 'Baron de Montesquieu',
    thinkerDates: '1689–1755 · France',
    thinkerShort: 'Montesquieu',
    portraitFrame: 1,
    thinkerBio:
      'French judge and writer who warned that putting all power in one ruler’s hands leads to tyranny. Power must check power.',
    reformTitle: 'Separation of Powers & Checks and Balances',
    reformShort: 'Separation of\nPowers',
    reformSummary:
      'Divides government into three independent branches—lawmakers (legislative), leaders (executive), and courts (judicial)—so no single branch dominates.',
    modernConnection:
      'Today: Forms the backbone of constitutional republics with separate legislatures, presidents/prime ministers, and independent courts.',
    mismatchHint:
      'Hint: Montesquieu studied how to prevent tyranny by splitting government into separate branches.',
    sealFact:
      'In The Spirit of the Laws (1748), Montesquieu mapped out the three-branch system used in constitutions worldwide.'
  },
  voltaire: {
    id: 'voltaire',
    thinkerName: 'Voltaire',
    thinkerDates: '1694–1778 · France',
    thinkerShort: 'Voltaire',
    portraitFrame: 2,
    thinkerBio:
      'Sharp-witted French author who used satire and letters to challenge censorship, intolerance, and unfair arrests—even after being jailed in the Bastille.',
    reformTitle: 'Religious Toleration & Free Speech',
    reformShort: 'Free Speech &\nToleration',
    reformSummary:
      'Protects people’s freedom to speak, publish, and practice (or question) religion peacefully without being punished by the state.',
    modernConnection:
      'Today: Reflected in constitutional guarantees of freedom of speech, press freedom, and religious liberty.',
    mismatchHint:
      'Hint: Voltaire battled censorship and defended everyone’s right to speak and worship freely.',
    sealFact:
      'Voltaire’s Treatise on Tolerance rallied European public opinion against religious persecution and book banning.'
  },
  wollstonecraft: {
    id: 'wollstonecraft',
    thinkerName: 'Mary Wollstonecraft',
    thinkerDates: '1759–1797 · England',
    thinkerShort: 'Wollstonecraft',
    portraitFrame: 4,
    thinkerBio:
      'Pioneering English writer who argued that women are just as capable of reason as men and deserve the exact same educational opportunities.',
    reformTitle: 'Equal Education for Women',
    reformShort: 'Equal Education\nfor Women',
    reformSummary:
      'Opens schools, sciences, and civic life to girls and women so all citizens can think independently and participate fully in society.',
    modernConnection:
      'Today: Laid the groundwork for public co-education, women’s suffrage, and equal rights movements globally.',
    mismatchHint:
      'Hint: Mary Wollstonecraft championed equal schooling and rational independence for women.',
    sealFact:
      'Her 1792 book A Vindication of the Rights of Woman argued that a just society requires educated women as equal citizens.'
  },
  smith: {
    id: 'smith',
    thinkerName: 'Adam Smith',
    thinkerDates: '1723–1790 · Scotland',
    thinkerShort: 'Adam Smith',
    portraitFrame: 5,
    thinkerBio:
      'Scottish thinker who studied how workshops, trade, and open markets create wealth more effectively than strict royal monopolies.',
    reformTitle: 'Free Market & Division of Labor',
    reformShort: 'Free Market &\nDivision of Labor',
    reformSummary:
      'Replaces royal trade monopolies with open competition and specialized tasks ("division of labor") so goods are made faster and more affordably.',
    modernConnection:
      'Today: Shaped modern economics, entrepreneurship, and debates over how markets and public rules work together.',
    mismatchHint:
      'Hint: Adam Smith wrote The Wealth of Nations about specialization in workshops and open trade.',
    sealFact:
      'Smith’s famous pin-factory example showed how dividing work into specialized steps multiplies productivity.'
  },
  diderot: {
    id: 'diderot',
    thinkerName: 'Denis Diderot',
    thinkerDates: '1713–1784 · France',
    thinkerShort: 'Denis Diderot',
    portraitFrame: 6,
    thinkerBio:
      'Chief editor of the 28-volume Encyclopédie, who risked royal arrest to publish practical guides to crafts, science, and philosophy for everyone.',
    reformTitle: 'Open-Access Encyclopédie of Crafts & Sciences',
    reformShort: 'Open-Access\nEncyclopédie',
    reformSummary:
      'Collects and illustrates human knowledge—from printing presses to medicine—so everyday craftspeople and students can learn openly.',
    modernConnection:
      'Today: The ancestor of public libraries, open-access science journals, and collaborative online encyclopedias.',
    mismatchHint:
      'Hint: Denis Diderot spent 20 years editing a massive illustrated encyclopedia of crafts and sciences.',
    sealFact:
      'Diderot’s Encyclopédie included detailed copperplate engravings of everyday trades—treating skilled workers as vital thinkers.'
  }
};

export const ACT_CONFIGS: ActConfig[] = [
  {
    actNumber: 1,
    year: '1751',
    venueName: 'Parisian Salon',
    pairIds: ['locke', 'montesquieu', 'voltaire', 'diderot'],
    censorCount: 1,
    censorSpeed: 96,
    suspicionPerSec: 0.7,
    startingPort: 2,
    introTitle: 'Act I: The Parisian Salon',
    introBody:
      'Welcome to an 18th-century Parisian salon! Hosts gathered writers, scientists, and citizens around one table to debate bold new ideas.',
    introCallout:
      '<strong>Goal:</strong> Connect all 4 Enlightenment thinkers to their Civic Reforms before Censor Suspicion reaches 100%. Follow the blue guide banner at the top!'
  },
  {
    actNumber: 2,
    year: '1776',
    venueName: 'London Coffeehouse',
    pairIds: ['locke', 'montesquieu', 'voltaire', 'wollstonecraft', 'smith'],
    censorCount: 2,
    censorSpeed: 118,
    suspicionPerSec: 0.9,
    startingPort: 2,
    introTitle: 'Act II: London Coffeehouse',
    introBody:
      'Debates now spill into bustling London coffeehouses—"penny universities" where anyone could buy a cup of coffee, read pamphlets, and argue politics and economics.',
    introCallout:
      '<strong>New Thinkers & Patrols:</strong> Mary Wollstonecraft and Adam Smith join the table, and <em>two Royal Censors</em> now patrol! Build 2-match streaks to earn bonus Glasses of Port.'
  },
  {
    actNumber: 3,
    year: '1789',
    venueName: 'Grand Encyclopédie Assembly',
    pairIds: ['locke', 'montesquieu', 'voltaire', 'wollstonecraft', 'smith', 'diderot'],
    censorCount: 2,
    censorSpeed: 138,
    suspicionPerSec: 1.05,
    startingPort: 3,
    introTitle: 'Act III: Grand Encyclopédie Assembly',
    introBody:
      'All six Enlightenment thinkers’ manuscripts are on the treaty table at once! Royal Censors are closing in to lock down the printing presses.',
    introCallout:
      '<strong>Final Assembly:</strong> Seal all 6 Civic Reforms to publish the full Enlightenment network and secure the Age of Reason!'
  }
];
