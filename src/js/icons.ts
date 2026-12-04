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

// 2.x hosts (static's markup): the element stays and receives the SVG, so it keeps its 1em box.
//   <span data-icon="search"></span>                         → Lucide (default pack)
//   <span data-icon="ph:github-logo" data-icon-weight="fill"></span>
//   <span data-icon="mail" data-icon-label="Email"></span>   → meaningful (role="img")
// Same-origin sprites instead of static's CDN (V2-D8). Hook: [data-icon-loaded].
const HOST = '[data-icon]:not(svg)';
const PACKS: Record<string, string> = { lucide: 'lucide', lu: 'lucide', ph: 'ph', phosphor: 'ph' };
const WEIGHTS = ['thin', 'light', 'bold', 'fill', 'duotone'];

/** The sprite name ("<set>:<icon>") for a 2.x data-icon spec, or null if it isn't valid. */
export function iconSpec(spec: string, weight?: string): string | null {
  const [rawPack, icon] = spec.includes(':') ? spec.split(':', 2) : ['lucide', spec];
  const pack = PACKS[rawPack];
  if (!pack || !icon || !/^[a-z0-9][a-z0-9-]*$/.test(icon)) return null;
  const set = pack === 'ph' && weight && WEIGHTS.includes(weight) ? `ph-${weight}` : pack;
  return `${set}:${icon}`;
}

function renderHost(host: HTMLElement): void {
  const spec = host.dataset.icon;
  if (!spec) return;
  const key = `${spec}|${host.dataset.iconWeight ?? ''}`;
  if (host.dataset.iconRendered === key) return;
  const name = iconSpec(spec, host.dataset.iconWeight);
  if (!name) {
    host.dataset.iconError = '';
    console.warn(`[facade] Unknown icon "${spec}"`);
    return;
  }
  const label = host.dataset.iconLabel;
  if (label) {
    host.setAttribute('role', 'img');
    host.setAttribute('aria-label', label);
    host.removeAttribute('aria-hidden');
  } else {
    host.setAttribute('aria-hidden', 'true');
  }
  const svg = createIcon(name);
  svg.removeAttribute('class');
  svg.removeAttribute('data-icon');
  host.replaceChildren(svg);
  host.dataset.iconRendered = key;
  host.dataset.iconLoaded = '';
  delete host.dataset.iconError;
}

/** Replace every `[data-gs-icon]` placeholder, and fill every `[data-icon]` host, under `root`. */
export function renderIcons(root: ParentNode = document): void {
  if (root instanceof Element && root.matches('[data-gs-icon]')) upgrade(root);
  root.querySelectorAll('[data-gs-icon]').forEach(upgrade);
  if (root instanceof HTMLElement && root.matches(HOST)) renderHost(root);
  root.querySelectorAll<HTMLElement>(HOST).forEach(renderHost);
}

/** Render placeholders now and whenever new ones are added to the page. */
export function initIcons(): void {
  renderIcons();
  if (observer || typeof MutationObserver === 'undefined') return;
  observer = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'attributes') {
        if (r.target instanceof HTMLElement && r.target.matches(HOST)) renderHost(r.target);
        continue;
      }
      r.addedNodes.forEach((n) => {
        if (n instanceof Element) renderIcons(n);
      });
    }
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-icon', 'data-icon-weight'],
  });
}
