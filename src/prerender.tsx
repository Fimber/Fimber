import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import syne800 from '@fontsource/syne/files/syne-latin-800-normal.woff2?url';
import interTight500 from '@fontsource/inter-tight/files/inter-tight-latin-500-normal.woff2?url';
import App from './App';
import BlogPostPage from './pages/BlogPostPage';
import { setLoadedArticle } from './lib/articleLoader';
import { getPublishedPosts } from './lib/blogPosts';
import { articleBody } from './lib/frontmatter';
import { parseRoute } from './lib/routes';
import { resolvePageMeta } from './lib/pageMeta';
import { postPath } from './siteConfig';

const articleFiles = import.meta.glob('./data/articles/*.md', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;
for (const { id } of getPublishedPosts()) {
  setLoadedArticle(id, { Page: BlogPostPage, content: articleBody(articleFiles[`./data/articles/${id}.md`]) });
}

/** Start the fonts at the top of the page early, instead of after the CSS has arrived. */
const preloadFont = (href: string) => ({
  type: 'link',
  props: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: 'anonymous', href },
});

export async function prerender(data: { url: string }) {
  const pathname = new URL(data.url, 'http://prerender.local').pathname;
  const pageMeta = resolvePageMeta(pathname, getPublishedPosts());

  const fonts = parseRoute(pathname).type === 'post' ? [syne800] : [syne800, interTight500];

  const html = renderToString(
    <StrictMode>
      <App prerenderPath={pathname} />
    </StrictMode>
  );

  const { parseLinks } = await import('vite-prerender-plugin/parse');
  const discovered = parseLinks(html);

  const postRoutes = getPublishedPosts().map((p) => postPath(p.id));

  return {
    html,
    links: new Set(['/blog', '/writing', ...discovered, ...postRoutes]),
    head: {
      lang: 'en',
      title: pageMeta.title,
      elements: new Set([...fonts.map(preloadFont), ...pageMeta.headElements]),
    },
  };
}
