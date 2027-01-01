import { FormEvent, useMemo, useState } from 'react';
import type { PostSummary } from '../types';
import { postPath } from '../siteConfig';
import { BLOG_CATEGORIES, BLOG_MARQUEE, CONTACT_EMAIL } from '../data/site';
import { chars, delay } from '../lib/motion';
import { categoryFor, formatPostDate } from '../lib/postMeta';

interface BlogPageProps {
  posts: PostSummary[];
}

interface Card {
  id: string;
  category: string;
  meta: string;
  title: string;
  excerpt: string;
  href: string;
  image?: string;
}

/** "18 May 2026 · 9 min read" */
const metaFor = (post: PostSummary) => `${formatPostDate(post.date)} · ${post.minutes} min read`;

function ArrowDisc() {
  return (
    <span className="fe-arrow w-11 h-11 flex-none rounded-full bg-lime text-ink inline-flex items-center justify-center">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </span>
  );
}

const wrap = 'max-w-[1360px] mx-auto px-5 md:px-10 box-border';

export default function BlogPage({ posts }: BlogPageProps) {
  const [cat, setCat] = useState('All');
  const [email, setEmail] = useState('');

  // Your published posts, newest first. The newest one is featured.
  const cards = useMemo<Card[]>(
    () =>
      posts
        .filter((p) => p.status === 'published')
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .map((p) => ({
          id: p.id,
          category: categoryFor(p.tags),
          meta: metaFor(p),
          title: p.title,
          excerpt: p.excerpt,
          href: postPath(p.id),
          image: p.card,
        })),
    [posts]
  );
  const topics = BLOG_CATEGORIES.filter((t) => cards.some((c) => c.category === t));

  const visible = cards.filter((c) => cat === 'All' || c.category === cat);
  const [featured, ...grid] = visible;
  const n = visible.length;

  const subscribe = (e: FormEvent) => {
    e.preventDefault();
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Subscribe me to new posts')}&body=${encodeURIComponent(
      `Please add ${email} to the newsletter.`
    )}`;
  };

  return (
    <main>
      <section className={`${wrap} pt-10 md:pt-16 pb-12`}>
        <div className="fe-fade flex flex-wrap justify-between gap-3 mono text-[13px] text-muted mb-6" style={delay(0.1)}>
          <span>Notes, tutorials and field reports</span>
          <span>
            {n} {n === 1 ? 'post' : 'posts'}
            {cat === 'All' ? '' : ` · ${cat}`}
          </span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-10">
          <h1 className="fe-par m-0 font-display uppercase leading-[0.84] tracking-[-0.055em]" style={{ fontSize: 'clamp(80px, 16vw, 250px)' }} aria-label="The blog">
            <span className="fe-mask" aria-hidden>
              {chars('Blog', 0.05, 0.07).map((c, i) => (
                <span key={i} className="fe-char" style={{ animationDelay: c.d }}>{c.ch}</span>
              ))}
              <span className="fe-char text-lime" style={delay(0.5)}>.</span>
            </span>
          </h1>
          <div className="fe-fade relative w-[150px] h-[150px]" style={delay(0.6)}>
            <svg className="fe-spin absolute inset-0" width="150" height="150" viewBox="0 0 150 150" aria-hidden>
              <defs><path id="fe-bcirc" d="M75,75 m-58,0 a58,58 0 1,1 116,0 a58,58 0 1,1 -116,0" /></defs>
              <text className="font-mono uppercase" style={{ fontSize: 11.5, letterSpacing: 3 }} fill="#F2EFE8">
                <textPath href="#fe-bcirc" textLength={358} lengthAdjust="spacing">Read · Clone · Run · Ship · Read · Clone · </textPath>
              </text>
            </svg>
            <div className="absolute inset-[46px] rounded-full bg-lime text-ink flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM8 7h8M8 11h6" />
              </svg>
            </div>
          </div>
        </div>
        <div className="fe-grow h-px bg-paper/25 mt-10 mb-8" style={delay(0.4)} />
        <p className="fe-fade m-0 max-w-[760px] font-medium leading-[1.3] tracking-[-0.02em]" style={{ ...delay(0.7), fontSize: 'clamp(20px, 2vw, 28px)' }}>
          Writing on web data, technical SEO, AI search and the craft of explaining software. Tutorials, explainers and notes from the work.
        </p>
        <div className="fe-fade flex items-center gap-3.5 mt-7" style={delay(0.85)}>
          <img
            src="/images/fimber-avatar.webp"
            alt="Fimber Elemuwa"
            className="w-14 h-14 rounded-full object-cover border-2 border-lime"
          />
          <div>
            <p className="m-0 font-semibold">Fimber Elemuwa</p>
            <p className="m-0 mt-0.5 mono text-xs !tracking-[0.08em] text-muted">Technical content specialist &amp; strategist</p>
          </div>
        </div>
      </section>

      <div aria-hidden className="overflow-hidden border-y border-paper/10 py-5 mt-6">
        <div className="fe-marq flex w-max items-center font-display font-bold tracking-[-0.03em] whitespace-nowrap text-dim" style={{ fontSize: 'clamp(28px, 3.4vw, 48px)' }}>
          {[...BLOG_MARQUEE, ...BLOG_MARQUEE, ...BLOG_MARQUEE].map((t, i) => (
            <span key={i} className="flex items-center"><span className="px-8">{t}</span><span className="text-lime">✦</span></span>
          ))}
        </div>
      </div>

      <section className={`${wrap} pt-[72px] pb-10`}>
        {topics.length > 1 && (
        <div role="group" aria-label="Filter posts by topic" className="fe-slide flex flex-wrap gap-2.5 mb-12">
          {['All', ...topics].map((label) => {
            const on = label === cat;
            return (
              <button key={label} type="button" onClick={() => setCat(label)} aria-pressed={on}
                className={`fe-pill min-h-[46px] px-[22px] rounded-full cursor-pointer mono text-[13px] !tracking-[0.08em] border ${
                  on ? 'bg-lime text-ink border-lime' : 'bg-transparent text-paper border-paper/30'
                }`}>
                {label}
              </button>
            );
          })}
        </div>
        )}

        {featured && (
          <div className="fe-reveal mb-6">
            <a href={featured.href}
              className="fe-card grid gap-10 p-6 md:p-10 box-border border border-paper/15 rounded-[28px] bg-card no-underline text-paper"
              style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))' }}>
              <div className="flex flex-col justify-between gap-8">
                <div className="flex flex-wrap gap-2.5 items-center">
                  <span className="mono text-xs px-3 py-2 rounded-full bg-lime text-ink">{cat === 'All' ? 'Latest' : 'Featured'}</span>
                  <span className="mono text-xs px-3 py-2 rounded-full border border-paper/20">{featured.category}</span>
                </div>
                <div>
                  <p className="m-0 mb-3.5 mono text-[13px] !tracking-[0.08em] text-lime">{featured.meta}</p>
                  <h2 className="fe-title m-0 mb-4 font-display leading-none tracking-[-0.04em]" style={{ fontSize: 'clamp(34px, 4vw, 58px)' }}>{featured.title}</h2>
                  <p className="m-0 max-w-[560px] text-lg leading-normal text-body">{featured.excerpt}</p>
                </div>
                <span className="inline-flex items-center gap-3 font-semibold">Read the post <ArrowDisc /></span>
              </div>
              {featured.image ? (
                <img src={featured.image} alt="" width={1200} height={630} className="block w-full h-auto self-center rounded-[20px]" />
              ) : (
              <div aria-hidden className="relative min-h-[300px] rounded-[20px] bg-ink overflow-hidden flex items-center justify-center">
                <svg className="fe-spin absolute opacity-60" width="300" height="300" viewBox="0 0 300 300">
                  <circle cx="150" cy="150" r="130" fill="none" stroke="#F2EFE8" strokeWidth="1" strokeDasharray="2 10" />
                  <circle cx="150" cy="150" r="90" fill="none" stroke="#F2EFE8" strokeWidth="1" strokeDasharray="14 8" />
                  <circle cx="150" cy="20" r="7" fill="#D4FF3A" />
                  <circle cx="240" cy="150" r="5" fill="#F2EFE8" />
                  <circle cx="60" cy="150" r="5" fill="#F2EFE8" />
                </svg>
                <span className="relative font-display text-[120px] tracking-[-0.06em] text-lime outline-text">01</span>
              </div>
              )}
            </a>
          </div>
        )}

        <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))' }}>
          {grid.map((c, i) => (
            <div key={`${cat}-${c.id}`} className="fe-in" style={delay(i * 0.08)}>
              <a href={c.href}
                className="fe-card flex flex-col h-full box-border border border-paper/15 rounded-3xl bg-card no-underline text-paper">
                {c.image && <img src={c.image} alt="" width={1200} height={630} loading="lazy" decoding="async" className="block w-full h-auto" />}
                <div className={`flex flex-col flex-1 gap-8 p-7 ${c.image ? '' : 'justify-between min-h-[340px] box-border'}`}>
                <div className="flex justify-between items-center gap-3">
                  <span className="mono text-xs px-3 py-2 rounded-full border border-paper/20">{c.category}</span>
                  <ArrowDisc />
                </div>
                <div>
                  <p className="m-0 mb-2.5 mono text-[13px] !tracking-[0.08em] text-lime">{c.meta}</p>
                  <h3 className="fe-title m-0 mb-3 font-display font-bold text-[28px] leading-[1.1] tracking-[-0.03em]">{c.title}</h3>
                  <p className="m-0 leading-normal text-body line-clamp-3">{c.excerpt}</p>
                </div>
                </div>
              </a>
            </div>
          ))}
        </div>
        {n === 0 && <p className="text-muted">{cards.length === 0 ? 'First posts are on the way.' : 'No posts in this topic yet.'}</p>}
      </section>

      <section className={`${wrap} pt-20 pb-24`}>
        <div className="fe-reveal grid gap-10 items-end p-8 md:p-12 rounded-[28px] bg-lime text-ink"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))' }}>
          <div>
            <p className="m-0 mb-5 mono text-xs">Newsletter</p>
            <h2 className="m-0 font-display uppercase leading-[0.92] tracking-[-0.045em]" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }}>
              New posts,<br />no noise.
            </h2>
          </div>
          <form onSubmit={subscribe} className="flex flex-col gap-3">
            <label htmlFor="fe-email" className="mono text-xs">Email address</label>
            <div className="flex flex-wrap gap-2.5">
              <input id="fe-email" className="fe-field flex-[1_1_220px] min-h-14 px-5 rounded-full border-[1.5px] border-ink bg-transparent text-ink text-base placeholder:text-ink/70 box-border"
                type="email" required autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button type="submit"
                className="fe-btn min-h-14 px-7 rounded-full bg-ink text-paper font-semibold text-base cursor-pointer">
                Subscribe
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
