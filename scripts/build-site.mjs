// Builds a static, deployable copy of the playground (and the brand page, when present) into site/.
// Run after `pnpm build`. Pages get theme-init inlined plus a <meta> CSP that allows exactly its
// published hash, so they stay strict on any static host (GitHub Pages, S3, Cloudflare Pages).
//
//   BASE=/facade/ node scripts/build-site.mjs     # when served from a sub-path
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'site');
const base = (process.env.BASE ?? '/').replace(/\/?$/, '/');
const themeInit = JSON.parse(readFileSync(join(root, 'dist/theme-init.json'), 'utf8'));

// Make sure generated playground pages and assets are current.
await import('./playground-assets.mjs');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'dist'), join(out, 'dist'), {
  recursive: true,
  filter: (p) => !p.includes(`${join('dist', 'types')}`),
});
cpSync(join(root, 'playground'), join(out, 'playground'), {
  recursive: true,
  filter: (p) => !p.includes(`${join('playground', 'src')}`) && !p.endsWith('pages.json'),
});
// The 2.x pages (playground/v2/) load static's vendored assets and navigation config.
cpSync(join(root, 'vendor/facade-static'), join(out, 'vendor/facade-static'), {
  recursive: true,
  filter: (p) => !/facade-static\/(?:_internal-docs|docs|tools|partials|_snippets)(?:\/|$)/.test(p),
});
if (existsSync(join(root, 'site-src/brand'))) {
  cpSync(join(root, 'site-src/brand'), join(out, 'brand'), { recursive: true });
}

const csp = [
  "default-src 'self'",
  `script-src 'self' ${themeInit.csp}`,
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
].join('; ');

const rebase = (s) =>
  s.replace(/(["'(]|, )\/(dist|playground|brand|vendor)\//g, (_m, q, dir) => `${q}${base}${dir}/`);

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (['.html', '.js', '.css', '.webmanifest'].includes(extname(path))) rewrite(path);
  }
}

function rewrite(path) {
  let text = readFileSync(path, 'utf8');
  if (path.endsWith('.html')) {
    text = text
      .replace('<!-- prettier-ignore -->\n', '')
      .replace(/\s*<script nonce="__NONCE__">__THEME_INIT__<\/script>/, '')
      .replace(
        /<meta charset="utf-8"\s*\/?>/i,
        () =>
          `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />\n    <script>${themeInit.script}</script>`,
      );
  }
  if (!relative(out, path).startsWith('dist')) text = rebase(text);
  writeFileSync(path, text);
}

walk(out);
writeFileSync(
  join(out, 'index.html'),
  `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${base}playground/"><title>Facade</title><a href="${base}playground/">Facade playground</a>\n`,
);
console.log(`site/ built for base ${base}`);
