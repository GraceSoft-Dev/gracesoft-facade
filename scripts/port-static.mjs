// Ports gracesoft-facade-static's styles (vendor/facade-static/styles/) into Facade, with every
// custom property behind the --gs- prefix (V2-D3).
// The output files are pure ports: never edit them, change static and re-run (V2-D1). Facade-only
// additions live in other files.
//
//   node scripts/port-static.mjs           write
//   node scripts/port-static.mjs --check   exit 1 if the ports are out of date
//
// Every static stylesheet must be in SECTIONS (split by banner), FILES (ported whole) or HANDLED
// (covered another way). A new file or section in static fails the port until it is mapped.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as prettier from 'prettier';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const vendor = join(root, 'vendor/facade-static');
const source = JSON.parse(readFileSync(join(vendor, 'SOURCE.json'), 'utf8'));

/**
 * Static shorthands whose prefixed names would collide with 1.x colour tokens. Permanent for 2.x:
 * static keeps its names, Facade keeps this mapping (PROGRESS-V2.md).
 */
export const RENAMED = {
  '--border': '--gs-stroke',
  '--border-strong': '--gs-stroke-strong',
  '--border-field': '--gs-stroke-field',
  '--focus-ring': '--gs-focus-outline',
};
export const prefix = (css) =>
  css
    .replace(/(?<![\w-])--(?!gs-)([a-z][\w-]*)/g, (m) => RENAMED[m] ?? `--gs-${m.slice(2)}`)
    // Facade's registry takes several names on one element (data-component="toc scrollspy").
    .replace(/\[data-component=(["'])/g, '[data-component~=$1');

/** styles/facade.css: section title in static → output file. */
const SECTIONS = {
  Page: 'src/base/elements.css',
  Registers: 'src/base/elements.css',
  'Highlighter: <mark>': 'src/base/elements.css',
  'Prose measure': 'src/base/elements.css',
  Focus: 'src/base/elements.css',
  Headings: 'src/base/elements.css',
  'Links & controls': 'src/base/elements.css',
  Icons: 'src/base/elements.css',
  Utilities: 'src/base/elements.css',
  Flow: 'src/base/elements.css',
  'Auto grid': 'src/base/elements.css',
  'Tables (base)': 'src/base/elements.css',
  'Theme-aware logos': 'src/base/elements.css',
  'Skip link': 'src/base/elements.css',
  'Site header': 'src/components/site-header.css',
  Menu: 'src/components/menu.css',
  'Theme switcher': 'src/components/theme-switcher.css',
  'Site footer': 'src/components/site-footer.css',
};

/** Static files ported whole: path under styles/ → output file. */
const FILES = {
  'tokens/color.css': 'src/tokens/color.css',
  'tokens/elevation.css': 'src/tokens/elevation.css',
  'tokens/register.css': 'src/tokens/register.css',
  'tokens/density.css': 'src/tokens/density.css',
  'reset.css': 'src/base/reset.css',
  'elements.css': 'src/base/native.css',
  'print.css': 'src/base/print.css',
  ...Object.fromEntries(
    [
      'accordion',
      'alert',
      'button',
      'card',
      'data',
      'floating',
      'groups',
      'kanban',
      'layouts',
      'legal',
      'navigation',
      'overlay',
      'prose',
      'sequence',
      'sheet',
      'table',
      'tabs',
      'toast',
    ].map((name) => [`components/${name}.css`, `src/components/static/${name}.css`]),
  ),
};

/** Static files Facade covers another way, and how. */
const HANDLED = {
  'facade.css': 'split by SECTIONS',
  'core.css': 'entry point: src/components/index.css + scripts/build-css.mjs',
  'main.css': 'entry point: scripts/build-css.mjs',
  'tokens.css': 'entry point: src/tokens/tokens.css',
  'utilities.css': 'generated: scripts/tokens/generate.mjs',
  'tailwind.css': 'src/tailwind/ (Facade keeps the 1.x names too)',
  'tokens/font.css': 'src/tokens/font.css (parity test; Facade adds fallback faces)',
  'tokens/system.css': 'src/tokens/system.css (parity test)',
  'tokens/type.css': 'generated: scripts/tokens/generate.mjs',
  'tokens/space.css': 'generated: scripts/tokens/generate.mjs',
  'tokens/grid.css': 'generated: scripts/tokens/generate.mjs',
  'tokens/container.css': 'generated: scripts/tokens/generate.mjs',
  'tokens/clamp.css': 'generated: scripts/tokens/generate.mjs',
};

const ABOUT = {
  'src/base/elements.css':
    'Classless element styles (@layer facade.base): page, registers, <mark>, focus, headings, links, buttons, fields, icons, .visually-hidden, .flow, theme-aware logos, skip link.',
  'src/components/site-header.css':
    'Site header: <header data-site-header> with brand, menu, search and theme switcher.',
  'src/components/menu.css':
    'Menu: <nav data-component="menu">: bar, dropdown, flyout, mega panels, mobile sheet.',
  'src/components/theme-switcher.css':
    'Theme switcher: <fieldset data-site-theme data-component="theme-switcher">.',
  'src/components/site-footer.css':
    'Site footer: <footer data-site-footer> with brand, link groups, newsletter, bottom bar.',
};

const LICENSED = (from, about) => `/*
 * GraceSoft Facade${about ? `: ${about}` : ''}
 * PORTED by scripts/port-static.mjs from gracesoft-facade-static styles/${from}
 * (${source.ref} = ${source.commit.slice(0, 7)}), custom properties prefixed with --gs-. Do not edit:
 * change static and re-run (V2-D1). Facade-only rules go in another file.
 */
`;

/** Split facade.css on its `/* ─── Title ─── *\/` banners. */
function sections(css) {
  // Top-level banners have long rules; `/* ── Sub-heading ── */` stays inside its section.
  const banner = /\/\* ─{5,} ([^─]+?) ─{5,}[\s\S]*?\*\//g;
  const marks = [...css.matchAll(banner)];
  return marks.map((m, i) => ({
    title: m[1].trim(),
    body: css.slice(m.index, i + 1 < marks.length ? marks[i + 1].index : css.length),
  }));
}

/**
 * Facade's one addition to the colour file: the accent scale (V2-D9). Accent, focus and selection
 * roles read --gs-color-accent-{shade} instead of purple, so a product re-points eight shades and
 * every role follows. Code colours keep their fixed palette.
 */
const ACCENT_SHADES = [50, 100, 200, 300, 600, 700, 800, 950];
const ACCENT_ROLE = /^(\s*--gs-color-(?:[\w-]*accent[\w-]*|focus-ring|selection-bg)\s*:)(.*)$/gm;
const ACCENT_SCALE = `/* ───────────────────────────── Accent scale (per-product override point) ─────────────────────────────
   Facade only (V2-D9). A product swaps these for its own hues. Keep the same contrast as purple:
   the 600 shade is text on light surfaces (≥ 4.5:1 on Paper 200) and the light button fill; the
   300 shade is text on dark ones (≥ 4.5:1 on Paper 750) and the dark button fill, with the 950
   shade as its label. Checked by tests/unit/tokens.test.ts. */

:root {
${ACCENT_SHADES.map((s) => `    --gs-color-accent-${s}: var(--gs-color-purple-${s});`).join('\n')}
}

`;

function accentScale(css) {
  const marker = '/* ───────────────────────────── 2. Roles';
  if (!css.includes(marker)) throw new Error('port-static: color.css has no "2. Roles" banner');
  const [head, roles] = css.split(marker);
  const used = new Set();
  const out = roles.replace(ACCENT_ROLE, (_m, name, value) => {
    return (
      name +
      value.replace(/--gs-color-purple-(\d+)/g, (_p, shade) => {
        used.add(Number(shade));
        return `--gs-color-accent-${shade}`;
      })
    );
  });
  const missing = [...used].filter((s) => !ACCENT_SHADES.includes(s));
  if (missing.length) throw new Error(`port-static: accent scale lacks shade ${missing}`);
  return head + ACCENT_SCALE + marker + out;
}

/**
 * Static keeps the paper grain as a data: URI that every .sheet loads, even at zero opacity. A
 * product whose CSP has no `img-src data:` would report a violation on every page, so Facade ships
 * the tile as a file and src/components/grain.css loads it only where grain is on. (The URL stays
 * out of the custom property: bundlers can't resolve a relative url() there.)
 */
const GRAIN = /(--gs-grain-texture:\s*)url\("data:image\/svg\+xml,([^"]+)"\)/;
const grainFile = () => {
  const m = prefix(read('tokens/elevation.css')).match(GRAIN);
  if (!m) throw new Error('port-static: --grain-texture is no longer a data: URI');
  return `${decodeURIComponent(m[2])}\n`;
};

const TRANSFORM = {
  'tokens/color.css': accentScale,
  'tokens/elevation.css': (css) =>
    css.replace(GRAIN, '$1none /* src/components/grain.css loads grain.svg where grain is on */'),
};

const read = (file) => readFileSync(join(vendor, 'styles', file), 'utf8').replace(/\r\n/g, '\n');

export function unmapped() {
  return readdirSync(join(vendor, 'styles'), { recursive: true })
    .map((f) => String(f).replaceAll('\\', '/'))
    .filter((f) => f.endsWith('.css') && !(f in FILES) && !(f in HANDLED));
}

export async function port() {
  const stray = unmapped();
  if (stray.length) throw new Error(`port-static: unmapped static stylesheet ${stray.join(', ')}`);

  const raw = {};
  const parts = {};
  for (const { title, body } of sections(read('facade.css'))) {
    const file = SECTIONS[title];
    if (!file) throw new Error(`port-static: unmapped section "${title}" in static facade.css`);
    (parts[file] ??= []).push(prefix(body).trim());
  }
  for (const [file, list] of Object.entries(parts))
    raw[file] = `${LICENSED('facade.css', ABOUT[file])}\n${list.join('\n\n')}\n`;
  for (const [from, file] of Object.entries(FILES)) {
    const css = prefix(read(from));
    raw[file] = `${LICENSED(from)}\n${TRANSFORM[from]?.(css) ?? css}`;
  }

  const config = await prettier.resolveConfig(join(root, 'src/base/elements.css'));
  const out = {};
  for (const [file, css] of Object.entries(raw))
    // Static uses `:where()` everywhere, so these never outrank product CSS.
    out[file] = await prettier.format(css, { ...config, parser: 'css' });
  out['src/tokens/grain.svg'] = grainFile();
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
    for (const [file, css] of Object.entries(out)) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), css);
    }
    console.log(`port-static: wrote ${Object.keys(out).length} files`);
  }
}
