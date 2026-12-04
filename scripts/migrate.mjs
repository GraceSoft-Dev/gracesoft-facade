// `facade migrate [--dry-run] <files or folders…>` (V2-M10): moves a product from Facade 1.x
// names to 2.x using scripts/migration-map.json.
//
//   - Rewrites 1.x tokens to their 2.x names (`--gs-brand` → `--gs-color-purple-600`,
//     `--gs-space-4` → `--gs-space-s`, …) in HTML, Blade, Astro, Svelte, Vue, JS/TS and CSS.
//   - Reports what it can't rewrite safely: 1.x tokens with no 2.x equivalent (they keep working
//     through compat aliases) and gs-* classes that have a 2.x pattern (they keep working too).
//   - Idempotent: a second run changes nothing. `--dry-run` prints the changes, writes nothing.
//
// Classes, attributes, events, storage keys, imports and Blade tags need no rewrite: every 1.x
// name still works for the whole 2.x line (V2-D4).
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const map = JSON.parse(readFileSync(resolve(here, 'migration-map.json'), 'utf8'));

const EXTENSIONS = new Set([
  '.html',
  '.htm',
  '.php',
  '.astro',
  '.svelte',
  '.vue',
  '.js',
  '.mjs',
  '.jsx',
  '.ts',
  '.tsx',
  '.css',
  '.scss',
]);
const SKIP = new Set(['node_modules', 'dist', 'vendor', '.git', 'build', '.svelte-kit', '.astro']);

const TOKEN = /--gs-[a-z0-9]+(?:-[a-z0-9]+)*/g;
const CLASS_ATTR = /\bclass(?:Name)?\s*=\s*(["'`])([^"'`]*)\1/g;

/** 1.x token → 2.x token, only where the name changes. */
const renames = new Map(
  Object.entries(map.tokens)
    .filter(([from, row]) => row.to && row.to !== from)
    .map(([from, row]) => [from, row.to]),
);
const unmapped = new Map(
  Object.entries(map.tokens)
    .filter(([, row]) => !row.to)
    .map(([from, row]) => [from, row.note]),
);
const classHints = new Map(
  Object.entries(map.classes)
    .filter(([, row]) => row.v2)
    .map(([name, row]) => [name, row.v2]),
);

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/**
 * Migrate one file's text.
 * @returns {{ text: string, changes: {line: number, from: string, to: string}[],
 *            notes: {line: number, message: string}[] }}
 */
export function migrateSource(text) {
  const changes = [];
  const notes = [];
  const out = text.replace(TOKEN, (name, index) => {
    const to = renames.get(name);
    if (to) {
      changes.push({ line: lineOf(text, index), from: name, to });
      return to;
    }
    if (unmapped.has(name))
      notes.push({
        line: lineOf(text, index),
        message: `${name} has no 2.x token (${unmapped.get(name)}); it still works through the 1.x aliases`,
      });
    return name;
  });

  const hinted = new Set();
  for (const m of text.matchAll(CLASS_ATTR))
    for (const cls of m[2].split(/\s+/)) {
      const hint = classHints.get(cls);
      if (!hint || hinted.has(cls)) continue;
      hinted.add(cls);
      notes.push({ line: lineOf(text, m.index), message: `.${cls} still works; 2.x: ${hint}` });
    }
  return { text: out, changes, notes };
}

function* walk(path) {
  const stat = statSync(path);
  if (stat.isFile()) {
    if (EXTENSIONS.has(extname(path))) yield path;
    return;
  }
  for (const entry of readdirSync(path)) {
    if (SKIP.has(entry) || entry.startsWith('.')) continue;
    yield* walk(join(path, entry));
  }
}

export function main(args = []) {
  const dryRun = args.includes('--dry-run');
  const quiet = args.includes('--quiet');
  const targets = args.filter((a) => !a.startsWith('--'));
  if (!targets.length) {
    console.error('Usage: facade migrate [--dry-run] [--quiet] <files or folders…>');
    return 2;
  }

  let files = 0;
  let total = 0;
  for (const file of targets.flatMap((t) => [...walk(resolve(t))])) {
    const before = readFileSync(file, 'utf8');
    const { text, changes, notes } = migrateSource(before);
    const name = relative(process.cwd(), file) || file;
    if (changes.length) {
      files++;
      total += changes.length;
      if (!dryRun) writeFileSync(file, text);
      for (const c of changes) console.log(`${name}:${c.line}  ${c.from} → ${c.to}`);
    }
    if (!quiet) for (const n of notes) console.log(`${name}:${n.line}  note: ${n.message}`);
  }
  console.log(
    `\n${dryRun ? 'Would rewrite' : 'Rewrote'} ${total} token reference${total === 1 ? '' : 's'} in ${files} file${files === 1 ? '' : 's'}.`,
  );
  return 0;
}
