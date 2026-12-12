import type { CSSProperties } from 'react';

/** Inline animation delay helper. */
export const delay = (s: number | string): CSSProperties => ({
  animationDelay: typeof s === 'number' ? `${s.toFixed(2)}s` : s,
});

/** Split a word into staggered characters for `.fe-char`. */
export function chars(word: string, start: number, step = 0.055) {
  return word.split('').map((ch, i) => ({ ch, d: `${(start + i * step).toFixed(2)}s` }));
}
