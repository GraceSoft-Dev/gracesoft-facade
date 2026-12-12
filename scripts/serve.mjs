// Zero-dependency static server for the playground.
// Serves the repo root under a strict CSP (default-src 'self'), mirroring how a real product
// inlines theme-init.js:
//   - `__THEME_INIT__` in HTML is replaced with the built dist/theme-init.js
//   - `__NONCE__` is replaced with a per-request nonce allowed by script-src
//   - `?csp=hash` switches to a hash-based CSP using dist/theme-init.json (nonce attributes removed)
//
//   node scripts/serve.mjs [--port 4321]
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const portArg = process.argv.indexOf('--port');
// --plain: serve files untouched (no CSP header, no placeholder injection), e.g. to check site/.
const plain = process.argv.includes('--plain');
const port = Number(portArg > -1 ? process.argv[portArg + 1] : process.env.PORT || 4321);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const csp = (scriptSource) =>
  [
    "default-src 'self'",
    `script-src 'self' ${scriptSource}`,
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join('; ');

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let path = normalize(join(root, decodeURIComponent(url.pathname)));
  if (!path.startsWith(root)) {
    res.writeHead(403).end();
    return;
  }
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
  if (!existsSync(path)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
    return;
  }

  const type = types[extname(path)] ?? 'application/octet-stream';
  const headers = {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };

  if (type.startsWith('text/html') && !plain) {
    const meta = join(root, 'dist/theme-init.json');
    const themeInit = existsSync(meta) ? JSON.parse(readFileSync(meta, 'utf8')) : null;
    let html = readFileSync(path, 'utf8').replaceAll('__THEME_INIT__', themeInit?.script ?? '');
    let source;
    if (url.searchParams.get('csp') === 'hash') {
      html = html.replaceAll(' nonce="__NONCE__"', '');
      source = themeInit?.csp ?? '';
    } else {
      const nonce = randomBytes(16).toString('base64');
      html = html.replaceAll('__NONCE__', nonce);
      source = `'nonce-${nonce}'`;
    }
    res.writeHead(200, { ...headers, 'Content-Security-Policy': csp(source) }).end(html);
    return;
  }
  res.writeHead(200, headers).end(readFileSync(path));
}).listen(port, () => {
  console.log(`Facade playground: http://localhost:${port}/playground/`);
});
