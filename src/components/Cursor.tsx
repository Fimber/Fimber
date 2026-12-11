import { useEffect, useRef } from 'react';

/** Lime dot that tracks the pointer, plus a trailing ring that grows over links and buttons. */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(hover: none)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let mx = -100, my = -100, rx = -100, ry = -100, scale = 1, hot = false, raf = 0;

    const tick = () => {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      scale += ((hot ? 1.9 : 1) - scale) * 0.18;
      if (ring.current) ring.current.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%) scale(${scale})`;
      if (dot.current) dot.current.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%) scale(${hot ? 0 : 1})`;
      raf = requestAnimationFrame(tick);
    };

    const show = (v: string) => {
      if (ring.current) ring.current.style.opacity = v;
      if (dot.current) dot.current.style.opacity = v;
    };
    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const t = e.target as Element | null;
      hot = !!t?.closest?.('a,button,input,select,textarea,[role="tab"]');
      show('1');
    };
    const onLeave = () => show('0');

    window.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="fe-ring" aria-hidden style={{ width: 44, height: 44, border: '1.5px solid var(--color-lime)', boxSizing: 'border-box' }} />
      <div ref={dot} className="fe-cursor" aria-hidden style={{ width: 6, height: 6, background: 'var(--color-lime)' }} />
    </>
  );
}
