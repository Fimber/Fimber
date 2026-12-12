import { useState, useEffect } from 'react';

import { getPublishedPosts } from './lib/blogPosts';
import { navigateTo, parseRoute } from './lib/routes';
import { applyPageMeta, resolvePageMeta } from './lib/pageMeta';
import SiteNav from './components/SiteNav';
import SiteFooter from './components/SiteFooter';
import HomePage from './pages/HomePage';
import BlogPage from './pages/BlogPage';
import BlogPostRoute from './pages/BlogPostRoute';
import WritingPage from './pages/WritingPage';

interface AppProps {
  /** Set during static pre-render at build time */
  prerenderPath?: string;
}

export default function App({ prerenderPath }: AppProps = {}) {
  const isPrerender = prerenderPath !== undefined;
  const [pathname, setPathname] = useState(
    () => prerenderPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
  );
  const route = parseRoute(pathname);

  // Published posts, read from the Markdown files in src/data/articles at build time
  const posts = getPublishedPosts();

  const navigate = (path: string) => {
    const hashIndex = path.indexOf('#');
    const base = hashIndex >= 0 ? path.slice(0, hashIndex) || '/' : path;
    const hash = hashIndex >= 0 ? path.slice(hashIndex + 1) : '';

    if (base !== window.location.pathname) navigateTo(base);

    if (hash) {
      // Wait a frame so the target page has rendered
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() =>
          document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        )
      );
    } else {
      window.scrollTo(0, 0);
    }
  };

  useEffect(() => {
    if (isPrerender) return;

    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);

    // Deep links like /#work on first load
    if (window.location.hash) {
      const id = window.location.hash.slice(1);
      window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    }
    return () => window.removeEventListener('popstate', onPopState);
  }, [isPrerender]);

  useEffect(() => {
    if (isPrerender) return;
    applyPageMeta(resolvePageMeta(pathname, posts));
  }, [pathname, posts, isPrerender]);

  if (route.type === 'post') {
    return <BlogPostRoute id={route.id} posts={posts} />;
  }

  return (
    <div className="min-h-screen bg-ink text-paper relative flex flex-col font-sans overflow-x-clip">
      <div className="fe-progress" aria-hidden />
      <SiteNav pathname={pathname} onNavigate={navigate} />
      {route.type === 'blog' ? (
        <BlogPage posts={posts} />
      ) : route.type === 'writing' ? (
        <WritingPage />
      ) : (
        <HomePage posts={posts} />
      )}
      <SiteFooter
        variant={route.type === 'home' ? 'home' : 'blog'}
        pathname={pathname}
        onNavigate={navigate}
      />
    </div>
  );
}
