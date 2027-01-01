import type { CSSProperties, MouseEvent } from 'react';
import {
  ABOUT_NOW,
  ABOUT_STATS,
  CLIENT_WORDMARKS,
  CONTACT_EMAIL,
  SERVICES,
  SOCIALS,
  RECOMMENDATIONS_URL,
  TESTIMONIALS,
  WORK,
  type WorkItem,
} from '../data/site';
import type { PostSummary } from '../types';
import { postPath } from '../siteConfig';
import { chars, delay } from '../lib/motion';
import { formatPostDate } from '../lib/postMeta';
import WorkCard from '../components/WorkCard';
import ContactForm from '../components/ContactForm';

/** In `npm run dev` only, empty outcome and quote slots show placeholders so you can see where they go. */
const SHOW_TODOS = import.meta.env.DEV;

// Built only in dev: Vite replaces SHOW_TODOS with false in production, so this is dropped from the bundle.
const PLACEHOLDER_QUOTES = !SHOW_TODOS
  ? []
  : [1, 2, 3].map(() => ({
      quote: '[Dev only: paste a one or two sentence quote from a client editor or manager into TESTIMONIALS in src/data/site.ts.]',
      name: '[Name]',
      role: '[Role, Company]',
      href: undefined as string | undefined,
    }));

const PORTRAIT = '/images/fimber-portrait.webp';

const ABOUT_TEXT =
  'Trained in a microbiology lab, now running content for developer tools. The lab taught me to break systems into parts, test every claim and turn what I find into a plan a whole team can follow.';
/** Words in the About paragraph shown in lime. */
const ABOUT_LIME = new Set(['developer', 'tools.']);

const scrollTo = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.history.replaceState(null, '', `#${id}`);
};

function Label({ children }: { children: string }) {
  return <p className="fe-slide mono text-[13px] text-lime m-0 mb-4">{children}</p>;
}

function Arrow({ down = false, size = 20 }: { down?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={down ? 'M12 5v14M6 13l6 6 6-6' : 'M5 12h14M13 6l6 6-6 6'} />
    </svg>
  );
}

const wrap = 'max-w-[1360px] mx-auto px-5 md:px-10 box-border';

export default function HomePage({ posts }: { posts: PostSummary[] }) {
  const latest = posts.filter((p) => p.status === 'published').slice(0, 3);
  const base = 0.1;
  const quotes = TESTIMONIALS.length > 0 ? TESTIMONIALS : PLACEHOLDER_QUOTES;
  const d = (n: number) => delay(base + n);
  const socials = SOCIALS.filter((s) => s.href);
  const words = ABOUT_TEXT.split(' ');

  return (
    <main id="top">

      {/* ---------- Hero ---------- */}
      <section className={`relative ${wrap} pt-12 md:pt-[72px] pb-14`}>
        <div aria-hidden className="absolute inset-y-0 inset-x-5 md:inset-x-10 grid grid-cols-4 pointer-events-none">
          {[1, 2, 3, 4].map((i) => (
            <span key={i} className={`fe-vline border-l border-paper/[0.07] ${i === 4 ? 'border-r' : ''}`} style={d(i * 0.15)} />
          ))}
        </div>

        <div className="fe-fade relative flex flex-wrap justify-between gap-3 mono text-[13px] text-muted mb-7" style={d(0.15)}>
          <span>Technical content specialist &amp; strategist</span>
          <span>Port Harcourt, NG · GMT+1</span>
        </div>

        <h1
          className="fe-par relative m-0 font-display uppercase leading-[0.86] tracking-[-0.05em]"
          style={{ fontSize: 'clamp(34px, 9.3vw, 138px)' }}
          aria-label="Fimber Elemuwa"
        >
          <span className="fe-mask" aria-hidden>
            {chars('Fimber', base + 0.05).map((c, i) => (
              <span key={i} className="fe-char" style={{ animationDelay: c.d }}>{c.ch}</span>
            ))}
            <span
              className="fe-pillimg inline-block w-[1.55em] h-[0.7em] ml-[0.14em] rounded-full overflow-hidden bg-[#1A1714] align-baseline"
              style={d(0.3)}
            >
              {/* Small crops of PORTRAIT, made for this pill */}
              <img
                src="/images/fimber-pill-440.webp"
                srcSet="/images/fimber-pill-160.webp 160w, /images/fimber-pill-440.webp 440w"
                sizes="clamp(53px, 14.4vw, 214px)"
                alt=""
                className="block w-[1.55em] h-full object-cover"
              />
            </span>
          </span>
          <span className="fe-mask" aria-hidden>
            {chars('Elemuwa', base + 0.3).map((c, i) => (
              <span key={i} className="fe-char text-lime" style={{ animationDelay: c.d }}>{c.ch}</span>
            ))}
            <span className="fe-char text-paper" style={d(0.95)}>.</span>
          </span>
        </h1>

        <div className="fe-grow relative h-px bg-paper/25 mt-12 mb-10" style={d(0.45)} />

        <div className="relative grid gap-10 items-center" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))' }}>
          {/* This text and the badge beside it are the largest things on a phone screen, so they must show on the
              first paint: they slide but never fade or wait */}
          <p className="fe-rise m-0 font-medium leading-[1.25] tracking-[-0.02em]" style={{ fontSize: 'clamp(22px, 2.2vw, 32px)' }}>
            I plan and write the content that helps developer tools get found, understood and adopted
            <span className="fe-caret text-lime">_</span>
          </p>
          <div className="fe-rise flex justify-center">
            <div className="fe-float relative w-[168px] h-[168px]">
              <svg className="fe-spin absolute inset-0" width="168" height="168" viewBox="0 0 168 168" aria-hidden>
                <defs><path id="fe-circ" d="M84,84 m-66,0 a66,66 0 1,1 132,0 a66,66 0 1,1 -132,0" /></defs>
                <text className="font-mono uppercase" style={{ fontSize: 12.5, letterSpacing: 3.2 }} fill="#F2EFE8">
                  <textPath href="#fe-circ" textLength={408} lengthAdjust="spacing">Strategy · Search · Writing · Docs · </textPath>
                </text>
              </svg>
              <a href="#services" onClick={(e) => scrollTo(e, 'services')} aria-label="Scroll to services"
                className="fe-btn absolute inset-[52px] rounded-full bg-lime text-ink flex items-center justify-center">
                <Arrow down size={28} />
              </a>
            </div>
          </div>
          <div className="fe-fade flex flex-wrap gap-3.5 md:justify-end" style={d(1.1)}>
            <a href="#work" onClick={(e) => scrollTo(e, 'work')}
              className="fe-btn inline-flex items-center min-h-[52px] px-7 rounded-full bg-lime text-ink font-semibold no-underline">
              See the work
            </a>
            <a href="#contact" onClick={(e) => scrollTo(e, 'contact')}
              className="fe-btn inline-flex items-center min-h-[52px] px-7 rounded-full border border-paper/35 font-semibold no-underline">
              Start a project
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Clients ---------- */}
      <section className={`${wrap} pt-10 pb-6`}>
        <p className="fe-slide m-0 mono text-[13px] text-muted">Content strategy and writing for teams building developer infrastructure</p>
      </section>
      <div className="fe-reveal overflow-hidden border-y border-paper/10 py-7">
        <div className="fe-marq flex w-max items-center font-display font-bold tracking-[-0.03em] whitespace-nowrap text-dim" style={{ fontSize: 'clamp(32px, 4vw, 56px)' }}>
          {[...CLIENT_WORDMARKS, ...CLIENT_WORDMARKS].map((c, i) => (
            <span key={i} className="flex items-center">
              <span className="px-9">{c}</span>
              <span className="w-2.5 h-2.5 rounded-full bg-lime flex-none" />
            </span>
          ))}
        </div>
      </div>

      {/* ---------- Services ---------- */}
      <section id="services" className={`${wrap} pt-24 md:pt-[140px] pb-14 scroll-mt-6`}>
        <div className="mb-14">
          <Label>01 / Services</Label>
          <h2 className="fe-clip m-0 font-display uppercase leading-[0.92] tracking-[-0.04em]" style={{ fontSize: 'clamp(44px, 6.5vw, 96px)' }}>
            Strategy first.<br />Then the craft.
          </h2>
        </div>
        <div className="fe-reveal border-t line">
          {SERVICES.map((s, i) => (
            <div key={s.title} className="fe-row fe-in grid gap-x-6 gap-y-2 items-baseline py-8 border-b line grid-cols-[48px_minmax(0,1fr)] md:grid-cols-[64px_minmax(0,1fr)_minmax(0,1.2fr)]"
              style={delay(i * 0.09)}>
              <span className="font-mono text-sm text-lime">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="m-0 font-display font-bold tracking-[-0.03em]" style={{ fontSize: 'clamp(24px, 2.6vw, 38px)' }}>
                {s.href ? <a href={s.href} className="no-underline hover:text-lime transition-colors">{s.title}</a> : s.title}
              </h3>
              <p className="m-0 text-lg leading-normal text-body col-start-2 md:col-start-3">{s.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Work: mini case studies ---------- */}
      <section id="work" className={`${wrap} pt-24 md:pt-[120px] pb-14 scroll-mt-6`}>
        <div className="flex flex-wrap items-end justify-between gap-6 mb-14">
          <div>
            <Label>02 / Selected work</Label>
            <h2 className="fe-clip m-0 font-display uppercase leading-[0.92] tracking-[-0.04em]" style={{ fontSize: 'clamp(44px, 6.5vw, 96px)' }}>
              Proof,<br /><span className="text-lime">not promises</span>
            </h2>
          </div>
          <p className="fe-slide m-0 max-w-[380px] text-lg leading-normal text-body">
            Strategy, articles and docs for web data, technical SEO, AI and code review teams.
          </p>
        </div>
        <div className="grid gap-7" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))' }}>
          {WORK.map((w: WorkItem) => (
            <div key={w.client} className="fe-reveal">
              <WorkCard w={w} />
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Kind words: LinkedIn recommendations from managers and editors ---------- */}
      {quotes.length > 0 && (
        <section aria-labelledby="fe-kind" className={`${wrap} pt-24 md:pt-[120px] pb-5`}>
          <p className="fe-slide mono text-[13px] text-lime m-0 mb-4">Kind words</p>
          <div className="flex flex-wrap items-end justify-between gap-6 mb-14">
            <h2 id="fe-kind" className="fe-clip m-0 font-display uppercase leading-[0.92] tracking-[-0.04em]" style={{ fontSize: 'clamp(44px, 6.5vw, 96px)' }}>
              From the<br /><span className="text-lime">editors</span>
            </h2>
            <p className="fe-slide m-0 max-w-[380px] text-lg leading-normal text-body">
              What the people who managed my work say, from recommendations on LinkedIn.
            </p>
          </div>
          <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))' }}>
            {quotes.map((q, i) => (
              <figure key={i} className={`fe-reveal m-0 flex flex-col justify-between gap-10 p-8 rounded-3xl bg-card border ${
                TESTIMONIALS.length ? 'border-paper/20' : 'border-dashed border-paper/30'
              }`}>
                <div>
                  <svg width="40" height="32" viewBox="0 0 40 32" aria-hidden>
                    <path fill="#D4FF3A" d="M0 32V19.2C0 8.6 5.4 2.2 16.2 0l1.6 4.4C12 6.2 9.2 9.6 8.8 14.4H16V32H0zm22 0V19.2C22 8.6 27.4 2.2 38.2 0l1.6 4.4C34 6.2 31.2 9.6 30.8 14.4H38V32H22z" />
                  </svg>
                  <blockquote className="m-0 mt-6 text-[22px] leading-[1.45] text-[#CFCBC3]">{q.quote}</blockquote>
                </div>
                <figcaption className="flex items-center gap-3.5">
                  {TESTIMONIALS.length ? (
                    <span aria-hidden className="w-11 h-11 rounded-full bg-lime text-ink flex items-center justify-center flex-none font-display text-sm tracking-[-0.02em]">
                      {q.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                    </span>
                  ) : (
                    <span aria-hidden className="w-11 h-11 rounded-full border border-dashed border-paper/35 flex-none" />
                  )}
                  <span>
                    <span className="block font-semibold">
                      {q.href ? <a href={q.href} target="_blank" rel="noopener noreferrer" className="hover:text-lime">{q.name}</a> : q.name}
                    </span>
                    <span className="block font-mono text-[13px] text-muted mt-0.5">{q.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
          {TESTIMONIALS.length > 0 && (
            <a href={RECOMMENDATIONS_URL} target="_blank" rel="noopener noreferrer"
              className="fe-slide inline-flex items-center gap-2.5 mt-10 min-h-11 font-semibold no-underline hover:text-lime transition-colors">
              Read the full recommendations on LinkedIn
              <span className="fe-arrow w-9 h-9 rounded-full bg-lime text-ink inline-flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </a>
          )}
        </section>
      )}

      {/* ---------- Latest blog posts ---------- */}
      {latest.length > 0 && (
        <section id="blog" aria-labelledby="fe-latest" className={`${wrap} pt-24 md:pt-[120px] pb-5 scroll-mt-6`}>
          <p className="fe-slide mono text-[13px] text-lime m-0 mb-4">From the blog</p>
          <div className="flex flex-wrap items-end justify-between gap-6 mb-14">
            <h2 id="fe-latest" className="fe-clip m-0 font-display uppercase leading-[0.92] tracking-[-0.04em]" style={{ fontSize: 'clamp(44px, 6.5vw, 96px)' }}>
              Latest<br /><span className="text-lime">posts</span>
            </h2>
            <a href="/blog" className="fe-slide inline-flex items-center gap-2.5 min-h-11 font-semibold no-underline hover:text-lime transition-colors">
              All posts
              <span className="fe-arrow w-9 h-9 rounded-full bg-lime text-ink inline-flex items-center justify-center"><Arrow size={16} /></span>
            </a>
          </div>
          <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))' }}>
            {latest.map((p) => (
              <a key={p.id} href={postPath(p.id)}
                className="fe-reveal fe-card flex flex-col box-border border border-paper/15 rounded-3xl bg-card no-underline text-paper">
                {p.card && <img src={p.card} alt="" width={1200} height={630} loading="lazy" decoding="async" className="block w-full h-auto" />}
                <div className="flex flex-col flex-1 justify-between gap-8 p-7">
                <div>
                  <p className="m-0 mb-2.5 mono text-[13px] !tracking-[0.08em] text-lime">
                    <time dateTime={p.date.slice(0, 10)}>{formatPostDate(p.date)}</time> · {p.minutes} min read
                  </p>
                  <h3 className="fe-title m-0 mb-3 font-display font-bold text-[26px] leading-[1.12] tracking-[-0.03em]">{p.title}</h3>
                  <p className="m-0 leading-normal text-body line-clamp-3">{p.excerpt}</p>
                </div>
                <span className="inline-flex items-center gap-2.5 font-semibold">
                  Read the post
                  <span className="fe-arrow w-9 h-9 rounded-full bg-lime text-ink inline-flex items-center justify-center"><Arrow size={16} /></span>
                </span>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* ---------- About ---------- */}
      <section id="about" className={`${wrap} pt-24 md:pt-[120px] pb-14 scroll-mt-6`}>
        <Label>03 / About</Label>
        <div className="grid gap-16 items-center" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))' }}>
          <div className="relative max-w-[520px] w-full">
            <figure className="fe-unveil-scroll m-0 aspect-[4/5] rounded-[28px] overflow-hidden bg-[#1A1714]">
              <img
                className="fe-imgpar block w-full h-full object-cover"
                style={{ objectPosition: '50% 22%' }}
                src={PORTRAIT}
                alt="Fimber Elemuwa, seated in a white shirt against a warm brown backdrop"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="fe-float absolute right-2 sm:-right-9 bottom-12 w-[140px] h-[140px] rounded-full bg-ink">
              <svg className="fe-spin absolute inset-0" width="140" height="140" viewBox="0 0 168 168" aria-hidden>
                <defs><path id="fe-circ3" d="M84,84 m-66,0 a66,66 0 1,1 132,0 a66,66 0 1,1 -132,0" /></defs>
                <text className="font-mono uppercase" style={{ fontSize: 12.5, letterSpacing: 3.4 }} fill="#F2EFE8">
                  <textPath href="#fe-circ3" textLength={408} lengthAdjust="spacing">Port Harcourt · Nigeria · GMT+1 · </textPath>
                </text>
              </svg>
              <span className="absolute inset-11 rounded-full bg-lime text-ink flex items-center justify-center font-display text-xl tracking-[-0.03em]">
                FE.
              </span>
            </div>
          </div>
          <p className="fe-about m-0 font-display font-bold leading-[1.08] tracking-[-0.035em]" style={{ fontSize: 'clamp(28px, 3.1vw, 48px)' }}>
            {words.map((w, i) => {
              const a = 8 + (i / words.length) * 42;
              const style = {
                marginRight: '0.24em',
                animationRange: `cover ${a.toFixed(1)}% cover ${(a + 7).toFixed(1)}%`,
              } as CSSProperties;
              return (
                <span key={i} className={`fe-word inline-block ${ABOUT_LIME.has(w) ? 'text-lime' : ''}`} style={style}>{w}</span>
              );
            })}
          </p>
        </div>

        <div className="grid mt-[72px] border-t line" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))' }}>
          {ABOUT_STATS.map((s) => (
            <div key={s.label} className="fe-reveal py-8 pr-6 border-b line">
              <p className="m-0 font-display text-[72px] leading-none tracking-[-0.05em]">
                {s.to !== undefined ? (
                  <span className="fe-count" style={{ ['--to' as string]: s.to } as CSSProperties}>
                    <span className="fe-static">{s.value}</span>
                  </span>
                ) : (
                  s.value
                )}
                {s.suffix && <span className="text-lime">{s.suffix}</span>}
              </p>
              <p className="mt-2.5 mb-0 mono text-[13px] !tracking-[0.08em] text-muted">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 mt-14" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))' }}>
          {ABOUT_NOW.map((n, i) => (
            <div key={n.label} className={`fe-reveal p-7 rounded-3xl ${i === 0 ? 'bg-lime text-ink' : 'border border-paper/20'}`}>
              <p className={`m-0 mb-10 mono text-xs ${i === 0 ? '' : 'text-muted'}`}>{n.label}</p>
              <p className="m-0 font-display font-bold text-[26px] leading-[1.15] tracking-[-0.03em]">{n.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Contact ---------- */}
      <section id="contact" className={`${wrap} pt-24 md:pt-[140px] pb-20 scroll-mt-6`}>
        <p className="fe-slide mono text-[13px] text-lime m-0 mb-6">04 / Contact</p>
        <h2 className="fe-zoom m-0 font-display uppercase leading-[0.88] tracking-[-0.05em] origin-bottom-left" style={{ fontSize: 'clamp(52px, 9vw, 150px)' }}>
          Hard product<br />to explain<span className="text-lime">?</span>
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-10 mt-14">
          <a className="fe-slide font-display font-bold tracking-[-0.03em] underline underline-offset-[10px] decoration-2 [overflow-wrap:anywhere] hover:text-lime transition-colors"
            href={`mailto:${CONTACT_EMAIL}`} style={{ fontSize: 'clamp(20px, 3vw, 44px)' }}>
            {CONTACT_EMAIL}
          </a>
          <div className="fe-zoom relative w-[220px] h-[220px]">
            <svg className="fe-spin absolute inset-0" width="220" height="220" viewBox="0 0 220 220" aria-hidden>
              <defs><path id="fe-circ2" d="M110,110 m-96,0 a96,96 0 1,1 192,0 a96,96 0 1,1 -192,0" /></defs>
              <text className="font-mono uppercase" style={{ fontSize: 13, letterSpacing: 4 }} fill="#A9A69F">
                <textPath href="#fe-circ2" textLength={596} lengthAdjust="spacing">Available for select projects · Reply within a day · </textPath>
              </text>
            </svg>
            <a href="#contact-form" onClick={(e) => scrollTo(e, 'contact-form')} aria-label="Let's talk: go to the contact form"
              className="fe-btn absolute inset-7 rounded-full bg-lime text-ink flex items-center justify-center text-center px-5 no-underline font-display text-[22px] leading-[1.05] uppercase tracking-[-0.02em]">
              Let&apos;s talk
            </a>
          </div>
        </div>
        <div id="contact-form" className="fe-reveal mt-14 max-w-[880px] scroll-mt-6">
          <ContactForm />
        </div>
        {socials.length > 0 && (
          <nav aria-label="Social" className="fe-reveal flex flex-wrap gap-3 mt-14">
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                className="fe-pill inline-flex items-center min-h-12 px-[22px] rounded-full border border-paper/30 mono text-[13px] !tracking-[0.08em] no-underline hover:border-lime hover:text-lime">
                {s.label}
              </a>
            ))}
          </nav>
        )}
      </section>
    </main>
  );
}
