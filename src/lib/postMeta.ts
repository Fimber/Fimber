import type { BlogPost } from '../types';

/** Map a post's tags onto the blog's topic filters. */
export function categoryFor(tags: string[] = []): string {
  const t = tags.join(' ').toLowerCase();
  if (t.includes('scrap')) return 'Web scraping';
  if (/\bai\b|llm/.test(t)) return 'AI';
  if (/writing|content|copy/.test(t)) return 'Writing';
  if (t.includes('seo')) return 'Technical SEO';
  return 'Tutorials';
}

export function readMinutes(post: Pick<BlogPost, 'content'>): number {
  const words = (post.content || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** "18 May 2026" */
export function formatPostDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
