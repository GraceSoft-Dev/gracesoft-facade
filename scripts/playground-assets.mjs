// Builds the playground before serving (output is gitignored):
//  1. favicons + brand copies, generated with the real `facade brand` command
//  2. pages from playground/src: a kitchen sink (index.html, every section) and one page per
//     component (components/<slug>.html), all sharing playground/src/layout.html
//  3. the simulated sites, Theming and Brand (scripts/playground-showcase.mjs)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { themeToggleHTML } from '../dist/server.js';
import { generateBrand } from './brand.mjs';
import { backLink, buildShowcase } from './playground-showcase.mjs';
import { port as portV2 } from './port-playground.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pg = (...p) => join(root, 'playground', ...p);

await generateBrand({
  brand: join(root, 'brand'),
  out: pg('assets'),
  base: '/playground/assets/',
  name: 'GraceSoft Facade',
  shortName: 'Facade',
  log: () => {},
});

export const SECTION_ORDER = [
  'typography',
  'buttons',
  'forms',
  'cards',
  'badges',
  'alerts',
  'dialog',
  'table',
  'empty',
  'pricing',
  'icons',
  'navigation',
  'accordion',
  'wayfinding',
  'overlays',
  'groups',
  'progress',
  'kanban',
  'paper',
  'reading',
];

const layout = readFileSync(pg('src/layout.html'), 'utf8');
const sections = SECTION_ORDER.map((slug) => {
  const html = readFileSync(pg('src/sections', `${slug}.html`), 'utf8');
  const title = html.match(/<!--\s*title:\s*(.+?)\s*-->/)?.[1] ?? slug;
  return { slug, title, body: html.replace(/<!--\s*title:.*?-->\s*/, '') };
});

const NAV = [
  ['Kitchen sink', '/playground/'],
  ['Components', '/playground/components/'],
  ['Icons', '/playground/icons.html'],
  ['Theming', '/playground/theme.html'],
  ['Brand', '/playground/brand.html'],
];

function page({ title, content, path, back = '' }) {
  const nav = NAV.map(
    ([label, href]) =>
      `<li><a class="gs-nav__link" href="${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a></li>`,
  ).join('\n            ');
  return layout
    .replaceAll('{{title}}', title)
    .replace('{{nav}}', nav)
    .replace('{{back}}', back)
    .replace('{{content}}', content)
    .replaceAll('{{themeToggle}}', themeToggleHTML());
}

const fill = (s) =>
  s.body
    .replace(/\{\{> ([\w-]+)\}\}/g, (_m, name) =>
      readFileSync(pg('src/showcase/blocks', `${name}.html`), 'utf8'),
    )
    .replaceAll('{{themeToggle}}', themeToggleHTML());

// Kitchen sink
const toc = `<nav class="pg-toc" aria-label="Sections"><ul>${sections
  .map((s) => `<li><a href="#${s.slug}">${s.title}</a></li>`)
  .join('')}</ul></nav>`;
const all = sections
  .map(
    (s) =>
      `<section class="pg-section" id="${s.slug}" aria-labelledby="${s.slug}-title">\n<h2 class="pg-section__title" id="${s.slug}-title">${s.title}</h2>\n${fill(s)}</section>`,
  )
  .join('\n');
writeFileSync(
  pg('index.html'),
  page({ title: 'Kitchen sink', content: toc + all, path: '/playground/' }),
);

// Per-component pages + index
mkdirSync(pg('components'), { recursive: true });
for (const s of sections) {
  writeFileSync(
    pg('components', `${s.slug}.html`),
    page({
      title: s.title,
      content: `<h2 class="gs-sr-only">Examples</h2><div class="pg-page">${fill(s)}</div>`,
      path: `/playground/components/${s.slug}.html`,
      back: backLink('/playground/components/', 'components'),
    }),
  );
}
writeFileSync(
  pg('components', 'index.html'),
  page({
    title: 'Components',
    content: `<ul class="pg-index">${sections
      .map((s) => `<li><a href="/playground/components/${s.slug}.html">${s.title}</a></li>`)
      .join('')}</ul>`,
    path: '/playground/components/',
  }),
);

// Icon browser: search every Lucide/Phosphor icon and copy its snippet (playground/icons.js).
writeFileSync(
  pg('icons.html'),
  page({
    title: 'Icons',
    path: '/playground/icons.html',
    content: `<p class="pg-lead">Every Lucide and Phosphor icon that ships with Facade. Click an icon to copy its snippet.</p>
<form class="pg-icon-controls" role="search" data-pg-icon-form>
  <div class="gs-field">
    <label class="gs-label" for="pg-icon-q">Search</label>
    <input class="gs-input" id="pg-icon-q" type="search" placeholder="house, arrow, user…" autocomplete="off" data-pg-icon-q />
  </div>
  <div class="gs-field">
    <label class="gs-label" for="pg-icon-set">Set</label>
    <select class="gs-select" id="pg-icon-set" data-pg-icon-set>
      <option value="lucide">Lucide</option>
      <option value="ph">Phosphor (regular)</option>
      <option value="ph-thin">Phosphor thin</option>
      <option value="ph-light">Phosphor light</option>
      <option value="ph-bold">Phosphor bold</option>
      <option value="ph-fill">Phosphor fill</option>
      <option value="ph-duotone">Phosphor duotone</option>
    </select>
  </div>
  <div class="gs-field">
    <label class="gs-label" for="pg-icon-format">Copy as</label>
    <select class="gs-select" id="pg-icon-format" data-pg-icon-format>
      <option value="html">HTML (data-gs-icon)</option>
      <option value="blade">Blade (&lt;x-gs::icon&gt;)</option>
      <option value="name">Name only</option>
      <option value="node">Node (icon())</option>
    </select>
  </div>
</form>
<p class="gs-meta" aria-live="polite" data-pg-icon-count></p>
<ul class="pg-icon-grid" data-pg-icon-grid></ul>
<div class="pg-row"><button type="button" class="gs-btn gs-btn--secondary" data-pg-icon-more hidden>Show more</button></div>
<script type="module" src="/playground/icons.js"></script>`,
  }),
);

// Placeholder Lighthouse report pages (linked from the footer). Replace with real reports by
// saving Lighthouse HTML output to playground/reports/lighthouse-{mobile,desktop}.html.
mkdirSync(pg('reports'), { recursive: true });
for (const [form, flag] of [
  ['mobile', ''],
  ['desktop', ' --preset=desktop'],
]) {
  const title = `Lighthouse report (${form})`;
  const file = pg('reports', `lighthouse-${form}.html`);
  // Never overwrite a real report.
  if (existsSync(file) && !readFileSync(file, 'utf8').includes('data-pg-placeholder')) continue;
  const content = `<div class="gs-empty gs-empty--neutral" data-pg-placeholder>
  <div class="gs-empty__icon">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/></svg>
  </div>
  <h2 class="gs-empty__title">No ${form} report yet</h2>
  <p class="gs-empty__body">This is a placeholder. Run Lighthouse against the deployed playground and save the HTML report here.</p>
  <pre class="pg-code"><code>npx lighthouse https://preview.gracesoft.dev/facade/playground/${flag} --output html --output-path playground/reports/lighthouse-${form}.html</code></pre>
</div>`;
  writeFileSync(
    file,
    page({ title, content, path: `/playground/reports/lighthouse-${form}.html` }),
  );
}

export const PLAYGROUND_PAGES = [
  '/playground/',
  '/playground/components/',
  ...sections.map((s) => `/playground/components/${s.slug}.html`),
  '/playground/icons.html',
  ...buildShowcase({ sections, themeToggle: themeToggleHTML() }),
  '/playground/tokens-only.html',
  '/playground/guide/',
  '/playground/reports/lighthouse-mobile.html',
  '/playground/reports/lighthouse-desktop.html',
  // 2.x playground: gracesoft-facade-static's page set on Facade (V2-M9).
  ...portV2(),
];
writeFileSync(pg('pages.json'), JSON.stringify(PLAYGROUND_PAGES, null, 2) + '\n');
