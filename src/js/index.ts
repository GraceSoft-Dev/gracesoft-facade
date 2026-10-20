/*
 * GraceSoft Facade: behaviour layer (layer 5).
 * Tiny, dependency-free, CSP-safe. Auto-initialises on load unless <html data-gs-no-auto-init>.
 */
import { initBanners } from './banner';
import { initButtons } from './button';
import { initDialogs } from './dialog';
import { initFields } from './fields';
import { initIcons } from './icons';
import { initLogos } from './logo';
import { initNav } from './nav';
import { initStage } from './stage';
import { initTheme } from './theme';

export { announce } from './announce';
export { dismiss, initBanners, isDismissed } from './banner';
export { initButtons, resetFormLoading, setButtonLoading } from './button';
export { closeDialog, initDialogs, openDialog } from './dialog';
export { initFields, linkField, setFieldError } from './fields';
export {
  createIcon,
  ICON_SETS,
  iconBase,
  iconHTML,
  initIcons,
  renderIcons,
  type IconOptions,
} from './icons';
export { initNav, setNavOpen } from './nav';
export { toast, type ToastOptions, type ToastVariant } from './toast';
export { darkVariant, initLogos, updateLogos } from './logo';
export {
  getFeedbackUrl,
  getStage,
  initStage,
  normaliseStage,
  renderStage,
  STAGE_LABELS,
  STAGES,
  type Stage,
} from './stage';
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
  initIcons();
  initLogos();
  initStage();
  initBanners();
  initButtons();
  initFields();
  initDialogs();
  initNav();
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
