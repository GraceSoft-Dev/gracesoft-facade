/*
 * GraceSoft Facade: theme-init (inline head script).
 *
 * Inline this file's built output (dist/theme-init.js) in <head>, before any stylesheet, so the
 * theme is applied before first paint. It is CSP-friendly: add your nonce, or allow the published
 * SHA-256 hash from dist/theme-init.json. It never needs 'unsafe-inline'.
 *
 * A classic script (no imports/exports), kept deliberately tiny. Mirrors resolve logic in theme.ts.
 * Reads "gs-theme"; a choice saved by the static site under "facade:theme" is moved over once.
 */
(function () {
  const root = document.documentElement;
  let choice = 'system';
  try {
    let stored = localStorage.getItem('gs-theme');
    if (stored === null) {
      stored = localStorage.getItem('facade:theme');
      if (stored === 'light' || stored === 'dark') localStorage.setItem('gs-theme', stored);
      localStorage.removeItem('facade:theme');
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
