/**
 * Accordion — WAI-ARIA accordion pattern.
 *
 * <div data-component="accordion" data-multiple="false" data-collapsible="true">
 *   <h3>
 *     <button type="button" data-accordion-trigger aria-expanded="true">Section 1</button>
 *   </h3>
 *   <div data-accordion-panel>…</div>
 *   …
 * </div>
 *
 * Options:
 *   data-multiple     allow several panels open at once (default false)
 *   data-collapsible  allow every panel to be closed (default true)
 *
 * Panels use hidden="until-found", so browser find-in-page can reveal them.
 * Keyboard: ↑ ↓ Home End move between headers.
 * Events: facade:accordion-toggle { trigger, panel, open }
 */
import { ensureId, readOptions, emit } from "../core/utils.js";

const DEFAULTS = { multiple: false, collapsible: true };

export class Accordion {
    constructor(root) {
        this.root = root;
        this.options = readOptions(root, DEFAULTS);
        this.triggers = [...root.querySelectorAll("[data-accordion-trigger]")].filter(
            (t) => t.closest("[data-component~='accordion']") === root,
        );

        this.triggers.forEach((trigger) => {
            const panel = this.panelFor(trigger);
            ensureId(panel, "accordion-panel");
            ensureId(trigger, "accordion-trigger");
            trigger.setAttribute("aria-controls", panel.id);
            panel.setAttribute("role", "region");
            panel.setAttribute("aria-labelledby", trigger.id);
            this.set(trigger, trigger.getAttribute("aria-expanded") === "true", { silent: true });

            panel.addEventListener("beforematch", () => this.open(trigger));
        });

        // If not collapsible, make sure one panel is open.
        if (!this.options.collapsible && !this.triggers.some((t) => this.isOpen(t))) {
            this.set(this.triggers[0], true, { silent: true });
        }

        root.addEventListener("click", (e) => {
            const trigger = e.target.closest("[data-accordion-trigger]");
            if (trigger && this.triggers.includes(trigger)) this.toggle(trigger);
        });
        root.addEventListener("keydown", (e) => this.onKeydown(e));
    }

    panelFor(trigger) {
        const id = trigger.getAttribute("aria-controls");
        return (id && document.getElementById(id)) ?? trigger.closest("h1,h2,h3,h4,h5,h6,[role=heading]")?.nextElementSibling;
    }

    isOpen(trigger) {
        return trigger.getAttribute("aria-expanded") === "true";
    }

    set(trigger, open, { silent = false } = {}) {
        const panel = this.panelFor(trigger);
        trigger.setAttribute("aria-expanded", String(open));
        if (open) panel.removeAttribute("hidden");
        else panel.setAttribute("hidden", "until-found");

        // Non-collapsible: the open panel's trigger can't be used to close it.
        if (!this.options.collapsible) trigger.setAttribute("aria-disabled", String(open));
        if (!silent) emit(this.root, "accordion-toggle", { trigger, panel, open });
    }

    open(trigger) {
        if (!this.options.multiple) {
            this.triggers.filter((t) => t !== trigger && this.isOpen(t)).forEach((t) => this.set(t, false));
        }
        if (!this.isOpen(trigger)) this.set(trigger, true);
    }

    close(trigger) {
        if (!this.options.collapsible && this.triggers.filter((t) => this.isOpen(t)).length <= 1) return;
        this.set(trigger, false);
    }

    toggle(trigger) {
        this.isOpen(trigger) ? this.close(trigger) : this.open(trigger);
    }

    openAll() {
        if (this.options.multiple) this.triggers.forEach((t) => this.set(t, true));
    }

    closeAll() {
        if (this.options.collapsible) this.triggers.forEach((t) => this.set(t, false));
    }

    onKeydown(event) {
        const index = this.triggers.indexOf(event.target);
        if (index === -1) return;
        const last = this.triggers.length - 1;
        const map = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: last };
        if (!(event.key in map)) return;
        event.preventDefault();
        this.triggers[(map[event.key] + this.triggers.length) % this.triggers.length].focus();
    }
}

export default (el) => new Accordion(el);
