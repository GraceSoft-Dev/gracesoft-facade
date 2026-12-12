/*
 * GraceSoft Facade: behaviour layer.
 * Tiny, dependency-free, CSP-safe. Auto-initialises on load unless <html data-gs-no-auto-init>.
 *
 * 2.x components (ported from gracesoft-facade-static) load lazily: an element with
 * data-component="<name>" pulls in that component's chunk, now or when it is added later.
 * 1.x behaviours (gs-* / data-gs-*) stay in the main bundle.
 */
import { watchComponents } from './core/registry';
import { markCurrentLinks } from './core/site';
import type { ToasterHandle, ToasterOptions } from './components/toast';
import { initBanners } from './banner';
import { initButtons } from './button';
import { initDialogs } from './dialog';
import { initFields } from './fields';
import { initIcons } from './icons';
import { initLogos } from './logo';
import { initNav } from './nav';
import { initStage } from './stage';
import { initTheme } from './theme';

export {
  COMPONENTS,
  destroyComponents,
  getInstance,
  initComponents,
  register,
  watchComponents,
  type ComponentInit,
  type ComponentLoader,
} from './core/registry';
export { isCurrentUrl, markCurrentLinks } from './core/site';
export { registerMenu, type MenuConfig, type MenuEntry } from './core/menu-config';
export { emit } from './core/utils';
export type { Accordion } from './components/accordion';
export type { AttrSwitch } from './components/attr-switch';
export type { Carousel } from './components/carousel';
export type { Combobox } from './components/combobox';
export type { Disclosure } from './components/disclosure';
export type { Dismissible } from './components/dismissible';
export type { Dropdown } from './components/dropdown';
export type { Footer } from './components/footer';
export type { FormValidation } from './components/form-validation';
export type { HeadingAnchors } from './components/heading-anchors';
export type { Kanban } from './components/kanban';
export type { Menu } from './components/menu';
export type { Modal } from './components/modal';
export type { Popover } from './components/popover';
export type { ResponsiveTable } from './components/responsive-table';
export type { Scrollspy } from './components/scrollspy';
export type { SortableTable } from './components/sortable-table';
export type { Stepper } from './components/stepper';
export type { Tabs } from './components/tabs';
export type { ThemeSwitcher } from './components/theme-switcher';
export type { Toc } from './components/toc';
export type { Toaster, ToasterHandle, ToasterOptions, ToasterVariant } from './components/toast';
export type { Tooltip } from './components/tooltip';
export type { TreeView } from './components/tree-view';
export { announce } from './announce';
export { dismiss, initBanners, isDismissed } from './banner';
export { initButtons, resetFormLoading, setButtonLoading } from './button';
export { closeDialog, initDialogs, openDialog } from './dialog';
export { initFields, linkField, setFieldError } from './fields';
export {
  createIcon,
  iconSpec,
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
  LEGACY_THEME_STORAGE_KEY,
  THEME_CHANGE_EVENT,
  THEME_EVENT,
  THEME_STORAGE_KEY,
  type Theme,
  type ThemeChoice,
} from './theme';

/**
 * Show a toast in the page's data-component="toaster" region (2.x markup). Loads the toaster
 * chunk on first use. The 1.x `toast()` (gs-toast markup) is unchanged.
 */
export async function showToast(options: ToasterOptions): Promise<ToasterHandle> {
  const { showToast: show } = await import('./components/toast');
  return show(options);
}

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
  markCurrentLinks();
  watchComponents();
  document.documentElement.dataset.ready = '';
  document.dispatchEvent(new CustomEvent('facade:ready'));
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
