/**
 * Tree view: WAI-ARIA treeview (navigation tree / file explorer). Ported from
 * gracesoft-facade-static.
 *
 * <ul role="tree" aria-label="Files" data-component="tree-view">
 *   <li role="treeitem" aria-expanded="false">
 *     <span>src</span>
 *     <ul role="group"><li role="treeitem">index.js</li></ul>
 *   </li>
 *   <li role="treeitem" aria-selected="false">README.md</li>
 * </ul>
 *
 * Keyboard: ↑ ↓ move, → expand / first child, ← collapse / parent, Home End, Enter/Space
 * activate, * expands siblings, type-ahead. Roving tabindex: one tab stop.
 * Events: facade:tree-select { item }, facade:tree-toggle { item, expanded }
 */
import { closestTo, emit } from '../core/utils';

export class TreeView {
  readonly tree: HTMLElement;
  readonly items: HTMLElement[];

  constructor(tree: HTMLElement) {
    this.tree = tree;
    this.items = [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')];

    for (const item of this.items) {
      item.tabIndex = -1;
      // Links inside items aren't separate tab stops.
      item.querySelectorAll<HTMLElement>(':scope > a').forEach((a) => (a.tabIndex = -1));
      const group = this.groupOf(item);
      if (group) group.hidden = item.getAttribute('aria-expanded') !== 'true';
      else item.removeAttribute('aria-expanded');
    }
    const start =
      this.items.find((i) => i.getAttribute('aria-selected') === 'true') ?? this.items[0];
    if (start) start.tabIndex = 0;

    tree.addEventListener('keydown', (e) => this.onKeydown(e));
    tree.addEventListener('click', (e) => {
      const item = closestTo(e, '[role="treeitem"]');
      if (!item) return;
      e.stopPropagation();
      this.focus(item);
      if (this.groupOf(item) && !closestTo(e, 'a')) this.toggle(item);
      this.select(item);
    });
  }

  groupOf(item: HTMLElement): HTMLElement | null {
    return item.querySelector<HTMLElement>(':scope > [role="group"]');
  }

  parentOf(item: HTMLElement): HTMLElement | null {
    return item.parentElement?.closest<HTMLElement>('[role="treeitem"]') ?? null;
  }

  isExpanded(item: HTMLElement): boolean {
    return item.getAttribute('aria-expanded') === 'true';
  }

  /** Items not inside a collapsed group, in DOM order. */
  visible(): HTMLElement[] {
    return this.items.filter((item) => !item.parentElement?.closest('[role="group"][hidden]'));
  }

  focus(item: HTMLElement | undefined | null): void {
    if (!item) return;
    this.items.forEach((i) => (i.tabIndex = i === item ? 0 : -1));
    item.focus();
  }

  toggle(item: HTMLElement, expanded = !this.isExpanded(item)): void {
    const group = this.groupOf(item);
    if (!group) return;
    item.setAttribute('aria-expanded', String(expanded));
    group.hidden = !expanded;
    emit(this.tree, 'tree-toggle', { item, expanded });
  }

  select(item: HTMLElement): void {
    if (item.hasAttribute('aria-selected') || this.tree.hasAttribute('data-selectable')) {
      this.items.forEach(
        (i) =>
          i.hasAttribute('aria-selected') && i.setAttribute('aria-selected', String(i === item)),
      );
      item.setAttribute('aria-selected', 'true');
    }
    emit(this.tree, 'tree-select', { item });
  }

  private label(item: HTMLElement): string {
    return [...item.childNodes]
      .filter((n) => !(n instanceof Element && n.getAttribute('role') === 'group'))
      .map((n) => n.textContent)
      .join('')
      .trim()
      .toLowerCase();
  }

  private onKeydown(event: KeyboardEvent): void {
    const item = closestTo(event, '[role="treeitem"]');
    if (!item) return;
    const visible = this.visible();
    const index = visible.indexOf(item);
    const group = this.groupOf(item);

    switch (event.key) {
      case 'ArrowDown':
        this.focus(visible[index + 1]);
        break;
      case 'ArrowUp':
        this.focus(visible[index - 1]);
        break;
      case 'ArrowRight':
        if (group && !this.isExpanded(item)) this.toggle(item, true);
        else if (group) this.focus(group.querySelector<HTMLElement>('[role="treeitem"]'));
        break;
      case 'ArrowLeft':
        if (group && this.isExpanded(item)) this.toggle(item, false);
        else this.focus(this.parentOf(item));
        break;
      case 'Home':
        this.focus(visible[0]);
        break;
      case 'End':
        this.focus(visible[visible.length - 1]);
        break;
      case 'Enter':
      case ' ': {
        const link = item.querySelector<HTMLElement>(':scope > a');
        if (link) link.click();
        else {
          if (group) this.toggle(item);
          this.select(item);
        }
        break;
      }
      case '*':
        [...(item.parentElement?.children ?? [])]
          .filter((s): s is HTMLElement => s instanceof HTMLElement && !!this.groupOf(s))
          .forEach((s) => this.toggle(s, true));
        break;
      default:
        if (event.key.length === 1 && /\S/.test(event.key)) {
          const char = event.key.toLowerCase();
          const order = [...visible.slice(index + 1), ...visible.slice(0, index + 1)];
          this.focus(order.find((i) => this.label(i).startsWith(char)));
        }
        return;
    }
    event.preventDefault();
  }
}

export default (el: HTMLElement): TreeView => new TreeView(el);
