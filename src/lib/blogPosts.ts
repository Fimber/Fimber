import summaries from 'virtual:post-summaries';
import type { PostSummary } from '../types';

/**
 * Every article is one Markdown file in src/data/articles/. The file name is the URL:
 * src/data/articles/my-new-post.md is served at /blog/my-new-post.
 *
 * Only titles, summaries and dates are here, so the home page does not download every article.
 * The text of one article comes from loadArticle in articleLoader.ts.
 */

/** Published posts, newest first, without article text. */
export function getPublishedPosts(): PostSummary[] {
  return summaries;
}

export function getPostById(id: string): PostSummary | undefined {
  return summaries.find((post) => post.id === id);
}
