/**
 * Toaster: transient notifications in a data-attribute region. Ported from
 * gracesoft-facade-static. (The 1.x `toast()` export, with `gs-toast` markup, stays the
 * package's toast API; this is the `data-component="toaster"` region and its `data-toast`
 * triggers.)
 *
 * <section data-component="toaster" aria-label="Notifications" data-position="bottom-end" data-max="5">
 * </section>
 * <button type="button" data-toast='{"title":"Saved","message":"Your changes are live.","variant":"success"}'>
 *
 * Polite live region for info/success, assertive for errors. Timers pause on hover/focus;
 * duration 0 stays until dismissed. Toasts with actions don't auto-dismiss (WCAG 2.2.1).
 * Events: facade:toast-show { item, variant }, facade:toast-dismiss { item }
 */
import { closestTo, emit, readOptions } from '../core/utils';

const DEFAULTS = { position: 'bottom-end', max: 5 };

export type ToasterVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToasterOptions {
  title?: string;
  message?: string;
  variant?: ToasterVariant;
  /** ms; 0 = until dismissed. Default 5000 (8000 for errors, 0 with an action). */
  duration?: number;
  dismissible?: boolean;
  action?: { label: string; onClick?: () => void } | null;
}

export interface ToasterHandle {
  element: HTMLLIElement;
  dismiss: () => void;
}

let current: Toaster | null = null;
const remember = (toaster: Toaster): void => {
  current = toaster;
};

export class Toaster {
  readonly region: HTMLElement;
  readonly options: typeof DEFAULTS;
  private readonly polite: HTMLElement;
  private readonly assertive: HTMLElement;

  constructor(region: HTMLElement) {
    this.region = region;
    this.options = readOptions(region, DEFAULTS);
    region.dataset.position = this.options.position;
    if (!region.hasAttribute('aria-label')) region.setAttribute('aria-label', 'Notifications');
    // Live regions must exist before content arrives to be announced.
    this.polite = this.ensureList('polite');
    this.assertive = this.ensureList('assertive');
    remember(this);
  }

  private ensureList(politeness: 'polite' | 'assertive'): HTMLElement {
    let list = this.region.querySelector<HTMLElement>(`[data-toast-list="${politeness}"]`);
    if (!list) {
      list = document.createElement('ol');
      list.dataset.toastList = politeness;
      list.setAttribute('role', 'list');
      this.region.append(list);
    }
    list.setAttribute('aria-live', politeness);
    list.setAttribute('aria-relevant', 'additions');
    return list;
  }

  show({
    title = '',
    message = '',
    variant = 'info',
    duration,
    dismissible = true,
    action = null,
  }: ToasterOptions = {}): ToasterHandle {
    const ms = duration ?? (action ? 0 : variant === 'error' ? 8000 : 5000);
    const list = variant === 'error' ? this.assertive : this.polite;

    const item = document.createElement('li');
    item.dataset.toast = '';
    item.dataset.variant = variant;

    const body = document.createElement('div');
    body.dataset.toastBody = '';
    if (title) {
      const strong = document.createElement('strong');
      strong.textContent = title;
      body.append(strong);
    }
    if (message) {
      const p = document.createElement('p');
      p.textContent = message;
      body.append(p);
    }
    item.append(body);

    if (action) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.toastAction = '';
      btn.textContent = action.label;
      btn.addEventListener('click', () => {
        action.onClick?.();
        this.dismiss(item);
      });
      item.append(btn);
    }
    if (dismissible) {
      const close = document.createElement('button');
      close.type = 'button';
      close.dataset.toastClose = '';
      close.setAttribute('aria-label', `Dismiss${title ? `: ${title}` : ' notification'}`);
      close.textContent = '×';
      close.addEventListener('click', () => this.dismiss(item));
      item.append(close);
    }

    list.append(item);
    this.trim();

    if (ms > 0) {
      let remaining = ms;
      let started = Date.now();
      let timer = setTimeout(() => this.dismiss(item), remaining);
      const pause = () => {
        clearTimeout(timer);
        remaining -= Date.now() - started;
      };
      const resume = () => {
        if (item.matches(':hover, :focus-within')) return;
        started = Date.now();
        timer = setTimeout(() => this.dismiss(item), Math.max(remaining, 1000));
      };
      item.addEventListener('pointerenter', pause);
      item.addEventListener('pointerleave', resume);
      item.addEventListener('focusin', pause);
      item.addEventListener('focusout', resume);
    }

    emit(this.region, 'toast-show', { item, variant });
    return { element: item, dismiss: () => this.dismiss(item) };
  }

  dismiss(item: HTMLElement): void {
    if (!item.isConnected) return;
    // Don't strand keyboard focus inside a removed toast.
    const hadFocus = item.contains(document.activeElement);
    item.remove();
    if (hadFocus) document.querySelector<HTMLElement>('main')?.focus();
    emit(this.region, 'toast-dismiss', { item });
  }

  private trim(): void {
    const all = [...this.region.querySelectorAll<HTMLElement>('[data-toast]')];
    all.slice(0, Math.max(0, all.length - this.options.max)).forEach((t) => this.dismiss(t));
  }
}

function getToaster(): Toaster {
  if (current?.region.isConnected) return current;
  const existing = document.querySelector<HTMLElement>('[data-component~="toaster"]');
  if (existing) return new Toaster(existing);
  const region = document.createElement('section');
  region.dataset.component = 'toaster';
  document.body.append(region);
  return new Toaster(region);
}

/** Show a toast in the page's `data-component="toaster"` region (created if missing). */
export function showToast(options: ToasterOptions): ToasterHandle {
  return getToaster().show(options);
}

let delegated = false;
/** Declarative triggers: <button data-toast='{"title":"…"}'>. */
function delegate(): void {
  if (delegated || typeof document === 'undefined') return;
  delegated = true;
  document.addEventListener('click', (event) => {
    const trigger = closestTo(event, '[data-toast]:not(li)');
    if (!trigger) return;
    let options: ToasterOptions;
    try {
      options = JSON.parse(trigger.dataset.toast || '{}') as ToasterOptions;
    } catch {
      options = { message: trigger.dataset.toast };
    }
    showToast(options);
  });
}

export default (el: HTMLElement): Toaster => {
  delegate();
  return new Toaster(el);
};
