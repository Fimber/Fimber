/**
 * Content for the site (home + blog listing).
 * URLs marked TODO were not in the design file — replace them with the real links.
 */

export const CONTACT_EMAIL = 'fimber8@gmail.com';

/** Social pills in the contact section. Entries with an empty href are hidden. */
export const SOCIALS: { label: string; href: string }[] = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/fimber-elemuwa' },
  { label: 'GitHub', href: 'https://github.com/Fimber' },
  { label: 'Medium', href: '' }, // TODO: add Medium profile URL
  { label: 'YouTube', href: '' }, // TODO: add YouTube channel URL
  { label: 'WhatsApp', href: 'https://wa.me/2348107606468' },
];

export const CLIENT_WORDMARKS = ['Decodo', 'Bright Data', 'Prerender.io', 'LogRocket', 'Mem0', 'Scrape.do', 'Permify', 'Hackmamba', 'In Plain English', 'SearchApi', 'CodeRabbit', 'Measure'];


export interface ServiceItem {
  title: string;
  description: string;
  /** Optional link, e.g. to a case study or sample. Empty shows no link. */
  href?: string;
}

export const SERVICES: ServiceItem[] = [
  {
    title: 'Content strategy',
    description:
      'A plan tied to your product and funnel. It covers the audience, the first pages to build, what each page is for, and messaging engineers trust.',
    href: '',
  },
  {
    title: 'Technical content',
    description:
      'Tutorials, product-led articles and documentation with tested code, written for engineers who will check it.',
    href: '',
  },
  {
    title: 'Technical SEO and AI search',
    description:
      'Keyword and intent research, comparison and alternatives pages, and page structure built to rank in Google and be cited in AI answers.',
    href: '',
  },
  {
    title: 'Editorial systems',
    description:
      'Style guides, briefs, topic clusters and review steps that keep quality consistent across writers.',
    href: '',
  },
];

export interface WorkItem {
  client: string;
  /** Small label in the thumbnail. */
  category: string;
  /** Shown in the mock browser bar of the thumbnail, e.g. "Decodo blog". */
  where: string;
  problem: string;
  work: string;
  /** Empty shows a visible TODO on the card. */
  result: string;
  /** Link to the published piece. Empty shows a visible TODO on the card. */
  href: string;
  /** Button label, e.g. "Read the series". */
  cta: string;
  /** Extra notes still to resolve, shown as visible TODOs on the card. */
  todos?: string[];
  /** Colour band behind the thumbnail. */
  thumbBg: string;
  /** Optional screenshot of the published piece (public/images/work/...). Replaces the mock article. */
  image?: string;
}

export const WORK: WorkItem[] = [
  {
    client: 'Prerender.io (via saas.group)',
    category: 'Technical SEO',
    where: 'Prerender.io blog',
    problem:
      'Engineers maintaining JavaScript-heavy sites could not see why their pages were missing from Google and AI answers.',
    work: 'A multi-part series on legacy single-page apps and LLM visibility, plus updates to older articles.',
    result: 'Retained for a multi-part project running into 2027.',
    href: '', // TODO: link to the Prerender.io series
    cta: 'Read the series',
    thumbBg: '#2A2A2E',
  },
  {
    client: 'Decodo',
    category: 'Web scraping',
    where: 'Decodo blog',
    problem: 'A proxy platform needed tutorials showing developers how to collect web data with its product.',
    work: 'Hands-on scraping tutorials with tested, runnable code.',
    result: 'A year-long engagement, Oct 2025 to Sep 2026.',
    href: '', // TODO: link to the Decodo tutorials
    cta: 'Read the tutorials',
    todos: ['Add a metric to the result if Decodo approves one.'],
    thumbBg: '#D4FF3A',
  },
  {
    client: 'Mem0',
    category: 'AI memory',
    where: 'Mem0 blog',
    problem: 'An AI memory layer needed content that explains long-term memory to developers building agents.',
    work: 'Bylined technical articles on agent memory, Feb to Sep 2026.',
    result: '', // TODO: result for Mem0
    href: '', // TODO: link to the Mem0 articles
    cta: 'Read the articles',
    thumbBg: '#B69CFF',
  },
  {
    client: 'Bright Data (via Studio1hq)',
    category: 'Comparisons',
    where: 'Bright Data blog',
    problem: 'Comparison content for technical buyers needed to be accurate and consistent across writers.',
    work: 'Comparison articles and the style guide the writing team follows.',
    result: '', // TODO: result for Bright Data
    href: '', // TODO: link to the Bright Data comparisons
    cta: 'Read the comparisons',
    thumbBg: '#7CF5FF',
  },
  {
    client: 'CodeRabbit',
    category: 'Code review',
    where: 'CodeRabbit blog',
    problem: 'An AI code review tool needed a clear case for pull requests that explain themselves.',
    work: 'A long-form article on making pull requests explainable.',
    result: 'Published on the CodeRabbit blog.',
    href: '', // TODO: link to the CodeRabbit article
    cta: 'Read the article',
    thumbBg: '#FF5B2E',
  },
  {
    client: 'ImageMagick docs (Hackmamba Technical Writing Programme)',
    category: 'Documentation',
    where: 'imagemagick docs',
    problem: 'A widely used open-source image tool needed documentation that new users can follow.',
    work: 'A full Mintlify documentation site, built as the programme capstone.',
    result: 'Live docs site.',
    // From the previous version of this card. TODO: confirm this is still the right URL.
    href: 'https://hackmamba-3f164318.mintlify.app/',
    cta: 'View the docs',
    thumbBg: '#D4FF3A',
  },
  {
    client: 'Iso Safe',
    category: 'AI product',
    where: 'isosafe.com.ng',
    problem: 'CCTV footage gets recorded but rarely reviewed in time to act on it.',
    work: 'Built the AI video intelligence product from scratch as CTO.',
    result: 'In use by businesses, government agencies and homes.',
    href: 'https://isosafe.com.ng',
    cta: 'Visit Iso Safe',
    thumbBg: '#2A2A2E',
  },
];

export interface Testimonial {
  quote: string;
  name: string;
  /** e.g. "Head of Content, Decodo" */
  role: string;
  /** Optional link to the person's LinkedIn or the published piece. */
  href?: string;
}

/**
 * Short quotes from client editors or managers, shown as "From the editors" between Work and About.
 * Only real quotes, with permission. The section stays hidden while this is empty.
 * Example shape:
 *   { quote: 'Fimber turned our docs into ...', name: 'Jane Doe', role: 'Head of Content, Decodo' },
 */
export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'Worked with Fimber on an AI infra project and would highly recommend him to anyone looking for writers in this space! Fimber takes the time to understand the product and infra and actually implement things before writing a word (a surprisingly rare trait).',
    name: 'Ninad Pathak',
    role: 'DevRel, marketing strategist and technical writer',
  },
  {
    quote:
      'He consistently brings his A-game to every piece of content he creates, whether it’s blogs, in-depth reports, or optimizing legacy content for better performance. He fact-checks every claim, tailors his writing perfectly to the target audience, and always meets deadlines.',
    name: 'Raisa Yogiaman',
    role: 'Senior Content Marketing Manager, saas.group',
  },
  {
    quote:
      'I’ve worked with Fimber since 2023 on complex, technical content and it’s been very rewarding. His reliability and attention to detail have made him someone I trust with clients.',
    name: 'Shannon Kelly Human',
    role: '2x Head of Content Marketing, B2B SaaS content strategist',
  },
];

/** Where the full recommendations live, linked under the quotes. */
export const RECOMMENDATIONS_URL = 'https://www.linkedin.com/in/fimber-elemuwa/details/recommendations/';

export const ABOUT_STATS: { to?: number; value: string; suffix?: string; label: string }[] = [
  { to: 5, value: '5', suffix: '+', label: 'Years in SaaS and developer-tool content' },
  { to: 12, value: '12', label: 'Developer brands served' },
  { to: 2, value: '2', label: 'Courses built on AI-assisted work' },
  { value: 'BSc', label: 'Microbiology, University of Port Harcourt' },
];

export const ABOUT_NOW = [
  { label: 'Currently', text: 'Writing for Measure, the open-source mobile monitoring platform' },
  { label: 'Teaching', text: 'Write with Fimber: technical writing with AI, in one month' },
  { label: 'Community', text: 'SearchApi ambassador' },
];

/* ---------------- Blog ---------------- */

/** Topic filters on /blog, in display order. Only topics that have a published post are shown. */
export const BLOG_CATEGORIES = ['Web scraping', 'Technical SEO', 'AI', 'Writing', 'Tutorials'] as const;
export const BLOG_MARQUEE = ['Web scraping', 'Technical SEO', 'AI search', 'Documentation', 'Python', 'Developer marketing'];
