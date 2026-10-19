// Builds the playground before serving (output is gitignored):
//  1. favicons + brand copies, generated with the real `facade brand` command
//  2. pages from playground/src: a kitchen sink (index.html, every section) and one page per
//     component (components/<slug>.html), all sharing playground/src/layout.html
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { themeToggleHTML } from '../dist/server.js';
import { generateBrand } from './brand.mjs';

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
  'navigation',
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
  ['Theming', '/playground/theme.html'],
  ['Brand', '/playground/brand.html'],
];

function page({ title, content, path }) {
  const nav = NAV.map(
    ([label, href]) =>
      `<li><a class="gs-nav__link" href="${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a></li>`,
  ).join('\n            ');
  return layout
    .replaceAll('{{title}}', title)
    .replace('{{nav}}', nav)
    .replace('{{content}}', content)
    .replaceAll('{{themeToggle}}', themeToggleHTML());
}

const fill = (s) => s.body.replaceAll('{{themeToggle}}', themeToggleHTML());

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
      content: `<div class="pg-page">${fill(s)}</div>`,
      path: `/playground/components/${s.slug}.html`,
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

export const PLAYGROUND_PAGES = [
  '/playground/',
  '/playground/components/',
  ...sections.map((s) => `/playground/components/${s.slug}.html`),
  '/playground/theme.html',
  '/playground/brand.html',
  '/playground/tokens-only.html',
  '/playground/guide/',
];
writeFileSync(pg('pages.json'), JSON.stringify(PLAYGROUND_PAGES, null, 2) + '\n');
