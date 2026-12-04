/**
 * Dismissible: removes or hides a block (alerts, banners, callouts). Ported from
 * gracesoft-facade-static.
 *
 * <div data-component="dismissible" data-dismiss-mode="remove|hide" data-remember="promo-2026">
 *   <p>Message</p>
 *   <button type="button" data-dismiss aria-label="Dismiss announcement">×</button>
 * </div>
 *
 * Options: data-dismiss-mode ("remove" default, or "hide"), data-remember (localStorage key: stays
 * dismissed across visits), data-focus-after (selector focused afterwards, default <main>).
 * Events: facade:dismiss (cancelable)
 */
import { closestTo, emit, readOptions } from '../core/utils';

const DEFAULTS = { dismissMode: 'remove', remember: '', focusAfter: 'main' };
export const DISMISS_STORAGE_KEY = 'facade:dismissed';

function remembered(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(DISMISS_STORAGE_KEY) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

export class Dismissible {
  readonly el: HTMLElement;
  readonly options: typeof DEFAULTS;

  constructor(el: HTMLElement) {
    this.el = el;
    this.options = readOptions(el, DEFAULTS);

    if (this.options.remember && remembered().has(this.options.remember)) {
      this.apply();
      return;
    }
    el.addEventListener('click', (e) => {
      const btn = closestTo(e, '[data-dismiss]');
      if (btn && btn.closest('[data-component~="dismissible"]') === el) this.dismiss();
    });
  }

  dismiss(): void {
    if (!emit(this.el, 'dismiss')) return;
    const hadFocus = this.el.contains(document.activeElement);
    if (this.options.remember) {
      const set = remembered();
      set.add(this.options.remember);
      try {
        localStorage.setItem(DISMISS_STORAGE_KEY, JSON.stringify([...set]));
      } catch {
        // Storage unavailable: dismissed for this page only.
      }
    }
    this.apply();
    if (hadFocus) document.querySelector<HTMLElement>(this.options.focusAfter)?.focus();
  }

  private apply(): void {
    if (this.options.dismissMode === 'hide') this.el.hidden = true;
    else this.el.remove();
  }
}

export default (el: HTMLElement): Dismissible => new Dismissible(el);
