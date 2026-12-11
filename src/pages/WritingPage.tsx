import { CLIENT_WORDMARKS } from '../data/site';
import { WRITING, WRITING_NICHES } from '../data/writing';
import { chars, delay } from '../lib/motion';
import { formatPostDate } from '../lib/postMeta';
import Todo from '../components/Todo';

const wrap = 'max-w-[1360px] mx-auto px-5 md:px-10 box-border';

const normalize = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

/** /writing: every published client article, grouped by niche. Entries live in src/data/writing.ts. */
export default function WritingPage() {
  const byNiche = WRITING_NICHES.map((niche) => ({
    niche,
    entries: WRITING.filter((e) => e.niche === niche).sort((a, b) => b.date.localeCompare(a.date)),
  }));
  const covered = new Set(WRITING.map((e) => normalize(e.client)));
  const missingClients = CLIENT_WORDMARKS.filter((c) => !covered.has(normalize(c)));
  const total = WRITING.length;

  return (
    <main>
      <section className={`${wrap} pt-10 md:pt-16 pb-12`}>
        <div className="fe-fade flex flex-wrap justify-between gap-3 mono text-[13px] text-muted mb-6" style={delay(0.1)}>
          <span>Published client work</span>
          <span>
            {total} {total === 1 ? 'article' : 'articles'}
          </span>
        </div>
        <h1 className="fe-par m-0 font-display uppercase leading-[0.84] tracking-[-0.055em]" style={{ fontSize: 'clamp(48px, 10.5vw, 180px)' }} aria-label="Writing">
          <span className="fe-mask" aria-hidden>
            {chars('Writing', 0.05, 0.06).map((c, i) => (
              <span key={i} className="fe-char" style={{ animationDelay: c.d }}>{c.ch}</span>
            ))}
            <span className="fe-char text-lime" style={delay(0.55)}>.</span>
          </span>
        </h1>
        <div className="fe-grow h-px bg-paper/25 mt-10 mb-8" style={delay(0.4)} />
        <p className="fe-fade m-0 max-w-[760px] font-medium leading-[1.3] tracking-[-0.02em]" style={{ ...delay(0.6), fontSize: 'clamp(20px, 2vw, 28px)' }}>
          Articles I have written for developer tool companies, grouped by topic.
        </p>
        {missingClients.length > 0 && (
          <div className="mt-8">
            <Todo>{`add at least one article for each logo-strip client with none listed: ${missingClients.join(', ')}`}</Todo>
          </div>
        )}
      </section>

      <div className={`${wrap} pb-24`}>
        {byNiche.map(({ niche, entries }, i) => (
          <section key={niche} aria-labelledby={`niche-${i}`} className="fe-reveal pt-14">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6 border-b line">
              <h2 id={`niche-${i}`} className="m-0 font-display font-bold tracking-[-0.035em]" style={{ fontSize: 'clamp(30px, 3.4vw, 52px)' }}>
                <span className="font-mono text-sm text-lime align-middle mr-4">{String(i + 1).padStart(2, '0')}</span>
                {niche}
              </h2>
              <span className="mono text-[13px] text-muted">{entries.length}</span>
            </div>
            {entries.length === 0 ? (
              <div className="py-6">
                <Todo>{`add published articles for ${niche}`}</Todo>
              </div>
            ) : (
              <ul className="m-0 p-0 list-none">
                {entries.map((e) => (
                  <li key={e.url} className="border-b line">
                    <a href={e.url} target="_blank" rel="noopener noreferrer"
                      className="fe-card group grid gap-x-6 gap-y-1.5 py-6 no-underline text-paper md:grid-cols-[minmax(0,1fr)_auto] items-baseline">
                      <span className="fe-title font-display font-bold text-[22px] md:text-[26px] leading-[1.15] tracking-[-0.03em]">{e.title}</span>
                      <span className="mono text-[13px] !tracking-[0.08em] text-muted">
                        {e.client} · <time dateTime={e.date}>{formatPostDate(e.date)}</time>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
