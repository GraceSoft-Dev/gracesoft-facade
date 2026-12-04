// `facade check <files…>`: lints templates (HTML, Blade, Svelte, JSX, Vue, Astro) and CSS against
// the Facade AI rules. Used for the AI smoke test and handy in product CI.
//   - unknown gs-* classes (anything not shipped in components.css)
//   - raw colours (hex, rgb(), hsl(), oklch(), …) outside tokens
//   - inline style attributes
//   - Tailwind arbitrary values (bg-[#fff], text-[13px], font-['X'])
//   - Tailwind default palette classes (bg-gray-500, text-indigo-600, …)
//   - font-family declarations naming fonts directly
//   - icon names (lucide:…, ph:…, ph-bold:…) that don't exist
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listIcons } from './icons-lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));

const ICON_REF =
  /(?<![\w-])(lucide|ph-thin|ph-light|ph-bold|ph-fill|ph-duotone|ph):([a-z0-9][a-z0-9-]*)/g;
const iconCache = new Map();
function iconNames(set) {
  if (!iconCache.has(set)) iconCache.set(set, new Set(listIcons(set)));
  return iconCache.get(set);
}

function knownClasses() {
  const css = [resolve(here, '../dist/components.css'), resolve(here, '../src/components')]
    .filter(existsSync)
    .map((p) => (p.endsWith('.css') ? readFileSync(p, 'utf8') : ''))
    .join('\n');
  return new Set(
    [...css.matchAll(/\.(gs-[a-z0-9-]+(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?)/g)].map((m) => m[1]),
  );
}

const DEFAULT_PALETTE =
  /(?<![\w-])(?:[a-z]+:)*(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|divide|placeholder|accent|caret|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|fuchsia|pink|rose)-\d{2,3}(?![\w-])/g;
const RAW_COLOUR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/gi;
const ARBITRARY = /(?<![\w-])(?:[a-z]+:)*[a-z-]+-\[[^\]]+\]/g;

export function checkSource(text, file = 'input', classes = knownClasses()) {
  const problems = [];
  const lineOf = (index) => text.slice(0, index).split('\n').length;
  const add = (index, rule, detail) => problems.push({ file, line: lineOf(index), rule, detail });

  // Class attributes: class="…", className="…", class:list, :class
  for (const m of text.matchAll(/\b(?:class|className)\s*=\s*(["'`{])([\s\S]*?)(?:\1|})/g)) {
    const value = m[2];
    const start = m.index + m[0].indexOf(value);
    for (const c of value.matchAll(/(?<![\w-])(gs-[a-z0-9_-]+)/g)) {
      if (!classes.has(c[1])) add(start + c.index, 'unknown-gs-class', c[1]);
    }
    for (const c of value.matchAll(ARBITRARY)) add(start + c.index, 'arbitrary-value', c[0]);
    for (const c of value.matchAll(DEFAULT_PALETTE)) add(start + c.index, 'default-palette', c[0]);
  }

  for (const m of text.matchAll(/\sstyle\s*=\s*["{]/g)) add(m.index, 'inline-style', 'style=');

  // Colours anywhere except inside SVG presentation attributes (fill/stroke="currentColor" are fine),
  // <meta> (theme-color needs a hex) and colour pickers (<input type="color"> takes a hex value).
  const stripped = text
    .replace(/<svg[\s\S]*?<\/svg>/g, (s) => ' '.repeat(s.length))
    .replace(/<meta[^>]*>/g, (s) => ' '.repeat(s.length))
    .replace(/<input\b[^>]*\btype\s*=\s*["']color["'][^>]*>/gi, (s) => ' '.repeat(s.length))
    .replace(/&#x?[0-9a-f]+;/gi, (s) => ' '.repeat(s.length));
  for (const m of stripped.matchAll(RAW_COLOUR)) {
    // `href="#add"` is a fragment link and `lucide.svg#bed` a sprite reference, not colours.
    const before = stripped.slice(Math.max(0, m.index - 8), m.index);
    if (/href\s*=\s*["']$|\.svg$/.test(before)) continue;
    add(m.index, 'raw-colour', m[0]);
  }

  for (const m of text.matchAll(/font-family\s*:\s*(?!var\(|inherit|initial|unset)[^;}"]+/g))
    add(m.index, 'font-name', m[0].trim());

  // Icon names (lucide:house, ph-bold:gear, …) must exist in the shipped sets.
  for (const m of text.matchAll(ICON_REF)) {
    const [, set, icon] = m;
    if (!iconNames(set).has(icon)) add(m.index, 'unknown-icon', `${set}:${icon}`);
  }

  return problems;
}

export function main(argv = process.argv.slice(2)) {
  if (!argv.length) {
    console.log('Usage: facade check <files…>');
    process.exitCode = 1;
    return;
  }
  const classes = knownClasses();
  const problems = argv.flatMap((f) => checkSource(readFileSync(f, 'utf8'), f, classes));
  for (const p of problems) console.log(`${p.file}:${p.line}  ${p.rule}  ${p.detail}`);
  if (problems.length) {
    console.log(`\n${problems.length} problem(s).`);
    process.exitCode = 1;
  } else {
    console.log(`facade check: ${argv.length} file(s) OK`);
  }
}
