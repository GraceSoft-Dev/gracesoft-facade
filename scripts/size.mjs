// Records dist bundle sizes and fails on unexpected growth (checklist §10).
//   node scripts/size.mjs            # compare against size-baseline.json (fails if > 10% growth)
//   node scripts/size.mjs --update   # record the current sizes as the new baseline
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const baselinePath = join(root, 'size-baseline.json');
const FILES = [
  'tokens.css',
  'fonts.css',
  'components.css',
  'facade.css',
  'tailwind-theme.css',
  'facade.js',
  'theme-init.js',
  'server.js',
  // 2.x component chunks (V2-M6): each loads only when a page uses the component.
  ...readdirSync(join(root, 'dist/components'))
    .filter((f) => f.endsWith('.js'))
    .sort()
    .map((f) => `components/${f}`),
];
/** Hard ceiling per lazy component chunk (gzip), on top of the growth check. */
const CHUNK_LIMIT = 5 * 1024;
const TOLERANCE = 0.1;

const current = Object.fromEntries(
  FILES.map((f) => {
    const buf = readFileSync(join(root, 'dist', f));
    return [f, { raw: buf.length, gzip: gzipSync(buf, { level: 9 }).length }];
  }),
);

const kb = (n) => `${(n / 1024).toFixed(1)} KiB`;
console.log('file'.padEnd(32), 'raw'.padStart(10), 'gzip'.padStart(10));
for (const [f, s] of Object.entries(current))
  console.log(f.padEnd(32), kb(s.raw).padStart(10), kb(s.gzip).padStart(10));

const heavy = Object.entries(current).filter(
  ([f, s]) => f.startsWith('components/') && s.gzip > CHUNK_LIMIT,
);
if (heavy.length) {
  for (const [f, s] of heavy) console.error(`${f}: ${kb(s.gzip)} gzip > ${kb(CHUNK_LIMIT)} limit`);
  process.exit(1);
}

if (process.argv.includes('--update') || !existsSync(baselinePath)) {
  writeFileSync(baselinePath, JSON.stringify(current, null, 2) + '\n');
  console.log('\nsize-baseline.json updated.');
} else {
  const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
  const grown = Object.entries(current).filter(
    ([f, s]) => baseline[f] && s.gzip > baseline[f].gzip * (1 + TOLERANCE),
  );
  if (grown.length) {
    for (const [f, s] of grown)
      console.error(`${f}: ${kb(baseline[f].gzip)} → ${kb(s.gzip)} gzip (> ${TOLERANCE * 100}%)`);
    console.error('\nUnexpected bundle growth. If intended, run `pnpm size --update` and commit.');
    process.exit(1);
  }
  console.log(`\nWithin ${TOLERANCE * 100}% of size-baseline.json.`);
}
