/**
 * Published client articles, listed on /writing and grouped by niche.
 * Add one entry per published piece. Use the exact title and URL as published.
 *
 * Example shape (not rendered):
 *   {
 *     title: 'How to scrape ...',
 *     client: 'Decodo',
 *     url: 'https://decodo.com/blog/...',
 *     date: '2026-03-14',
 *     niche: 'Web data and scraping',
 *   },
 */

export const WRITING_NICHES = [
  'Web data and scraping',
  'AI memory and agents',
  'Technical SEO and rendering',
  'Authorization',
  'Frontend and mobile',
] as const;

export type WritingNiche = (typeof WRITING_NICHES)[number];

export interface WritingEntry {
  title: string;
  /** Must match a name in CLIENT_WORDMARKS (src/data/site.ts) to count toward its coverage. */
  client: string;
  url: string;
  /** Publish date, YYYY-MM-DD */
  date: string;
  niche: WritingNiche;
}

// TODO: paste your published byline titles and URLs here. None were supplied, so the list is empty.
export const WRITING: WritingEntry[] = [];
