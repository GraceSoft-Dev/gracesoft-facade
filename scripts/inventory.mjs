// V2-M0 API inventory: lists every public v1 name so scripts/migration-map.json can be checked
// for completeness. Run against the v1 source (it reads src/, bin/ and adapters/):
//
//   node scripts/inventory.mjs [--out _internal-docs/api-v1.json]
//
// Categories: tokens (:root custom properties), componentTokens (--gs-* set inside components),
// classes (gs-*), attributes (data-gs-*), jsExports, events, storageKeys, cli, blade.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const files = (dir, ext) =>
  readdirSync(join(root, dir), { recursive: true })
    .map(String)
    .filter((f) => f.endsWith(ext))
    .map((f) => join(dir, f).replaceAll('\\', '/'));
const uniq = (xs) => [...new Set(xs)].sort();

export function inventory() {
  const css = files('src/components', '.css').map(read).join('\n');
  const ts = files('src/js', '.ts').map(read).join('\n');
  const blade = files('adapters/blade/resources/views', '.php').map(read).join('\n');

  const tokensCss = read('src/tokens/tokens.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const tokens = uniq([...tokensCss.matchAll(/(--gs-[\w-]+)\s*:/g)].map((m) => m[1]));
  const componentTokens = uniq(
    [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--gs-[\w-]+)\s*:/g)]
      .map((m) => m[1])
      .filter((t) => !tokens.includes(t)),
  );
  const classes = uniq([...css.matchAll(/\.(gs-[a-z0-9_-]+)/g)].map((m) => m[1]));
  const attributes = uniq(
    [...(css + ts + blade).matchAll(/(data-gs-[a-z-]+)/g)]
      .map((m) => m[1])
      .filter((a) => !a.endsWith('-')),
  );

  const index = read('src/js/index.ts');
  const jsExports = uniq(
    [...index.matchAll(/export\s*\{([^}]+)\}/g)]
      .flatMap((m) => m[1].split(','))
      .map((s) => s.trim().replace(/^type\s+/, ''))
      .filter(Boolean)
      .concat([...index.matchAll(/export function (\w+)/g)].map((m) => m[1])),
  );
  const server = read('src/js/server.ts');
  const serverExports = uniq(
    [...server.matchAll(/export (?:async )?(?:function|const|type|interface) (\w+)/g)].map(
      (m) => m[1],
    ),
  );

  const events = uniq([...ts.matchAll(/['"](gs:[a-z-]+)['"]/g)].map((m) => m[1]));
  const storageKeys = uniq([
    ...[...ts.matchAll(/STORAGE_KEY\s*=\s*'([^']+)'/g)].map((m) => `localStorage:${m[1]}`),
    ...[...ts.matchAll(/PREFIX\s*=\s*'([^']+)'/g)].map((m) => `sessionStorage:${m[1]}*`),
  ]);
  const cli = uniq([...read('bin/facade.mjs').matchAll(/command === '(\w+)'/g)].map((m) => m[1]));
  const bladeComponents = uniq(
    files('adapters/blade/resources/views/components', '.blade.php').map(
      (f) => `x-gs::${f.split('/').pop().replace('.blade.php', '')}`,
    ),
  );

  return {
    version: JSON.parse(read('package.json')).version,
    tokens,
    componentTokens,
    classes,
    attributes,
    jsExports,
    serverExports,
    events,
    storageKeys,
    cli,
    blade: bladeComponents,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outArg = process.argv.indexOf('--out');
  const out = resolve(root, outArg > -1 ? process.argv[outArg + 1] : '_internal-docs/api-v1.json');
  const inv = inventory();
  writeFileSync(out, JSON.stringify(inv, null, 2) + '\n');
  const counts = Object.entries(inv)
    .filter(([, v]) => Array.isArray(v))
    .map(([k, v]) => `${k} ${v.length}`)
    .join(' · ');
  console.log(`inventory: ${counts} → ${out}`);
}
