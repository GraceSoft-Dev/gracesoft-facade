// Copies the design source (gracesoft-facade-static) into vendor/facade-static/ so parity tests
// and the V2 playground pages build without the sibling repo (V2-D1: static leads, Facade
// follows; port from a recorded commit, not a moving main).
//
//   node scripts/sync-static.mjs [path-to-static]   (default: ../gracesoft-facade-static)
//
// Text sources only: pages, partials, styles, scripts, tools, SVG/VTT assets and the docs.
// Fonts are not copied (Facade ships the same faces from src/fonts).
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const from = resolve(process.argv[2] ?? join(root, '../gracesoft-facade-static'));
const to = join(root, 'vendor/facade-static');

if (!existsSync(join(from, 'styles/tokens/color.css'))) {
  console.error(`sync-static: ${from} is not a gracesoft-facade-static checkout`);
  process.exit(1);
}

const git = (...args) => execFileSync('git', ['-C', from, ...args], { encoding: 'utf8' }).trim();
const commit = git('rev-parse', 'HEAD');
const dirty = git('status', '--porcelain') !== '';

const KEEP = /\.(html|css|js|mjs|svg|vtt|md|txt|json|xml|webmanifest)$/;
const SKIP = /(^|\/)(\.git|\.claude|node_modules|assets\/fonts)(\/|$)/;

rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
cpSync(from, to, {
  recursive: true,
  filter: (src) => {
    const rel = relative(from, src).replaceAll('\\', '/');
    if (!rel) return true;
    if (SKIP.test(rel)) return false;
    return !/\.[a-z0-9]+$/i.test(rel) || KEEP.test(rel) || rel === 'LICENSE';
  },
});
writeFileSync(
  join(to, 'SOURCE.json'),
  JSON.stringify(
    {
      repo: 'gracesoft-facade-static',
      commit,
      dirty,
      synced: new Date().toISOString().slice(0, 10),
    },
    null,
    2,
  ) + '\n',
);
console.log(`sync-static: ${commit.slice(0, 7)}${dirty ? ' (dirty)' : ''} → vendor/facade-static`);
