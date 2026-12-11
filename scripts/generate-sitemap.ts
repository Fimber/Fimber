import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { parseArticle, publishedNewestFirst } from '../src/lib/frontmatter';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
const publicDir = join(rootDir, 'public');

const SITE_URL = (process.env.VITE_SITE_URL ?? 'https://fimberelemuwa.com').replace(/\/$/, '');
const SITE_NAME = 'Fimber Elemuwa';
const SITE_TAGLINE = 'Technical Content Specialist & Strategist';
const SITE_DESCRIPTION =
  'Fimber Elemuwa is a technical content specialist and strategist for developer tools: content strategy, technical SEO and hands-on articles for Decodo, Bright Data, Prerender.io and LogRocket.';
const BLOG_DESCRIPTION =
  'Technical articles on B2B SaaS, developer tooling, security, scraping, and content strategy.';

// Same source as the site: one Markdown file per article in src/data/articles
const articlesDir = join(rootDir, 'src', 'data', 'articles');
const publishedPosts = publishedNewestFirst(
  readdirSync(articlesDir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => parseArticle(name.replace(/\.md$/, ''), readFileSync(join(articlesDir, name), 'utf8')))
);

const postPaths = publishedPosts.map((post) => `/blog/${post.id}`);

const allPaths = ['/', '/writing', '/blog', ...postPaths];

function toLastmod(iso: string): string {
  return iso.slice(0, 10);
}

const blogLastmod = publishedPosts.reduce(
  (latest, post) => {
    const d = post.updatedAt || post.date;
    return d > latest ? d : latest;
  },
  publishedPosts[0]?.updatedAt ?? '2026-05-24T12:00:00Z'
);

const urls = allPaths
  .map((path) => {
    const loc = `${SITE_URL}${path === '/' ? '/' : path}`;
    const priority = path === '/' ? '1.0' : path === '/blog' || path === '/writing' ? '0.8' : '0.7';
    const post = publishedPosts.find((p) => path === `/blog/${p.id}`);
    const lastmod = post
      ? toLastmod(post.updatedAt || post.date)
      : path === '/blog'
        ? toLastmod(blogLastmod)
        : toLastmod(blogLastmod);
    return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${priority}</priority>
  </url>`;
  })
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

const articleLines = publishedPosts
  .map((post) => {
    const url = `${SITE_URL}/blog/${post.id}`;
    const excerpt = post.excerpt.replace(/\s+/g, ' ').trim();
    return `- [${post.title}](${url}): ${excerpt}`;
  })
  .join('\n');

const llmsTxt = `# ${SITE_NAME}

> ${SITE_TAGLINE}. ${SITE_DESCRIPTION}

## Main pages

- [Portfolio home](${SITE_URL}/): Services, selected work with results, testimonials, about, and contact.
- [Published writing](${SITE_URL}/writing): Client articles for developer tool companies, grouped by topic.
- [Technical blog](${SITE_URL}/blog): ${BLOG_DESCRIPTION}

## Articles

${articleLines}

## External portfolio

- [Developer documentation portfolio (Mintlify)](https://hackmamba-3f164318.mintlify.app/): Live API and product documentation samples.

## Optional

- [LinkedIn](https://www.linkedin.com/in/fimber-elemuwa)
- [X / Twitter](https://x.com/Fimbosky21)
- [Instagram](https://www.instagram.com/fimberelems/)
- [Email](mailto:fimber8@gmail.com)
`;

mkdirSync(publicDir, { recursive: true });
writeFileSync(join(publicDir, 'sitemap.xml'), sitemap, 'utf8');
writeFileSync(join(publicDir, 'llms.txt'), llmsTxt, 'utf8');

const robotsPath = join(publicDir, 'robots.txt');
writeFileSync(
  robotsPath,
  `User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /
User-agent: Claude-Web
Allow: /

User-agent: Anthropic-crawl
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`,
  'utf8'
);

console.log(`Generated sitemap.xml (${allPaths.length} URLs) and llms.txt (${SITE_URL})`);
