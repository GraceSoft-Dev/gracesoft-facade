// V2-M9: builds the 2.x playground (playground/v2/) from gracesoft-facade-static's page set in
// vendor/facade-static/, so every static page runs on Facade's dist/ under the playground CSP.
//
//   - head: static's SEO block, favicon and scripts are replaced by Facade's (theme-init inline
//     with the per-request nonce, dist/facade.css + utilities.css, dist/facade.js, v2.js)
//   - links: static's relative paths become /playground/v2/… (pages) or
//     /vendor/facade-static/… (assets)
//   - CSP: inline <style> blocks and style="" attributes are dropped (style-src 'self')
//   - <html data-gs-icons="/dist/icons/">: data-icon hosts render from Facade's sprites
//   - <html data-gs-no-auto-init>: playground/v2.js registers static's menu configs first
//
// Run by scripts/playground-assets.mjs; output is generated (gitignored).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const vendor = join(root, 'vendor/facade-static');
const out = join(root, 'playground/v2');

const SECTIONS = ['elements', 'components', 'layout', 'templates'];

/** Page paths relative to the static root, e.g. "components/tabs.html". */
export function staticPages() {
  return [
    'index.html',
    ...SECTIONS.flatMap((dir) =>
      readdirSync(join(vendor, dir))
        .filter((f) => f.endsWith('.html'))
        .sort()
        .map((f) => `${dir}/${f}`),
    ),
  ];
}

/** URL of a static page in the V2 playground. */
export const v2Url = (page) =>
  `/playground/v2/${page}`.replace(/index\.html$/, '').replace(/\/$/, '/');

const ABSOLUTE = /^(?:[a-z][a-z\d+\-.]*:|\/\/|\/|#|\?|data:)/i;

/** Resolve a static-relative URL from `page` to its served location. */
function rebase(url, page) {
  if (!url || ABSOLUTE.test(url)) return url;
  const [path, hash = ''] = url.split('#');
  const resolved = posix.normalize(posix.join(posix.dirname(page), path));
  const suffix = hash ? `#${hash}` : '';
  if (resolved.endsWith('.html') || resolved.endsWith('/'))
    return `${v2Url(resolved)}${suffix}`.replace(/\/index\.html/, '/');
  // Binary assets aren't in the text snapshot; Facade's brand set has the same two images.
  const brand = { 'assets/og.png': 'og.png', 'assets/logo-s.png': 'logo-s.png' }[resolved];
  if (brand) return `/playground/assets/brand/${brand}${suffix}`;
  // The <link rel> demos (preload, modulepreload, print) name static's entry points: Facade's.
  const entry = { 'styles/main.css': 'facade.css', 'scripts/main.js': 'facade.js' }[resolved];
  if (entry) return `/dist/${entry}${suffix}`;
  // Static's other binaries (audio, video, AVIF/WebP, the deliberately broken image) aren't
  // vendored either: null tells the caller to blank a loading attribute so nothing 404s.
  if (!existsSync(join(vendor, resolved))) return null;
  return `/vendor/facade-static/${resolved}${suffix}`;
}

/** Static demo imports → Facade's component chunks (export names Facade renamed, mapped back). */
const RENAMED = { toast: { toast: 'showToast' } };

function rewriteImports(code) {
  return code.replace(
    /import\s*\{([^}]*)\}\s*from\s*["'](?:\.\.\/)+scripts\/components\/([\w-]+)\.js["']/g,
    (_m, names, mod) => {
      const map = RENAMED[mod] ?? {};
      const specs = names
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean)
        .map((n) => (map[n] ? `${map[n]} as ${n}` : n));
      return `import { ${specs.join(', ')} } from '/dist/components/${mod}.js'`;
    },
  );
}

/**
 * Port one static page. Returns the page and the same-origin scripts it now loads (paths
 * relative to playground/v2/): inline demo modules and inline event handlers move out, because
 * the playground CSP has no 'unsafe-inline'.
 */
export function portPage(html, page) {
  let doc = html.replace(/\r\n/g, '\n');
  const files = [];
  const base = page.replace(/\.html$/, '');
  // Head: drop static's SEO block, favicon, theme-init and entry points.
  doc = doc
    .replace(/\s*<!-- seo:start[\s\S]*?<!-- seo:end -->/, '')
    .replace(/\s*<link rel="icon"[^>]*>/g, '')
    .replace(/\s*<script src="[^"]*theme-init\.js"><\/script>/, '')
    .replace(/\s*<link rel="stylesheet" href="[^"]*main\.css"\s*\/?>/, '')
    .replace(/\s*<script type="module" src="[^"]*main\.js"><\/script>/, '');
  doc = doc.replace(
    /<\/title>/,
    `</title>
    <meta name="description" content="Facade 2.x playground: ${page} from gracesoft-facade-static, on @gracesoft-dev/facade.">
    <script nonce="__NONCE__">__THEME_INIT__</script>
    <link rel="stylesheet" href="/dist/facade.css">
    <link rel="stylesheet" href="/dist/utilities.css">
    <script type="module" src="/dist/facade.js"></script>
    <script type="module" src="/playground/v2.js"></script>`,
  );
  // v2.js registers static's menu configs, then starts Facade itself.
  doc = doc.replace(
    /<html\b([^>]*)>/,
    '<html$1 data-gs-icons="/dist/icons/" data-gs-no-auto-init>',
  );
  // CSP: an inline import map would need the nonce; static's maps nothing the demos use.
  doc = doc.replace(
    /<script type="importmap">[\s\S]*?<\/script>/g,
    '<!-- import map dropped by the 2.x playground port (CSP) -->',
  );
  // CSP: inline demo modules become files (imports point at Facade's chunks).
  doc = doc.replace(/<script type="module">([\s\S]*?)<\/script>/g, (_m, code) => {
    const path = `${base}.demo-${files.length + 1}.js`;
    files.push({ path, text: `${rewriteImports(code.replace(/^\n|\s+$/g, ''))}\n` });
    return `<script type="module" src="/playground/v2/${path}"></script>`;
  });
  // CSP: inline handlers (oninput="…") become listeners in one more file.
  const handlers = [];
  doc = doc.replace(/\s+on([a-z]+)="([^"]*)"/g, (_m, event, code) => {
    handlers.push(
      `document.querySelector('[data-v2-on="${handlers.length + 1}"]').addEventListener('${event}', () => {\n  ${code.replace(/&quot;/g, '"').replace(/&amp;/g, '&')};\n});`,
    );
    return ` data-v2-on="${handlers.length}"`;
  });
  if (handlers.length) {
    const path = `${base}.handlers.js`;
    files.push({ path, text: `${handlers.join('\n')}\n` });
    doc = doc.replace(
      /<\/body>/,
      `    <script type="module" src="/playground/v2/${path}"></script>\n</body>`,
    );
  }
  // CSP (object-src 'none'): <object> shows its fallback; <embed> has none, so it says why.
  doc = doc
    .replace(/<object\b[^>]*>\s*([\s\S]*?)\s*<\/object>/g, '$1')
    .replace(
      /<embed\b[^>]*>/g,
      "<p><code>&lt;embed&gt;</code> is blocked by the playground CSP (<code>object-src 'none'</code>).</p>",
    );
  // Reflow: bare demo tables get static's own scroll region (as sortable-table.html does).
  let tables = 0;
  doc = doc.replace(
    /((?:data-table-(?:scroll|responsive)|class="table-scroll")[^>]*>\s*)?(<table\b[\s\S]*?<\/table>)/g,
    (m, wrapped, table) => {
      if (wrapped) return m;
      const id = /<caption\b[^>]*\bid="([^"]+)"/.exec(table)?.[1];
      const caption = /<caption\b[^>]*>([\s\S]*?)<\/caption>/.exec(table)?.[1];
      let label = 'aria-label="Table"';
      if (id) label = `aria-labelledby="${id}"`;
      else if (caption) {
        const capId = `${base.replace(/\W/g, '-')}-table-${++tables}`;
        table = table.replace(/<caption\b/, `<caption id="${capId}"`);
        label = `aria-labelledby="${capId}"`;
      }
      return `<div role="region" ${label} tabindex="0" data-table-scroll>${table}</div>`;
    },
  );
  // Code samples scroll sideways on their own: keyboard users need to reach them (axe).
  doc = doc.replace(/<pre(?![^>]*\btabindex)/g, '<pre tabindex="0"');
  // CSP: no inline styles.
  doc = doc.replace(/\s*<style\b[^>]*>[\s\S]*?<\/style>/g, '').replace(/\s+style="[^"]*"/g, '');
  // URLs.
  doc = doc.replace(/\b(href|src|poster|action)="([^"]*)"/g, (_m, attr, url) => {
    const rebased = rebase(url, page);
    if (rebased !== null) return `${attr}="${rebased}"`;
    // A link to a missing file only fails when followed; a src would load (and 404) now, and
    // even src="" resolves to the page, so the URL moves to an inert data attribute.
    return attr === 'href'
      ? `${attr}="/vendor/facade-static/${url.replace(/^(?:\.\.\/)+/, '')}"`
      : `data-v2-missing-${attr}="${url}"`;
  });
  doc = doc.replace(/\bsrcset="([^"]*)"/g, (_m, set) => {
    const rebased = set
      .split(',')
      .map((part) => {
        const [url, ...rest] = part.trim().split(/\s+/);
        const url2 = rebase(url, page);
        return url2 === null ? '' : [url2, ...rest].join(' ');
      })
      .filter(Boolean)
      .join(', ');
    return `srcset="${rebased}"`;
  });
  doc = doc.replace(
    /<title>([^<]*)— GraceSoft Facade Static<\/title>/,
    '<title>$1— Facade 2.x playground</title>',
  );
  return { html: doc, files };
}

export function port() {
  const pages = staticPages();
  for (const page of pages) {
    const { html, files } = portPage(readFileSync(join(vendor, page), 'utf8'), page);
    for (const f of [{ path: page, text: html }, ...files]) {
      const file = join(out, f.path);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, f.text);
    }
  }
  return pages.map(v2Url);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(`port-playground: ${port().length} pages → playground/v2/`);
}
