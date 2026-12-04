/**
 * Tabs: WAI-ARIA tabs pattern. Ported from gracesoft-facade-static.
 *
 * <div data-component="tabs" data-activation="auto" data-orientation="horizontal" data-hash="false">
 *   <div role="tablist" aria-label="Account settings">
 *     <button type="button" role="tab" aria-selected="true" aria-controls="tab-profile">Profile</button>
 *     <button type="button" role="tab" aria-controls="tab-security">Security</button>
 *   </div>
 *   <div role="tabpanel" id="tab-profile">…</div>
 *   <div role="tabpanel" id="tab-security">…</div>
 * </div>
 *
 * Options: data-activation ("auto": arrows select | "manual": Enter/Space selects),
 * data-orientation ("horizontal" ← → | "vertical" ↑ ↓), data-hash (sync with location.hash).
 * A tab with aria-disabled="true" stays focusable but can't be selected.
 * Events: facade:tab-change { tab, panel, index }
 */
import { closestTo, emit, ensureId, readOptions } from '../core/utils';

const DEFAULTS = { activation: 'auto', orientation: 'horizontal', hash: false };

export class Tabs {
  readonly root: HTMLElement;
  readonly options: typeof DEFAULTS;
  readonly tablist: HTMLElement;
  readonly tabs: HTMLElement[];
  selected: HTMLElement | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.options = readOptions(root, DEFAULTS);
    const tablist = root.querySelector<HTMLElement>('[role="tablist"]');
    if (!tablist) throw new Error('[facade] Tabs requires a [role="tablist"]');
    this.tablist = tablist;
    this.tabs = [...tablist.querySelectorAll<HTMLElement>('[role="tab"]')];
    tablist.setAttribute('aria-orientation', this.options.orientation);

    for (const tab of this.tabs) {
      const panel = this.panelFor(tab);
      ensureId(tab, 'tab');
      if (!panel) continue;
      panel.setAttribute('aria-labelledby', tab.id);
      if (!panel.hasAttribute('tabindex')) panel.tabIndex = 0;
    }

    const fromHash = this.options.hash
      ? this.tabs.find((t) => `#${t.getAttribute('aria-controls')}` === location.hash)
      : undefined;
    const initial =
      fromHash ?? this.tabs.find((t) => t.getAttribute('aria-selected') === 'true') ?? this.tabs[0];
    this.select(initial, { silent: true, focus: false });

    tablist.addEventListener('click', (e) => {
      const tab = closestTo(e, '[role="tab"]');
      if (tab && this.tabs.includes(tab)) this.select(tab);
    });
    tablist.addEventListener('keydown', (e) => this.onKeydown(e));
  }

  panelFor(tab: HTMLElement): HTMLElement | null {
    const id = tab.getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  }

  isDisabled(tab: HTMLElement): boolean {
    return tab.getAttribute('aria-disabled') === 'true';
  }

  select(tab: HTMLElement | undefined, { silent = false, focus = true } = {}): void {
    if (!tab || this.isDisabled(tab)) return;
    for (const t of this.tabs) {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      const panel = this.panelFor(t);
      if (panel) panel.hidden = !selected;
    }
    this.selected = tab;
    if (focus) tab.focus();
    if (this.options.hash && !silent)
      history.replaceState(null, '', `#${tab.getAttribute('aria-controls')}`);
    if (!silent)
      emit(this.root, 'tab-change', {
        tab,
        panel: this.panelFor(tab),
        index: this.tabs.indexOf(tab),
      });
  }

  private onKeydown(event: KeyboardEvent): void {
    const current = closestTo(event, '[role="tab"]');
    if (!current) return;
    const vertical = this.options.orientation === 'vertical';
    const prev = vertical ? 'ArrowUp' : 'ArrowLeft';
    const next = vertical ? 'ArrowDown' : 'ArrowRight';
    const index = this.tabs.indexOf(current);
    const count = this.tabs.length;

    let target: HTMLElement;
    if (event.key === next) target = this.tabs[(index + 1) % count];
    else if (event.key === prev) target = this.tabs[(index - 1 + count) % count];
    else if (event.key === 'Home') target = this.tabs[0];
    else if (event.key === 'End') target = this.tabs[count - 1];
    else {
      if ((event.key === 'Enter' || event.key === ' ') && this.options.activation === 'manual') {
        event.preventDefault();
        this.select(current);
      }
      return;
    }

    event.preventDefault();
    if (this.options.activation === 'auto' && !this.isDisabled(target)) this.select(target);
    else target.focus();
  }
}

export default (el: HTMLElement): Tabs => new Tabs(el);
