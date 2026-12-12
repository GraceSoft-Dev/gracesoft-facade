// Current-page helpers. Ported from gracesoft-facade-static scripts/core/site.js.
// Static's root-relative path resolution and HTML partial includes are site-specific and stay in
// static: a product's server renders its own header and footer (Blade, SvelteKit, …).

/**
 * Does a URL point at the page currently loaded (ignoring index.html / trailing slash)?
 * The query string counts: ?page=2 is a different page from ?page=3 (pagination).
 * Fragment links (#section) are never "current page".
 */
export function isCurrentUrl(href: string): boolean {
  const url = new URL(href, location.href);
  return (
    url.origin === location.origin &&
    !url.hash &&
    url.search === location.search &&
    normalise(url.pathname) === normalise(location.pathname)
  );
}

function normalise(pathname: string): string {
  return pathname.replace(/index\.html$/, '').replace(/\/$/, '') || '/';
}

/** Mark links that point at the current page with aria-current="page" (unless already set). */
export function markCurrentLinks(root: ParentNode = document): void {
  // [data-placeholder] links point somewhere temporary and must never claim "current page".
  root
    .querySelectorAll<HTMLAnchorElement>('nav a[href]:not([data-placeholder]):not([aria-current])')
    .forEach((link) => {
      if (isCurrentUrl(link.href)) link.setAttribute('aria-current', 'page');
    });
}
