/**
 * Responsive table: a real <table> that stacks into labelled cards in a narrow container. Ported
 * from gracesoft-facade-static, after Adrian Roselli, "A Responsive Accessible Table" (2017).
 *
 * <div data-table-responsive>                      ← the container whose width decides
 *   <table data-component="responsive-table">
 *     <caption>Orders</caption>
 *     <thead><tr><th scope="col">Order</th><th scope="col">Total</th></tr></thead>
 *     <tbody><tr><th scope="row">#1042</th><td data-label="Total">$120</td></tr></tbody>
 *   </table>
 * </div>
 *
 * The stacking is CSS alone (a container query under 40rem). This does what CSS can't:
 *  1. Explicit ARIA roles: changing a table's `display` drops its semantics in some browsers.
 *  2. data-label on each cell from its column header, unless the server wrote one. It shows as
 *     generated content with empty alt text, so the header isn't read twice.
 * Rows added later are labelled too. Works with sorting:
 * data-component="sortable-table responsive-table".
 */

/** Visible header text, without icons hidden from assistive tech. */
function headerText(th: HTMLTableCellElement): string {
  const copy = th.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("[aria-hidden='true']").forEach((n) => n.remove());
  return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
}

export class ResponsiveTable {
  readonly table: HTMLTableElement;
  private readonly observer: MutationObserver;

  constructor(table: HTMLTableElement) {
    this.table = table;
    this.update();
    this.observer = new MutationObserver(() => this.update());
    for (const body of table.tBodies) this.observer.observe(body, { childList: true });
    if (table.tFoot) this.observer.observe(table.tFoot, { childList: true });
  }

  /** Column labels by column index, from the last header row, honouring colspan. */
  labels(): string[] {
    const rows = this.table.tHead?.rows;
    const row = rows?.[rows.length - 1];
    return [...(row?.cells ?? [])].flatMap((th) =>
      Array<string>(th.colSpan || 1).fill(th.dataset.label ?? headerText(th)),
    );
  }

  update(): void {
    const { table } = this;
    const labels = this.labels();
    table.setAttribute('role', 'table');
    for (const section of [table.tHead, ...table.tBodies, table.tFoot]) {
      if (!section) continue;
      section.setAttribute('role', 'rowgroup');
      const isHead = section === table.tHead;
      for (const row of section.rows) {
        row.setAttribute('role', 'row');
        let column = 0;
        for (const cell of row.cells) {
          const rowHeader = cell.tagName === 'TH' ? 'rowheader' : 'cell';
          cell.setAttribute('role', isHead ? 'columnheader' : rowHeader);
          const span = cell.colSpan || 1;
          const label = labels[column];
          if (!isHead && span === 1 && !cell.hasAttribute('data-label') && label)
            cell.dataset.label = label;
          column += span;
        }
      }
    }
  }

  destroy(): void {
    this.observer.disconnect();
  }
}

export default (el: HTMLElement): ResponsiveTable => {
  if (!(el instanceof HTMLTableElement))
    throw new Error('[facade] data-component="responsive-table" belongs on a <table>');
  return new ResponsiveTable(el);
};
