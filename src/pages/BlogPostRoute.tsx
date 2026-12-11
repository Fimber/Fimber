import BlogPostPage from './BlogPostPage';
import { getPostById, loadPostsFromStorage } from '../lib/blogPosts';
import type { BlogPost } from '../types';

interface BlogPostRouteProps {
  id: string;
  posts: BlogPost[];
}

export default function BlogPostRoute({ id, posts }: BlogPostRouteProps) {
  const fromList = posts.find((p) => p.id === id && p.status === 'published');
  // Listing state strips bodies (getCrawlablePosts); always fall back to bundled content.
  const post =
    (fromList?.content?.trim() ? fromList : undefined) ?? getPostById(id);

  if (post) return <BlogPostPage post={post} />;

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-[#f2efe8] flex items-center justify-center p-8">
      <p>Article not found.</p>
    </div>
  );
}
