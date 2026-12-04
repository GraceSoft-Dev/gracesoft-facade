/**
 * Dropdown: WAI-ARIA menu button (application-style action menu). Ported from
 * gracesoft-facade-static. For site navigation use the Menu component.
 *
 * <div data-component="dropdown">
 *   <button type="button" data-dropdown-trigger aria-haspopup="menu">Actions</button>
 *   <ul role="menu" data-dropdown-menu aria-label="Actions">
 *     <li role="none"><button type="button" role="menuitem">Edit</button></li>
 *     <li role="separator"></li>
 *     <li role="none"><button type="button" role="menuitemcheckbox" aria-checked="false">Pin</button></li>
 *   </ul>
 * </div>
 *
 * Keyboard: Enter/Space/↓ open + focus first, ↑ open + focus last; in the menu ↑ ↓ Home End,
 * type-ahead, Esc closes, Tab closes. Radio groups: role="group" around role="menuitemradio".
 * Events: facade:dropdown-select { item, value, checked? }, facade:dropdown-open / -close
 */
import { closestTo, emit, ensureId } from '../core/utils';

const ITEM = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';

export class Dropdown {
  readonly root: HTMLElement;
  readonly trigger: HTMLElement;
  readonly menu: HTMLElement;
  private readonly onDocPointer: (e: PointerEvent) => void;

  constructor(root: HTMLElement) {
    this.root = root;
    const trigger = root.querySelector<HTMLElement>('[data-dropdown-trigger]');
    const menu = root.querySelector<HTMLElement>('[data-dropdown-menu]');
    if (!trigger || !menu)
      throw new Error(
        '[facade] Dropdown requires [data-dropdown-trigger] and [data-dropdown-menu]',
      );
    this.trigger = trigger;
    this.menu = menu;

    ensureId(menu, 'dropdown-menu');
    ensureId(trigger, 'dropdown-trigger');
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-controls', menu.id);
    trigger.setAttribute('aria-expanded', 'false');
    if (!menu.hasAttribute('aria-label')) menu.setAttribute('aria-labelledby', trigger.id);
    menu.hidden = true;
    this.items.forEach((item) => (item.tabIndex = -1));

    trigger.addEventListener('click', () => (this.isOpen ? this.close() : this.open('first')));
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.open('first');
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.open('last');
      }
    });
    menu.addEventListener('keydown', (e) => this.onKeydown(e));
    menu.addEventListener('click', (e) => {
      const item = closestTo(e, ITEM);
      if (item) this.activate(item);
    });
    menu.addEventListener('focusout', (e) => {
      if (this.isOpen && !root.contains(e.relatedTarget as Node | null))
        this.close({ focusTrigger: false });
    });
    this.onDocPointer = (e) => {
      if (this.isOpen && !root.contains(e.target as Node)) this.close({ focusTrigger: false });
    };
    document.addEventListener('pointerdown', this.onDocPointer);
  }

  get items(): HTMLElement[] {
    return [...this.menu.querySelectorAll<HTMLElement>(ITEM)];
  }

  get isOpen(): boolean {
    return !this.menu.hidden;
  }

  open(focus: 'first' | 'last' = 'first'): void {
    this.menu.hidden = false;
    this.trigger.setAttribute('aria-expanded', 'true');
    this.root.dataset.open = '';
    const items = this.items;
    (focus === 'last' ? items.at(-1) : items[0])?.focus();
    emit(this.root, 'dropdown-open');
  }

  close({ focusTrigger = true } = {}): void {
    if (!this.isOpen) return;
    this.menu.hidden = true;
    this.trigger.setAttribute('aria-expanded', 'false');
    delete this.root.dataset.open;
    if (focusTrigger) this.trigger.focus();
    emit(this.root, 'dropdown-close');
  }

  activate(item: HTMLElement): void {
    if (item.getAttribute('aria-disabled') === 'true') return;
    const role = item.getAttribute('role');
    const value = item.dataset.value ?? item.textContent?.trim() ?? '';
    if (role === 'menuitemcheckbox') {
      const checked = item.getAttribute('aria-checked') !== 'true';
      item.setAttribute('aria-checked', String(checked));
      emit(this.root, 'dropdown-select', { item, value, checked });
      return; // checkboxes keep the menu open
    }
    if (role === 'menuitemradio') {
      const group = item.closest('[role="group"]') ?? this.menu;
      group
        .querySelectorAll('[role="menuitemradio"]')
        .forEach((r) => r.setAttribute('aria-checked', String(r === item)));
    }
    emit(this.root, 'dropdown-select', { item, value });
    if (item.tagName !== 'A') this.close();
  }

  private onKeydown(event: KeyboardEvent): void {
    const items = this.items;
    const active = document.activeElement as HTMLElement | null;
    const index = active ? items.indexOf(active) : -1;
    const focus = (i: number) => items[(i + items.length) % items.length]?.focus();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focus(index + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focus(index - 1);
        break;
      case 'Home':
        event.preventDefault();
        focus(0);
        break;
      case 'End':
        event.preventDefault();
        focus(items.length - 1);
        break;
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
      case 'Tab':
        this.close({ focusTrigger: false });
        break;
      case 'Enter':
      case ' ':
        if (active && (active.tagName !== 'A' || event.key === ' ')) {
          event.preventDefault();
          if (active.tagName === 'A') active.click();
          else this.activate(active);
        }
        break;
      default:
        // Type-ahead: jump to the next item starting with the typed character.
        if (event.key.length === 1 && /\S/.test(event.key)) {
          const char = event.key.toLowerCase();
          const order = [...items.slice(index + 1), ...items.slice(0, index + 1)];
          order.find((i) => (i.textContent ?? '').trim().toLowerCase().startsWith(char))?.focus();
        }
    }
  }

  destroy(): void {
    document.removeEventListener('pointerdown', this.onDocPointer);
  }
}

export default (el: HTMLElement): Dropdown => new Dropdown(el);
