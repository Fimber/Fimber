import type { MouseEvent } from 'react';
import { NAV_LINKS, isActiveNav } from '../lib/nav';

interface SiteNavProps {
  pathname: string;
  onNavigate: (path: string) => void;
  /** Seconds to wait before the header fades in. */
  delay?: string;
}

export default function SiteNav({ pathname, onNavigate, delay = '0.1s' }: SiteNavProps) {
  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <header
      className="fe-fade relative z-10 max-w-[1360px] mx-auto px-5 md:px-10 py-7 flex flex-wrap gap-5 items-center justify-between"
      style={{ animationDelay: delay }}
    >
      <a href="/" onClick={(e) => go(e, '/')} className="font-display text-[26px] tracking-[-0.03em] no-underline" aria-label="Fimber Elemuwa, home">
        FE<span className="text-lime">.</span>
      </a>
      <nav aria-label="Primary" className="flex flex-wrap gap-x-7 gap-y-2 mono text-[13px] !tracking-[0.08em]">
        {NAV_LINKS.map((l) => {
          const active = isActiveNav(l.href, pathname);
          return (
            <a
              key={l.href + l.label}
              className={`fe-roll ${active ? 'text-lime' : ''}`}
              href={l.href}
              aria-current={active ? 'page' : undefined}
              onClick={(e) => go(e, l.href)}
            >
              <span data-text={l.label}>{l.label}</span>
            </a>
          );
        })}
      </nav>
      <a
        href="/#contact"
        onClick={(e) => go(e, '/#contact')}
        className="hidden sm:flex items-center gap-2.5 mono text-xs !tracking-[0.08em] px-[18px] py-3 border border-paper/20 rounded-full no-underline hover:border-lime transition-colors"
      >
        <span className="fe-dot w-2 h-2 rounded-full bg-lime" />
        <span>Open to select projects</span>
      </a>
    </header>
  );
}
