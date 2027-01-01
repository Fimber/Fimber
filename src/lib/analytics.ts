/**
 * GA4 events. gtag is loaded in index.html (G-P8PY10Z2T4).
 *
 * Events sent:
 *   generate_lead   contact form submitted (params: found_via, need_length)
 *   newsletter_signup  blog signup form sent
 *   email_click     any mailto: link
 *   whatsapp_click  any wa.me link
 *   linkedin_click  any linkedin.com link
 *
 * Every event also carries link_location (the id of the nearest section, e.g. "contact").
 * In GA4, mark generate_lead as a key event and compare it by session source to see which visits turn into inquiries.
 */

type Gtag = (command: 'event', name: string, params?: Record<string, string | number>) => void;

export function track(name: string, params: Record<string, string | number> = {}): void {
  if (typeof window === 'undefined') return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (typeof gtag === 'function') gtag('event', name, params);
}

function eventForHref(href: string): string | null {
  if (href.startsWith('mailto:')) return 'email_click';
  if (/^https?:\/\/(api\.)?(wa\.me|whatsapp\.com)\b/i.test(href)) return 'whatsapp_click';
  if (/^https?:\/\/([a-z]+\.)?linkedin\.com\b/i.test(href)) return 'linkedin_click';
  return null;
}

/** One delegated listener covers every email, WhatsApp and LinkedIn link on every page. */
export function initClickTracking(): void {
  if (typeof document === 'undefined') return;
  document.addEventListener(
    'click',
    (e) => {
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute('href') ?? '';
      const name = eventForHref(href);
      if (!name) return;
      const section = link.closest('section[id], footer, header, article');
      track(name, {
        link_url: href.startsWith('mailto:') ? 'mailto' : href,
        link_location: section?.id || section?.tagName.toLowerCase() || 'page',
      });
    },
    { capture: true }
  );
}
