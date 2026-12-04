// Shared helpers for 2.x components. Ported from gracesoft-facade-static scripts/core/utils.js.

let counter = 0;

/** A unique id. */
export const uid = (prefix = 'fc'): string => `${prefix}-${++counter}`;

/** The element's id, assigning one if it has none. */
export function ensureId(el: Element, prefix?: string): string {
  if (!el.id) el.id = uid(prefix);
  return el.id;
}

export const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  "input:not([disabled]):not([type='hidden'])",
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'summary',
  "[tabindex]:not([tabindex='-1'])",
  "[contenteditable='true']",
].join(',');

/** Visible, focusable descendants of root. */
export function focusables(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => !el.closest('[hidden], [inert]') && el.getClientRects().length > 0,
  );
}

type Primitive = string | number | boolean;

/**
 * Read data-* attributes into an options object, typed by the defaults:
 *   readOptions(el, { breakpoint: 960, hover: false })
 *   <nav data-breakpoint="1024" data-hover>  →  { breakpoint: 1024, hover: true }
 */
export function readOptions<T extends Record<string, Primitive>>(el: HTMLElement, defaults: T): T {
  const options: Record<string, Primitive> = { ...defaults };
  for (const [key, fallback] of Object.entries(defaults)) {
    const raw = el.dataset[key];
    if (raw === undefined) continue;
    if (typeof fallback === 'boolean') options[key] = raw !== 'false';
    else if (typeof fallback === 'number') options[key] = Number(raw);
    else options[key] = raw;
  }
  return options as T;
}

/** Run a callback now and whenever a media query changes. Returns an unsubscribe function. */
export function onMedia(query: string, callback: (matches: boolean) => void): () => void {
  const mq = matchMedia(query);
  const handler = () => callback(mq.matches);
  mq.addEventListener('change', handler);
  handler();
  return () => mq.removeEventListener('change', handler);
}

/**
 * Dispatch a bubbling, cancelable `facade:<name>` CustomEvent. Returns false when a listener
 * called preventDefault().
 */
export function emit(el: EventTarget, name: string, detail: object = {}): boolean {
  return el.dispatchEvent(
    new CustomEvent(`facade:${name}`, { bubbles: true, cancelable: true, detail }),
  );
}

export const prefersReducedMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Move focus within a list using arrow-key semantics. */
export function moveFocus(
  list: HTMLElement[],
  current: HTMLElement,
  key: 'next' | 'prev' | 'first' | 'last',
  { wrap = true } = {},
): HTMLElement | undefined {
  const index = list.indexOf(current);
  let next = index;
  if (key === 'next') next = index + 1;
  if (key === 'prev') next = index - 1;
  if (key === 'first') next = 0;
  if (key === 'last') next = list.length - 1;
  if (wrap) next = (next + list.length) % list.length;
  else next = Math.max(0, Math.min(list.length - 1, next));
  list[next]?.focus();
  return list[next];
}

/** `event.target` as an Element (or null for text nodes / window). */
export const targetOf = (event: Event): Element | null =>
  event.target instanceof Element ? event.target : null;

/** Closest ancestor (or self) of the event target matching a selector. */
export const closestTo = <E extends Element = HTMLElement>(
  event: Event,
  selector: string,
): E | null => targetOf(event)?.closest<E>(selector) ?? null;
