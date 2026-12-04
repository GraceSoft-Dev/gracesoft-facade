// Post-build metadata:
// - minifies facade.js and theme-init.js
// - theme-init.json: the inline head script, its SHA-256 CSP hash and a ready-to-use CSP source
// - verifies that every path in package.json "exports" exists
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { minify } from 'oxc-minify';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = (p) => resolve(root, 'dist', p);

// Vite does not minify ES library output; minify the browser bundles here.
for (const [file, sourceType] of [
  ['facade.js', 'module'],
  ['stages.js', 'module'],
  ['theme-init.js', 'script'],
]) {
  const { code, errors } = await minify(file, readFileSync(dist(file), 'utf8'), {
    sourceType,
    compress: { target: 'es2020' },
  });
  if (errors.length) throw new Error(`${file}: ${errors.map((e) => e.message).join(', ')}`);
  writeFileSync(dist(file), code);
}

// The inline script must be byte-identical to what gets hashed, so strip the trailing newline.
const script = readFileSync(dist('theme-init.js'), 'utf8').trim();
writeFileSync(dist('theme-init.js'), script);
const sha256 = createHash('sha256').update(script, 'utf8').digest('base64');
writeFileSync(
  dist('theme-init.json'),
  JSON.stringify({ script, sha256, csp: `'sha256-${sha256}'` }, null, 2) + '\n',
);

// components.json: the data-component names the runtime registers (read by `facade check`).
const registry = readFileSync(resolve(root, 'src/js/core/registry.ts'), 'utf8');
const components = [...registry.matchAll(/^\s+'?([a-z-]+)'?: \(\) => import\(/gm)].map((m) => m[1]);
if (components.length < 10) throw new Error('components.json: registry loaders not found');
writeFileSync(dist('components.json'), JSON.stringify(components.sort(), null, 2) + '\n');

const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const missing = Object.values(pkg.exports)
  .flatMap((p) => (typeof p === 'string' ? [p] : Object.values(p)))
  .filter((p) => !p.includes('*'))
  .filter((p) => !existsSync(resolve(root, p)));
if (missing.length) {
  console.error('Missing export targets:', missing);
  process.exit(1);
}
console.log(`theme-init.js sha256-${sha256}`);
