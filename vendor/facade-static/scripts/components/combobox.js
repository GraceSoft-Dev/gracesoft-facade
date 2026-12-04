/**
 * Combobox — WAI-ARIA combobox with listbox popup and list autocomplete.
 *
 * <div data-component="combobox" data-filter="contains" data-require-match="true">
 *   <label for="country">Country</label>
 *   <input id="country" type="text" role="combobox" autocomplete="off" data-combobox-input>
 *   <button type="button" tabindex="-1" aria-label="Show countries" data-combobox-toggle>▾</button>
 *   <ul role="listbox" aria-label="Countries" data-combobox-listbox>
 *     <li role="option" data-value="sg">Singapore</li>
 *     …
 *   </ul>
 *   <input type="hidden" name="country" data-combobox-value>
 *   <p data-combobox-status role="status" class="visually-hidden"></p>
 * </div>
 *
 * Options:
 *   data-filter         "contains" | "starts-with" | "none"
 *   data-require-match  clear free text that doesn't match an option on blur
 *
 * Keyboard: ↓/↑ open & move, Alt+↓ open, Enter select, Esc close (twice clears),
 * Home/End move the caret in the input (per APG).
 * Events: facade:combobox-change { value, label, option }
 */
import { ensureId, readOptions, emit } from "../core/utils.js";

const DEFAULTS = { filter: "contains", requireMatch: false };

export class Combobox {
    constructor(root) {
        this.root = root;
        this.options = readOptions(root, DEFAULTS);
        this.input = root.querySelector("[data-combobox-input]");
        this.toggleBtn = root.querySelector("[data-combobox-toggle]");
        this.listbox = root.querySelector("[data-combobox-listbox]");
        this.valueInput = root.querySelector("[data-combobox-value]");
        this.status = root.querySelector("[data-combobox-status]");
        this.allOptions = [...this.listbox.querySelectorAll('[role="option"]')];
        this.active = null;

        ensureId(this.listbox, "listbox");
        this.allOptions.forEach((o) => ensureId(o, "option"));
        this.input.setAttribute("role", "combobox");
        this.input.setAttribute("aria-autocomplete", "list");
        this.input.setAttribute("aria-controls", this.listbox.id);
        this.input.setAttribute("aria-expanded", "false");
        this.input.setAttribute("autocomplete", "off");
        if (this.toggleBtn) {
            this.toggleBtn.setAttribute("aria-controls", this.listbox.id);
            this.toggleBtn.setAttribute("aria-expanded", "false");
        }
        this.listbox.hidden = true;

        this.input.addEventListener("input", () => {
            this.filter();
            this.open();
            this.setActive(null);
        });
        this.input.addEventListener("keydown", (e) => this.onKeydown(e));
        this.input.addEventListener("blur", () => setTimeout(() => this.onBlur(), 0));
        this.input.addEventListener("click", () => (this.isOpen ? this.close() : (this.filter(), this.open())));
        this.toggleBtn?.addEventListener("click", () => {
            if (this.isOpen) this.close();
            else { this.filter(true); this.open(); }
            this.input.focus();
        });
        // pointerdown + preventDefault keeps focus on the input.
        this.listbox.addEventListener("pointerdown", (e) => e.preventDefault());
        this.listbox.addEventListener("click", (e) => {
            const option = e.target.closest('[role="option"]');
            if (option && option.getAttribute("aria-disabled") !== "true") this.select(option);
        });
    }

    get isOpen() {
        return !this.listbox.hidden;
    }

    get visibleOptions() {
        return this.allOptions.filter((o) => !o.hidden && o.getAttribute("aria-disabled") !== "true");
    }

    filter(showAll = false) {
        const query = this.input.value.trim().toLowerCase();
        let count = 0;
        for (const option of this.allOptions) {
            const text = option.textContent.trim().toLowerCase();
            const match = showAll || !query || this.options.filter === "none"
                || (this.options.filter === "starts-with" ? text.startsWith(query) : text.includes(query));
            option.hidden = !match;
            if (match) count++;
        }
        // Hide group labels whose options are all hidden.
        this.listbox.querySelectorAll('[role="group"]').forEach((g) => {
            g.hidden = !g.querySelector('[role="option"]:not([hidden])');
        });
        this.announce(count === 0 ? "No results" : `${count} result${count === 1 ? "" : "s"} available`);
    }

    announce(text) {
        if (!this.status) return;
        clearTimeout(this.announceTimer);
        this.announceTimer = setTimeout(() => (this.status.textContent = text), 500);
    }

    open() {
        if (this.isOpen) return;
        this.listbox.hidden = false;
        this.input.setAttribute("aria-expanded", "true");
        this.toggleBtn?.setAttribute("aria-expanded", "true");
        this.root.dataset.open = "";
    }

    close() {
        this.listbox.hidden = true;
        this.input.setAttribute("aria-expanded", "false");
        this.toggleBtn?.setAttribute("aria-expanded", "false");
        delete this.root.dataset.open;
        this.setActive(null);
    }

    setActive(option) {
        this.active?.removeAttribute("data-active");
        this.active = option;
        if (option) {
            option.dataset.active = "";
            this.input.setAttribute("aria-activedescendant", option.id);
            option.scrollIntoView({ block: "nearest" });
        } else {
            this.input.removeAttribute("aria-activedescendant");
        }
    }

    select(option) {
        this.allOptions.forEach((o) => o.setAttribute("aria-selected", String(o === option)));
        const label = option.textContent.trim();
        const value = option.dataset.value ?? label;
        this.input.value = label;
        if (this.valueInput) this.valueInput.value = value;
        this.selected = option;
        this.close();
        emit(this.root, "combobox-change", { value, label, option });
    }

    move(step) {
        const options = this.visibleOptions;
        if (!options.length) return;
        const index = options.indexOf(this.active);
        const next = index === -1
            ? (step > 0 ? options[0] : options.at(-1))
            : options[(index + step + options.length) % options.length];
        this.setActive(next);
    }

    onKeydown(event) {
        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                if (!this.isOpen) { this.filter(); this.open(); }
                if (!event.altKey) this.move(1);
                break;
            case "ArrowUp":
                event.preventDefault();
                if (!this.isOpen) { this.filter(); this.open(); }
                this.move(-1);
                break;
            case "Enter":
                if (this.isOpen && this.active) {
                    event.preventDefault();
                    this.select(this.active);
                }
                break;
            case "Escape":
                if (this.isOpen) this.close();
                else {
                    this.input.value = "";
                    if (this.valueInput) this.valueInput.value = "";
                }
                event.preventDefault();
                break;
            case "Tab":
                if (this.isOpen && this.active) this.select(this.active);
                break;
        }
    }

    onBlur() {
        if (this.root.contains(document.activeElement)) return;
        this.close();
        if (!this.options.requireMatch) return;
        const match = this.allOptions.find(
            (o) => o.textContent.trim().toLowerCase() === this.input.value.trim().toLowerCase(),
        );
        if (match) this.select(match);
        else if (this.input.value) {
            this.input.value = "";
            if (this.valueInput) this.valueInput.value = "";
            this.announce("No matching option. Selection cleared.");
        }
    }
}

export default (el) => new Combobox(el);
