// Copies the design source (gracesoft-facade-static) into vendor/facade-static/ so parity tests
// and the V2 playground pages build without the sibling repo (V2-D1: static leads, Facade
// follows).
//
//   node scripts/sync-static.mjs [--ref static-m9] [--from ../gracesoft-facade-static]
//
// Reads committed files at a tag (or any ref) with `git show`, never the working tree, so the
// recorded commit is exactly what was copied. Without --ref it takes the newest static-* tag:
// port from a tag, not from a moving main.
//
// Text sources only: pages, partials, templates, styles, scripts, tools, SVG/VTT assets, docs.
// Fonts are not copied (Facade ships the same faces from src/fonts).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i > -1 ? args[i + 1] : undefined;
};
const from = resolve(option('--from') ?? join(root, '../gracesoft-facade-static'));
const to = join(root, 'vendor/facade-static');

if (!existsSync(join(from, 'styles/tokens/color.css'))) {
  console.error(`sync-static: ${from} is not a gracesoft-facade-static checkout`);
  process.exit(1);
}

const git = (...a) =>
  execFileSync('git', ['-C', from, ...a], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const ref =
  option('--ref') ??
  git('tag', '--list', 'static-*', '--sort=-creatordate').split('\n').filter(Boolean)[0];
if (!ref) {
  console.error('sync-static: static has no static-* tag; tag the sync point or pass --ref');
  process.exit(1);
}
const commit = git('rev-parse', `${ref}^{commit}`).trim();

const KEEP = /(\.(html|css|js|mjs|svg|vtt|md|txt|json|xml|webmanifest)|^LICENSE)$/;
const SKIP = /^(\.[^/]+|node_modules|dist|_reference|assets\/fonts)\/|^package-lock\.json$/;

const files = git('ls-tree', '-r', '--name-only', '-z', commit)
  .split('\0')
  .filter((f) => f && KEEP.test(f) && !SKIP.test(f));

rmSync(to, { recursive: true, force: true });
for (const file of files) {
  mkdirSync(dirname(join(to, file)), { recursive: true });
  writeFileSync(join(to, file), git('show', `${commit}:${file}`));
}
writeFileSync(
  join(to, 'SOURCE.json'),
  JSON.stringify(
    {
      repo: 'gracesoft-facade-static',
      ref,
      commit,
      synced: new Date().toISOString().slice(0, 10),
    },
    null,
    2,
  ) + '\n',
);
console.log(
  `sync-static: ${ref} (${commit.slice(0, 7)}), ${files.length} files → vendor/facade-static`,
);
