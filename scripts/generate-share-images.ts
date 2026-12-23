/**
 * Makes the 1200x630 image LinkedIn, X and others show when an article is shared:
 * public/images/share/<article-id>.png
 *
 * Runs on every build, but only draws articles that are new or whose title, tag or design changed.
 * Drawing uses the Chrome or Edge installed on this computer (or set CHROME_PATH).
 */
import { execFileSync } from 'child_process';
import { createHash } from 'crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import sharp from 'sharp';
import { parseArticle, publishedNewestFirst } from '../src/lib/frontmatter';

const WIDTH = 1200;
const HEIGHT = 630;
const PER_SCREENSHOT = 15;

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const articlesDir = join(rootDir, 'src', 'data', 'articles');
const outDir = join(rootDir, 'public', 'images', 'share');
const manifestPath = join(rootDir, 'scripts', 'share-images.json');

const base64 = (path: string) => readFileSync(join(rootDir, path)).toString('base64');
const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Keeps words like "Anti-Bot" on one line
const titleHtml = (title: string) => escapeHtml(title).replace(/\S+-\S+/g, '<span>$&</span>');

const font = (family: string, weight: number, file: string) =>
  `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${base64(`node_modules/@fontsource/${file}`)})}`;

const head = `<!DOCTYPE html><meta charset="utf-8"><style>
${font('Syne', 800, 'syne/files/syne-latin-800-normal.woff2')}
${font('Inter Tight', 600, 'inter-tight/files/inter-tight-latin-600-normal.woff2')}
${font('JetBrains Mono', 500, 'jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2')}
*{box-sizing:border-box;margin:0}
body{width:${WIDTH}px;background:#0b0b0c}
.card{position:relative;width:${WIDTH}px;height:${HEIGHT}px;padding:64px;background:#0b0b0c;color:#f2efe8;overflow:hidden}
.text{width:736px;height:100%;display:flex;flex-direction:column;justify-content:space-between}
.tag{font:500 24px/1 "JetBrains Mono";letter-spacing:.1em;text-transform:uppercase;color:#d4ff3a}
.title{height:370px;display:flex;align-items:center}
h1 span{white-space:nowrap}
h1{font:800 66px/1.1 "Syne";letter-spacing:-.02em;text-wrap:balance}
.by{display:flex;gap:20px;font:600 28px/1 "Inter Tight"}
.by span{color:#a9a69f}
img{position:absolute;right:64px;top:64px;width:288px;height:502px;border-radius:144px;object-fit:cover;object-position:50% 20%;filter:grayscale(1) contrast(1.08) brightness(1.04)}
</style>`;

// Shrinks each title until it fits its box
const fitTitles = `<script>
document.fonts.ready.then(() => {
  for (const h1 of document.querySelectorAll('h1')) {
    let size = 66;
    while (size > 30 && (h1.offsetHeight > 370 || h1.scrollWidth > 736)) h1.style.fontSize = --size + 'px';
  }
});
</script>`;

const portrait = `data:image/webp;base64,${base64('public/images/fimber-elemuwa.webp')}`;

function findBrowser(): string {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ];
  const found = candidates.find((path) => path && existsSync(path));
  if (!found) throw new Error('Share images need Chrome or Edge. Install one, or set CHROME_PATH to its location.');
  return found;
}

const cards = publishedNewestFirst(
  readdirSync(articlesDir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => parseArticle(name.replace(/\.md$/, ''), readFileSync(join(articlesDir, name), 'utf8')))
).map((post) => {
  const html = `<div class="card"><div class="text"><div class="tag">${escapeHtml(post.tags[0] ?? 'Article')}</div><div class="title"><h1>${titleHtml(post.title)}</h1></div><div class="by">Fimber Elemuwa <span>fimberelemuwa.com</span></div></div><img src="${portrait}"></div>`;
  const hash = createHash('sha256').update(head + fitTitles + html).digest('hex').slice(0, 16);
  return { id: post.id, html, hash, file: join(outDir, `${post.id}.png`) };
});

const manifest: Record<string, string> = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};
const stale = cards.filter((card) => manifest[card.id] !== card.hash || !existsSync(card.file));

if (stale.length) {
  const browser = findBrowser();
  mkdirSync(outDir, { recursive: true });
  const workDir = mkdtempSync(join(tmpdir(), 'share-images-'));
  try {
    for (let start = 0; start < stale.length; start += PER_SCREENSHOT) {
      const group = stale.slice(start, start + PER_SCREENSHOT);
      const page = join(workDir, `page-${start}.html`);
      const shot = join(workDir, `shot-${start}.png`);
      writeFileSync(page, head + group.map((card) => card.html).join('') + fitTitles, 'utf8');
      // One tall screenshot of every card, cut up below
      execFileSync(
        browser,
        [
          '--headless=new',
          '--disable-gpu',
          '--hide-scrollbars',
          '--no-first-run',
          '--disable-extensions',
          '--disable-sync',
          '--disable-background-networking',
          '--disable-component-update',
          '--force-device-scale-factor=1',
          '--virtual-time-budget=3000',
          `--user-data-dir=${join(workDir, 'profile')}`,
          `--window-size=${WIDTH},${HEIGHT * group.length}`,
          `--screenshot=${shot}`,
          pathToFileURL(page).href,
        ],
        { stdio: 'ignore', timeout: 60_000 }
      );
      for (const [index, card] of group.entries()) {
        await sharp(shot)
          .extract({ left: 0, top: index * HEIGHT, width: WIDTH, height: HEIGHT })
          .png({ compressionLevel: 9 })
          .toFile(card.file);
      }
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  writeFileSync(manifestPath, `${JSON.stringify(Object.fromEntries(cards.map((c) => [c.id, c.hash])), null, 2)}\n`, 'utf8');
}

console.log(`Share images: ${stale.length} drawn, ${cards.length - stale.length} unchanged`);
