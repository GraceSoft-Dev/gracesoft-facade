// Icons in the browser: Lucide and Phosphor via same-origin SVG sprites (no CDN, CSP-safe).
//
//   <i data-gs-icon="lucide:house"></i>                       → decorative icon
//   <i data-gs-icon="ph-bold:gear" data-gs-icon-label="Settings" class="gs-icon--lg"></i>
//
// Sprites are served from <html data-gs-icons="/icons/"> (default "/icons/"); copy them there
// with `facade icons --out public/icons`.
const SVG_NS = 'http://www.w3.org/2000/svg';
const NAME = /^([a-z]+(?:-[a-z]+)?):([a-z0-9][a-z0-9-]*)$/;
let observer: MutationObserver | null = null;

export const ICON_SETS = [
  'lucide',
  'ph',
  'ph-thin',
  'ph-light',
  'ph-bold',
  'ph-fill',
  'ph-duotone',
];

/** Where the sprite files are served from, always ending in "/". */
export function iconBase(): string {
  const base = document.documentElement.dataset.gsIcons || '/icons/';
  return base.endsWith('/') ? base : `${base}/`;
}

function parse(name: string): { set: string; icon: string } {
  const m = NAME.exec(name.trim());
  if (!m || !ICON_SETS.includes(m[1])) {
    throw new Error(
      `Unknown icon "${name}". Use "<set>:<icon>" with a set from: ${ICON_SETS.join(', ')}`,
    );
  }
  return { set: m[1], icon: m[2] };
}

export interface IconOptions {
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  label?: string;
  /** Extra classes, e.g. "gs-icon--lg". */
  class?: string;
}

/** Create an icon element. */
export function createIcon(name: string, options: IconOptions = {}): SVGSVGElement {
  const { set, icon } = parse(name);
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', ['gs-icon', options.class].filter(Boolean).join(' '));
  svg.setAttribute('data-icon', `${set}:${icon}`);
  if (options.label) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', options.label);
  } else {
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
  }
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `${iconBase()}${set}.svg#${icon}`);
  svg.append(use);
  return svg;
}

const escape = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Icon markup as a string (for templates built in JS). */
export function iconHTML(name: string, options: IconOptions = {}): string {
  const { set, icon } = parse(name);
  const cls = escape(['gs-icon', options.class].filter(Boolean).join(' '));
  const a11y = options.label
    ? ` role="img" aria-label="${escape(options.label)}"`
    : ' aria-hidden="true" focusable="false"';
  return `<svg class="${cls}" data-icon="${set}:${icon}"${a11y}><use href="${escape(iconBase())}${set}.svg#${icon}"></use></svg>`;
}

function upgrade(el: Element): void {
  const name = el.getAttribute('data-gs-icon');
  if (!name || el instanceof SVGElement) return;
  try {
    const svg = createIcon(name, {
      label: el.getAttribute('data-gs-icon-label') ?? undefined,
      class: el.getAttribute('class') ?? undefined,
    });
    el.replaceWith(svg);
  } catch (error) {
    console.warn(`[facade] ${(error as Error).message}`);
  }
}

/** Replace every `[data-gs-icon]` placeholder under `root` with an SVG icon. */
export function renderIcons(root: ParentNode = document): void {
  if (root instanceof Element && root.matches('[data-gs-icon]')) upgrade(root);
  root.querySelectorAll('[data-gs-icon]').forEach(upgrade);
}

/** Render placeholders now and whenever new ones are added to the page. */
export function initIcons(): void {
  renderIcons();
  if (observer || typeof MutationObserver === 'undefined') return;
  observer = new MutationObserver((records) => {
    for (const r of records)
      r.addedNodes.forEach((n) => {
        if (n instanceof Element) renderIcons(n);
      });
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}
