// Mobile navigation: `[data-gs-nav-toggle][aria-controls]` shows/hides the controlled nav.
let initialised = false;

function navFor(toggle: HTMLElement): HTMLElement | null {
  return document.getElementById(toggle.getAttribute('aria-controls') ?? '');
}

export function setNavOpen(toggle: HTMLElement, open: boolean): void {
  const nav = navFor(toggle);
  if (!nav) return;
  toggle.setAttribute('aria-expanded', String(open));
  if (open) nav.setAttribute('data-open', '');
  else nav.removeAttribute('data-open');
}

function openToggles(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[data-gs-nav-toggle][aria-expanded="true"]')];
}

export function initNav(): void {
  document.querySelectorAll<HTMLElement>('[data-gs-nav-toggle]').forEach((t) => {
    if (!t.hasAttribute('aria-expanded')) t.setAttribute('aria-expanded', 'false');
  });
  if (initialised) return;
  initialised = true;

  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const toggle = target?.closest<HTMLElement>('[data-gs-nav-toggle]');
    if (toggle) {
      setNavOpen(toggle, toggle.getAttribute('aria-expanded') !== 'true');
      if (toggle.getAttribute('aria-expanded') === 'true') {
        navFor(toggle)?.querySelector<HTMLElement>('a, button')?.focus();
      }
      return;
    }
    for (const t of openToggles()) {
      const nav = navFor(t);
      // Following a link, or clicking outside, closes the menu.
      if (!nav?.contains(target) || target?.closest('a')) setNavOpen(t, false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    for (const t of openToggles()) {
      setNavOpen(t, false);
      t.focus();
    }
  });

  if (typeof matchMedia === 'function') {
    matchMedia('(width >= 48rem)').addEventListener('change', (e) => {
      if (e.matches) openToggles().forEach((t) => setNavOpen(t, false));
    });
  }
}
