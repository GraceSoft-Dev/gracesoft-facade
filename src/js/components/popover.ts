/**
 * Popover: places a native popover beside the button that opened it. Facade only.
 *
 * <button type="button" popovertarget="storage">Storage</button>
 * <div id="storage" popover data-component="popover" data-placement="bottom">…</div>
 *
 * The browser does the rest: top layer, Esc and outside click close it, focus returns. A popover
 * without data-component has the same look and opens in the middle of the screen.
 * Options: data-placement="top|right|bottom|left" (flips when there is no room).
 */
import { followAnchor, toPlacement } from '../core/position';

export class Popover {
  readonly root: HTMLElement;
  private opener: HTMLElement | null = null;
  private unfollow: (() => void) | null = null;
  private readonly stop = new AbortController();

  constructor(root: HTMLElement) {
    this.root = root;
    const { signal } = this.stop;
    document.addEventListener(
      'click',
      (e) => {
        const button = e.target instanceof Element ? e.target.closest<HTMLElement>('button') : null;
        if (button && this.opens(button)) this.opener = button;
      },
      { capture: true, signal },
    );
    root.addEventListener(
      'beforetoggle',
      (e) => {
        if (e.target !== root) return; // a nested popover's
        this.unfollow?.();
        this.unfollow = null;
        // Not laid out yet: wait for the frame that first shows it.
        if ((e as ToggleEvent).newState === 'open') requestAnimationFrame(() => this.place());
      },
      { signal },
    );
  }

  /** Move beside the opener. Does nothing while closed or when nothing opened it. */
  place(): void {
    const anchor = this.anchor;
    if (!anchor || this.unfollow || !this.root.matches(':popover-open')) return;
    const placement = toPlacement(this.root.dataset.placement, 'bottom');
    this.unfollow = followAnchor(this.root, anchor, placement);
  }

  private opens(button: HTMLElement): boolean {
    return button.getAttribute('popovertarget') === this.root.id && !this.root.contains(button);
  }

  private get anchor(): HTMLElement | null {
    if (this.opener?.isConnected) return this.opener;
    const buttons = document.querySelectorAll<HTMLElement>('button[popovertarget]');
    return [...buttons].find((b) => this.opens(b)) ?? null;
  }

  destroy(): void {
    this.unfollow?.();
    this.stop.abort();
  }
}

export default (el: HTMLElement): Popover => new Popover(el);
