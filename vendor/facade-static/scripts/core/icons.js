/**
 * Icons — inlines SVG icons from the packs in scripts/config/icons.js
 * (Lucide by default, Phosphor alongside).
 *
 *   <span data-icon="search"></span>
 *   <span data-icon="ph:github-logo" data-icon-weight="fill"></span>
 *   <span data-icon="chevron-down">▾</span>          ← text fallback, replaced on load
 *   <span data-icon="mail" data-icon-label="Email"></span>  ← meaningful (role="img")
 *
 * Accessibility
 *   - Icons are decorative by default: aria-hidden="true" and focusable="false", so the
 *     control's visible text (or a .visually-hidden span) stays its accessible name.
 *   - Give data-icon-label only when the icon is the sole carrier of meaning.
 *
 * Robustness / SEO
 *   - Inline SVG uses currentColor, so icons follow text colour, hover and both themes.
 *   - The host keeps a 1em box (styles/facade.css) so nothing shifts when icons arrive.
 *   - If a fetch fails the fallback text (if any) stays and the page still works;
 *     icons never hold content crawlers need.
 *   - Icons added later (rendered menus, toasts …) are picked up by a MutationObserver.
 *
 * State hook: [data-icon-loaded], [data-icon-error]
 */
import { icons as config } from "../config/icons.js";
import { resolveFromRoot } from "./site.js";

/** @type {Map<string, Promise<SVGSVGElement>>} */
const cache = new Map();
const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * @param {string} spec  "name", "pack:name"
 * @param {string} [weight]
 */
export function iconUrl(spec, weight) {
    const [rawPack, name] = spec.includes(":") ? spec.split(":", 2) : [config.defaultPack, spec];
    const packName = config.aliases[rawPack] ?? rawPack;
    const pack = config.packs[packName];
    if (!pack) throw new Error(`[facade] Unknown icon pack "${rawPack}"`);
    return resolveFromRoot(pack.url(name, weight ?? pack.defaultWeight));
}

function load(url) {
    if (!cache.has(url)) {
        const job = fetch(url)
            .then((response) => {
                if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
                return response.text();
            })
            .then((text) => {
                const doc = new DOMParser().parseFromString(text, "image/svg+xml");
                const svg = doc.documentElement;
                if (svg.namespaceURI !== SVG_NS || svg.localName !== "svg") throw new Error("Not an SVG");
                sanitise(svg);
                return /** @type {SVGSVGElement} */ (document.importNode(svg, true));
            });
        job.catch(() => cache.delete(url)); // allow a retry later
        cache.set(url, job);
    }
    return cache.get(url);
}

/** Strip anything executable; icons are drawing instructions only. */
function sanitise(svg) {
    svg.querySelectorAll("script, foreignObject").forEach((node) => node.remove());
    for (const node of [svg, ...svg.querySelectorAll("*")]) {
        for (const { name, value } of [...node.attributes]) {
            if (/^on/i.test(name) || (/href$/i.test(name) && /^\s*javascript:/i.test(value))) {
                node.removeAttribute(name);
            }
        }
    }
    // Size comes from CSS (1em), not the source file.
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    svg.removeAttribute("class");
}

/**
 * Render one [data-icon] host.
 * @param {HTMLElement} host
 */
export async function renderIcon(host) {
    const spec = host.dataset.icon;
    const key = `${spec}|${host.dataset.iconWeight ?? ""}`;
    if (!spec || host.dataset.iconRendered === key) return;
    host.dataset.iconRendered = key;

    const label = host.dataset.iconLabel;
    if (label) {
        host.setAttribute("role", "img");
        host.setAttribute("aria-label", label);
        host.removeAttribute("aria-hidden");
    } else {
        host.setAttribute("aria-hidden", "true");
    }

    try {
        const svg = /** @type {SVGSVGElement} */ ((await load(iconUrl(spec, host.dataset.iconWeight))).cloneNode(true));
        if (host.dataset.iconRendered !== key) return; // changed while loading
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");
        host.replaceChildren(svg);
        host.dataset.iconLoaded = "";
        delete host.dataset.iconError;
    } catch (error) {
        host.dataset.iconError = "";
        delete host.dataset.iconRendered;
        console.warn(`[facade] Could not load icon "${spec}":`, error);
    }
}

/**
 * Render every [data-icon] inside root.
 * @param {ParentNode} [root=document]
 */
export function renderIcons(root = document) {
    const hosts = [...root.querySelectorAll("[data-icon]")];
    if (root instanceof HTMLElement && root.matches("[data-icon]")) hosts.unshift(root);
    return Promise.all(hosts.map(renderIcon));
}

/**
 * Render now, then keep rendering icons that are added or changed later.
 * @param {Element} [root=document.documentElement]
 * @returns {() => void} stop watching
 */
export function watchIcons(root = document.documentElement) {
    renderIcons(root);
    const observer = new MutationObserver((records) => {
        for (const record of records) {
            if (record.type === "attributes") renderIcon(/** @type {HTMLElement} */ (record.target));
            else record.addedNodes.forEach((node) => node instanceof HTMLElement && renderIcons(node));
        }
    });
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-icon", "data-icon-weight"] });
    return () => observer.disconnect();
}
