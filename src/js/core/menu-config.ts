// Menu configs for <nav data-component="menu" data-config="<key>">. Kept out of the menu chunk so
// registering a config doesn't load the menu behaviour before a page uses it.
import type { MenuOptions } from '../components/menu';

export interface MenuLink {
  label: string;
  href: string;
  description?: string;
  external?: boolean;
}

export interface MenuColumn {
  heading?: string;
  items: MenuEntry[];
}

export interface MenuParent {
  label: string;
  /** Defaults to "mega" when columns are given. */
  variant?: 'dropdown' | 'mega';
  /** Adds a split link + toggle. */
  href?: string;
  items?: MenuEntry[];
  columns?: MenuColumn[];
  featured?: { heading: string; text?: string; link?: MenuLink };
  /** "View all" style link at the end of a panel. */
  footer?: MenuLink;
}

export type MenuEntry = MenuLink | MenuParent;

export interface MenuConfig {
  /** aria-label of the nav. */
  label?: string;
  toggleLabel?: string;
  options?: Partial<MenuOptions>;
  items: MenuEntry[];
}

const configs = new Map<string, MenuConfig>();

/** Make a config available to <nav data-component="menu" data-config="<key>">. */
export function registerMenu(key: string, config: MenuConfig): void {
  configs.set(key, config);
}

export const getMenuConfig = (key: string): MenuConfig | undefined => configs.get(key);
