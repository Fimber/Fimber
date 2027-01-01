import type { BlogPost } from '../types';

/**
 * Reads one article file: a details block between `---` lines, then the Markdown body.
 * Shared by the site (Vite) and the sitemap script (Node), so it has no dependencies.
 *
 *   ---
 *   title: "My article"
 *   summary: "One or two sentences for the blog card and Google."
 *   date: 2026-12-11
 *   updated: 2026-12-20        (optional)
 *   tags: [Web Scraping, Python]
 *   image: /images/cover.webp  (optional)
 *   draft: true                (optional, hides the post)
 *   ---
 */

const FENCE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function unquote(value: string): string {
  const v = value.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.startsWith('"') ? JSON.parse(v) : v.slice(1, -1);
  }
  return v;
}

function parseFields(block: string): Record<string, string | string[]> {
  const fields: Record<string, string | string[]> = {};
  let listKey: string | null = null;
  for (const raw of block.split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, '');
    if (!line.trim()) continue;
    const item = line.match(/^\s*-\s+(.*)$/);
    if (item && listKey) {
      (fields[listKey] as string[]).push(unquote(item[1]));
      continue;
    }
    const pair = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (!pair) throw new Error(`Can't read this line: "${raw}"`);
    const [, key, value] = pair;
    if (!value) {
      fields[key] = [];
      listKey = key;
    } else if (value.startsWith('[') && value.endsWith(']')) {
      fields[key] = value.slice(1, -1).split(',').map(unquote).filter(Boolean);
      listKey = null;
    } else {
      fields[key] = unquote(value);
      listKey = null;
    }
  }
  return fields;
}

function toIso(value: unknown, field: string, file: string): string {
  const v = String(value ?? '').trim();
  if (DATE.test(v)) return `${v}T12:00:00Z`;
  if (v && !Number.isNaN(Date.parse(v))) return new Date(v).toISOString();
  throw new Error(`${file}: "${field}" must be a date like 2026-12-11`);
}

/** The Markdown below the details block. */
export function articleBody(raw: string): string {
  return raw.replace(FENCE, '').trim();
}

/** Turns an article file into a post. `id` is the file name without `.md`, used in the URL. */
export function parseArticle(id: string, raw: string): BlogPost {
  const file = `${id}.md`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
    throw new Error(`${file}: use lowercase letters, numbers and dashes in the file name, e.g. my-new-post.md`);
  }
  const match = raw.match(FENCE);
  if (!match) throw new Error(`${file}: missing the details block between --- lines at the top`);
  const f = parseFields(match[1]);
  const text = (k: string) => (typeof f[k] === 'string' ? (f[k] as string) : '');
  const title = text('title');
  const summary = text('summary') || text('excerpt') || text('description');
  if (!title) throw new Error(`${file}: add a title`);
  if (!summary) throw new Error(`${file}: add a summary`);
  const date = toIso(f.date, 'date', file);
  const tags = Array.isArray(f.tags) ? f.tags : text('tags') ? [text('tags')] : [];
  const draft = /^(true|yes)$/i.test(text('draft')) || text('status') === 'draft';
  return {
    id,
    title,
    excerpt: summary,
    content: articleBody(raw),
    tags,
    image: text('image') || undefined,
    status: draft ? 'draft' : 'published',
    date,
    updatedAt: f.updated ? toIso(f.updated, 'updated', file) : date,
  };
}

/** Published posts only, newest first. */
export function publishedNewestFirst(posts: BlogPost[]): BlogPost[] {
  return posts.filter((p) => p.status === 'published').sort((a, b) => b.date.localeCompare(a.date));
}
