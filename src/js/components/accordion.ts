/**
 * Accordion: WAI-ARIA accordion pattern. Ported from gracesoft-facade-static.
 *
 * <div data-component="accordion" data-multiple="false" data-collapsible="true">
 *   <h3><button type="button" data-accordion-trigger aria-expanded="true">Section 1</button></h3>
 *   <div data-accordion-panel>…</div>
 * </div>
 *
 * Options: data-multiple (several open, default false), data-collapsible (all may close, default
 * true). Panels use hidden="until-found", so find-in-page can reveal them.
 * Keyboard: ↑ ↓ Home End move between headers.
 * Events: facade:accordion-toggle { trigger, panel, open }
 */
import { closestTo, emit, ensureId, readOptions } from '../core/utils';

const DEFAULTS = { multiple: false, collapsible: true };

export class Accordion {
  readonly root: HTMLElement;
  readonly options: typeof DEFAULTS;
  readonly triggers: HTMLElement[];

  constructor(root: HTMLElement) {
    this.root = root;
    this.options = readOptions(root, DEFAULTS);
    this.triggers = [...root.querySelectorAll<HTMLElement>('[data-accordion-trigger]')].filter(
      (t) => t.closest("[data-component~='accordion']") === root,
    );

    for (const trigger of this.triggers) {
      const panel = this.panelFor(trigger);
      if (!panel) continue;
      ensureId(panel, 'accordion-panel');
      ensureId(trigger, 'accordion-trigger');
      trigger.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-labelledby', trigger.id);
      this.set(trigger, trigger.getAttribute('aria-expanded') === 'true', { silent: true });
      panel.addEventListener('beforematch', () => this.open(trigger));
    }

    // Not collapsible: one panel is always open.
    if (!this.options.collapsible && this.triggers[0] && !this.triggers.some((t) => this.isOpen(t)))
      this.set(this.triggers[0], true, { silent: true });

    root.addEventListener('click', (e) => {
      const trigger = closestTo(e, '[data-accordion-trigger]');
      if (trigger && this.triggers.includes(trigger)) this.toggle(trigger);
    });
    root.addEventListener('keydown', (e) => this.onKeydown(e));
  }

  panelFor(trigger: HTMLElement): HTMLElement | null {
    const id = trigger.getAttribute('aria-controls');
    return (
      (id ? document.getElementById(id) : null) ??
      (trigger.closest('h1,h2,h3,h4,h5,h6,[role=heading]')
        ?.nextElementSibling as HTMLElement | null) ??
      null
    );
  }

  isOpen(trigger: HTMLElement): boolean {
    return trigger.getAttribute('aria-expanded') === 'true';
  }

  set(trigger: HTMLElement, open: boolean, { silent = false } = {}): void {
    const panel = this.panelFor(trigger);
    trigger.setAttribute('aria-expanded', String(open));
    if (open) panel?.removeAttribute('hidden');
    else panel?.setAttribute('hidden', 'until-found');
    // Not collapsible: the open panel's trigger can't close it.
    if (!this.options.collapsible) trigger.setAttribute('aria-disabled', String(open));
    if (!silent) emit(this.root, 'accordion-toggle', { trigger, panel, open });
  }

  open(trigger: HTMLElement): void {
    if (!this.options.multiple)
      this.triggers
        .filter((t) => t !== trigger && this.isOpen(t))
        .forEach((t) => this.set(t, false));
    if (!this.isOpen(trigger)) this.set(trigger, true);
  }

  close(trigger: HTMLElement): void {
    if (!this.options.collapsible && this.triggers.filter((t) => this.isOpen(t)).length <= 1)
      return;
    this.set(trigger, false);
  }

  toggle(trigger: HTMLElement): void {
    if (this.isOpen(trigger)) this.close(trigger);
    else this.open(trigger);
  }

  openAll(): void {
    if (this.options.multiple) this.triggers.forEach((t) => this.set(t, true));
  }

  closeAll(): void {
    if (this.options.collapsible) this.triggers.forEach((t) => this.set(t, false));
  }

  private onKeydown(event: KeyboardEvent): void {
    const index = this.triggers.indexOf(event.target as HTMLElement);
    if (index === -1) return;
    const map: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      Home: 0,
      End: this.triggers.length - 1,
    };
    if (!(event.key in map)) return;
    event.preventDefault();
    const count = this.triggers.length;
    this.triggers[(map[event.key] + count) % count].focus();
  }
}

export default (el: HTMLElement): Accordion => new Accordion(el);
