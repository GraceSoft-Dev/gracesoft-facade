// `facade icons`: get Lucide and Phosphor icons into a product.
//
//   facade icons --out public/icons                 copy every sprite (all sets, all icons)
//   facade icons --out public/icons --scan resources,src
//                                                   only the icons your templates reference
//   facade icons --out public/icons --only lucide:house,ph-bold:gear
//   facade icons --search arrow                     find icon names
//   facade icons --list ph-fill                     list a set
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSprite, iconSets, listIcons, parseIconName, scanIconNames } from './icons-lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const TEXT = new Set([
  '.html',
  '.php',
  '.js',
  '.mjs',
  '.ts',
  '.tsx',
  '.jsx',
  '.svelte',
  '.vue',
  '.astro',
  '.md',
  '.mdx',
  '.twig',
  '.erb',
  '.json',
]);
const SKIP = new Set([
  'node_modules',
  'vendor',
  '.git',
  'dist',
  'build',
  '.svelte-kit',
  '.astro',
  'storage',
]);

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const m = argv[i].match(/^--([\w-]+)(?:=(.*))?$/);
    if (!m) continue;
    const next = argv[i + 1];
    opts[m[1]] = m[2] ?? (next && !next.startsWith('--') ? argv[++i] : true);
  }
  return opts;
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) yield* walk(path);
    else if (TEXT.has(extname(name)) && st.size < 2_000_000) yield path;
  }
}

/** Every valid `set:icon` reference found under the given folders. */
export function scanFolders(folders) {
  const found = new Set();
  for (const folder of folders) {
    const dir = resolve(folder);
    const files = statSync(dir).isDirectory() ? walk(dir) : [dir];
    for (const file of files)
      for (const n of scanIconNames(readFileSync(file, 'utf8'))) found.add(n);
  }
  const known = new Map(Object.keys(iconSets()).map((s) => [s, new Set(listIcons(s))]));
  const valid = [...found].filter((n) => {
    const { set, icon } = parseIconName(n);
    return known.get(set)?.has(icon);
  });
  return { valid: valid.sort(), unknown: [...found].filter((n) => !valid.includes(n)).sort() };
}

export function writeSprites(out, names) {
  mkdirSync(out, { recursive: true });
  const bySet = {};
  for (const n of names) {
    const { set, icon } = parseIconName(n);
    (bySet[set] ??= []).push(icon);
  }
  for (const [set, icons] of Object.entries(bySet)) {
    writeFileSync(join(out, `${set}.svg`), buildSprite(set, [...new Set(icons)].sort()));
  }
  return bySet;
}

function copyLicences(out) {
  const dist = resolve(here, '../dist/icons');
  for (const f of ['LICENSE-lucide.txt', 'LICENSE-phosphor.txt'])
    if (existsSync(join(dist, f))) copyFileSync(join(dist, f), join(out, f));
}

export async function main(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  const sets = iconSets();
  try {
    if (opts.search) {
      const q = String(opts.search).toLowerCase();
      for (const set of Object.keys(sets)) {
        const hits = listIcons(set).filter((n) => n.includes(q));
        if (hits.length)
          console.log(`${set} (${hits.length}): ${hits.map((h) => `${set}:${h}`).join('  ')}`);
      }
      return;
    }
    if (opts.list) {
      const set = opts.list === true ? 'lucide' : String(opts.list);
      console.log(
        listIcons(set)
          .map((n) => `${set}:${n}`)
          .join('\n'),
      );
      return;
    }

    const out = resolve(opts.out === true || !opts.out ? 'public/icons' : String(opts.out));
    mkdirSync(out, { recursive: true });

    if (opts.only || opts.scan) {
      let names = [];
      if (opts.only)
        names.push(
          ...String(opts.only)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        );
      if (opts.scan) {
        const { valid, unknown } = scanFolders(String(opts.scan).split(','));
        names.push(...valid);
        for (const u of unknown) console.warn(`warning: unknown icon ${u}`);
      }
      names.forEach((n) => parseIconName(n));
      const bySet = writeSprites(out, names);
      copyLicences(out);
      const total = Object.values(bySet).reduce((a, b) => a + b.length, 0);
      console.log(
        `facade icons: ${total} icon(s) in ${Object.keys(bySet).length} sprite(s) → ${out}`,
      );
      return;
    }

    // Default: the full prebuilt sprites.
    const dist = resolve(here, '../dist/icons');
    const only = opts.sets ? String(opts.sets).split(',') : Object.keys(sets);
    for (const set of only) {
      const src = join(dist, `${set}.svg`);
      if (existsSync(src)) copyFileSync(src, join(out, `${set}.svg`));
      else writeFileSync(join(out, `${set}.svg`), buildSprite(set));
    }
    copyLicences(out);
    console.log(`facade icons: ${only.length} full sprite(s) → ${out}`);
  } catch (err) {
    console.error(`facade icons: ${err.message}`);
    process.exitCode = 1;
  }
}
