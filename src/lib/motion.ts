import type { CSSProperties, MouseEvent } from 'react';

/** Magnetic hover: the element leans toward the pointer. */
export function magnet(e: MouseEvent<HTMLElement>, strength = 0.32) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2);
  const dy = e.clientY - (r.top + r.height / 2);
  el.style.transform = `translate(${dx * strength}px, ${dy * strength}px) scale(1.06)`;
}

export function unmagnet(e: MouseEvent<HTMLElement>) {
  e.currentTarget.style.transform = '';
}

export const magnetProps = { onMouseMove: (e: MouseEvent<HTMLElement>) => magnet(e), onMouseLeave: unmagnet };

/** 3D tilt + spotlight position for `.fe-card`. */
export function tilt(e: MouseEvent<HTMLElement>, max = 12) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width;
  const py = (e.clientY - r.top) / r.height;
  el.style.setProperty('--mx', `${px * 100}%`);
  el.style.setProperty('--my', `${py * 100}%`);
  el.style.setProperty('--ry', `${(px - 0.5) * max}deg`);
  el.style.setProperty('--rx', `${(0.5 - py) * max}deg`);
}

export function untilt(e: MouseEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
}

export const tiltProps = { onMouseMove: (e: MouseEvent<HTMLElement>) => tilt(e), onMouseLeave: untilt };

/** Inline animation delay helper. */
export const delay = (s: number | string): CSSProperties => ({
  animationDelay: typeof s === 'number' ? `${s.toFixed(2)}s` : s,
});

/** Split a word into staggered characters for `.fe-char`. */
export function chars(word: string, start: number, step = 0.055) {
  return word.split('').map((ch, i) => ({ ch, d: `${(start + i * step).toFixed(2)}s` }));
}
