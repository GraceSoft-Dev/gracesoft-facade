/**
 * Sortable table — WAI-ARIA sortable table pattern.
 *
 * <table data-component="sortable-table">
 *   <caption>Team <span data-sort-status class="visually-hidden"></span></caption>
 *   <thead>
 *     <tr>
 *       <th scope="col">Name</th>                          ← sortable (text)
 *       <th scope="col" data-sort-type="number">Age</th>
 *       <th scope="col" data-sort-type="date">Joined</th>
 *       <th scope="col" data-sort="false">Actions</th>     ← not sortable
 *     </tr>
 *   </thead>
 *   <tbody>… <td data-sort-value="1999-01-01">1 Jan 1999</td> …</tbody>
 * </table>
 *
 * Header text is wrapped in a <button>; the active column gets aria-sort.
 * Multiple <tbody> are sorted independently.
 * Events: facade:table-sort { column, direction }
 */
import { emit } from "../core/utils.js";

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export class SortableTable {
    constructor(table) {
        this.table = table;
        this.headers = [...table.querySelectorAll("thead th")];
        this.status = table.querySelector("[data-sort-status]");

        this.headers.forEach((th, column) => {
            if (th.dataset.sort === "false") return;
            const button = document.createElement("button");
            button.type = "button";
            button.dataset.sortButton = "";
            button.append(...th.childNodes);
            const icon = document.createElement("span");
            icon.setAttribute("aria-hidden", "true");
            icon.dataset.sortIcon = "";
            icon.textContent = " ↕";
            button.append(icon);
            th.append(button);
            button.addEventListener("click", () => {
                const next = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
                this.sort(column, next);
            });
        });

        // Apply an authored aria-sort once every header has its button and icon.
        const initial = this.headers.findIndex((th) => th.hasAttribute("aria-sort") && th.dataset.sort !== "false");
        if (initial >= 0) this.sort(initial, this.headers[initial].getAttribute("aria-sort"), { silent: true });
    }

    value(cell, type) {
        const raw = cell?.dataset.sortValue ?? cell?.textContent.trim() ?? "";
        if (type === "number") return parseFloat(raw.replace(/[^\d.-]/g, "")) || 0;
        if (type === "date") return Date.parse(raw) || 0;
        return raw;
    }

    sort(column, direction = "ascending", { silent = false } = {}) {
        const th = this.headers[column];
        const type = th.dataset.sortType ?? "text";
        const factor = direction === "ascending" ? 1 : -1;

        this.headers.forEach((h) => h !== th && h.removeAttribute("aria-sort"));
        th.setAttribute("aria-sort", direction);
        this.headers.forEach((h) => {
            const icon = h.querySelector("[data-sort-icon]");
            if (icon) icon.textContent = h === th ? (direction === "ascending" ? " ▲" : " ▼") : " ↕";
        });

        for (const tbody of this.table.tBodies) {
            const rows = [...tbody.rows];
            rows.sort((a, b) => {
                const va = this.value(a.cells[column], type);
                const vb = this.value(b.cells[column], type);
                return (type === "text" ? collator.compare(va, vb) : va - vb) * factor;
            });
            tbody.append(...rows);
        }

        if (this.status) this.status.textContent = `, sorted by ${th.textContent.replace(/[▲▼↕]/g, "").trim()}, ${direction}`;
        if (!silent) emit(this.table, "table-sort", { column, direction });
    }
}

export default (el) => new SortableTable(el);
