/*
 * GraceSoft Facade: behaviour layer (layer 5).
 * Tiny, dependency-free, CSP-safe. Auto-initialises on load unless <html data-gs-no-auto-init>.
 */
import { initTheme } from './theme';

export { announce } from './announce';
export {
  applyTheme,
  cycleTheme,
  getThemeChoice,
  initTheme,
  resolveTheme,
  setTheme,
  THEME_EVENT,
  THEME_STORAGE_KEY,
  type Theme,
  type ThemeChoice,
} from './theme';

/** Initialise every Facade behaviour. Idempotent. */
export function initFacade(): void {
  initTheme();
}

if (
  typeof document !== 'undefined' &&
  !document.documentElement.hasAttribute('data-gs-no-auto-init')
) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFacade, { once: true });
  } else {
    initFacade();
  }
}
