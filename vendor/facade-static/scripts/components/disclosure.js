/**
 * Disclosure — a single button that shows / hides content.
 *
 * <button type="button" data-component="disclosure" aria-controls="more" aria-expanded="false"
 *         data-label-open="Show less" data-label-closed="Show more">Show more</button>
 * <div id="more">…</div>
 *
 * Options:
 *   data-label-open / data-label-closed   swap the button text with state
 *   data-close-on-outside                 close on outside click / Escape (for "toggletip"-like use)
 *
 * Events: facade:disclosure-toggle { open, target }
 */
import { readOptions, emit } from "../core/utils.js";

const DEFAULTS = { labelOpen: "", labelClosed: "", closeOnOutside: false };

export class Disclosure {
    constructor(button) {
        this.button = button;
        this.options = readOptions(button, DEFAULTS);
        this.targets = (button.getAttribute("aria-controls") ?? "")
            .split(/\s+/)
            .map((id) => document.getElementById(id))
            .filter(Boolean);

        this.set(button.getAttribute("aria-expanded") === "true", { silent: true });
        button.addEventListener("click", () => this.toggle());
        this.targets.forEach((t) => t.addEventListener("beforematch", () => this.set(true)));

        if (this.options.closeOnOutside) {
            document.addEventListener("pointerdown", (e) => {
                if (this.open && !button.contains(e.target) && !this.targets.some((t) => t.contains(e.target))) this.set(false);
            });
            document.addEventListener("keydown", (e) => {
                if (e.key === "Escape" && this.open) {
                    this.set(false);
                    button.focus();
                }
            });
        }
    }

    set(open, { silent = false } = {}) {
        this.open = open;
        this.button.setAttribute("aria-expanded", String(open));
        this.targets.forEach((t) => (open ? t.removeAttribute("hidden") : t.setAttribute("hidden", t.dataset.hiddenMode ?? "")));
        const label = open ? this.options.labelOpen : this.options.labelClosed;
        if (label) this.button.textContent = label;
        if (!silent) emit(this.button, "disclosure-toggle", { open, targets: this.targets });
    }

    toggle() {
        this.set(!this.open);
    }
}

export default (el) => new Disclosure(el);
