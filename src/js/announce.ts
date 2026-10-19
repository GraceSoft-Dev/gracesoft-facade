// Shared polite live region for short status announcements (theme changes, loading states).
let region: HTMLElement | null = null;

function getRegion(): HTMLElement {
  if (region && document.body.contains(region)) return region;
  region = document.createElement('div');
  region.className = 'gs-sr-only';
  region.setAttribute('role', 'status');
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('data-gs-announcer', '');
  document.body.appendChild(region);
  return region;
}

/** Announce a message to assistive technology without moving focus. */
export function announce(message: string): void {
  const el = getRegion();
  el.textContent = '';
  // A separate task ensures repeated identical messages are still announced.
  setTimeout(() => {
    el.textContent = message;
  }, 50);
}
