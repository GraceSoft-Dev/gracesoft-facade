// `facade check <files…>`: lints templates (HTML, Blade, Svelte, JSX, Vue, Astro) and CSS against
// the Facade AI rules. Used for the AI smoke test and handy in product CI.
//   - unknown gs-* classes (anything not shipped in components.css)
//   - raw colours (hex, rgb(), hsl(), oklch(), …) outside tokens
//   - inline style attributes
//   - Tailwind arbitrary values (bg-[#fff], text-[13px], font-['X'])
//   - Tailwind default palette classes (bg-gray-500, text-indigo-600, …)
//   - font-family declarations naming fonts directly
//   - icon names (lucide:…, ph:…, ph-bold:…) that don't exist
//   - 2.x (V2-M10): unknown data-component names; yellow/amber/highlighter as a text colour
//   - 2.x warnings (don't fail the run): 1.x tokens `facade migrate` renames, gs-* classes with
//     a 2.x pattern, colour primitives (--gs-color-purple-600) used outside a token definition
//   - values of data-register, data-density and data-elevation that Facade doesn't have
//   - --no-tailwind: Tailwind-only syntax (md:…, hover:…), for products without Tailwind
//
// A rule can be switched off for one place, with a reason (a demo that imitates another product):
//   /* facade-check-ignore raw-colour primitive-token: looks like a code editor */   next { … } block
//   <!-- facade-check-ignore raw-colour: a colour sample -->                          next line
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listIcons, scanIconHosts } from './icons-lib.mjs';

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

const map = JSON.parse(readFileSync(resolve(here, 'migration-map.json'), 'utf8'));
const RENAMED = new Map(
  Object.entries(map.tokens)
    .filter(([from, row]) => row.to && row.to !== from)
    .map(([from, row]) => [from, row.to]),
);
const CLASS_HINTS = new Map(
  Object.entries(map.classes)
    .filter(([, row]) => row.v2)
    .map(([name, row]) => [name, row.v2]),
);

let componentNames;
function knownComponents() {
  if (componentNames) return componentNames;
  const built = resolve(here, '../dist/components.json');
  const source = resolve(here, '../src/js/core/registry.ts');
  if (existsSync(built)) componentNames = new Set(JSON.parse(readFileSync(built, 'utf8')));
  else if (existsSync(source))
    componentNames = new Set(
      [...readFileSync(source, 'utf8').matchAll(/^\s+'?([a-z-]+)'?: \(\) => import\(/gm)].map(
        (m) => m[1],
      ),
    );
  else componentNames = null;
  return componentNames;
}

const TOKEN = /--gs-[a-z0-9]+(?:-[a-z0-9]+)*/g;
const PRIMITIVE =
  /var\(\s*(--gs-color-(?:purple|amber|blue|green|red|black|yellow|paper|stabilo)-\d{2,3})\b/g;
// Text set in the highlighter/amber family is unreadable on paper (static AI rules: no yellow text).
const YELLOW = 'amber|yellow|highlight';
const YELLOW_TEXT = new RegExp(
  `(?<![\\w-])color\\s*:\\s*[^;}"]*var\\(\\s*--gs-(?:color-)?(?:${YELLOW})[\\w-]*`,
  'g',
);
// Numbered shades (text-amber-600) are already reported as default-palette classes.
const YELLOW_TEXT_CLASS = new RegExp(
  `(?<![\\w-])(?:[a-z]+:)*text-(?:${YELLOW})(?:-(?!\\d)[a-z-]+)?(?![\\w-])`,
  'g',
);

/** Attributes whose value must be one Facade styles. */
const HOOK_VALUES = {
  'data-register': ['expressive', 'editorial', 'quiet'],
  'data-density': ['spacious', 'comfortable', 'compact'],
  'data-elevation': ['flat', 'raised', 'stacked', 'float', 'inset'],
};
/** `md:grid`, `hover:underline`, `dark:md:p-2`: a variant only Tailwind resolves. */
const TAILWIND_VARIANT = /(?<![\w:-])(?:[a-z][a-z0-9-]*:)+[a-z-][a-z0-9/.-]*/g;
const IGNORE =
  /(<!--|\/\*|\{\{--)\s*facade-check-ignore\s+([a-z][a-z -]*?)\s*:\s*\S[\s\S]*?(?:-->|\*\/|--\}\})/g;

/** Where facade-check-ignore comments apply: [from, to, rules]. */
function ignoredRanges(text) {
  return [...text.matchAll(IGNORE)].map((m) => {
    const after = m.index + m[0].length;
    // A CSS comment covers the next block (nested blocks included); a markup comment, the next line.
    let end = text.indexOf('\n', text.indexOf('\n', after) + 1);
    if (m[1] === '/*') {
      let depth = 0;
      for (end = text.indexOf('{', after); end > -1 && end < text.length; end++) {
        if (text[end] === '{') depth++;
        else if (text[end] === '}' && --depth === 0) break;
      }
    }
    return [m.index, end === -1 ? text.length : end, m[2].split(/\s+/)];
  });
}

const DEFAULT_PALETTE =
  /(?<![\w-])(?:[a-z]+:)*(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|divide|placeholder|accent|caret|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|fuchsia|pink|rose)-\d{2,3}(?![\w-])/g;
const RAW_COLOUR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/gi;
const ARBITRARY = /(?<![\w-])(?:[a-z]+:)*[a-z-]+-\[[^\]]+\]/g;

/**
 * Problems in one file. `options.tailwind: false` also reports Tailwind-only syntax.
 * @param {string} text
 * @param {string} [file]
 * @param {Set<string>} [classes]
 * @param {{ tailwind?: boolean }} [options]
 */
export function checkSource(
  text,
  file = 'input',
  classes = knownClasses(),
  { tailwind = true } = {},
) {
  const problems = [];
  const lineOf = (index) => text.slice(0, index).split('\n').length;
  const ignored = ignoredRanges(text);
  const add = (index, rule, detail, severity = 'error') => {
    if (ignored.some(([from, to, rules]) => index >= from && index <= to && rules.includes(rule)))
      return;
    problems.push({ file, line: lineOf(index), rule, detail, severity });
  };
  const warn = (index, rule, detail) => add(index, rule, detail, 'warning');

  // Class attributes: class="…", className="…", class:list, :class
  for (const m of text.matchAll(/\b(?:class|className)\s*=\s*(["'`{])([\s\S]*?)(?:\1|})/g)) {
    const value = m[2];
    const start = m.index + m[0].indexOf(value);
    for (const c of value.matchAll(/(?<![\w-])(gs-[a-z0-9_-]+)/g)) {
      if (!classes.has(c[1])) add(start + c.index, 'unknown-gs-class', c[1]);
    }
    for (const c of value.matchAll(ARBITRARY)) add(start + c.index, 'arbitrary-value', c[0]);
    for (const c of value.matchAll(DEFAULT_PALETTE)) add(start + c.index, 'default-palette', c[0]);
    for (const c of value.matchAll(YELLOW_TEXT_CLASS)) add(start + c.index, 'yellow-text', c[0]);
    for (const c of value.matchAll(/(?<![\w-])(gs-[a-z0-9_-]+)/g)) {
      const hint = CLASS_HINTS.get(c[1]);
      if (hint) warn(start + c.index, 'deprecated-class', `${c[1]} (2.x: ${hint})`);
    }
    if (!tailwind)
      for (const c of value.matchAll(TAILWIND_VARIANT))
        add(start + c.index, 'tailwind-syntax', c[0]);
  }

  for (const [attr, values] of Object.entries(HOOK_VALUES))
    for (const m of text.matchAll(new RegExp(`(?<![\\w-])${attr}=(["'])([a-z-]+)\\1`, 'g')))
      if (!values.includes(m[2]))
        add(m.index, 'unknown-value', `${attr}="${m[2]}" (${values.join(', ')})`);

  // data-component="tabs" / data-component="menu dropdown": names the runtime registers.
  const components = knownComponents();
  if (components)
    for (const m of text.matchAll(/\bdata-component\s*=\s*["']([^"']*)["']/g)) {
      const start = m.index + m[0].indexOf(m[1]);
      // Names only: prose such as data-component="…" in docs isn't markup.
      for (const c of m[1].matchAll(/[^\s]+/g))
        if (/^[a-z][a-z0-9-]*$/.test(c[0]) && !components.has(c[0]))
          add(start + c.index, 'unknown-component', c[0]);
    }

  for (const m of text.matchAll(YELLOW_TEXT)) add(m.index, 'yellow-text', m[0].trim());

  for (const m of text.matchAll(TOKEN)) {
    const to = RENAMED.get(m[0]);
    if (to) warn(m.index, 'deprecated-token', `${m[0]} → ${to} (facade migrate)`);
  }

  // Primitives belong in token definitions (--gs-color-accent: var(--gs-color-purple-600));
  // everywhere else a role token says what the colour is for.
  for (const m of text.matchAll(PRIMITIVE)) {
    const decl = text.slice(0, m.index).split(/[;{}]/).pop().trimStart();
    if (!decl.startsWith('--')) warn(m.index, 'primitive-token', m[1]);
  }

  for (const m of text.matchAll(/\sstyle\s*=\s*["{]/g)) add(m.index, 'inline-style', 'style=');

  // Colours anywhere except inside SVG presentation attributes (fill/stroke="currentColor" are fine),
  // <meta> (theme-color needs a hex) and colour pickers (<input type="color"> and its <datalist>
  // presets take hex values).
  const stripped = text
    .replace(/<svg[\s\S]*?<\/svg>/g, (s) => ' '.repeat(s.length))
    .replace(/<meta[^>]*>/g, (s) => ' '.repeat(s.length))
    .replace(/<input\b[^>]*\btype\s*=\s*["']color["'][^>]*>/gi, (s) => ' '.repeat(s.length))
    .replace(/<datalist\b[\s\S]*?<\/datalist>/gi, (s) => ' '.repeat(s.length))
    // A table cell or text that is only "#1001" is an ID, not a colour.
    .replace(/>\s*#\d+\s*</g, (s) => ' '.repeat(s.length))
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
  // 2.x hosts: data-icon="mail" (Lucide), data-icon="ph:x" data-icon-weight="bold" (ph-bold:x).
  const sets = new Set(['lucide', 'ph', 'ph-thin', 'ph-light', 'ph-bold', 'ph-fill', 'ph-duotone']);
  for (const host of scanIconHosts(text)) {
    const [set, icon] = host.name.split(':');
    if (host.name === host.spec && sets.has(set)) continue; // a full set:icon name, checked above
    if (!sets.has(set) || !iconNames(set).has(icon))
      add(host.index, 'unknown-icon', `${host.spec} (${host.name})`);
  }

  return problems;
}

export function main(argv = process.argv.slice(2)) {
  const tailwind = !argv.includes('--no-tailwind');
  const files = argv.filter((a) => !a.startsWith('--'));
  if (!files.length) {
    console.log('Usage: facade check [--no-tailwind] <files…>');
    process.exitCode = 1;
    return;
  }
  const classes = knownClasses();
  const problems = files.flatMap((f) =>
    checkSource(readFileSync(f, 'utf8'), f, classes, { tailwind }),
  );
  for (const p of problems)
    console.log(
      `${p.file}:${p.line}  ${p.severity === 'warning' ? 'warning  ' : ''}${p.rule}  ${p.detail}`,
    );
  const errors = problems.filter((p) => p.severity !== 'warning').length;
  const warnings = problems.length - errors;
  if (errors) {
    console.log(`\n${errors} problem(s)${warnings ? `, ${warnings} warning(s)` : ''}.`);
    process.exitCode = 1;
  } else {
    console.log(
      `facade check: ${files.length} file(s) OK${warnings ? ` (${warnings} warning(s))` : ''}`,
    );
  }
}
