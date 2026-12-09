/**
 * Tooltip: a short, non-interactive description on hover and focus. Ported from
 * gracesoft-facade-static.
 *
 *   <button data-component="tooltip" aria-describedby="tip-1">Save</button>
 *   <span role="tooltip" id="tip-1">Save changes (Ctrl+S)</span>          ← authored
 *   <button data-component="tooltip" data-tooltip="Save changes">…</button>  ← generated
 *   <button data-component="tooltip" data-tooltip="Settings" data-tooltip-label>…</button>
 *                                                         ← tooltip is the accessible name
 *
 * Options: data-placement="top|right|bottom|left" (flips when there is no room), data-delay="300".
 * WCAG 1.4.13: dismissible (Esc), hoverable, persistent. Never put interactive content in a
 * tooltip.
 */
import { followAnchor, toPlacement } from '../core/position';
import { ensureId, readOptions } from '../core/utils';

const DEFAULTS = { placement: 'top', delay: 300 };

export class Tooltip {
  readonly anchor: HTMLElement;
  readonly options: typeof DEFAULTS;
  readonly tip: HTMLElement;
  private unfollow: (() => void) | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly onKey: (e: KeyboardEvent) => void;

  constructor(anchor: HTMLElement) {
    this.anchor = anchor;
    this.options = readOptions(anchor, DEFAULTS);
    this.tip = this.resolveTip();
    this.tip.setAttribute('role', 'tooltip');
    this.tip.dataset.placement = this.options.placement;
    this.tip.hidden = true;

    const show = () => this.schedule(true);
    const hide = () => this.schedule(false);
    anchor.addEventListener('pointerenter', show);
    anchor.addEventListener('pointerleave', hide);
    this.tip.addEventListener('pointerenter', show);
    this.tip.addEventListener('pointerleave', hide);
    anchor.addEventListener('focus', () => this.set(true));
    anchor.addEventListener('blur', () => this.set(false));
    this.onKey = (e) => {
      if (e.key === 'Escape' && !this.tip.hidden) this.set(false);
    };
    document.addEventListener('keydown', this.onKey);
  }

  private resolveTip(): HTMLElement {
    const describedBy = this.anchor.getAttribute('aria-describedby');
    const existing = describedBy
      ? document.getElementById(describedBy.split(/\s+/)[0] ?? '')
      : null;
    if (existing?.getAttribute('role') === 'tooltip') return existing;

    const tip = document.createElement('span');
    tip.textContent = this.anchor.dataset.tooltip ?? this.anchor.getAttribute('title') ?? '';
    this.anchor.removeAttribute('title'); // no double native tooltip
    ensureId(tip, 'tooltip');
    this.anchor.after(tip);

    if (this.anchor.hasAttribute('data-tooltip-label'))
      this.anchor.setAttribute('aria-labelledby', tip.id);
    else
      this.anchor.setAttribute('aria-describedby', [describedBy, tip.id].filter(Boolean).join(' '));
    return tip;
  }

  private schedule(visible: boolean): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.set(visible), visible ? this.options.delay : 100);
  }

  set(visible: boolean): void {
    clearTimeout(this.timer);
    this.tip.hidden = !visible;
    this.unfollow?.();
    this.unfollow = visible
      ? followAnchor(this.tip, this.anchor, toPlacement(this.options.placement, 'top'))
      : null;
    if (visible) this.anchor.dataset.tooltipOpen = '';
    else delete this.anchor.dataset.tooltipOpen;
  }

  destroy(): void {
    clearTimeout(this.timer);
    this.unfollow?.();
    document.removeEventListener('keydown', this.onKey);
  }
}

export default (el: HTMLElement): Tooltip => new Tooltip(el);
