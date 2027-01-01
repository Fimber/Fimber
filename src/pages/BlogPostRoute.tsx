import { useEffect, useState } from 'react';
import { getLoadedArticle, loadArticle } from '../lib/articleLoader';
import { getPostById } from '../lib/blogPosts';
import type { PostSummary } from '../types';

interface BlogPostRouteProps {
  id: string;
  posts: PostSummary[];
}

export default function BlogPostRoute({ id, posts }: BlogPostRouteProps) {
  const post = getPostById(id);
  // Already loaded on a direct visit (main.tsx) and during prerender
  const article = getLoadedArticle(id);
  const [, setLoadedId] = useState('');

  useEffect(() => {
    if (!post || article) return;
    let current = true;
    loadArticle(id).then(
      () => current && setLoadedId(id),
      // Files from an older deploy may be gone. The full page always has the text.
      () => current && window.location.reload()
    );
    return () => {
      current = false;
    };
  }, [id, post, article]);

  if (post && article) return <article.Page post={post} content={article.content} posts={posts} />;
  if (post) return <div className="min-h-screen bg-ink" aria-busy />;

  return (
    <div className="min-h-screen bg-ink text-paper flex flex-col items-center justify-center gap-6 p-8">
      <p className="m-0 font-display text-3xl tracking-[-0.03em]">Article not found.</p>
      <a href="/blog" className="mono text-xs text-lime">All posts</a>
    </div>
  );
}
