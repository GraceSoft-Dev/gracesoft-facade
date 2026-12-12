/**
 * Site root resolution.
 *
 * Every page lives at a different depth (/, /elements/, /components/…).
 * Partials and navigation config write paths relative to the SITE ROOT
 * (e.g. "components/tabs.html"), and this module turns them into URLs that
 * work no matter which page is loaded or which sub-path the site is hosted on.
 */

/**
 * The site root. In this repo, scripts/core/site.js → ../../. In a product using the built
 * package the module lives somewhere else, so the page names its root instead:
 *   <meta name="facade-root" content="/">
 */
const rootMeta = globalThis.document?.querySelector('meta[name="facade-root"]');
export const siteRoot = rootMeta
    ? new URL(rootMeta.content, location.href)
    : new URL(/* @vite-ignore */ "../../", import.meta.url);

const ABSOLUTE = /^(?:[a-z][a-z\d+\-.]*:|\/\/|\/|#|\?)/i;

/**
 * Resolve a root-relative path. Absolute URLs, protocol URLs (mailto:, tel:),
 * root paths and fragments are returned untouched.
 * @param {string} path
 * @returns {string}
 */
export function resolveFromRoot(path) {
    if (!path || ABSOLUTE.test(path)) return path;
    const url = new URL(path, siteRoot);
    return url.origin === location.origin
        ? url.pathname + url.search + url.hash
        : url.href;
}

/**
 * Rewrite href/src/action attributes inside a fragment so root-relative
 * paths resolve correctly from the current page.
 * @param {ParentNode} fragment
 */
export function rebaseUrls(fragment) {
    for (const attr of ["href", "src", "action", "poster"]) {
        fragment.querySelectorAll(`[${attr}]`).forEach((el) => {
            el.setAttribute(attr, resolveFromRoot(el.getAttribute(attr)));
        });
    }
}

/**
 * Mark links that point at the current page with aria-current="page".
 * @param {ParentNode} [root=document]
 */
export function markCurrentLinks(root = document) {
    // [data-placeholder] links point somewhere temporary and must never claim "current page".
    root.querySelectorAll("nav a[href]:not([data-placeholder])").forEach((link) => {
        if (isCurrentUrl(link.href)) link.setAttribute("aria-current", "page");
    });
}

/**
 * Does a URL point at the page currently loaded (ignoring index.html / trailing slash)?
 * The query string counts: ?page=2 is a different page from ?page=3 (pagination).
 * Fragment links (#section) are never "current page".
 * @param {string} href
 */
export function isCurrentUrl(href) {
    const url = new URL(href, location.href);
    return url.origin === location.origin && !url.hash && url.search === location.search
        && normalise(url.pathname) === normalise(location.pathname);
}

function normalise(pathname) {
    return pathname.replace(/index\.html$/, "").replace(/\/$/, "") || "/";
}
