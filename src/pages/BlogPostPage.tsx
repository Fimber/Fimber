import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import type { BlogPost } from '../types';
import { postPath } from '../siteConfig';
import { renderArticle } from '../lib/article';
import { categoryFor, formatPostDate, readMinutes } from '../lib/postMeta';

interface BlogPostPageProps {
  post: BlogPost;
  /** All posts, for "Keep reading". */
  posts?: BlogPost[];
}

const PORTRAIT = '/images/fimber-portrait.webp';
const SIZES = ['18px', '20px', '22px', '24px'];
const PREFS_KEY = 'fe-reader';

type Theme = 'dark' | 'light';

const chip = 'mono text-xs !tracking-[0.08em] px-3 py-[7px] rounded-full';
const navLink = 'no-underline';

export default function BlogPostPage({ post, posts = [] }: BlogPostPageProps) {
  // Reading preferences: server renders dark / medium, then the saved choice is applied.
  const [theme, setTheme] = useState<Theme>('dark');
  const [size, setSize] = useState(1);
  const [shareLabel, setShareLabel] = useState('Share');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      if (saved.theme === 'light' || saved.theme === 'dark') setTheme(saved.theme);
      if (Number.isInteger(saved.size) && saved.size >= 0 && saved.size < SIZES.length) setSize(saved.size);
    } catch {
      /* ignore */
    }
  }, []);

  const savePrefs = (next: { theme?: Theme; size?: number }) => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ theme, size, ...next }));
    } catch {
      /* ignore */
    }
  };

  const doc = useMemo(() => renderArticle(post.content), [post.content]);
  const category = categoryFor(post.tags);
  const extraTags = (post.tags || []).filter((t) => t.toLowerCase() !== category.toLowerCase()).slice(0, 2);
  const minutes = readMinutes(post);

  const related = useMemo(
    () =>
      posts
        .filter((p) => p.status === 'published' && p.id !== post.id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 3),
    [posts, post.id]
  );

  // Copy buttons inside rendered code blocks
  const onProseClick = (e: MouseEvent<HTMLDivElement>) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-copy]');
    if (!btn) return;
    const code = btn.closest('figure')?.querySelector('code')?.textContent ?? '';
    navigator.clipboard?.writeText(code).catch(() => {});
    btn.textContent = 'Copied';
    window.setTimeout(() => (btn.textContent = 'Copy'), 1600);
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareLabel('Link copied');
      window.setTimeout(() => setShareLabel('Share'), 1800);
    } catch {
      /* dismissed */
    }
  };

  const ctl = 'fe-ctl min-w-11 min-h-11 rounded-full border border-[var(--rule)] bg-transparent text-[var(--ink)] cursor-pointer';

  return (
    <div className="fe-post" data-theme={theme}>
      <div className="fe-progress" aria-hidden />

      <header className="border-b border-[var(--rule)]">
        <div className="max-w-[1120px] mx-auto px-6 py-[18px] box-border flex flex-wrap gap-4 items-center justify-between">
          <a href="/" className="font-display text-[22px] tracking-[-0.03em] no-underline" aria-label="Fimber Elemuwa, home">
            FE<span className="text-[var(--accent-ink)]">.</span>
          </a>
          <nav aria-label="Primary" className="flex flex-wrap gap-[22px] mono text-xs !tracking-[0.08em]">
            <a href="/" className={navLink}>Home</a>
            <a href="/blog" className={navLink}>Blog</a>
            <a href="/#contact" className={navLink}>Contact</a>
          </nav>
          <div role="group" aria-label="Reading settings" className="flex flex-wrap items-center gap-2">
            <button type="button" className={`${ctl} font-read text-[15px]`} aria-label="Decrease text size" disabled={size === 0}
              onClick={() => { const n = Math.max(0, size - 1); setSize(n); savePrefs({ size: n }); }}>
              A−
            </button>
            <button type="button" className={`${ctl} font-read text-[19px]`} aria-label="Increase text size" disabled={size === SIZES.length - 1}
              onClick={() => { const n = Math.min(SIZES.length - 1, size + 1); setSize(n); savePrefs({ size: n }); }}>
              A+
            </button>
            <button type="button" aria-pressed={theme === 'light'}
              className="fe-ctl min-h-11 px-4 rounded-full border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] mono text-xs !tracking-[0.08em] cursor-pointer"
              onClick={() => { const t: Theme = theme === 'light' ? 'dark' : 'light'; setTheme(t); savePrefs({ theme: t }); }}>
              {theme === 'light' ? 'Dark mode' : 'Light mode'}
            </button>
          </div>
        </div>
      </header>

      <main>
        <article>
          <div className="fe-fade max-w-[760px] mx-auto px-6 pt-16 box-border">
            <a href="/blog" className="inline-flex items-center gap-2 min-h-11 mono text-xs !tracking-[0.08em] text-[var(--muted)] no-underline">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M19 12H5M11 18l-6-6 6-6" />
              </svg>
              All posts
            </a>
            <div className="flex flex-wrap gap-2.5 mt-5 mb-6">
              <span className={`${chip} bg-lime text-ink`}>{category}</span>
              {extraTags.map((t) => (
                <span key={t} className={`${chip} border border-[var(--rule)]`}>{t}</span>
              ))}
            </div>
            <h1 className="m-0 font-display leading-[1.04] tracking-[-0.035em] [text-wrap:balance]" style={{ fontSize: 'clamp(36px, 5.4vw, 60px)' }}>
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-6 mb-0 font-read text-[23px] leading-normal text-[var(--muted)] [text-wrap:pretty]">{post.excerpt}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 mt-9 py-5 border-y border-[var(--rule)]">
              <img src={PORTRAIT} alt="Fimber Elemuwa" className="w-[52px] h-[52px] rounded-full object-cover" style={{ objectPosition: '50% 18%' }} />
              <div className="flex-[1_1_200px]">
                <p className="m-0 font-semibold">Fimber Elemuwa</p>
                <p className="m-0 mt-0.5 text-sm text-[var(--muted)]">
                  <time dateTime={post.date}>{formatPostDate(post.date)}</time> · {minutes} min read
                </p>
              </div>
              <button type="button" onClick={share}
                className="fe-ctl inline-flex items-center min-h-11 px-4 rounded-full border border-[var(--rule)] bg-transparent text-[var(--ink)] text-sm font-medium cursor-pointer">
                {shareLabel}
              </button>
            </div>
            {post.image && (
              <img src={post.image} alt="" className="block w-full mt-9 rounded-[20px] border border-[var(--rule)]" referrerPolicy="no-referrer" />
            )}
          </div>

          <div className="fe-prose max-w-[760px] mx-auto px-6 pt-10 box-border" style={{ fontSize: SIZES[size] }}>
            {doc.takeaways && (
              <section aria-label="Key takeaways" className="mb-[2em] px-[1.4em] py-[1.2em] rounded-2xl bg-[var(--surface)] font-sans text-[0.86em] leading-[1.6]">
                <p className="m-0 mb-[0.6em] mono text-xs text-[var(--accent-ink)]">Key takeaways</p>
                <ul className="!m-0 !gap-[0.5em]">
                  {doc.takeaways.map((t, i) => (
                    <li key={i} dangerouslySetInnerHTML={{ __html: t }} />
                  ))}
                </ul>
              </section>
            )}

            {doc.toc.length > 1 && (
              <nav className="fe-toc mb-[2.4em] font-sans text-[0.82em] leading-normal" aria-label="In this article">
                <p className="m-0 mb-[0.8em] mono text-xs text-[var(--muted)]">In this article</p>
                <ol className="!m-0 !p-0 list-none !gap-0 border-l-2 border-[var(--rule)]">
                  {doc.toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`} className="block py-1.5 pl-4">{t.text}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <div onClick={onProseClick} dangerouslySetInnerHTML={{ __html: doc.html }} />
          </div>
        </article>

        <section aria-label="About the author" className="max-w-[760px] mx-auto mt-12 px-6 box-border">
          <div className="flex flex-wrap gap-6 items-center p-7 rounded-[20px] bg-[var(--surface)]">
            <img src={PORTRAIT} alt="Fimber Elemuwa" className="w-[88px] h-[88px] rounded-full object-cover" style={{ objectPosition: '50% 18%' }} />
            <div className="flex-[1_1_280px]">
              <p className="m-0 mb-1 mono text-xs text-[var(--muted)]">Written by</p>
              <p className="m-0 mb-2 font-display font-bold text-[22px] tracking-[-0.02em]">Fimber Elemuwa</p>
              <p className="m-0 leading-[1.55] text-[var(--muted)]">
                Technical content specialist and strategist in Port Harcourt. Five years planning and writing content for developer tools on web data, technical SEO and AI.
              </p>
            </div>
            <a href="/#contact" className="inline-flex items-center min-h-12 px-[22px] rounded-full bg-lime !text-ink font-semibold no-underline">
              Work with me
            </a>
          </div>
        </section>

        {related.length > 0 && (
          <section aria-label="Keep reading" className="max-w-[1120px] mx-auto px-6 pt-20 pb-24 box-border">
            <h2 className="m-0 mb-7 font-display text-[32px] tracking-[-0.03em]">Keep reading</h2>
            <div className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))' }}>
              {related.map((p) => (
                <a key={p.id} href={postPath(p.id)} className="fe-rel flex flex-col gap-3 p-6 rounded-[18px] border border-[var(--rule)] no-underline">
                  <span className="mono text-xs !tracking-[0.08em] text-[var(--accent-ink)]">
                    {categoryFor(p.tags)} · {readMinutes(p)} min read
                  </span>
                  <span className="font-display font-bold text-[22px] leading-[1.15] tracking-[-0.02em]">{p.title}</span>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-[var(--rule)]">
        <div className="max-w-[1120px] mx-auto p-6 box-border flex flex-wrap justify-between gap-3 mono text-xs !tracking-[0.08em] text-[var(--muted)]">
          <span>© 2026 Fimber Elemuwa</span>
          <a href="/blog" className="no-underline">Back to all posts</a>
        </div>
      </footer>
    </div>
  );
}
