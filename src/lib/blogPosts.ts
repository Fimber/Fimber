import { parseArticle, publishedNewestFirst } from './frontmatter';
import type { BlogPost } from '../types';

/**
 * Every article is one Markdown file in src/data/articles/. The file name is the URL:
 * src/data/articles/my-new-post.md is served at /writing/my-new-post.
 */
const files = import.meta.glob('../data/articles/*.md', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

const ALL_POSTS: BlogPost[] = Object.entries(files).map(([path, raw]) =>
  parseArticle(path.split('/').pop()!.replace(/\.md$/, ''), raw)
);

const PUBLISHED = publishedNewestFirst(ALL_POSTS);

/** Published posts, newest first, with full article text. */
export function getPublishedPosts(): BlogPost[] {
  return PUBLISHED;
}

export function getPostById(id: string): BlogPost | undefined {
  return PUBLISHED.find((post) => post.id === id);
}
