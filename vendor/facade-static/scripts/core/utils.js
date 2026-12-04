/**
 * Shared helpers for components.
 */

let counter = 0;

/** Generate a unique id. */
export const uid = (prefix = "fc") => `${prefix}-${++counter}`;

/** Return an element's id, assigning one if missing. */
export function ensureId(el, prefix) {
    if (!el.id) el.id = uid(prefix);
    return el.id;
}

export const FOCUSABLE = [
    "a[href]",
    "area[href]",
    "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "iframe",
    "summary",
    "[tabindex]:not([tabindex='-1'])",
    "[contenteditable='true']",
].join(",");

/** Visible, focusable descendants of root. */
export function focusables(root) {
    return [...root.querySelectorAll(FOCUSABLE)].filter(
        (el) => !el.closest("[hidden], [inert]") && el.getClientRects().length > 0,
    );
}

/**
 * Read data-* attributes into an options object, typed by the defaults.
 *   readOptions(el, { breakpoint: 960, hover: false })
 *   <nav data-breakpoint="1024" data-hover>  →  { breakpoint: 1024, hover: true }
 */
export function readOptions(el, defaults) {
    const options = { ...defaults };
    for (const [key, fallback] of Object.entries(defaults)) {
        const raw = el.dataset[key];
        if (raw === undefined) continue;
        if (typeof fallback === "boolean") options[key] = raw !== "false";
        else if (typeof fallback === "number") options[key] = Number(raw);
        else options[key] = raw;
    }
    return options;
}

/**
 * Run a callback now and whenever a media query changes.
 * @returns {() => void} unsubscribe
 */
export function onMedia(query, callback) {
    const mq = matchMedia(query);
    const handler = () => callback(mq.matches);
    mq.addEventListener("change", handler);
    handler();
    return () => mq.removeEventListener("change", handler);
}

/** Dispatch a namespaced, bubbling custom event: "facade:<name>". */
export function emit(el, name, detail = {}) {
    return el.dispatchEvent(
        new CustomEvent(`facade:${name}`, { bubbles: true, cancelable: true, detail }),
    );
}

export const prefersReducedMotion = () =>
    matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Move focus within a list of elements using arrow-key semantics. */
export function moveFocus(list, current, key, { wrap = true } = {}) {
    const index = list.indexOf(current);
    let next = index;
    if (key === "next") next = index + 1;
    if (key === "prev") next = index - 1;
    if (key === "first") next = 0;
    if (key === "last") next = list.length - 1;
    if (wrap) next = (next + list.length) % list.length;
    else next = Math.max(0, Math.min(list.length - 1, next));
    list[next]?.focus();
    return list[next];
}
