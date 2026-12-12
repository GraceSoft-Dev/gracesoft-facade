/**
 * Sortable table: WAI-ARIA sortable table pattern. Ported from gracesoft-facade-static.
 *
 * <table data-component="sortable-table">
 *   <caption>Team <span data-sort-status class="visually-hidden"></span></caption>
 *   <thead><tr>
 *     <th scope="col">Name</th>                          ← sortable (text)
 *     <th scope="col" data-sort-type="number">Age</th>
 *     <th scope="col" data-sort-type="date">Joined</th>
 *     <th scope="col" data-sort="false">Actions</th>     ← not sortable
 *   </tr></thead>
 *   <tbody>… <td data-sort-value="1999-01-01">1 Jan 1999</td> …</tbody>
 * </table>
 *
 * Header text is wrapped in a <button>; the active column gets aria-sort. Each <tbody> sorts on
 * its own.
 * Events: facade:table-sort { column, direction }
 */
import { emit } from '../core/utils';

export type SortDirection = 'ascending' | 'descending';
type SortType = 'text' | 'number' | 'date';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export class SortableTable {
  readonly table: HTMLTableElement;
  readonly headers: HTMLTableCellElement[];
  readonly status: HTMLElement | null;

  constructor(table: HTMLTableElement) {
    this.table = table;
    this.headers = [...table.querySelectorAll<HTMLTableCellElement>('thead th')];
    this.status = table.querySelector<HTMLElement>('[data-sort-status]');

    this.headers.forEach((th, column) => {
      if (th.dataset.sort === 'false') return;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.sortButton = '';
      button.append(...th.childNodes);
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.dataset.sortIcon = '';
      icon.textContent = ' ↕';
      button.append(icon);
      th.append(button);
      button.addEventListener('click', () => {
        const next = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
        this.sort(column, next);
      });
    });

    // Apply an authored aria-sort once every header has its button and icon.
    this.headers.forEach((th, column) => {
      const initial = th.dataset.sort === 'false' ? null : th.getAttribute('aria-sort');
      if (initial === 'ascending' || initial === 'descending')
        this.sort(column, initial, { silent: true });
    });
  }

  private value(cell: HTMLTableCellElement | undefined, type: SortType): string | number {
    const raw = cell?.dataset.sortValue ?? cell?.textContent?.trim() ?? '';
    if (type === 'number') return parseFloat(raw.replace(/[^\d.-]/g, '')) || 0;
    if (type === 'date') return Date.parse(raw) || 0;
    return raw;
  }

  sort(column: number, direction: SortDirection = 'ascending', { silent = false } = {}): void {
    const th = this.headers[column];
    if (!th) return;
    const type = (th.dataset.sortType ?? 'text') as SortType;
    const factor = direction === 'ascending' ? 1 : -1;

    for (const h of this.headers) {
      if (h !== th) h.removeAttribute('aria-sort');
      const icon = h.querySelector('[data-sort-icon]');
      if (icon) icon.textContent = h === th ? (direction === 'ascending' ? ' ▲' : ' ▼') : ' ↕';
    }
    th.setAttribute('aria-sort', direction);

    for (const tbody of this.table.tBodies) {
      const rows = [...tbody.rows];
      rows.sort((a, b) => {
        const va = this.value(a.cells[column], type);
        const vb = this.value(b.cells[column], type);
        const order =
          typeof va === 'string' || typeof vb === 'string'
            ? collator.compare(String(va), String(vb))
            : va - vb;
        return order * factor;
      });
      tbody.append(...rows);
    }

    if (this.status)
      this.status.textContent = `, sorted by ${(th.textContent ?? '').replace(/[▲▼↕]/g, '').trim()}, ${direction}`;
    if (!silent) emit(this.table, 'table-sort', { column, direction });
  }
}

export default (el: HTMLElement): SortableTable => {
  if (!(el instanceof HTMLTableElement))
    throw new Error('[facade] data-component="sortable-table" belongs on a <table>');
  return new SortableTable(el);
};
