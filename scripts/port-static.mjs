// Ports gracesoft-facade-static's framework styles (vendor/facade-static/styles/facade.css) into
// Facade, section by section, with every custom property behind the --gs- prefix (V2-D3).
// The output files are pure ports: never edit them, change static and re-run (V2-D1). Facade-only
// additions live in other files.
//
//   node scripts/port-static.mjs           write
//   node scripts/port-static.mjs --check   exit 1 if the ports are out of date
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as prettier from 'prettier';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const vendor = join(root, 'vendor/facade-static');
const source = JSON.parse(readFileSync(join(vendor, 'SOURCE.json'), 'utf8'));

/** Static shorthands whose prefixed names would collide with 1.x colour tokens. */
const RENAMED = {
  '--border': '--gs-stroke',
  '--border-strong': '--gs-stroke-strong',
  '--border-field': '--gs-stroke-field',
  '--focus-ring': '--gs-focus-outline',
};
export const prefix = (css) =>
  css.replace(/(?<![\w-])--(?!gs-)([a-z][\w-]*)/g, (m) => RENAMED[m] ?? `--gs-${m.slice(2)}`);

/** Section title in static → output file. Sections not listed fail the port (new in static). */
const SECTIONS = {
  Page: 'src/base/elements.css',
  Focus: 'src/base/elements.css',
  Headings: 'src/base/elements.css',
  'Links & controls': 'src/base/elements.css',
  Icons: 'src/base/elements.css',
  Utilities: 'src/base/elements.css',
  Flow: 'src/base/elements.css',
  'Theme-aware logos': 'src/base/elements.css',
  'Skip link': 'src/base/elements.css',
  'Site header': 'src/components/site-header.css',
  Menu: 'src/components/menu.css',
  'Theme switcher': 'src/components/theme-switcher.css',
  'Site footer': 'src/components/site-footer.css',
  Breadcrumb: 'src/components/breadcrumb.css',
  Kanban: 'src/components/kanban.css',
};

const ABOUT = {
  'src/base/elements.css':
    'Classless element styles (@layer facade.base): page, focus, headings, links, buttons, fields, icons, .visually-hidden, .flow, theme-aware logos, skip link.',
  'src/components/site-header.css':
    'Site header: <header data-site-header> with brand, menu, search and theme switcher.',
  'src/components/menu.css':
    'Menu: <nav data-component="menu">: bar, dropdown, flyout, mega panels, mobile sheet.',
  'src/components/theme-switcher.css':
    'Theme switcher: <fieldset data-site-theme data-component="theme-switcher">.',
  'src/components/site-footer.css':
    'Site footer: <footer data-site-footer> with brand, link groups, newsletter, bottom bar.',
  'src/components/breadcrumb.css': 'Breadcrumb: <nav data-breadcrumb aria-label="Breadcrumb">.',
  'src/components/kanban.css':
    'Kanban: <section data-component="kanban">: columns, cards, add forms and the card panel.',
};

/** Split facade.css on its `/* ─── Title ─── *\/` banners. */
function sections(css) {
  // Top-level banners have long rules; `/* ── Sub-heading ── */` stays inside its section.
  const banner = /\/\* ─{5,} ([^─]+?) ─{5,}[\s\S]*?\*\//g;
  const marks = [...css.matchAll(banner)];
  const out = [];
  marks.forEach((m, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].index : css.length;
    let body = css.slice(m.index, end);
    // Static's breadcrumb rules follow the footer without a banner of their own.
    if (m[1] === 'Site footer') {
      const at = body.indexOf(':where(nav[data-breadcrumb]');
      if (at > -1) {
        out.push({ title: 'Breadcrumb', body: body.slice(at) });
        body = body.slice(0, at);
      }
    }
    out.push({ title: m[1].trim(), body });
  });
  return out;
}

export async function port() {
  const css = readFileSync(join(vendor, 'styles/facade.css'), 'utf8').replace(/\r\n/g, '\n');
  const files = {};
  for (const { title, body } of sections(css)) {
    const file = SECTIONS[title];
    if (!file) throw new Error(`port-static: unmapped section "${title}" in static facade.css`);
    (files[file] ??= []).push(prefix(body).trim());
  }
  const config = await prettier.resolveConfig(join(root, 'src/base/elements.css'));
  const out = {};
  for (const [file, parts] of Object.entries(files)) {
    const head = `/*
 * GraceSoft Facade: ${ABOUT[file]}
 * PORTED by scripts/port-static.mjs from gracesoft-facade-static styles/facade.css
 * (${source.commit.slice(0, 7)}), custom properties prefixed with --gs-. Do not edit: change static
 * and re-run (V2-D1). Facade-only rules go in another file.
 */
`;
    // Static uses `:where()` everywhere, so these never outrank product CSS.
    out[file] = await prettier.format(`${head}\n${parts.join('\n\n')}\n`, {
      ...config,
      parser: 'css',
    });
  }
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = await port();
  if (process.argv.includes('--check')) {
    const stale = Object.keys(out).filter((f) => {
      try {
        return readFileSync(join(root, f), 'utf8') !== out[f];
      } catch {
        return true;
      }
    });
    if (stale.length) {
      console.error(`Out of date (run node scripts/port-static.mjs): ${stale.join(', ')}`);
      process.exit(1);
    }
    console.log('port-static: ported files are up to date');
  } else {
    for (const [file, css] of Object.entries(out)) writeFileSync(join(root, file), css);
    console.log(`port-static: wrote ${Object.keys(out).join(', ')}`);
  }
}
