/**
 * Markdown -> HTML for the public blog post page.
 *
 * Supports: ## / ### headings (with ids for the table of contents), paragraphs, **bold**, *italic*,
 * `code`, [links](url), ![images](url), - and 1. lists, > quotes, > **Note:** callouts,
 * ``` fenced code (the info string becomes the file label), | tables |, and --- rules.
 * A "TL;DR" or "Key takeaways" heading followed by a list is lifted out as `takeaways`.
 * All text is HTML-escaped first; link targets are limited to http(s), relative paths, # and mailto.
 */

export interface TocItem {
  id: string;
  text: string;
}

export interface ArticleDoc {
  html: string;
  toc: TocItem[];
  /** Inline-HTML items of the TL;DR / Key takeaways list, if the post has one. */
  takeaways: string[] | null;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function safeHref(raw: string): string | null {
  const href = raw.trim().replace(/&amp;/g, '&');
  if (/^(https?:|mailto:)/i.test(href) || href.startsWith('/') || href.startsWith('#')) return escapeHtml(href);
  return null;
}

/** Inline formatting on raw (unescaped) text. */
function inline(raw: string): string {
  const codes: string[] = [];
  let s = raw.replace(/`([^`\n]+)`/g, (_, c: string) => {
    codes.push(`<code>${escapeHtml(c)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = escapeHtml(s);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt: string, src: string) => {
    const href = safeHref(src);
    return href ? `<img src="${href}" alt="${alt}" loading="lazy" decoding="async" />` : m;
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text: string, url: string) => {
    const href = safeHref(url);
    if (!href) return text;
    const external = /^https?:/i.test(href);
    return `<a href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${text}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i: string) => codes[Number(i)]);
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60) || 'section';

const INFO_ICON =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v5M12 16h.01"></path></svg>';

const isTakeawaysHeading = (t: string) => /^(tl;?\s?dr|key takeaways|takeaways|summary)\b/i.test(t.replace(/[*_`]/g, '').trim());

export function renderArticle(markdown: string): ArticleDoc {
  const lines = (markdown || '').replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  const toc: TocItem[] = [];
  const ids = new Set<string>();
  let takeaways: string[] | null = null;
  let para: string[] = [];

  const flush = () => {
    if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`);
    para = [];
  };
  const uniqueId = (text: string) => {
    const base = slugify(text);
    let id = base;
    for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
    ids.add(id);
    return id;
  };
  const listAt = (i: number) => {
    const ordered = /^\s*\d+[.)]\s+/.test(lines[i]);
    const re = ordered ? /^\s*\d+[.)]\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
    const items: string[] = [];
    while (i < lines.length && re.test(lines[i])) {
      let item = lines[i].match(re)![1];
      i++;
      // continuation lines indented under the item
      while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) {
        item += ' ' + lines[i].trim();
        i++;
      }
      items.push(inline(item));
    }
    return { ordered, items, next: i };
  };
  const isList = (l: string | undefined) => !!l && /^\s*([-*+]|\d+[.)])\s+/.test(l);

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // fenced code
    const fence = line.match(/^\s*```\s*([^`]*)$/);
    if (fence) {
      flush();
      const label = fence[1].trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) code.push(lines[i++]);
      i++;
      out.push(
        `<figure class="fe-code"><div class="fe-code-head"><span>${escapeHtml(label || 'Code')}</span>` +
          `<button type="button" data-copy>Copy</button></div><pre><code>${escapeHtml(code.join('\n'))}</code></pre></figure>`
      );
      continue;
    }

    if (!line.trim()) {
      flush();
      i++;
      continue;
    }

    // headings
    const h = line.match(/^(#{1,4})\s+(.*?)\s*#*$/);
    if (h) {
      flush();
      const text = h[2];
      let j = i + 1;
      while (j < lines.length && !lines[j].trim()) j++;
      if (takeaways === null && isTakeawaysHeading(text) && isList(lines[j])) {
        const list = listAt(j);
        takeaways = list.items;
        i = list.next;
        continue;
      }
      const level = h[1].length <= 2 ? 2 : 3;
      const id = uniqueId(text);
      if (level === 2) toc.push({ id, text: text.replace(/[*_`]/g, '') });
      out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      i++;
      continue;
    }

    // horizontal rule
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      flush();
      out.push('<hr />');
      i++;
      continue;
    }

    // quote / callout
    if (/^\s*>/.test(line)) {
      flush();
      const quote: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ''));
      const body = quote.join(' ').trim();
      // an empty `>` line starts a new paragraph
      const paras = quote.join('\n').split(/\n\s*\n/).map((p) => p.replace(/\n/g, ' ').trim()).filter(Boolean);
      if (paras.length > 1) {
        out.push(`<blockquote>${paras.map((p) => `<p>${inline(p)}</p>`).join('')}</blockquote>`);
      } else if (/^\*\*[^*]+\*\*/.test(body)) {
        out.push(`<aside class="fe-callout">${INFO_ICON}<p>${inline(body)}</p></aside>`);
      } else {
        out.push(`<blockquote><p>${inline(body)}</p></blockquote>`);
      }
      continue;
    }

    // table
    if (/^\s*\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      flush();
      const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      out.push(
        `<div class="fe-table"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead>` +
          `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
      );
      continue;
    }

    // lists
    if (isList(line)) {
      flush();
      const list = listAt(i);
      const tag = list.ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${list.items.map((it) => `<li>${it}</li>`).join('')}</${tag}>`);
      i = list.next;
      continue;
    }

    para.push(line.trim());
    i++;
  }
  flush();

  return { html: out.join('\n'), toc, takeaways };
}
