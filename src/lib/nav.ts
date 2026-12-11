/** Primary navigation, shared by every page. */
export const NAV_LINKS = [
  { label: 'Services', href: '/#services' },
  { label: 'Work', href: '/#work' },
  { label: 'Writing', href: '/writing' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
] as const;

/** Whether a nav link is the current page (posts count as Blog). */
export function isActiveNav(href: string, pathname: string): boolean {
  const path = pathname.replace(/\/$/, '') || '/';
  if (href === '/blog') return path === '/blog' || path.startsWith('/blog/');
  return href === path;
}
