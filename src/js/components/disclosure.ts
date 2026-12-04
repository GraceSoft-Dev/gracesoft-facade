/**
 * Disclosure: one button that shows and hides content. Ported from gracesoft-facade-static.
 *
 * <button type="button" data-component="disclosure" aria-controls="more" aria-expanded="false"
 *         data-label-open="Show less" data-label-closed="Show more">Show more</button>
 * <div id="more">…</div>
 *
 * Options: data-label-open / data-label-closed swap the text; data-close-on-outside closes on an
 * outside click or Escape (toggletip-like use).
 * Events: facade:disclosure-toggle { open, targets }
 */
import { emit, readOptions } from '../core/utils';

const DEFAULTS = { labelOpen: '', labelClosed: '', closeOnOutside: false };

export class Disclosure {
  readonly button: HTMLElement;
  readonly options: typeof DEFAULTS;
  readonly targets: HTMLElement[];
  open = false;
  private readonly cleanup: (() => void)[] = [];

  constructor(button: HTMLElement) {
    this.button = button;
    this.options = readOptions(button, DEFAULTS);
    this.targets = (button.getAttribute('aria-controls') ?? '')
      .split(/\s+/)
      .map((id) => (id ? document.getElementById(id) : null))
      .filter((t): t is HTMLElement => t !== null);

    this.set(button.getAttribute('aria-expanded') === 'true', { silent: true });
    button.addEventListener('click', () => this.toggle());
    this.targets.forEach((t) => t.addEventListener('beforematch', () => this.set(true)));

    if (this.options.closeOnOutside) {
      const onPointer = (e: PointerEvent) => {
        const t = e.target as Node;
        if (this.open && !button.contains(t) && !this.targets.some((x) => x.contains(t)))
          this.set(false);
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && this.open) {
          this.set(false);
          button.focus();
        }
      };
      document.addEventListener('pointerdown', onPointer);
      document.addEventListener('keydown', onKey);
      this.cleanup.push(
        () => document.removeEventListener('pointerdown', onPointer),
        () => document.removeEventListener('keydown', onKey),
      );
    }
  }

  set(open: boolean, { silent = false } = {}): void {
    this.open = open;
    this.button.setAttribute('aria-expanded', String(open));
    for (const t of this.targets) {
      if (open) t.removeAttribute('hidden');
      else t.setAttribute('hidden', t.dataset.hiddenMode ?? '');
    }
    const label = open ? this.options.labelOpen : this.options.labelClosed;
    if (label) this.button.textContent = label;
    if (!silent) emit(this.button, 'disclosure-toggle', { open, targets: this.targets });
  }

  toggle(): void {
    this.set(!this.open);
  }

  destroy(): void {
    this.cleanup.forEach((fn) => fn());
  }
}

export default (el: HTMLElement): Disclosure => new Disclosure(el);
