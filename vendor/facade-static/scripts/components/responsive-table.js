/**
 * Responsive table — a real <table> that stacks into labelled cards in a narrow container.
 * Pattern: Adrian Roselli, "A Responsive Accessible Table" (2017).
 *
 * <div data-table-responsive>                        ← the container whose width decides
 *   <table data-component="responsive-table">
 *     <caption>Orders</caption>
 *     <thead><tr><th scope="col">Order</th><th scope="col">Total</th></tr></thead>
 *     <tbody><tr><th scope="row">#1042</th><td data-label="Total">$120</td></tr></tbody>
 *   </table>
 * </div>
 *
 * The markup stays a data table, so search engines and readers without CSS get the real thing.
 * The stacking is CSS only (styles/components/table.css, a container query). This script does two
 * jobs that CSS can't:
 *
 *  1. Restores table semantics with explicit ARIA roles. Changing a table's `display` makes some
 *     browsers drop it from the accessibility tree as a table, so a screen reader loses
 *     "row 3, column Total". With role="table"/"row"/"cell"/… it keeps them at every width.
 *  2. Writes `data-label` on each cell from its column header (unless the server already did), for
 *     the visual label in the stacked layout. The label is CSS generated content with empty alt
 *     text, so screen readers hear the column header once, from the table semantics, not twice.
 *
 * Rows added later (a fetch, Livewire) are labelled too. Works alongside sortable-table:
 * data-component="sortable-table responsive-table".
 */

const ROLE = { TABLE: "table", THEAD: "rowgroup", TBODY: "rowgroup", TFOOT: "rowgroup", TR: "row" };

/** Visible header text: without icons and decorations hidden from assistive tech. */
function headerText(th) {
    const copy = th.cloneNode(true);
    copy.querySelectorAll("[aria-hidden='true']").forEach((n) => n.remove());
    return copy.textContent.replace(/\s+/g, " ").trim();
}

export class ResponsiveTable {
    constructor(table) {
        this.table = table;
        this.update();
        this.observer = new MutationObserver(() => this.update());
        for (const body of table.tBodies) this.observer.observe(body, { childList: true });
        if (table.tFoot) this.observer.observe(table.tFoot, { childList: true });
    }

    /** Column labels by column index, from the last header row, honouring colspan. */
    labels() {
        const head = this.table.tHead;
        const row = head?.rows[head.rows.length - 1];
        const labels = [];
        if (!row) return labels;
        for (const th of row.cells) {
            const span = th.colSpan || 1;
            const text = th.dataset.label ?? headerText(th);
            for (let i = 0; i < span; i++) labels.push(text);
        }
        return labels;
    }

    update() {
        const { table } = this;
        const labels = this.labels();
        table.setAttribute("role", ROLE.TABLE);

        for (const section of [table.tHead, ...table.tBodies, table.tFoot]) {
            if (!section) continue;
            section.setAttribute("role", ROLE[section.tagName]);
            const isHead = section === table.tHead;

            for (const row of section.rows) {
                row.setAttribute("role", ROLE.TR);
                let column = 0;
                for (const cell of row.cells) {
                    if (isHead) cell.setAttribute("role", "columnheader");
                    else if (cell.tagName === "TH") cell.setAttribute("role", "rowheader");
                    else cell.setAttribute("role", "cell");

                    const span = cell.colSpan || 1;
                    if (!isHead && span === 1 && !cell.hasAttribute("data-label") && labels[column]) {
                        cell.dataset.label = labels[column];
                    }
                    column += span;
                }
            }
        }
    }

    destroy() {
        this.observer.disconnect();
    }
}

export default function init(table) {
    return new ResponsiveTable(table);
}
