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
}

export type ServiceMode = 'strategy' | 'content';

export const SERVICE_MODES: Record<ServiceMode, ServiceItem[]> = {
  strategy: [
    {
      title: 'Content strategy',
      description:
        'A plan tied to your product and funnel: which topics to own, which pages to build first and how each one earns its place.',
    },
    {
      title: 'Technical SEO and AI search',
      description:
        'Keyword and intent research, comparison and alternatives pages, and structure that helps you show up in Google and in LLM answers.',
    },
    {
      title: 'Editorial systems',
      description:
        'Style guides, briefs, topic clusters and review steps that keep a content program consistent as it scales across writers.',
    },
    {
      title: 'Developer messaging',
      description:
        'Positioning that engineers trust: what the product does, who it is for and why it beats the alternative, in their language.',
    },
  ],
  content: [
    {
      title: 'Technical articles and tutorials',
      description:
        'Deep dives on web scraping, proxies, AI memory and code review, written for engineers who will run the code.',
    },
    {
      title: 'SEO content that converts',
      description:
        'Search-led articles and comparison pages that rank for the terms your buyers type, then move them to try the product.',
    },
    {
      title: 'Documentation',
      description:
        'Docs sites on tools like Mintlify, structured so a new developer reaches a working result fast.',
    },
    {
      title: 'Code samples and demo apps',
      description:
        'Working code that sits beside the article, so readers can clone it, run it and trust what they read.',
    },
  ],
};

export interface WorkItem {
  category: string;
  client: string;
  /** Shown in the mock browser bar of the thumbnail, e.g. "Decodo blog". */
  where: string;
  title: string;
  /**
   * One concrete result: rankings, traffic, signups or editor feedback.
   * Leave empty until you have a real one; the card hides the Outcome box.
   */
  outcome?: string;
  /** Small line under the outcome: dates, agency or format. */
  meta: string;
  /** Link to the published piece. Empty hides the button. */
  href: string;
  /** Button label, e.g. "Read the piece". */
  cta: string;
  /** Colour band behind the thumbnail. */
  thumbBg: string;
  /** Optional screenshot of the published piece (public/images/work/...). Replaces the mock article. */
  image?: string;
}

export const WORK: WorkItem[] = [
  {
    category: 'Web scraping',
    client: 'Decodo',
    where: 'Decodo blog',
    title: 'Scraping tutorials for a proxy platform',
    meta: 'Oct 2025 to Sep 2026',
    href: '',
    cta: 'Read the piece',
    thumbBg: '#D4FF3A',
  },
  {
    category: 'Technical SEO',
    client: 'Prerender.io',
    where: 'Prerender.io blog',
    title: 'Legacy SPAs and LLM visibility series',
    outcome: 'Retained for a multi-part content project running into 2027',
    meta: 'Ongoing, via saas.group',
    href: '',
    cta: 'Read the series',
    thumbBg: '#2A2A2E',
  },
  {
    category: 'Comparisons',
    client: 'Bright Data',
    where: 'Bright Data blog',
    title: 'Comparison content and style guide',
    meta: 'Via Studio1hq',
    href: '',
    cta: 'Read the piece',
    thumbBg: '#B69CFF',
  },
  {
    category: 'Code review',
    client: 'CodeRabbit',
    where: 'CodeRabbit blog',
    title: 'Making pull requests explainable',
    meta: 'Long-form article',
    href: '',
    cta: 'Read the piece',
    thumbBg: '#FF5B2E',
  },
  {
    category: 'Documentation',
    client: 'ImageMagick · Hackmamba',
    where: 'imagemagick docs',
    title: 'Mintlify docs for ImageMagick',
    outcome: 'Capstone project that completed the Hackmamba Technical Writing Programme',
    meta: 'Docs site build',
    href: 'https://hackmamba-3f164318.mintlify.app/',
    cta: 'View the docs',
    thumbBg: '#7CF5FF',
  },
  {
    category: 'AI product',
    client: 'Iso Safe · CTO',
    where: 'isosafe.com.ng',
    title: 'AI video intelligence for CCTV',
    outcome: 'Built from scratch as CTO; serves businesses, government agencies and homes',
    meta: 'Product build',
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
