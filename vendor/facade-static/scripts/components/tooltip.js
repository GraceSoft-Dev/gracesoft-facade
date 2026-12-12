/**
 * Tooltip — short, non-interactive description shown on hover and focus.
 *
 * Variant A, authored:
 *   <button type="button" data-component="tooltip" aria-describedby="tip-1">Save</button>
 *   <span role="tooltip" id="tip-1">Save changes (Ctrl+S)</span>
 *
 * Variant B, generated:
 *   <button type="button" data-component="tooltip" data-tooltip="Save changes">💾</button>
 *
 * Variant C, as the accessible name (icon-only button):
 *   <button type="button" data-component="tooltip" data-tooltip="Settings" data-tooltip-label>⚙</button>
 *
 * Options: data-placement="top|right|bottom|left" (CSS hook), data-delay="300"
 *
 * Meets WCAG 1.4.13: dismissible (Esc), hoverable (pointer can move onto the
 * tooltip), persistent (stays until hover/focus ends).
 * Tooltips must never contain interactive content — use a popover for that.
 */
import { ensureId, readOptions } from "../core/utils.js";

const DEFAULTS = { placement: "top", delay: 300 };

export class Tooltip {
    constructor(anchor) {
        this.anchor = anchor;
        this.options = readOptions(anchor, DEFAULTS);
        this.tip = this.resolveTip();
        this.tip.setAttribute("role", "tooltip");
        this.tip.dataset.placement = this.options.placement;
        this.tip.hidden = true;
        this.anchorTip();

        const show = () => this.schedule(true);
        const hide = () => this.schedule(false);
        anchor.addEventListener("pointerenter", show);
        anchor.addEventListener("pointerleave", hide);
        this.tip.addEventListener("pointerenter", show);
        this.tip.addEventListener("pointerleave", hide);
        anchor.addEventListener("focus", () => this.set(true));
        anchor.addEventListener("blur", () => this.set(false));
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !this.tip.hidden) this.set(false);
        });
    }

    resolveTip() {
        const describedBy = this.anchor.getAttribute("aria-describedby");
        const existing = describedBy && document.getElementById(describedBy.split(/\s+/)[0]);
        if (existing?.getAttribute("role") === "tooltip") return existing;

        const tip = document.createElement("span");
        tip.textContent = this.anchor.dataset.tooltip ?? this.anchor.getAttribute("title") ?? "";
        this.anchor.removeAttribute("title"); // avoid a double native tooltip
        ensureId(tip, "tooltip");
        this.anchor.after(tip);

        if (this.anchor.hasAttribute("data-tooltip-label")) {
            this.anchor.setAttribute("aria-labelledby", tip.id);
        } else {
            this.anchor.setAttribute("aria-describedby", [describedBy, tip.id].filter(Boolean).join(" "));
        }
        return tip;
    }

    /* Tie the tooltip to its trigger with CSS anchor positioning where supported (CSSOM, so CSP-safe). */
    anchorTip() {
        if (!globalThis.CSS?.supports?.("position-area: block-start")) return;
        const name = `--${this.tip.id}`;
        this.anchor.style.setProperty("anchor-name", name);
        this.tip.style.setProperty("position-anchor", name);
        this.tip.dataset.anchored = "";
    }

    schedule(visible) {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.set(visible), visible ? this.options.delay : 100);
    }

    set(visible) {
        clearTimeout(this.timer);
        this.tip.hidden = !visible;
        visible ? (this.anchor.dataset.tooltipOpen = "") : delete this.anchor.dataset.tooltipOpen;
    }
}

export default (el) => new Tooltip(el);
