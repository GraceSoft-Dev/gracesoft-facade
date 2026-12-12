/*
 * GraceSoft Facade: theme-init (inline head script).
 *
 * Inline this file's built output (dist/theme-init.js) in <head>, before any stylesheet, so the
 * theme is applied before first paint. It is CSP-friendly: add your nonce, or allow the published
 * SHA-256 hash from dist/theme-init.json. It never needs 'unsafe-inline'.
 *
 * A classic script (no imports/exports), kept deliberately tiny. Mirrors resolve logic in theme.ts.
 * Reads "gs-theme". A choice saved under an older key is moved over once: "facade:theme" (the
 * static site), then any keys the product lists on <html data-gs-theme-keys="my-old-theme">. The
 * list is markup, not script, so every product keeps the one published hash.
 */
(function () {
  const root = document.documentElement;
  let choice = 'system';
  try {
    let stored = localStorage.getItem('gs-theme');
    if (stored === null) {
      const keys = 'facade:theme ' + (root.getAttribute('data-gs-theme-keys') || '');
      for (const key of keys.trim().split(/\s+/)) {
        const old = localStorage.getItem(key);
        if (stored === null && (old === 'light' || old === 'dark')) stored = old;
        localStorage.removeItem(key);
      }
      if (stored !== null) localStorage.setItem('gs-theme', stored);
    }
    if (stored === 'light' || stored === 'dark') choice = stored;
  } catch {
    // Storage blocked: fall back to system.
  }
  const theme =
    choice === 'system'
      ? window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : choice;
  root.setAttribute('data-theme', theme);
  root.setAttribute('data-gs-theme-choice', choice);
})();
