import type BlogPostPage from '../pages/BlogPostPage';
import { articleBody } from './frontmatter';
import { getPostById } from './blogPosts';

export interface LoadedArticle {
  Page: typeof BlogPostPage;
  content: string;
}

const files = import.meta.glob('../data/articles/*.md', { query: '?raw', import: 'default' }) as Record<
  string,
  () => Promise<string>
>;

const loaded = new Map<string, LoadedArticle>();

export function getLoadedArticle(id: string): LoadedArticle | undefined {
  return loaded.get(id);
}

/** Used by the prerender script, which has every article up front. */
export function setLoadedArticle(id: string, article: LoadedArticle): void {
  loaded.set(id, article);
}

/** Downloads one published article and the article page code. Does nothing for an unknown id. */
export async function loadArticle(id: string): Promise<void> {
  const file = files[`../data/articles/${id}.md`];
  if (loaded.has(id) || !file || !getPostById(id)) return;
  const [page, raw] = await Promise.all([import('../pages/BlogPostPage'), file()]);
  loaded.set(id, { Page: page.default, content: articleBody(raw) });
}
