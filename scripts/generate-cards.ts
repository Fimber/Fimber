/**
 * npm run cards
 *
 * Draws the illustrated card shown for each article on the blog and home pages:
 * public/images/cards/<article-id>.webp
 *
 * Each card is designed by hand in CARDS below. To add one, add an entry whose key is the article's
 * file name, then run `npm run cards`. An article without a card gets the plain text card.
 */
import { execFileSync } from 'child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import sharp from 'sharp';
import { findBrowser } from './find-browser';

const WIDTH = 1200;
const HEIGHT = 630;
const SCALE = 2;

const INK = '#0b0b0c';
const LIME = '#d4ff3a';
const RED = '#e5484d';
const SKY = '#a9c6da';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(rootDir, 'public', 'images', 'cards');

interface Card {
  kicker: string;
  /** Short version of the title. `<br>` sets the line breaks. */
  title: string;
  sub: string;
  /** Small label above the panel */
  label: string;
  /** Yellow sticky note: who is asking, and the question */
  note: [string, string];
  /** What goes inside the white panel (516 x 268) */
  art: string;
  /** Dark strip under the panel */
  strip: [string, string];
  /** Red rubber stamp on the strip */
  stamp: string;
}

const svg = (body: string) =>
  `<svg viewBox="0 0 516 268" width="516" height="268" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const text = (x: number, y: number, s: string, size = 22, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${INK}" stroke="none" font-family="Inter Tight" font-weight="600" ${extra}>${s}</text>`;
const mono = (x: number, y: number, s: string, size = 18, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${INK}" stroke="none" font-family="JetBrains Mono" font-weight="600" ${extra}>${s}</text>`;
const tick = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="16" fill="${LIME}" stroke-width="3"/><path d="M${x - 7} ${y}l5 6 9-11"/>`;
const cross = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="16" fill="${RED}" stroke-width="3"/><path d="M${x - 6} ${y - 6}l12 12m0-12l-12 12" stroke="#fff"/>`;

const CARDS: Record<string, Card> = {
  'technical-content-writer-vs-technical-writer': {
    kicker: '20 job posts, read in full',
    title: 'Technical<br>writer or<br>content<br>writer?',
    sub: 'What each one does, earns and gets hired for.',
    label: 'One title, two jobs',
    note: ['Applicant asks', 'so which job<br>is this?!'],
    art: svg(`
      <path d="M170 0L232 44M346 0L284 44" stroke-width="10" stroke="${SKY}"/>
      <rect x="236" y="34" width="44" height="22" rx="6" fill="#fff"/>
      <rect x="48" y="52" width="420" height="200" rx="20" fill="#fff"/>
      <path d="M48 112V72a20 20 0 0 1 20-20h380a20 20 0 0 1 20 20v40z" fill="${LIME}"/>
      ${mono(258, 92, 'HELLO, MY JOB IS', 24, 'text-anchor="middle" letter-spacing="2"')}
      ${text(258, 164, 'Technical writer', 38, 'text-anchor="middle"')}
      <path d="M112 153C190 145 300 160 404 149" stroke="${RED}" stroke-width="6"/>
      ${text(258, 222, 'Content writer', 38, 'text-anchor="middle"')}
      <path d="M134 236C200 229 300 242 382 233" stroke="${RED}" stroke-width="5"/>
      `),
    strip: ['Of 20 job posts', '14 ask for docs'],
    stamp: 'Mixed up',
  },

  'ai-agent-memory-compared-in-code': {
    kicker: 'Tested in code',
    title: '4 ways to<br>give an AI<br>agent<br>memory',
    sub: 'What each one does when a fact changes.',
    label: 'The case of the old plan',
    note: ['Ada asks', 'what are my<br>plan limits?'],
    art: svg(`
      <path d="M150 62V34"/><circle cx="150" cy="26" r="9" fill="${RED}"/>
      <rect x="44" y="112" width="24" height="56" rx="10" fill="${SKY}"/><rect x="232" y="112" width="24" height="56" rx="10" fill="${SKY}"/>
      <rect x="62" y="62" width="176" height="150" rx="34" fill="${SKY}"/>
      <rect x="82" y="88" width="136" height="66" rx="26" fill="#fff"/>
      <circle cx="118" cy="121" r="17" fill="${INK}"/><circle cx="182" cy="121" r="17" fill="${INK}"/>
      <circle cx="125" cy="113" r="6" fill="#fff" stroke="none"/><circle cx="189" cy="113" r="6" fill="#fff" stroke="none"/>
      <path d="M116 186q9-12 18 0t18 0 18 0 14-4"/>
      <path d="M108 212v18M192 212v18M66 250q84-38 168 0" />
      <circle cx="272" cy="96" r="6" fill="#fff"/><circle cx="290" cy="84" r="9" fill="#fff"/>
      <rect x="306" y="42" width="180" height="76" rx="22" fill="#fff"/>
      ${text(396, 91, 'Pro?', 34, 'text-anchor="middle"')}
      <circle cx="272" cy="176" r="6" fill="${LIME}"/><circle cx="290" cy="184" r="9" fill="${LIME}"/>
      <rect x="306" y="150" width="196" height="76" rx="22" fill="${LIME}"/>
      ${text(404, 199, 'Enterprise?', 31, 'text-anchor="middle"')}
      `),
    strip: ['2 of 4 stores say', 'Both plans'],
    stamp: 'Plan changed',
  },

  'how-to-get-cited-by-chatgpt': {
    kicker: '20 prompts, 2 days',
    title: 'How to get<br>cited by<br>ChatGPT',
    sub: 'What got listed, and how to get your docs there.',
    label: 'The vanishing source',
    note: ['I ask', 'where did my<br>article go?'],
    art: svg(`
      <g><path d="M44 46h74l30 30v124H44z" fill="#fff"/><path d="M118 46v30h30"/>
      <path d="M62 158h66M62 176h44" stroke-width="5" stroke="${SKY}"/>
      <circle cx="78" cy="108" r="6" fill="${INK}"/><circle cx="114" cy="108" r="6" fill="${INK}"/><path d="M82 126q14 14 28 0"/></g>
      ${tick(148, 196)}
      <path d="M172 124h24m-9-9l9 9-9 9" stroke-width="5"/>
      <g stroke-dasharray="3 11"><path d="M220 46h74l30 30v124H220z" /><path d="M294 46v30h30"/></g>
      <g opacity=".45"><circle cx="254" cy="108" r="6" fill="${INK}"/><circle cx="290" cy="108" r="6" fill="${INK}"/><circle cx="272" cy="134" r="8" fill="${INK}"/></g>
      ${cross(324, 196)}
      <path d="M344 124h24m-9-9l9 9-9 9" stroke-width="5"/>
      <g stroke-dasharray="1 17" opacity=".55"><path d="M392 46h74l30 30v124h-104z"/></g>
      ${cross(492, 196)}
      ${mono(96, 246, '22 DEC', 19, 'text-anchor="middle"')}
      ${mono(272, 246, '+20 MIN', 19, 'text-anchor="middle"')}
      ${mono(440, 246, 'NEXT DAY', 19, 'text-anchor="middle"')}
      `),
    strip: ['Sources logged', '142 across 2 days'],
    stamp: 'Gone',
  },

  'permify-case-study': {
    kicker: 'Case study',
    title: '9 articles<br>for Permify,<br>still live',
    sub: 'Picking topics, surviving review, staying credible.',
    label: 'Draft meets co-founder',
    note: ['Review note', 'this is<br>too general!'],
    art: svg(`
      <g transform="rotate(-5 120 140)"><rect x="36" y="40" width="176" height="196" rx="8" fill="#fff"/>
      ${mono(56, 74, 'DRAFT 1', 18)}
      <path d="M56 98h136M56 122h120M56 146h136M56 170h88" stroke="${SKY}" stroke-width="8"/>
      <path d="M50 124C90 114 140 132 186 118M50 148C90 138 140 156 200 142" stroke="${RED}" stroke-width="5"/>
      <path d="M160 196l24 24m0-24l-24 24" stroke="${RED}" stroke-width="6"/></g>
      <path d="M232 142h40m-13-13l13 13-13 13" stroke-width="6"/>
      <g fill="${LIME}">${Array.from({ length: 9 }, (_, i) => {
        const x = 300 + (i % 3) * 68;
        const y = 34 + Math.floor(i / 3) * 74;
        return `<rect x="${x}" y="${y}" width="54" height="60" rx="7" fill="${i < 5 ? LIME : '#fff'}"/><path d="M${x + 15} ${y + 31}l9 10 16-20" fill="none"/>`;
      }).join('')}</g>
      `),
    strip: ['Published in 2024', '5 comparisons, 4 explainers'],
    stamp: 'Live',
  },

  'post-product-led-content': {
    kicker: 'Writing guide',
    title: 'Content<br>engineers<br>actually<br>respect',
    sub: 'Lead with the problem. Show working code.',
    label: 'Spot the filler',
    note: ['Engineer asks', 'what does that<br>even mean?'],
    art: svg(`
      <rect x="24" y="38" width="468" height="92" rx="14" fill="#fff"/>
      ${text(46, 77, '“Seamless scalability for modern', 25)}
      ${text(46, 111, 'cloud-native architectures”', 25)}
      <path d="M40 70C150 58 300 82 424 64M40 104C140 94 260 114 372 98" stroke="${RED}" stroke-width="6"/>
      <path d="M258 142v22m-10-9l10 10 10-10" stroke-width="5"/>
      <rect x="24" y="176" width="468" height="78" rx="14" fill="${LIME}"/>
      <circle cx="62" cy="215" r="18" fill="${INK}"/><path d="M62 205v11m0 9v.1" stroke="${LIME}" stroke-width="5"/>
      ${text(96, 208, 'Show the error they hit', 25)}
      ${text(96, 238, 'Then the code that fixes it', 22, 'opacity=".75"')}
      `),
    strip: ['Meaning found', 'None'],
    stamp: 'Rewrite',
  },

  'post-rbac-react': {
    kicker: 'React tutorial',
    title: 'Role based<br>access<br>control in<br>React',
    sub: 'Check permissions, never role names.',
    label: 'Who let the editor in?',
    note: ['Editor asks', 'can I delete<br>just one post?'],
    art: svg(`
      <path d="M82 0L112 46M164 0L134 46" stroke="${SKY}" stroke-width="9"/>
      <rect x="28" y="46" width="190" height="204" rx="18" fill="#fff"/>
      <rect x="103" y="56" width="40" height="10" rx="5" fill="${INK}"/>
      <circle cx="123" cy="128" r="40" fill="${SKY}"/>
      <path d="M84 120c2-56 76-56 78 0-20-4-32-12-40-22-8 12-20 20-38 22z" fill="${RED}"/>
      <circle cx="110" cy="134" r="5" fill="${INK}"/><circle cx="138" cy="134" r="5" fill="${INK}"/><path d="M112 149q11 9 22 0"/>
      ${mono(123, 198, 'ROLE', 17, 'text-anchor="middle" opacity=".6"')}
      ${text(123, 230, 'Editor', 30, 'text-anchor="middle"')}
      ${[['posts:update', 1], ['posts:publish', 1], ['posts:delete', 0]]
        .map(([name, ok], i) => {
          const y = 46 + i * 72;
          return `<rect x="240" y="${y}" width="256" height="58" rx="12" fill="${ok ? '#fff' : '#fbe1e0'}"/>${mono(256, y + 36, String(name), 21)}${ok ? tick(468, y + 29) : cross(468, y + 29)}`;
        })
        .join('')}
      `),
    strip: ['Guard checked', 'Permissions, not the role'],
    stamp: 'Denied',
  },

  'post-anti-bot-scraping': {
    kicker: 'Explainer',
    title: 'How<br>anti-bot<br>systems<br>spot you',
    sub: 'Fingerprints, challenges, vendors and the law.',
    label: 'The case of the fake Chrome',
    note: ['Totally human', 'just a regular<br>visitor, hi'],
    art: svg(`
      <path d="M132 64V44"/>
      <rect x="40" y="62" width="184" height="160" rx="32" fill="${SKY}"/>
      <rect x="20" y="116" width="22" height="52" rx="9" fill="${SKY}"/><rect x="222" y="116" width="22" height="52" rx="9" fill="${SKY}"/>
      <path d="M62 64c6-40 134-40 140 0z" fill="${INK}"/><path d="M36 66h192" stroke-width="12"/>
      <path d="M70 52h124" stroke="${RED}" stroke-width="8"/>
      <circle cx="96" cy="120" r="26" fill="#fff" stroke-width="7"/><circle cx="168" cy="120" r="26" fill="#fff" stroke-width="7"/><path d="M122 118q10-8 20 0" stroke-width="7"/>
      <rect x="88" y="112" width="16" height="16" fill="${INK}" stroke="none"/><rect x="160" y="112" width="16" height="16" fill="${INK}" stroke="none"/>
      <path d="M132 166c-14-16-44-10-58 12 22 8 46 6 58-6 12 12 36 14 58 6-14-22-44-28-58-12z" fill="${INK}"/>
      <path d="M108 204h48" />
      <path d="M100 222v22M164 222v22"/>
      <rect x="268" y="46" width="232" height="90" rx="14" fill="#fff"/>
      ${mono(284, 78, 'SAYS', 16, 'opacity=".6"')}${text(284, 114, 'Chrome, Windows', 23)}
      <rect x="268" y="152" width="232" height="90" rx="14" fill="#fbe1e0"/>
      ${mono(284, 184, 'webdriver', 16, 'opacity=".7"')}${text(284, 222, 'true', 30, `style="fill:${RED}"`)}
      `),
    strip: ['Given away by', 'navigator.webdriver'],
    stamp: 'Blocked',
  },
};

const base64 = (path: string) => readFileSync(join(rootDir, 'node_modules', '@fontsource', path)).toString('base64');
const font = (family: string, weight: number, file: string) =>
  `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${base64(file)})}`;

const head = `<!DOCTYPE html><meta charset="utf-8"><style>
${font('Syne', 800, 'syne/files/syne-latin-800-normal.woff2')}
${font('Inter Tight', 500, 'inter-tight/files/inter-tight-latin-500-normal.woff2')}
${font('Inter Tight', 600, 'inter-tight/files/inter-tight-latin-600-normal.woff2')}
${font('JetBrains Mono', 600, 'jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2')}
*{box-sizing:border-box;margin:0}
body{width:${WIDTH}px}
.card{position:relative;width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden;color:${INK};background:#f2efe8 linear-gradient(#e3dfd5 1px,transparent 1px) 0 41px/42px 42px;font-family:"Inter Tight"}
.card::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#e3dfd5 1px,transparent 1px) 41px 0/42px 42px}
.card>*{position:absolute}
.brand{left:56px;top:48px;display:flex;align-items:center;gap:14px;font:600 27px/1 "Inter Tight"}
.brand b{padding:10px 12px 11px;border-radius:10px;background:${INK};color:#f2efe8;font:800 22px/1 "Syne";letter-spacing:-.03em}
.brand i{color:${LIME};font-style:normal}
.left{left:56px;top:128px;width:490px;height:440px;display:flex;flex-direction:column;justify-content:center}
.kicker,.label,.strip small,.note small{font-family:"JetBrains Mono";font-weight:600;text-transform:uppercase;letter-spacing:.06em}
.kicker{font-size:22px;margin-bottom:18px;color:#57544d}
h2{font:800 62px/1.02 "Syne";letter-spacing:-.035em;white-space:nowrap;width:max-content}
.sub{margin-top:22px;font:500 27px/1.3 "Inter Tight";color:#45423c;text-wrap:balance}
.label{left:596px;top:112px;font-size:20px;color:#57544d}
.panel{left:596px;top:148px;width:548px;height:400px;padding:14px;background:#fff;border:2px solid #d5d0c4}
.panel svg{display:block}
.strip{position:absolute;left:14px;right:14px;bottom:14px;height:88px;padding:0 22px;background:${INK};color:#fff;display:flex;flex-direction:column;justify-content:center;gap:6px}
.strip small{font-size:17px;color:${LIME}}
.strip span{font:600 28px/1.1 "Inter Tight"}
.stamp{right:40px;top:446px;padding:9px 16px;border:5px solid ${RED};border-radius:8px;background:#fff;color:${RED};font:600 25px/1 "JetBrains Mono";letter-spacing:.05em;text-transform:uppercase;transform:rotate(-7deg)}
.note{right:30px;top:36px;padding:15px 22px 17px 20px;background:#ffe27a;box-shadow:5px 7px 0 rgba(11,11,12,.14);transform:rotate(5deg);font:600 26px/1.12 "Inter Tight"}
.note small{display:block;margin-bottom:7px;font-size:16px;color:#6b5510}
.corner{width:22px;height:22px;border:solid ${INK};border-width:4px 0 0 4px;left:584px;top:136px}
.corner.end{border-width:0 4px 4px 0;left:1134px;top:538px}
</style>`;

const cardHtml = (c: Card) => `<div class="card">
<div class="brand"><b>FE<i>.</i></b>Fimber Elemuwa</div>
<div class="left"><div class="kicker">${c.kicker}</div><h2>${c.title}</h2><p class="sub">${c.sub}</p></div>
<div class="label">${c.label}</div><div class="corner"></div><div class="corner end"></div>
<div class="panel">${c.art}<div class="strip"><small>${c.strip[0]}</small><span>${c.strip[1]}</span></div></div>
<div class="stamp">${c.stamp}</div>
<div class="note"><small>${c.note[0]}</small>${c.note[1]}</div>
</div>`;

// Shrinks a headline that is wider than its column
const fit = `<script>
document.fonts.ready.then(() => {
  for (const h2 of document.querySelectorAll('h2')) {
    let size = 62;
    while (size > 36 && h2.offsetWidth > 490) h2.style.fontSize = --size + 'px';
  }
});
</script>`;

const ids = Object.keys(CARDS);
const workDir = mkdtempSync(join(tmpdir(), 'cards-'));
try {
  const page = join(workDir, 'cards.html');
  const shot = join(workDir, 'cards.png');
  writeFileSync(page, head + ids.map((id) => cardHtml(CARDS[id])).join('') + fit, 'utf8');
  // One tall screenshot of every card, cut up below
  execFileSync(
    findBrowser(),
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--disable-extensions',
      '--disable-sync',
      '--disable-background-networking',
      '--disable-component-update',
      `--force-device-scale-factor=${SCALE}`,
      '--virtual-time-budget=3000',
      `--user-data-dir=${join(workDir, 'profile')}`,
      `--window-size=${WIDTH},${HEIGHT * ids.length}`,
      `--screenshot=${shot}`,
      pathToFileURL(page).href,
    ],
    { stdio: 'ignore', timeout: 60_000 }
  );
  mkdirSync(outDir, { recursive: true });
  await Promise.all(
    ids.map((id, index) =>
      sharp(shot)
        .extract({ left: 0, top: index * HEIGHT * SCALE, width: WIDTH * SCALE, height: HEIGHT * SCALE })
        .resize(WIDTH)
        .webp({ quality: 88 })
        .toFile(join(outDir, `${id}.webp`))
    )
  );
} finally {
  rmSync(workDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

console.log(`Cards: ${ids.length} drawn in public/images/cards`);
