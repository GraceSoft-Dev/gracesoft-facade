/**
 * Tree view — WAI-ARIA treeview pattern (navigation tree / file explorer).
 *
 * <ul role="tree" aria-label="Files" data-component="tree-view">
 *   <li role="treeitem" aria-expanded="false">
 *     <span>src</span>
 *     <ul role="group">
 *       <li role="treeitem">index.js</li>
 *       <li role="treeitem"><a href="…">link item</a></li>
 *     </ul>
 *   </li>
 *   <li role="treeitem" aria-selected="false">README.md</li>
 * </ul>
 *
 * Keyboard: ↑ ↓ move, → expand / go to first child, ← collapse / go to parent,
 * Home End, Enter/Space activate, * expands all siblings, type-ahead.
 * Uses roving tabindex — only one item is in the tab order.
 * Events: facade:tree-select { item }, facade:tree-toggle { item, expanded }
 */
import { emit } from "../core/utils.js";

export class TreeView {
    constructor(tree) {
        this.tree = tree;
        this.items = [...tree.querySelectorAll('[role="treeitem"]')];

        this.items.forEach((item) => {
            item.tabIndex = -1;
            // Links inside items shouldn't be separate tab stops.
            item.querySelectorAll(":scope > a").forEach((a) => (a.tabIndex = -1));
            const group = this.groupOf(item);
            if (group) group.hidden = item.getAttribute("aria-expanded") !== "true";
            else item.removeAttribute("aria-expanded");
        });
        const start = this.items.find((i) => i.getAttribute("aria-selected") === "true") ?? this.items[0];
        if (start) start.tabIndex = 0;

        tree.addEventListener("keydown", (e) => this.onKeydown(e));
        tree.addEventListener("click", (e) => {
            const item = e.target.closest('[role="treeitem"]');
            if (!item) return;
            e.stopPropagation();
            this.focus(item);
            if (this.groupOf(item) && !e.target.closest("a")) this.toggle(item);
            this.select(item);
        });
    }

    groupOf(item) {
        return item.querySelector(':scope > [role="group"]');
    }

    parentOf(item) {
        return item.parentElement.closest('[role="treeitem"]');
    }

    isExpanded(item) {
        return item.getAttribute("aria-expanded") === "true";
    }

    /** Items currently visible (not inside a collapsed group), in DOM order. */
    visible() {
        return this.items.filter((item) => !item.parentElement.closest('[role="group"][hidden]'));
    }

    focus(item) {
        this.items.forEach((i) => (i.tabIndex = i === item ? 0 : -1));
        item.focus();
    }

    toggle(item, expanded = !this.isExpanded(item)) {
        const group = this.groupOf(item);
        if (!group) return;
        item.setAttribute("aria-expanded", String(expanded));
        group.hidden = !expanded;
        emit(this.tree, "tree-toggle", { item, expanded });
    }

    select(item) {
        if (!item.hasAttribute("aria-selected") && !this.tree.hasAttribute("data-selectable")) {
            emit(this.tree, "tree-select", { item });
            return;
        }
        this.items.forEach((i) => i.hasAttribute("aria-selected") && i.setAttribute("aria-selected", String(i === item)));
        item.setAttribute("aria-selected", "true");
        emit(this.tree, "tree-select", { item });
    }

    onKeydown(event) {
        const item = event.target.closest('[role="treeitem"]');
        if (!item) return;
        const visible = this.visible();
        const index = visible.indexOf(item);
        const hasGroup = Boolean(this.groupOf(item));

        switch (event.key) {
            case "ArrowDown":
                visible[index + 1] && this.focus(visible[index + 1]);
                break;
            case "ArrowUp":
                visible[index - 1] && this.focus(visible[index - 1]);
                break;
            case "ArrowRight":
                if (hasGroup && !this.isExpanded(item)) this.toggle(item, true);
                else if (hasGroup) this.focus(this.groupOf(item).querySelector('[role="treeitem"]'));
                break;
            case "ArrowLeft":
                if (hasGroup && this.isExpanded(item)) this.toggle(item, false);
                else if (this.parentOf(item)) this.focus(this.parentOf(item));
                break;
            case "Home":
                this.focus(visible[0]);
                break;
            case "End":
                this.focus(visible.at(-1));
                break;
            case "Enter":
            case " ": {
                const link = item.querySelector(":scope > a");
                if (link) link.click();
                else {
                    if (hasGroup) this.toggle(item);
                    this.select(item);
                }
                break;
            }
            case "*":
                [...item.parentElement.children].filter((s) => this.groupOf(s)).forEach((s) => this.toggle(s, true));
                break;
            default:
                if (event.key.length === 1 && /\S/.test(event.key)) {
                    const char = event.key.toLowerCase();
                    const order = [...visible.slice(index + 1), ...visible.slice(0, index + 1)];
                    const match = order.find((i) => this.label(i).startsWith(char));
                    if (match) this.focus(match);
                }
                return;
        }
        event.preventDefault();
    }

    label(item) {
        const own = [...item.childNodes].filter((n) => !(n.nodeType === 1 && n.getAttribute("role") === "group"));
        return own.map((n) => n.textContent).join("").trim().toLowerCase();
    }
}

export default (el) => new TreeView(el);
