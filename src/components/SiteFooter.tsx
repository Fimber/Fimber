import { Lock } from 'lucide-react';

interface SiteFooterProps {
  onAdminOpen: () => void;
  variant?: 'home' | 'blog';
  onNavigate: (path: string) => void;
}

/** Giant outlined name marquee + meta row. */
export default function SiteFooter({ onAdminOpen, variant = 'home', onNavigate }: SiteFooterProps) {
  return (
    <footer className="border-t border-paper/10 pt-6">
      <div aria-hidden className="overflow-hidden">
        <div
          className="fe-marq flex w-max font-display uppercase whitespace-nowrap leading-[0.9] tracking-[-0.06em] outline-text text-paper/35"
          style={{ fontSize: 'clamp(100px, 18vw, 280px)' }}
        >
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`pr-20 ${i % 2 ? 'text-lime' : ''}`}>
              Fimber Elemuwa
            </span>
          ))}
        </div>
      </div>
      <div className="max-w-[1360px] mx-auto px-5 md:px-10 pt-6 pb-9 flex flex-wrap justify-between items-center gap-3 mono text-xs !tracking-[0.08em] text-muted">
        <span>© 2026 Fimber Elemuwa</span>
        <span>{variant === 'blog' ? 'fimberelemuwa.com/blog' : 'fimberelemuwa.com'}</span>
        <span className="flex items-center gap-5">
          <button type="button" onClick={onAdminOpen} className="opacity-40 hover:opacity-100 hover:text-lime transition" aria-label="Open admin panel">
            <Lock className="w-3 h-3" />
          </button>
          {variant === 'blog' ? (
            <a className="fe-roll" href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>
              <span data-text="Back home ↑">Back home ↑</span>
            </a>
          ) : (
            <a className="fe-roll" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
              <span data-text="Back to top ↑">Back to top ↑</span>
            </a>
          )}
        </span>
      </div>
    </footer>
  );
}
