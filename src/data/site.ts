/**
 * Content for the redesigned site (home + blog listing).
 * URLs marked TODO were not in the design file — replace them with the real links.
 */

export const CONTACT_EMAIL = 'fimberelemuwa@gmail.com';

/** Social pills in the contact section. Entries with an empty href are hidden. */
export const SOCIALS: { label: string; href: string }[] = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/fimber-elemuwa' },
  { label: 'GitHub', href: '' }, // TODO: add GitHub profile URL
  { label: 'Medium', href: '' }, // TODO: add Medium profile URL
  { label: 'YouTube', href: '' }, // TODO: add YouTube channel URL
  { label: 'WhatsApp', href: '' }, // TODO: add https://wa.me/<number>
];

export const CLIENT_WORDMARKS = ['Decodo', 'Bright Data', 'Prerender.io', 'LogRocket', 'Mem0', 'Scrape.do', 'Permify', 'Hackmamba', 'In Plain English', 'SearchApi', 'CodeRabbit', 'Measure'];

export const HERO_MARQUEE = ['Technical content', 'Frontend', 'Documentation', 'Developer marketing', 'AI-assisted builds', 'Technical SEO'];
export const HERO_VERBS = ['Write', 'Ship', 'Rank', 'Teach', 'Build', 'Explain'];

export interface ServiceItem {
  title: string;
  description: string;
}

export const SERVICE_MODES: Record<'write' | 'build', ServiceItem[]> = {
  write: [
    {
      title: 'Technical articles',
      description:
        'Tutorials and deep dives on web scraping, proxies, AI memory and code review, written for engineers who will run the code.',
    },
    {
      title: 'Technical SEO content',
      description:
        'Search-led articles and comparison pages that rank for the terms your buyers actually type.',
    },
    {
      title: 'Documentation',
      description:
        'Docs sites built on tools like Mintlify, structured so a new developer reaches a working result fast.',
    },
    {
      title: 'Content strategy',
      description:
        'Style guides, topic clusters and editorial systems that keep a content program consistent at volume.',
    },
  ],
  build: [
    {
      title: 'Frontend builds',
      description:
        'Fast, accessible sites in React, Vite, TypeScript and Tailwind, tuned for mobile Lighthouse scores and SEO.',
    },
    {
      title: 'AI-assisted development',
      description:
        'Shipping real interfaces with AI in the loop, the same workflow I teach in my web development course.',
    },
    {
      title: 'AI products',
      description:
        'Iso Safe, video intelligence for CCTV cameras, and Drowsiness Guard, a driver alertness system.',
    },
    {
      title: 'Docs and demo apps',
      description:
        'Sample apps and code that sit beside the article, so readers can clone, run and trust it.',
    },
  ],
};

export interface WorkItem {
  category: string;
  client: string;
  title: string;
  description: string;
  href: string;
}

export const WORK: WorkItem[] = [
  {
    category: 'Web scraping',
    client: 'Decodo',
    title: 'Scraping tutorials for a proxy platform',
    description: 'Hands-on articles that take developers from first request to production scraper.',
    href: 'https://decodo.com/blog', // TODO: author page or best article
  },
  {
    category: 'Technical SEO',
    client: 'Prerender.io',
    title: 'Ongoing technical SEO series',
    description: 'Articles on rendering, crawling and indexing for JavaScript-heavy sites.',
    href: 'https://prerender.io/blog/', // TODO
  },
  {
    category: 'Comparisons',
    client: 'Bright Data',
    title: 'Comparison content and style guide',
    description: 'Product comparisons and the editorial rules that keep them consistent.',
    href: 'https://brightdata.com/blog', // TODO
  },
  {
    category: 'Code review',
    client: 'CodeRabbit',
    title: 'Making pull requests explainable',
    description: 'Long-form writing on why PR explainability matters to engineering teams.',
    href: 'https://www.coderabbit.ai/blog', // TODO
  },
  {
    category: 'Documentation',
    client: 'ImageMagick · Hackmamba',
    title: 'Mintlify docs for ImageMagick',
    description:
      'Documentation site built as the capstone of the Hackmamba Technical Writing Programme.',
    href: 'https://hackmamba-3f164318.mintlify.app/',
  },
  {
    category: 'AI product',
    client: 'Iso Safe',
    title: 'AI video intelligence for CCTV',
    description: 'Analytics product that reads camera feeds and flags what matters.',
    href: '', // TODO: product URL
  },
];

export const ABOUT_STATS: { to?: number; value: string; suffix?: string; label: string }[] = [
  { to: 5, value: '5', suffix: '+', label: 'Years writing for SaaS and dev tools' },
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

export const BLOG_CATEGORIES = ['Web scraping', 'Technical SEO', 'AI', 'Tutorials'] as const;
export const BLOG_MARQUEE = ['Web scraping', 'Technical SEO', 'AI search', 'Documentation', 'Python', 'Developer marketing'];

export interface ExternalPost {
  id: string;
  category: string;
  source: string;
  title: string;
  excerpt: string;
  href: string;
  featured?: boolean;
}

/** Posts published elsewhere. Each card links to where it was first published. */
export const EXTERNAL_POSTS: ExternalPost[] = [
  {
    id: 'cognee-company-brain',
    category: 'AI',
    source: 'Medium',
    title: 'Building a company brain with cognee',
    excerpt:
      'How to give a team one memory layer that agents and people can query, using cognee as the working example.',
    href: 'https://medium.com/', // TODO
    featured: true,
  },
  {
    id: 'urllib3-vs-requests',
    category: 'Web scraping',
    source: 'Decodo',
    title: 'urllib3 vs Requests for Python scraping',
    excerpt: 'When the lower-level client earns its place, and when Requests is all you need.',
    href: 'https://decodo.com/blog', // TODO
  },
  {
    id: 'js-rendering-seo',
    category: 'Technical SEO',
    source: 'Prerender.io',
    title: 'Fixing JavaScript rendering problems for SEO',
    excerpt: 'Why crawlers miss content on JavaScript-heavy sites and how to diagnose it.',
    href: 'https://prerender.io/blog/', // TODO
  },
  {
    id: 'google-jobs-tracker',
    category: 'Tutorials',
    source: 'SearchApi',
    title: 'Tracking job market trends with Google Jobs snapshots',
    excerpt: 'A Python and SQLite tracker that turns daily job listings into trend data.',
    href: 'https://www.searchapi.io/blog', // TODO
  },
  {
    id: 'black-hat-geo',
    category: 'AI',
    source: 'LinkedIn series',
    title: 'Black hat GEO',
    excerpt: 'The tricks people use to game AI search engines, each paired with what to do instead.',
    href: 'https://www.linkedin.com/in/fimber-elemuwa', // TODO
  },
  {
    id: 'cursor-scraper',
    category: 'Web scraping',
    source: 'Decodo',
    title: 'Building a scraper with Cursor AI',
    excerpt: 'Pairing an AI code editor with a scraping stack, from prompt to working spider.',
    href: 'https://decodo.com/blog', // TODO
  },
  {
    id: 'hreflang',
    category: 'Technical SEO',
    source: 'Prerender.io',
    title: 'Hreflang and international SEO',
    excerpt: 'Getting the right page in front of the right market without duplicate content issues.',
    href: 'https://prerender.io/blog/', // TODO
  },
  {
    id: 'mechanicalsoup',
    category: 'Web scraping',
    source: 'Decodo',
    title: 'Scraping with MechanicalSoup',
    excerpt: 'Form-heavy sites handled with a lightweight browser-like Python library.',
    href: 'https://decodo.com/blog', // TODO
  },
  {
    id: 'site-migration',
    category: 'Technical SEO',
    source: 'Prerender.io',
    title: 'Diagnosing a site migration',
    excerpt: 'What to check before and after a migration so rankings survive the move.',
    href: 'https://prerender.io/blog/', // TODO
  },
];
