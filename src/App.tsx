import { useState, useEffect, lazy, Suspense } from 'react';

import { BlogPost } from './types';
import { getCrawlablePosts, loadPostsFromStorage } from './lib/blogPosts';
import { navigateTo, parseRoute } from './lib/routes';
import { applyPageMeta, resolvePageMeta } from './lib/pageMeta';
import SiteNav from './components/SiteNav';
import SiteFooter from './components/SiteFooter';
import Cursor from './components/Cursor';
import HomePage from './pages/HomePage';
import BlogPage from './pages/BlogPage';
import BlogPostRoute from './pages/BlogPostRoute';

const AdminLoginModal = lazy(() => import('./components/AdminLoginModal'));
const AdminPanel = lazy(() => import('./components/AdminPanel'));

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

  // Published posts: defaults from data (crawler-safe); localStorage merges in browser only
  const [posts, setPosts] = useState<BlogPost[]>(getCrawlablePosts);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  // The lime intro loader plays only on the first full page load, not on in-app navigation
  const [navigated, setNavigated] = useState(false);
  const intro = route.type === 'home' && !navigated;

  const navigate = (path: string) => {
    const hashIndex = path.indexOf('#');
    const base = hashIndex >= 0 ? path.slice(0, hashIndex) || '/' : path;
    const hash = hashIndex >= 0 ? path.slice(hashIndex + 1) : '';

    setNavigated(true);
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
    setPosts(loadPostsFromStorage());

    const onPopState = () => {
      setNavigated(true);
      setPathname(window.location.pathname);
    };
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
      <Cursor />
      <SiteNav pathname={pathname} onNavigate={navigate} delay={intro ? '1.35s' : '0.1s'} />
      {route.type === 'blog' ? <BlogPage posts={posts} /> : <HomePage intro={intro} />}
      <SiteFooter
        variant={route.type === 'blog' ? 'blog' : 'home'}
        onNavigate={navigate}
        onAdminOpen={() => setLoginModalOpen(true)}
      />
      {(loginModalOpen || adminPanelOpen) && (
        <Suspense fallback={null}>
          <AdminLoginModal
            isOpen={loginModalOpen}
            onClose={() => setLoginModalOpen(false)}
            onSuccess={() => {
              setLoginModalOpen(false);
              setAdminPanelOpen(true);
            }}
          />
          <AdminPanel
            isOpen={adminPanelOpen}
            onClose={() => setAdminPanelOpen(false)}
            onRefreshBlog={() => !isPrerender && setPosts(loadPostsFromStorage())}
          />
        </Suspense>
      )}
    </div>
  );
}
