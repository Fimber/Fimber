import { useState, type CSSProperties, type MouseEvent } from 'react';
import {
  ABOUT_NOW,
  ABOUT_STATS,
  CLIENT_WORDMARKS,
  CONTACT_EMAIL,
  HERO_MARQUEE,
  HERO_VERBS,
  SERVICE_MODES,
  SOCIALS,
  WORK,
} from '../data/site';
import { chars, delay, magnetProps, tiltProps } from '../lib/motion';

interface HomePageProps {
  /** Play the lime "FE." loader and hold the hero entrance until it clears. */
  intro: boolean;
}

const PORTRAIT = '/images/fimber-portrait.webp';

const ABOUT_TEXT =
  'Trained in a microbiology lab, now writing for developer tools. The lab taught me to break systems into parts, test every claim and explain the result so anyone can follow it.';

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

export default function HomePage({ intro }: HomePageProps) {
  const [mode, setMode] = useState<'write' | 'build'>('write');
  const base = intro ? 1.35 : 0.1;
  const d = (n: number) => delay(base + n);
  const socials = SOCIALS.filter((s) => s.href);
  const words = ABOUT_TEXT.split(' ');

  return (
    <main id="top">
      {intro && (
        <div className="fe-loader bg-lime text-ink" aria-hidden>
          <span className="block overflow-hidden">
            <span className="fe-logo font-display leading-[0.9] tracking-[-0.06em]" style={{ fontSize: 'clamp(80px, 14vw, 180px)' }}>
              FE.
            </span>
          </span>
          <span className="block w-[220px] h-0.5 bg-ink/20">
            <span className="fe-loadbar block h-0.5 bg-ink" />
          </span>
        </div>
      )}

      {/* ---------- Hero ---------- */}
      <section className={`relative ${wrap} pt-12 md:pt-[72px] pb-14`}>
        <div aria-hidden className="absolute inset-y-0 inset-x-5 md:inset-x-10 grid grid-cols-4 pointer-events-none">
          {[1, 2, 3, 4].map((i) => (
            <span key={i} className={`fe-vline border-l border-paper/[0.07] ${i === 4 ? 'border-r' : ''}`} style={d(i * 0.15)} />
          ))}
        </div>

        <div className="fe-fade relative flex flex-wrap justify-between gap-3 mono text-[13px] text-muted mb-7" style={d(0.15)}>
          <span>Technical content specialist</span>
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
              <img src={PORTRAIT} alt="" className="block w-[1.55em] h-full object-cover" style={{ objectPosition: '50% 24%' }} />
            </span>
          </span>
          <span className="fe-mask" aria-hidden>
            {chars('Elemuwa', base + 0.3).map((c, i) => (
              <span key={i} className="fe-char outline-text" style={{ animationDelay: c.d, WebkitTextStrokeWidth: 2 }}>{c.ch}</span>
            ))}
            <span className="fe-char text-lime" style={d(0.95)}>.</span>
          </span>
        </h1>

        <div className="fe-grow relative h-px bg-paper/25 mt-12 mb-10" style={d(0.45)} />

        <div className="relative grid gap-10 items-center" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))' }}>
          <p className="fe-fade m-0 font-medium leading-[1.25] tracking-[-0.02em]" style={{ ...d(0.75), fontSize: 'clamp(22px, 2.2vw, 32px)' }}>
            I turn complex developer tools into content that ranks, teaches and converts, then build the frontends that ship it
            <span className="fe-caret text-lime">_</span>
          </p>
          <div className="fe-fade flex justify-center" style={d(0.95)}>
            <div className="fe-float relative w-[168px] h-[168px]">
              <svg className="fe-spin absolute inset-0" width="168" height="168" viewBox="0 0 168 168" aria-hidden>
                <defs><path id="fe-circ" d="M84,84 m-66,0 a66,66 0 1,1 132,0 a66,66 0 1,1 -132,0" /></defs>
                <text className="font-mono uppercase" style={{ fontSize: 12.5, letterSpacing: 3.2 }} fill="#F2EFE8">
                  <textPath href="#fe-circ">Writes code · Codes writing · Ships both · </textPath>
                </text>
              </svg>
              <a href="#services" onClick={(e) => scrollTo(e, 'services')} aria-label="Scroll to services" {...magnetProps}
                className="fe-btn absolute inset-[52px] rounded-full bg-lime text-ink flex items-center justify-center">
                <Arrow down size={28} />
              </a>
            </div>
          </div>
          <div className="fe-fade flex flex-wrap gap-3.5 md:justify-end" style={d(1.1)}>
            <a href="#work" onClick={(e) => scrollTo(e, 'work')} {...magnetProps}
              className="fe-btn inline-flex items-center min-h-[52px] px-7 rounded-full bg-lime text-ink font-semibold no-underline">
              See the work
            </a>
            <a href="#contact" onClick={(e) => scrollTo(e, 'contact')} {...magnetProps}
              className="fe-btn inline-flex items-center min-h-[52px] px-7 rounded-full border border-paper/35 font-semibold no-underline">
              Start a project
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Crossed ribbons ---------- */}
      <div aria-hidden className="fe-fade relative h-[200px] mt-6 mb-10" style={d(1.1)}>
        <div className="absolute -left-[5%] -right-[5%] top-10 -rotate-3 bg-lime text-ink py-[18px] overflow-hidden z-[1]">
          <div className="fe-marq flex w-max font-display uppercase text-[28px] md:text-[40px] tracking-[-0.02em] whitespace-nowrap">
            {[...HERO_MARQUEE, ...HERO_MARQUEE, ...HERO_MARQUEE].map((b, i) => (
              <span key={i} className="flex"><span className="px-7">{b}</span><span>✦</span></span>
            ))}
          </div>
        </div>
        <div className="absolute -left-[5%] -right-[5%] top-[70px] rotate-[2.5deg] bg-ink border-y border-paper/30 py-4 overflow-hidden">
          <div className="fe-marq-rev flex w-max font-mono uppercase text-base md:text-lg tracking-[0.12em] whitespace-nowrap">
            {Array.from({ length: 4 }, () => HERO_VERBS).flat().map((b, i) => (
              <span key={i} className="flex"><span className="px-8">{b}</span><span className="text-lime">/</span></span>
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Clients ---------- */}
      <section className={`${wrap} pt-10 pb-6`}>
        <p className="fe-slide m-0 mono text-[13px] text-muted">Written for teams building developer infrastructure</p>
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
        <div className="flex flex-wrap items-end justify-between gap-8 mb-14">
          <div>
            <Label>01 / Services</Label>
            <h2 className="fe-clip m-0 font-display uppercase leading-[0.92] tracking-[-0.04em]" style={{ fontSize: 'clamp(44px, 6.5vw, 96px)' }}>
              Two modes.<br />One brain.
            </h2>
          </div>
          <div className="fe-zoom flex p-1.5 gap-1 border border-paper/25 rounded-full" role="group" aria-label="Switch mode">
            {(['write', 'build'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setMode(m)} aria-pressed={mode === m}
                className={`min-h-12 px-[26px] rounded-full mono text-sm !tracking-[0.08em] transition-colors duration-400 cursor-pointer ${
                  mode === m ? 'bg-lime text-ink' : 'bg-transparent text-paper'
                }`}>
                {m}
              </button>
            ))}
          </div>
        </div>
        <div className="fe-reveal border-t line">
          {SERVICE_MODES[mode].map((s, i) => (
            <div key={`${mode}-${i}`} className="fe-row fe-in grid gap-x-6 gap-y-2 items-baseline py-8 border-b line grid-cols-[48px_minmax(0,1fr)] md:grid-cols-[64px_minmax(0,1fr)_minmax(0,1.2fr)]"
              style={delay(i * 0.09)}>
              <span className="font-mono text-sm text-lime">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="m-0 font-display font-bold tracking-[-0.03em]" style={{ fontSize: 'clamp(24px, 2.6vw, 38px)' }}>{s.title}</h3>
              <p className="m-0 text-lg leading-normal text-body col-start-2 md:col-start-3">{s.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Work ---------- */}
      <section id="work" className={`${wrap} pt-24 md:pt-[120px] pb-14 scroll-mt-6`}>
        <div className="flex flex-wrap items-end justify-between gap-6 mb-14">
          <div>
            <Label>02 / Selected work</Label>
            <h2 className="fe-clip m-0 font-display uppercase leading-[0.92] tracking-[-0.04em]" style={{ fontSize: 'clamp(44px, 6.5vw, 96px)' }}>
              Proof,<br /><span className="outline-text">not promises</span>
            </h2>
          </div>
          <p className="fe-slide m-0 max-w-[380px] text-lg leading-normal text-body">
            Articles, docs and products for web data, SEO, AI memory and code review teams.
          </p>
        </div>
        <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))' }}>
          {WORK.map((w, i) => {
            const linkAttrs = w.href ? { href: w.href, target: '_blank', rel: 'noopener noreferrer' } : {};
            return (
              <div key={w.title} className="fe-reveal">
                <a {...linkAttrs} {...tiltProps}
                  className="fe-card flex flex-col gap-5 p-7 min-h-[420px] h-full box-border border border-paper/15 rounded-3xl bg-card no-underline text-paper">
                  <div className="flex justify-between items-center">
                    <span className="mono text-xs px-3 py-2 rounded-full border border-paper/20">{w.category}</span>
                    <span className="fe-arrow w-11 h-11 rounded-full bg-lime text-ink flex items-center justify-center"><Arrow /></span>
                  </div>
                  <div className="relative flex-1 min-h-[150px] flex items-center justify-end overflow-hidden">
                    <svg className="fe-spin-rev absolute left-0 opacity-50" width="150" height="150" viewBox="0 0 150 150" aria-hidden>
                      <circle cx="75" cy="75" r="70" fill="none" stroke="#F2EFE8" strokeWidth="1" strokeDasharray="3 9" />
                      <circle cx="75" cy="5" r="5" fill="#D4FF3A" />
                    </svg>
                    <span className="fe-num font-display text-[150px] leading-[0.8] tracking-[-0.06em]"
                      style={{ WebkitTextFillColor: 'transparent', WebkitTextStroke: '1.5px rgba(242,239,232,0.55)' }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div>
                    <p className="m-0 mb-2 mono text-[13px] !tracking-[0.08em] text-lime">{w.client}</p>
                    <h3 className="m-0 mb-2.5 font-display font-bold text-[28px] leading-[1.1] tracking-[-0.03em]">{w.title}</h3>
                    <p className="m-0 leading-normal text-body">{w.description}</p>
                  </div>
                </a>
              </div>
            );
          })}
        </div>
      </section>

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
                  <textPath href="#fe-circ3">Port Harcourt · Nigeria · GMT+1 · </textPath>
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
                <span key={i} className={`fe-word inline-block ${i === 8 || i === 9 ? 'text-lime' : ''}`} style={style}>{w}</span>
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
          <a className="fe-slide font-display font-bold tracking-[-0.03em] underline underline-offset-[10px] decoration-2 break-all hover:text-lime transition-colors"
            href={`mailto:${CONTACT_EMAIL}`} style={{ fontSize: 'clamp(24px, 3vw, 44px)' }}>
            {CONTACT_EMAIL}
          </a>
          <div className="fe-zoom relative w-[220px] h-[220px]">
            <svg className="fe-spin absolute inset-0" width="220" height="220" viewBox="0 0 220 220" aria-hidden>
              <defs><path id="fe-circ2" d="M110,110 m-96,0 a96,96 0 1,1 192,0 a96,96 0 1,1 -192,0" /></defs>
              <text className="font-mono uppercase" style={{ fontSize: 13, letterSpacing: 4 }} fill="#A9A69F">
                <textPath href="#fe-circ2">Available for select projects · Reply within a day · </textPath>
              </text>
            </svg>
            <a href={`mailto:${CONTACT_EMAIL}`} {...magnetProps}
              className="fe-btn absolute inset-7 rounded-full bg-lime text-ink flex items-center justify-center no-underline font-display text-[22px] uppercase tracking-[-0.02em]">
              Let&apos;s talk
            </a>
          </div>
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
