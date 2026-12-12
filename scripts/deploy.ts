/**
 * npm run deploy
 *
 * Builds the site, then pushes the contents of dist/ to the `hostinger-deploy` branch on GitHub.
 * Hostinger is connected to that branch and copies it into public_html.
 * Your source branch is not touched or pushed.
 */
import { execFileSync } from 'child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const BRANCH = 'hostinger-deploy';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

function run(cmd: string, args: string[], cwd = root, quiet = false): string {
  return execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: quiet ? 'pipe' : ['ignore', 'pipe', 'inherit'] }).trim();
}

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
console.log('Building the site…');
execFileSync(npm, ['run', 'build'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
if (!existsSync(join(dist, 'index.html'))) throw new Error('Build did not produce dist/index.html');

const remote = run('git', ['remote', 'get-url', 'origin']);
// The deploy branch only holds built files, so its commits use a generic identity
const name = 'Site deploy';
const email = 'deploy@localhost';
const source = run('git', ['rev-parse', '--short', 'HEAD']);
const dirty = run('git', ['status', '--porcelain'], root, true) ? ' (with uncommitted changes)' : '';

const work = mkdtempSync(join(tmpdir(), 'fe-deploy-'));
try {
  console.log(`Fetching ${BRANCH}…`);
  run('git', ['clone', '--quiet', '--depth', '1', '--branch', BRANCH, remote, work]);

  // Replace everything except .git with the fresh build
  for (const entry of readdirSync(work)) if (entry !== '.git') rmSync(join(work, entry), { recursive: true, force: true });
  cpSync(dist, work, { recursive: true });

  run('git', ['add', '-A'], work);
  if (!run('git', ['status', '--porcelain'], work, true)) {
    console.log('Nothing changed since the last deploy.');
  } else {
    run('git', ['-c', `user.name=${name}`, '-c', `user.email=${email}`, 'commit', '--quiet', '-m', `Deploy site from ${source}${dirty}`], work);
    run('git', ['push', '--quiet', 'origin', BRANCH], work);
    console.log(`Pushed to ${BRANCH}. Hostinger will publish it to fimberelemuwa.com shortly.`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
