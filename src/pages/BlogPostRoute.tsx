import BlogPostPage from './BlogPostPage';
import { getPostById } from '../lib/blogPosts';
import type { BlogPost } from '../types';

interface BlogPostRouteProps {
  id: string;
  posts: BlogPost[];
}

export default function BlogPostRoute({ id, posts }: BlogPostRouteProps) {
  const post = getPostById(id);

  if (post) return <BlogPostPage post={post} posts={posts} />;

  return (
    <div className="min-h-screen bg-ink text-paper flex flex-col items-center justify-center gap-6 p-8">
      <p className="m-0 font-display text-3xl tracking-[-0.03em]">Article not found.</p>
      <a href="/blog" className="mono text-xs text-lime">All posts</a>
    </div>
  );
}
