// Dismissible banners: `.gs-banner[data-gs-dismissible="<key>"]` with a `[data-gs-dismiss]` button.
// Dismissal lasts for the browser session (sessionStorage), never a cookie.
const PREFIX = 'gs-dismissed:';
let initialised = false;
const memory = new Set<string>();

export function isDismissed(key: string): boolean {
  try {
    return sessionStorage.getItem(PREFIX + key) === '1';
  } catch {
    return memory.has(key);
  }
}

export function dismiss(key: string): void {
  memory.add(key);
  try {
    sessionStorage.setItem(PREFIX + key, '1');
  } catch {
    // Storage blocked: dismissed for this page only.
  }
}

/** Hide already-dismissed banners and handle dismiss clicks. Safe to call more than once. */
export function initBanners(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-gs-dismissible]').forEach((banner) => {
    if (isDismissed(banner.dataset.gsDismissible ?? '')) banner.hidden = true;
  });
  if (initialised) return;
  initialised = true;
  document.addEventListener('click', (event) => {
    const button = (event.target as Element | null)?.closest('[data-gs-dismiss]');
    const banner = button?.closest<HTMLElement>('[data-gs-dismissible]');
    if (!banner) return;
    dismiss(banner.dataset.gsDismissible ?? '');
    banner.hidden = true;
    // Keep focus on the page rather than losing it to <body>.
    const next = document.querySelector<HTMLElement>('main, [role="main"]');
    if (next) {
      if (!next.hasAttribute('tabindex')) next.setAttribute('tabindex', '-1');
      next.focus({ preventScroll: true });
    }
  });
}
