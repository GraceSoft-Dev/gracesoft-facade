/**
 * Dropdown — WAI-ARIA menu button pattern (application-style action menu).
 * For site navigation use the Menu component instead.
 *
 * <div data-component="dropdown">
 *   <button type="button" data-dropdown-trigger aria-haspopup="menu">Actions</button>
 *   <ul role="menu" data-dropdown-menu aria-label="Actions">
 *     <li role="none"><button type="button" role="menuitem">Edit</button></li>
 *     <li role="separator"></li>
 *     <li role="none"><a role="menuitem" href="…">Open in new tab</a></li>
 *     <li role="none"><button type="button" role="menuitemcheckbox" aria-checked="false">Pin</button></li>
 *     <li role="none"><button type="button" role="menuitem" aria-disabled="true">Archive</button></li>
 *   </ul>
 * </div>
 *
 * Keyboard: Enter/Space/↓ open + focus first, ↑ open + focus last;
 * in the menu ↑ ↓ Home End, type-ahead, Esc closes, Tab closes.
 * Radio groups: role="group" wrapping role="menuitemradio" items.
 * Events: facade:dropdown-select { item, value }, facade:dropdown-open/close
 */
import { ensureId, emit } from "../core/utils.js";

const ITEM = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';

export class Dropdown {
    constructor(root) {
        this.root = root;
        this.trigger = root.querySelector("[data-dropdown-trigger]");
        this.menu = root.querySelector("[data-dropdown-menu]");

        ensureId(this.menu, "dropdown-menu");
        ensureId(this.trigger, "dropdown-trigger");
        this.trigger.setAttribute("aria-haspopup", "menu");
        this.trigger.setAttribute("aria-controls", this.menu.id);
        this.trigger.setAttribute("aria-expanded", "false");
        if (!this.menu.hasAttribute("aria-label")) this.menu.setAttribute("aria-labelledby", this.trigger.id);
        this.menu.hidden = true;
        this.items.forEach((item) => (item.tabIndex = -1));

        this.trigger.addEventListener("click", () => (this.isOpen ? this.close() : this.open("first")));
        this.trigger.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); this.open("first"); }
            if (e.key === "ArrowUp") { e.preventDefault(); this.open("last"); }
        });
        this.menu.addEventListener("keydown", (e) => this.onKeydown(e));
        this.menu.addEventListener("click", (e) => {
            const item = e.target.closest(ITEM);
            if (item) this.activate(item);
        });
        this.menu.addEventListener("focusout", (e) => {
            if (this.isOpen && !root.contains(e.relatedTarget)) this.close({ focusTrigger: false });
        });
        document.addEventListener("pointerdown", (e) => {
            if (this.isOpen && !root.contains(e.target)) this.close({ focusTrigger: false });
        });
    }

    get items() {
        return [...this.menu.querySelectorAll(ITEM)];
    }

    get isOpen() {
        return !this.menu.hidden;
    }

    open(focus = "first") {
        this.menu.hidden = false;
        this.trigger.setAttribute("aria-expanded", "true");
        this.root.dataset.open = "";
        const items = this.items;
        (focus === "last" ? items.at(-1) : items[0])?.focus();
        emit(this.root, "dropdown-open");
    }

    close({ focusTrigger = true } = {}) {
        if (!this.isOpen) return;
        this.menu.hidden = true;
        this.trigger.setAttribute("aria-expanded", "false");
        delete this.root.dataset.open;
        if (focusTrigger) this.trigger.focus();
        emit(this.root, "dropdown-close");
    }

    activate(item) {
        if (item.getAttribute("aria-disabled") === "true") return;
        const role = item.getAttribute("role");
        if (role === "menuitemcheckbox") {
            item.setAttribute("aria-checked", String(item.getAttribute("aria-checked") !== "true"));
            emit(this.root, "dropdown-select", { item, value: item.dataset.value ?? item.textContent.trim(), checked: item.getAttribute("aria-checked") === "true" });
            return; // checkboxes keep the menu open
        }
        if (role === "menuitemradio") {
            const group = item.closest('[role="group"]') ?? this.menu;
            group.querySelectorAll('[role="menuitemradio"]').forEach((r) => r.setAttribute("aria-checked", String(r === item)));
        }
        emit(this.root, "dropdown-select", { item, value: item.dataset.value ?? item.textContent.trim() });
        if (item.tagName !== "A") this.close();
    }

    onKeydown(event) {
        const items = this.items;
        const index = items.indexOf(document.activeElement);
        const focus = (i) => items[(i + items.length) % items.length]?.focus();

        switch (event.key) {
            case "ArrowDown": event.preventDefault(); focus(index + 1); break;
            case "ArrowUp": event.preventDefault(); focus(index - 1); break;
            case "Home": event.preventDefault(); focus(0); break;
            case "End": event.preventDefault(); focus(items.length - 1); break;
            case "Escape": event.preventDefault(); this.close(); break;
            case "Tab": this.close({ focusTrigger: false }); break;
            case "Enter":
            case " ":
                if (document.activeElement.tagName !== "A" || event.key === " ") {
                    event.preventDefault();
                    if (document.activeElement.tagName === "A") document.activeElement.click();
                    else this.activate(document.activeElement);
                }
                break;
            default:
                // Type-ahead: jump to the next item starting with the typed character.
                if (event.key.length === 1 && /\S/.test(event.key)) {
                    const char = event.key.toLowerCase();
                    const order = [...items.slice(index + 1), ...items.slice(0, index + 1)];
                    order.find((i) => i.textContent.trim().toLowerCase().startsWith(char))?.focus();
                }
        }
    }
}

export default (el) => new Dropdown(el);
