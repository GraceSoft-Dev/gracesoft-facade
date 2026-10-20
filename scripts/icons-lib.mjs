// Shared icon plumbing for the build, the `facade icons` CLI and the Node helper.
// Sources are the npm dependencies `lucide-static` (ISC) and `@phosphor-icons/core` (MIT), which are
// installed with every copy of @gracesoft-dev/facade.
//
// Names: `<set>:<icon>`, e.g. `lucide:house`, `ph:house`, `ph-bold:house`.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
/** Root folder of an installed package (works even when its `exports` hide package.json). */
export function pkgDir(name) {
  let dir = dirname(require.resolve(name));
  while (dir !== dirname(dir)) {
    const pkg = join(dir, 'package.json');
    if (existsSync(pkg) && JSON.parse(readFileSync(pkg, 'utf8')).name === name) return dir;
    dir = dirname(dir);
  }
  throw new Error(`Cannot locate the ${name} package`);
}

export const PHOSPHOR_WEIGHTS = ['regular', 'thin', 'light', 'bold', 'fill', 'duotone'];

/** Every icon set Facade ships: id → where its SVGs live and how files are named. */
export function iconSets() {
  const lucide = pkgDir('lucide-static');
  const phosphor = pkgDir('@phosphor-icons/core');
  const sets = {
    lucide: { label: 'Lucide', dir: join(lucide, 'icons'), suffix: '', licence: 'ISC' },
  };
  for (const w of PHOSPHOR_WEIGHTS) {
    sets[w === 'regular' ? 'ph' : `ph-${w}`] = {
      label: `Phosphor${w === 'regular' ? '' : ` ${w[0].toUpperCase()}${w.slice(1)}`}`,
      dir: join(phosphor, 'assets', w),
      suffix: w === 'regular' ? '' : `-${w}`,
      licence: 'MIT',
    };
  }
  return sets;
}

export function parseIconName(name) {
  const m = /^([a-z]+(?:-[a-z]+)?):([a-z0-9][a-z0-9-]*)$/.exec(String(name).trim());
  if (!m) throw new Error(`Invalid icon name "${name}". Use "<set>:<icon>", e.g. "lucide:house".`);
  return { set: m[1], icon: m[2] };
}

/** Sorted icon names in a set. */
export function listIcons(set) {
  const s = iconSets()[set];
  if (!s) throw new Error(`Unknown icon set "${set}". Sets: ${Object.keys(iconSets()).join(', ')}`);
  return readdirSync(s.dir)
    .filter((f) => f.endsWith(`${s.suffix}.svg`))
    .map((f) => f.slice(0, -`${s.suffix}.svg`.length))
    .sort();
}

/**
 * Parse one icon into { viewBox, attrs, body }: root presentation attributes (fill, stroke, …)
 * are kept so strokes (Lucide) and fills (Phosphor) both render with currentColor.
 */
export function readIcon(name) {
  const { set, icon } = parseIconName(name);
  const s = iconSets()[set];
  if (!s) throw new Error(`Unknown icon set "${set}" in "${name}".`);
  const file = join(s.dir, `${icon}${s.suffix}.svg`);
  if (!existsSync(file)) throw new Error(`Unknown icon "${name}".`);
  const svg = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const open = /<svg\b([^>]*)>/.exec(svg);
  const body = svg
    .slice(open.index + open[0].length, svg.lastIndexOf('</svg>'))
    .replace(/\s*\n\s*/g, '')
    .trim();
  const attrs = {};
  for (const [, k, v] of open[1].matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[k] = v;
  const viewBox = attrs.viewBox ?? '0 0 24 24';
  const keep = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'];
  const presentation = Object.fromEntries(keep.filter((k) => k in attrs).map((k) => [k, attrs[k]]));
  return { set, icon, viewBox, attrs: presentation, body };
}

const attrString = (attrs) =>
  Object.entries(attrs)
    .map(([k, v]) => ` ${k}="${v}"`)
    .join('');

/** A sprite of <symbol id="icon"> elements for one set (optionally only some icons). */
export function buildSprite(set, only) {
  const names = only ?? listIcons(set);
  const symbols = names.map((icon) => {
    const { viewBox, attrs, body } = readIcon(`${set}:${icon}`);
    return `<symbol id="${icon}" viewBox="${viewBox}"${attrString(attrs)}>${body}</symbol>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join('')}</svg>\n`;
}

const escape = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );

/**
 * Inline SVG markup for one icon. Decorative (aria-hidden) unless `label` is given.
 *   icon('lucide:house', { class: 'gs-icon--lg', label: 'Home' })
 */
export function icon(name, options = {}) {
  const { set, icon: id, viewBox, attrs, body } = readIcon(name);
  const cls = ['gs-icon', options.class].filter(Boolean).join(' ');
  const a11y = options.label
    ? ` role="img" aria-label="${escape(options.label)}"`
    : ' aria-hidden="true" focusable="false"';
  return `<svg class="${escape(cls)}" xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${attrString(attrs)} data-icon="${set}:${id}"${a11y}>${body}</svg>`;
}

/** Find every `set:icon` reference in text (templates, scripts). */
export function scanIconNames(text) {
  const sets = Object.keys(iconSets()).sort((a, b) => b.length - a.length);
  const re = new RegExp(`(?<![\\w-])(${sets.join('|')}):([a-z0-9][a-z0-9-]*)`, 'g');
  return [...new Set([...text.matchAll(re)].map((m) => `${m[1]}:${m[2]}`))];
}
