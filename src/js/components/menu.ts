/**
 * Menu: site navigation that scales from a link bar to dropdowns, flyouts and mega menus.
 * Ported from gracesoft-facade-static.
 *
 * Pattern: WAI-ARIA disclosure navigation (buttons with aria-expanded showing panels), not
 * role="menu", which is for application menus.
 *
 * <nav data-component="menu" aria-label="Primary" data-breakpoint="960" data-hover="false"
 *      data-hover-delay="120" data-close-on-navigate="true">
 *   <button type="button" data-menu-toggle hidden>Menu</button>
 *   <ul data-menu-list>
 *     <li><a href="/">Home</a></li>
 *     <li data-menu-item>
 *       <button type="button" data-menu-trigger>Products</button>
 *       <div data-menu-panel data-variant="dropdown|mega"><ul>…</ul></div>
 *     </li>
 *     <li data-menu-item>                                   ← split: link + toggle
 *       <div data-menu-split><a href="/docs">Docs</a>
 *         <button type="button" data-menu-trigger aria-label="Docs submenu">▾</button></div>
 *       <div data-menu-panel>…</div>
 *     </li>
 *   </ul>
 * </nav>
 *
 * From config: `registerMenu('primary', config)` then <nav data-component="menu" data-config="primary">,
 * or call `renderMenu(nav, config)` yourself.
 *
 * State hooks: nav[data-mode="mobile|desktop"], nav[data-mobile-open], li[data-open],
 * li[data-variant], li[data-depth], li[data-current-trail]
 * Events: facade:menu-open / facade:menu-close { item, trigger, panel }, facade:menu-mode { mode },
 * facade:menu-mobile { open }
 */
import {
  getMenuConfig,
  type MenuConfig,
  type MenuEntry,
  type MenuLink,
  type MenuParent,
} from '../core/menu-config';
import { isCurrentUrl } from '../core/site';
import { closestTo, emit, ensureId, focusables, onMedia, readOptions } from '../core/utils';

export type { MenuColumn, MenuConfig, MenuEntry, MenuLink, MenuParent } from '../core/menu-config';

const DEFAULTS = {
  breakpoint: 960,
  hover: false,
  hoverDelay: 120,
  closeOnNavigate: true,
  config: '',
};
export type MenuOptions = typeof DEFAULTS;

const TRIGGER = ':scope > [data-menu-trigger], :scope > [data-menu-split] > [data-menu-trigger]';
const PANEL = ':scope > [data-menu-panel]';
const BAR_CONTROLS =
  ':scope > a, :scope > button, :scope > [data-menu-split] > a, :scope > [data-menu-split] > button';

interface Parts {
  trigger: HTMLElement;
  panel: HTMLElement;
}

export class Menu {
  readonly nav: HTMLElement;
  readonly options: MenuOptions;
  readonly toggle: HTMLElement | null;
  readonly list: HTMLElement;
  readonly items: HTMLElement[];
  mode: 'mobile' | 'desktop' = 'desktop';
  mobileOpen = false;
  private readonly hoverTimers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
  private readonly listeners: [EventTarget, string, EventListener][] = [];
  private readonly unwatch: () => void;

  constructor(nav: HTMLElement, options: Partial<MenuOptions> = {}) {
    this.nav = nav;
    this.options = { ...readOptions(nav, DEFAULTS), ...options };
    this.toggle = nav.querySelector('[data-menu-toggle]');
    const list = nav.querySelector<HTMLElement>('[data-menu-list]');
    if (!list) throw new Error('[facade] Menu requires a [data-menu-list]');
    this.list = list;
    this.items = [...nav.querySelectorAll<HTMLElement>('[data-menu-item]')].filter((item) =>
      item.querySelector(PANEL),
    );

    this.setup();
    this.bind();
    this.unwatch = onMedia(`(min-width: ${this.options.breakpoint}px)`, (desktop) =>
      this.setMode(desktop ? 'desktop' : 'mobile'),
    );
  }

  /* ── setup ── */

  parts(item: HTMLElement): Parts {
    return {
      trigger: item.querySelector<HTMLElement>(TRIGGER) as HTMLElement,
      panel: item.querySelector<HTMLElement>(PANEL) as HTMLElement,
    };
  }

  private setup(): void {
    ensureId(this.list, 'menu-list');
    this.toggle?.setAttribute('aria-controls', this.list.id);
    this.toggle?.setAttribute('aria-expanded', 'false');

    for (const item of this.items) {
      const { trigger, panel } = this.parts(item);
      ensureId(panel, 'menu-panel');
      if (!trigger) continue;
      trigger.setAttribute('aria-controls', panel.id);
      trigger.setAttribute('aria-expanded', 'false');
      if (trigger instanceof HTMLButtonElement && !trigger.hasAttribute('type'))
        trigger.type = 'button';
      panel.hidden = true;
      item.dataset.variant = panel.dataset.variant ?? 'dropdown';
      item.dataset.depth = String(this.depth(item));
    }

    // Highlight the branch that contains the current page.
    this.nav.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((link) => {
      if (!isCurrentUrl(link.href)) return;
      let item = link.closest<HTMLElement>('[data-menu-item]');
      while (item && this.nav.contains(item)) {
        item.dataset.currentTrail = '';
        item = item.parentElement?.closest<HTMLElement>('[data-menu-item]') ?? null;
      }
    });
  }

  depth(item: HTMLElement): number {
    let depth = 0;
    let parent = item.parentElement?.closest('[data-menu-item]');
    while (parent && this.nav.contains(parent)) {
      depth++;
      parent = parent.parentElement?.closest('[data-menu-item]');
    }
    return depth;
  }

  private on<K extends keyof HTMLElementEventMap>(
    target: EventTarget,
    type: K,
    fn: (e: HTMLElementEventMap[K]) => void,
  ): void {
    target.addEventListener(type, fn as EventListener);
    this.listeners.push([target, type, fn as EventListener]);
  }

  private bind(): void {
    this.on(this.nav, 'click', (e) => this.handleClick(e));
    this.on(this.nav, 'keydown', (e) => this.handleKeydown(e));
    this.on(this.nav, 'focusout', (e) => this.handleFocusOut(e));
    this.on(this.nav, 'pointerover', (e) => this.handleHover(e, true));
    this.on(this.nav, 'pointerout', (e) => this.handleHover(e, false));
    this.on(document, 'pointerdown', (e) => this.handleDocumentPointer(e));
  }

  destroy(): void {
    this.unwatch();
    for (const [target, type, fn] of this.listeners) target.removeEventListener(type, fn);
    this.listeners.length = 0;
    this.hoverTimers.forEach((t) => clearTimeout(t));
    for (const item of this.items) this.parts(item).panel.hidden = false;
    this.list.hidden = false;
    if (this.toggle) this.toggle.hidden = true;
  }

  /* ── state ── */

  get isDesktop(): boolean {
    return this.mode === 'desktop';
  }

  isOpen(item: HTMLElement): boolean {
    return item.hasAttribute('data-open');
  }

  open(
    item: HTMLElement,
    { focus = null, by = 'click' }: { focus?: 'first' | 'last' | null; by?: string } = {},
  ): void {
    const { trigger, panel } = this.parts(item);
    // Close every open item that is not this one or one of its ancestors.
    for (const other of this.items)
      if (other !== item && this.isOpen(other) && !other.contains(item)) this.close(other);

    if (!this.isOpen(item)) {
      trigger.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      item.dataset.open = '';
      emit(this.nav, 'menu-open', { item, trigger, panel });
    }
    item.dataset.openedBy = by;

    if (focus) {
      const targets = focusables(panel);
      (focus === 'last' ? targets[targets.length - 1] : targets[0])?.focus();
    }
  }

  close(item: HTMLElement, { focusTrigger = false } = {}): void {
    const { trigger, panel } = this.parts(item);
    item
      .querySelectorAll<HTMLElement>('[data-menu-item][data-open]')
      .forEach((child) => this.close(child));
    if (this.isOpen(item)) {
      trigger.setAttribute('aria-expanded', 'false');
      panel.hidden = true;
      delete item.dataset.open;
      delete item.dataset.openedBy;
      emit(this.nav, 'menu-close', { item, trigger, panel });
    }
    if (focusTrigger) trigger.focus();
  }

  toggleItem(item: HTMLElement): void {
    if (this.isOpen(item)) this.close(item);
    else this.open(item);
  }

  closeAll(): void {
    this.items.filter((item) => this.isOpen(item)).forEach((item) => this.close(item));
  }

  setMobileOpen(open: boolean): void {
    if (!this.toggle) return;
    this.mobileOpen = open;
    this.list.hidden = !open;
    this.toggle.setAttribute('aria-expanded', String(open));
    if (open) this.nav.dataset.mobileOpen = '';
    else delete this.nav.dataset.mobileOpen;
    if (!open) {
      this.closeAll();
      if (this.list.contains(document.activeElement)) this.toggle.focus();
    }
    emit(this.nav, 'menu-mobile', { open });
  }

  setMode(mode: 'mobile' | 'desktop'): void {
    this.mode = mode;
    this.nav.dataset.mode = mode;
    this.closeAll();

    if (!this.toggle) {
      this.list.hidden = false;
    } else if (mode === 'mobile') {
      this.toggle.hidden = false;
      this.setMobileOpen(false);
    } else {
      this.toggle.hidden = true;
      this.mobileOpen = false;
      this.list.hidden = false;
      this.toggle.setAttribute('aria-expanded', 'false');
      delete this.nav.dataset.mobileOpen;
    }
    emit(this.nav, 'menu-mode', { mode });
  }

  /* ── events ── */

  private handleClick(event: MouseEvent): void {
    if (this.toggle && closestTo(event, '[data-menu-toggle]') === this.toggle) {
      this.setMobileOpen(!this.mobileOpen);
      return;
    }

    const trigger = closestTo(event, '[data-menu-trigger]');
    if (trigger && this.nav.contains(trigger)) {
      const item = trigger.closest<HTMLElement>('[data-menu-item]');
      if (!item) return;
      // A click right after a hover-open keeps the panel open.
      if (this.isOpen(item) && item.dataset.openedBy === 'hover') item.dataset.openedBy = 'click';
      else this.toggleItem(item);
      return;
    }

    const link = closestTo<HTMLAnchorElement>(event, 'a[href]');
    if (link && this.options.closeOnNavigate && !link.getAttribute('href')?.startsWith('#')) {
      this.closeAll();
      if (this.mobileOpen) this.setMobileOpen(false);
    }
  }

  private handleFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.nav.contains(next) && this.isDesktop) this.closeAll();
  }

  private handleDocumentPointer(event: PointerEvent): void {
    if (this.nav.contains(event.target as Node)) return;
    this.closeAll();
    if (this.mobileOpen) this.setMobileOpen(false);
  }

  private handleHover(event: PointerEvent, entering: boolean): void {
    if (!this.options.hover || !this.isDesktop || event.pointerType !== 'mouse') return;
    const item = closestTo(event, '[data-menu-item]');
    if (!item || !this.items.includes(item)) return;
    // Ignore moves between children of the same item.
    if (event.relatedTarget && item.contains(event.relatedTarget as Node)) return;

    clearTimeout(this.hoverTimers.get(item));
    this.hoverTimers.set(
      item,
      setTimeout(() => {
        if (entering)
          this.open(item, { by: this.isOpen(item) ? (item.dataset.openedBy ?? 'hover') : 'hover' });
        else if (item.dataset.openedBy === 'hover') this.close(item);
      }, this.options.hoverDelay),
    );
  }

  /** Focusable controls on the top-level bar, in order. */
  private barControls(): HTMLElement[] {
    return [...this.list.children].flatMap((li) => [
      ...li.querySelectorAll<HTMLElement>(BAR_CONTROLS),
    ]);
  }

  private handleKeydown(event: KeyboardEvent): void {
    const { key } = event;
    const target = event.target;
    if (!(target instanceof HTMLElement) || event.altKey || event.ctrlKey || event.metaKey) return;

    if (key === 'Escape') {
      const item = target.closest<HTMLElement>('[data-menu-item][data-open]');
      if (item && this.nav.contains(item)) {
        event.preventDefault();
        this.close(item, { focusTrigger: true });
      } else if (this.mobileOpen) {
        event.preventDefault();
        this.setMobileOpen(false);
        this.toggle?.focus();
      }
      return;
    }

    const bar = this.barControls();
    const onBar = bar.includes(target);
    const triggerItem = target.matches('[data-menu-trigger]')
      ? target.closest<HTMLElement>('[data-menu-item]')
      : null;
    const panel = target.closest<HTMLElement>('[data-menu-panel]');
    const panelItem = panel?.closest<HTMLElement>('[data-menu-item]') ?? null;
    const stop = () => event.preventDefault();

    // Top-level bar (desktop, horizontal).
    if (onBar && this.isDesktop) {
      const index = bar.indexOf(target);
      const go = (i: number) => bar[(i + bar.length) % bar.length].focus();
      const moves: Record<string, number> = {
        ArrowRight: index + 1,
        ArrowLeft: index - 1,
        Home: 0,
        End: bar.length - 1,
      };
      if (key in moves) {
        stop();
        go(moves[key]);
        return;
      }
    }

    // Trigger: open and move into the panel.
    if (triggerItem && (key === 'ArrowDown' || key === 'ArrowUp')) {
      const nested = this.depth(triggerItem) > 0;
      if (!nested || this.isOpen(triggerItem)) {
        stop();
        this.open(triggerItem, { focus: key === 'ArrowUp' ? 'last' : 'first', by: 'keyboard' });
        return;
      }
    }
    if (triggerItem && key === 'ArrowRight' && this.depth(triggerItem) > 0 && this.isDesktop) {
      stop();
      this.open(triggerItem, { focus: 'first', by: 'keyboard' });
      return;
    }

    // Inside a panel.
    if (panel && panelItem && !onBar) {
      const controls = focusables(panel).filter((el) => el.closest('[data-menu-panel]') === panel);
      const index = controls.indexOf(target);
      const go = (i: number) => controls[Math.max(0, Math.min(controls.length - 1, i))]?.focus();

      if (key === 'ArrowDown') return void (stop(), go(index + 1));
      if (key === 'ArrowUp') {
        stop();
        if (index <= 0) this.close(panelItem, { focusTrigger: true });
        else go(index - 1);
        return;
      }
      if (key === 'Home') return void (stop(), go(0));
      if (key === 'End') return void (stop(), go(controls.length - 1));

      if (!this.isDesktop) return;
      const depth = this.depth(panelItem);
      if (key === 'ArrowLeft' && depth > 0) {
        stop();
        this.close(panelItem, { focusTrigger: true });
        return;
      }
      if (
        (key === 'ArrowLeft' || key === 'ArrowRight') &&
        depth === 0 &&
        panelItem.dataset.variant !== 'mega'
      ) {
        // Leave the dropdown and move along the bar.
        stop();
        const barIndex = bar.indexOf(this.parts(panelItem).trigger);
        this.close(panelItem);
        bar[(barIndex + (key === 'ArrowRight' ? 1 : -1) + bar.length) % bar.length]?.focus();
      }
    }
  }
}

/* ── Config renderer ── */

let descCount = 0;

function el(
  tag: string,
  attrs: Record<string, string | boolean | undefined> = {},
  ...children: (Node | string | undefined)[]
): HTMLElement {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === undefined || value === false) continue;
    node.setAttribute(name, value === true ? '' : value);
  }
  node.append(...children.filter((c): c is Node | string => c !== undefined));
  return node;
}

const isParent = (entry: MenuEntry): entry is MenuParent =>
  Boolean((entry as MenuParent).items?.length || (entry as MenuParent).columns?.length);

function renderLink(link: MenuLink): HTMLElement[] {
  const a = el(
    'a',
    {
      href: link.href,
      target: link.external ? '_blank' : undefined,
      rel: link.external ? 'noopener noreferrer' : undefined,
    },
    link.label,
  );
  if (link.external) a.append(el('span', { class: 'visually-hidden' }, ' (opens in a new tab)'));
  if (!link.description) return [a];
  const desc = el(
    'span',
    { id: `menu-desc-${++descCount}`, 'data-menu-description': true },
    link.description,
  );
  a.setAttribute('aria-describedby', desc.id);
  return [a, desc];
}

function renderList(entries: MenuEntry[], depth: number): HTMLElement {
  const ul = el('ul');
  ul.append(...entries.map((entry) => renderEntry(entry, depth)));
  return ul;
}

function renderMega(entry: MenuParent, depth: number): HTMLElement[] {
  const columns = entry.columns ?? [{ items: entry.items ?? [] }];
  const wrap = el('div', { 'data-mega-columns': true });
  for (const column of columns) {
    const col = el('div', { 'data-mega-column': true });
    const list = renderList(column.items, depth);
    if (column.heading) {
      const id = `mega-heading-${++descCount}`;
      col.append(el('span', { id, 'data-mega-heading': true }, column.heading));
      list.setAttribute('aria-labelledby', id);
    }
    col.append(list);
    wrap.append(col);
  }
  const parts = [wrap];
  if (entry.featured) {
    const { heading, text, link } = entry.featured;
    parts.push(
      el(
        'div',
        { 'data-mega-featured': true },
        el('p', {}, el('strong', {}, heading)),
        text ? el('p', {}, text) : undefined,
        link ? el('p', {}, ...renderLink(link)) : undefined,
      ),
    );
  }
  return parts;
}

function renderEntry(entry: MenuEntry, depth = 0): HTMLElement {
  const li = el('li');
  if (!isParent(entry)) {
    li.append(...renderLink(entry as MenuLink));
    return li;
  }

  const variant = entry.variant ?? (entry.columns ? 'mega' : 'dropdown');
  li.dataset.menuItem = '';
  const chevron = () =>
    el('span', { 'aria-hidden': 'true', 'data-icon': 'chevron-down', 'data-menu-chevron': true });

  if (entry.href) {
    li.append(
      el(
        'div',
        { 'data-menu-split': true },
        el('a', { href: entry.href }, entry.label),
        el(
          'button',
          { type: 'button', 'data-menu-trigger': true, 'aria-label': `${entry.label} submenu` },
          chevron(),
        ),
      ),
    );
  } else {
    li.append(el('button', { type: 'button', 'data-menu-trigger': true }, entry.label, chevron()));
  }

  const panel = el('div', { 'data-menu-panel': true, 'data-variant': variant });
  if (variant === 'mega') panel.append(...renderMega(entry, depth + 1));
  else
    panel.append(
      renderList(entry.items ?? (entry.columns ?? []).flatMap((c) => c.items), depth + 1),
    );
  if (entry.footer)
    panel.append(el('p', { 'data-menu-footer': true }, ...renderLink(entry.footer)));

  li.append(panel);
  return li;
}

/**
 * Render a menu config into a <nav>. Doesn't add behaviour: pass the nav to `new Menu(nav)` or
 * let data-component="menu" do it.
 */
export function renderMenu(nav: HTMLElement, config: MenuConfig): HTMLElement {
  for (const [key, value] of Object.entries(config.options ?? {}))
    if (nav.dataset[key] === undefined) nav.dataset[key] = String(value);
  if (!nav.hasAttribute('aria-label') && !nav.hasAttribute('aria-labelledby'))
    nav.setAttribute('aria-label', config.label ?? 'Main');
  nav.replaceChildren(
    el(
      'button',
      { type: 'button', 'data-menu-toggle': true, hidden: true },
      // Two icons; CSS shows one per aria-expanded. The text stays the accessible name.
      el('span', { 'aria-hidden': 'true', 'data-icon': 'menu', 'data-menu-toggle-icon': 'closed' }),
      el('span', { 'aria-hidden': 'true', 'data-icon': 'x', 'data-menu-toggle-icon': 'open' }),
      el('span', { 'data-menu-toggle-label': true }, config.toggleLabel ?? 'Menu'),
    ),
    el('ul', { 'data-menu-list': true }, ...config.items.map((entry) => renderEntry(entry, 0))),
  );
  return nav;
}

/** Component entry: renders from a registered config first when data-config is set. */
export default function init(nav: HTMLElement): Menu {
  const key = nav.dataset.config;
  if (key && !nav.querySelector('[data-menu-list]')) {
    const config = getMenuConfig(key);
    if (!config) throw new Error(`[facade] No menu config named "${key}" (see registerMenu)`);
    renderMenu(nav, config);
  }
  return new Menu(nav);
}
