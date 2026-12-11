import type { WorkItem } from '../data/site';

interface WorkCardProps {
  w: WorkItem;
  index: number;
}

/** In `npm run dev` only, a missing outcome shows a dashed placeholder. Production builds drop it. */
const SHOW_TODO = import.meta.env.DEV;

/** Mini case study: a mock of the published piece, the outcome, and a link to it. */
export default function WorkCard({ w, index }: WorkCardProps) {
  const external = /^https?:/.test(w.href);
  return (
    <article className="fe-card flex flex-col h-full box-border border border-paper/15 rounded-3xl bg-card overflow-hidden">
      {/* Thumbnail: a screenshot if provided, otherwise a mock article page on a colour band */}
      <div aria-hidden className="px-6 pt-6" style={{ background: w.thumbBg }}>
        {w.image ? (
          <img src={w.image} alt="" loading="lazy" decoding="async" className="block w-full aspect-[16/10] object-cover object-top rounded-t-[14px]" />
        ) : (
          <div className="rounded-t-[14px] bg-[#F7F4EE] text-[#1C1B19] shadow-[0_-1px_0_rgba(0,0,0,0.08)]">
            <div className="flex items-center gap-1.5 px-3.5 py-2.5 border-b border-[#1C1B19]/10">
              <span className="w-2 h-2 rounded-full bg-[#1C1B19]/20" />
              <span className="w-2 h-2 rounded-full bg-[#1C1B19]/20" />
              <span className="w-2 h-2 rounded-full bg-[#1C1B19]/20" />
              <span className="ml-2.5 font-mono text-[11px] text-[#1C1B19]/60">{w.where}</span>
            </div>
            <div className="flex flex-col gap-2.5 px-[22px] pt-5 pb-6">
              <span className="mono text-[11px] text-[#1C1B19]/60">{w.category}</span>
              <span className="font-read font-semibold text-2xl leading-[1.15]">{w.title}</span>
              <span className="block h-[7px] w-[92%] rounded bg-[#1C1B19]/12" />
              <span className="block h-[7px] w-[78%] rounded bg-[#1C1B19]/12" />
              <span className="block h-[7px] w-[60%] rounded bg-[#1C1B19]/12" />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-[18px] flex-1 px-7 pt-[26px] pb-7">
        <p className="m-0 mono text-[13px] !tracking-[0.08em] text-lime">{w.client}</p>
        <h3 className="m-0 font-display font-bold text-[26px] leading-[1.12] tracking-[-0.03em]">{w.title}</h3>

        {(w.outcome || SHOW_TODO) && (
          <div className={`px-4 py-3.5 rounded-[14px] border border-paper/30 bg-paper/[0.04] ${w.outcome ? '' : 'border-dashed'}`}>
            <p className="m-0 mb-1 mono text-xs text-muted">Outcome</p>
            <p className={`m-0 text-[17px] leading-[1.45] ${w.outcome ? 'text-paper' : 'text-muted'}`}>
              {w.outcome || (SHOW_TODO ? `[Dev only: add a result to WORK[${index}].outcome in src/data/site.ts]` : '')}
            </p>
          </div>
        )}

        <div className="flex flex-wrap justify-between items-center gap-3 mt-auto">
          <span className="font-mono text-[13px] text-muted">{w.meta}</span>
          {w.href && (
            <a
              href={w.href}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="inline-flex items-center gap-2.5 min-h-11 font-semibold no-underline hover:text-lime transition-colors"
            >
              {w.cta}
              <span className="fe-arrow w-9 h-9 rounded-full bg-lime text-ink inline-flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
