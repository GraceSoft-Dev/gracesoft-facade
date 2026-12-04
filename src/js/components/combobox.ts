/**
 * Combobox: WAI-ARIA combobox with a listbox popup and list autocomplete. Ported from
 * gracesoft-facade-static.
 *
 * <div data-component="combobox" data-filter="contains" data-require-match="true">
 *   <label for="country">Country</label>
 *   <input id="country" type="text" role="combobox" autocomplete="off" data-combobox-input>
 *   <button type="button" tabindex="-1" aria-label="Show countries" data-combobox-toggle>▾</button>
 *   <ul role="listbox" aria-label="Countries" data-combobox-listbox>
 *     <li role="option" data-value="sg">Singapore</li> …
 *   </ul>
 *   <input type="hidden" name="country" data-combobox-value>
 *   <p data-combobox-status role="status" class="visually-hidden"></p>
 * </div>
 *
 * Options: data-filter ("contains" | "starts-with" | "none"), data-require-match (clear free
 * text that matches no option on blur).
 * Keyboard: ↓/↑ open & move, Alt+↓ open, Enter select, Esc close (twice clears).
 * Events: facade:combobox-change { value, label, option }
 */
import { closestTo, emit, ensureId, readOptions } from '../core/utils';

const DEFAULTS = { filter: 'contains', requireMatch: false };

export class Combobox {
  readonly root: HTMLElement;
  readonly options: typeof DEFAULTS;
  readonly input: HTMLInputElement;
  readonly toggleBtn: HTMLElement | null;
  readonly listbox: HTMLElement;
  readonly valueInput: HTMLInputElement | null;
  readonly status: HTMLElement | null;
  readonly allOptions: HTMLElement[];
  active: HTMLElement | null = null;
  selected: HTMLElement | null = null;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(root: HTMLElement) {
    this.root = root;
    this.options = readOptions(root, DEFAULTS);
    const input = root.querySelector<HTMLInputElement>('[data-combobox-input]');
    const listbox = root.querySelector<HTMLElement>('[data-combobox-listbox]');
    if (!input || !listbox)
      throw new Error(
        '[facade] Combobox requires [data-combobox-input] and [data-combobox-listbox]',
      );
    this.input = input;
    this.listbox = listbox;
    this.toggleBtn = root.querySelector('[data-combobox-toggle]');
    this.valueInput = root.querySelector('[data-combobox-value]');
    this.status = root.querySelector('[data-combobox-status]');
    this.allOptions = [...listbox.querySelectorAll<HTMLElement>('[role="option"]')];

    ensureId(listbox, 'listbox');
    this.allOptions.forEach((o) => ensureId(o, 'option'));
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', listbox.id);
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('autocomplete', 'off');
    this.toggleBtn?.setAttribute('aria-controls', listbox.id);
    this.toggleBtn?.setAttribute('aria-expanded', 'false');
    listbox.hidden = true;

    input.addEventListener('input', () => {
      this.filter();
      this.open();
      this.setActive(null);
    });
    input.addEventListener('keydown', (e) => this.onKeydown(e));
    input.addEventListener('blur', () => setTimeout(() => this.onBlur(), 0));
    input.addEventListener('click', () => {
      if (this.isOpen) this.close();
      else {
        this.filter();
        this.open();
      }
    });
    this.toggleBtn?.addEventListener('click', () => {
      if (this.isOpen) this.close();
      else {
        this.filter(true);
        this.open();
      }
      input.focus();
    });
    // pointerdown + preventDefault keeps focus on the input.
    listbox.addEventListener('pointerdown', (e) => e.preventDefault());
    listbox.addEventListener('click', (e) => {
      const option = closestTo(e, '[role="option"]');
      if (option && option.getAttribute('aria-disabled') !== 'true') this.select(option);
    });
  }

  get isOpen(): boolean {
    return !this.listbox.hidden;
  }

  get visibleOptions(): HTMLElement[] {
    return this.allOptions.filter((o) => !o.hidden && o.getAttribute('aria-disabled') !== 'true');
  }

  private text(option: HTMLElement): string {
    return (option.textContent ?? '').trim();
  }

  filter(showAll = false): void {
    const query = this.input.value.trim().toLowerCase();
    let count = 0;
    for (const option of this.allOptions) {
      const text = this.text(option).toLowerCase();
      const match =
        showAll ||
        !query ||
        this.options.filter === 'none' ||
        (this.options.filter === 'starts-with' ? text.startsWith(query) : text.includes(query));
      option.hidden = !match;
      if (match) count++;
    }
    // Hide group labels whose options are all hidden.
    this.listbox.querySelectorAll<HTMLElement>('[role="group"]').forEach((g) => {
      g.hidden = !g.querySelector('[role="option"]:not([hidden])');
    });
    this.announce(
      count === 0 ? 'No results' : `${count} result${count === 1 ? '' : 's'} available`,
    );
  }

  private announce(text: string): void {
    if (!this.status) return;
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      if (this.status) this.status.textContent = text;
    }, 500);
  }

  open(): void {
    if (this.isOpen) return;
    this.listbox.hidden = false;
    this.input.setAttribute('aria-expanded', 'true');
    this.toggleBtn?.setAttribute('aria-expanded', 'true');
    this.root.dataset.open = '';
  }

  close(): void {
    this.listbox.hidden = true;
    this.input.setAttribute('aria-expanded', 'false');
    this.toggleBtn?.setAttribute('aria-expanded', 'false');
    delete this.root.dataset.open;
    this.setActive(null);
  }

  setActive(option: HTMLElement | null): void {
    this.active?.removeAttribute('data-active');
    this.active = option;
    if (option) {
      option.dataset.active = '';
      this.input.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView?.({ block: 'nearest' });
    } else {
      this.input.removeAttribute('aria-activedescendant');
    }
  }

  select(option: HTMLElement): void {
    this.allOptions.forEach((o) => o.setAttribute('aria-selected', String(o === option)));
    const label = this.text(option);
    const value = option.dataset.value ?? label;
    this.input.value = label;
    if (this.valueInput) this.valueInput.value = value;
    this.selected = option;
    this.close();
    emit(this.root, 'combobox-change', { value, label, option });
  }

  private move(step: number): void {
    const options = this.visibleOptions;
    if (!options.length) return;
    const index = this.active ? options.indexOf(this.active) : -1;
    const next =
      index === -1
        ? step > 0
          ? options[0]
          : options[options.length - 1]
        : options[(index + step + options.length) % options.length];
    this.setActive(next);
  }

  private onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.isOpen) {
          this.filter();
          this.open();
        }
        if (!event.altKey) this.move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.isOpen) {
          this.filter();
          this.open();
        }
        this.move(-1);
        break;
      case 'Enter':
        if (this.isOpen && this.active) {
          event.preventDefault();
          this.select(this.active);
        }
        break;
      case 'Escape':
        if (this.isOpen) this.close();
        else {
          this.input.value = '';
          if (this.valueInput) this.valueInput.value = '';
        }
        event.preventDefault();
        break;
      case 'Tab':
        if (this.isOpen && this.active) this.select(this.active);
        break;
    }
  }

  private onBlur(): void {
    if (this.root.contains(document.activeElement)) return;
    this.close();
    if (!this.options.requireMatch) return;
    const typed = this.input.value.trim().toLowerCase();
    const match = this.allOptions.find((o) => this.text(o).toLowerCase() === typed);
    if (match) this.select(match);
    else if (this.input.value) {
      this.input.value = '';
      if (this.valueInput) this.valueInput.value = '';
      this.announce('No matching option. Selection cleared.');
    }
  }

  destroy(): void {
    clearTimeout(this.announceTimer);
  }
}

export default (el: HTMLElement): Combobox => new Combobox(el);
