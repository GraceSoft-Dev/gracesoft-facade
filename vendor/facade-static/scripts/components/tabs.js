/**
 * Tabs — WAI-ARIA tabs pattern.
 *
 * <div data-component="tabs" data-activation="auto" data-orientation="horizontal" data-hash="false">
 *   <div role="tablist" aria-label="Account settings">
 *     <button type="button" role="tab" aria-selected="true" aria-controls="tab-profile">Profile</button>
 *     <button type="button" role="tab" aria-controls="tab-security">Security</button>
 *   </div>
 *   <div role="tabpanel" id="tab-profile">…</div>
 *   <div role="tabpanel" id="tab-security">…</div>
 * </div>
 *
 * Options:
 *   data-activation   "auto" (arrow keys select) | "manual" (arrow keys focus, Enter/Space selects)
 *   data-orientation  "horizontal" (← →) | "vertical" (↑ ↓)
 *   data-hash         sync the selected tab with location.hash (deep links)
 *
 * Disabled tab: aria-disabled="true" (stays focusable, can't be selected).
 * Events: facade:tab-change { tab, panel, index }
 */
import { ensureId, readOptions, emit } from "../core/utils.js";

const DEFAULTS = { activation: "auto", orientation: "horizontal", hash: false };

export class Tabs {
    constructor(root) {
        this.root = root;
        this.options = readOptions(root, DEFAULTS);
        this.tablist = root.querySelector('[role="tablist"]');
        this.tabs = [...this.tablist.querySelectorAll('[role="tab"]')];
        this.tablist.setAttribute("aria-orientation", this.options.orientation);

        this.tabs.forEach((tab) => {
            const panel = this.panelFor(tab);
            ensureId(tab, "tab");
            panel.setAttribute("aria-labelledby", tab.id);
            if (!panel.hasAttribute("tabindex")) panel.tabIndex = 0;
        });

        const fromHash = this.options.hash
            ? this.tabs.find((t) => `#${t.getAttribute("aria-controls")}` === location.hash)
            : undefined;
        const initial = fromHash ?? this.tabs.find((t) => t.getAttribute("aria-selected") === "true") ?? this.tabs[0];
        this.select(initial, { silent: true, focus: false });

        this.tablist.addEventListener("click", (e) => {
            const tab = e.target.closest('[role="tab"]');
            if (tab && this.tabs.includes(tab)) this.select(tab);
        });
        this.tablist.addEventListener("keydown", (e) => this.onKeydown(e));
    }

    panelFor(tab) {
        return document.getElementById(tab.getAttribute("aria-controls"));
    }

    isDisabled(tab) {
        return tab.getAttribute("aria-disabled") === "true";
    }

    select(tab, { silent = false, focus = true } = {}) {
        if (!tab || this.isDisabled(tab)) return;
        this.tabs.forEach((t) => {
            const selected = t === tab;
            t.setAttribute("aria-selected", String(selected));
            t.tabIndex = selected ? 0 : -1;
            this.panelFor(t).hidden = !selected;
        });
        this.selected = tab;
        if (focus) tab.focus();
        if (this.options.hash && !silent) history.replaceState(null, "", `#${tab.getAttribute("aria-controls")}`);
        if (!silent) emit(this.root, "tab-change", { tab, panel: this.panelFor(tab), index: this.tabs.indexOf(tab) });
    }

    onKeydown(event) {
        const current = event.target.closest('[role="tab"]');
        if (!current) return;
        const vertical = this.options.orientation === "vertical";
        const prev = vertical ? "ArrowUp" : "ArrowLeft";
        const next = vertical ? "ArrowDown" : "ArrowRight";
        const index = this.tabs.indexOf(current);
        const count = this.tabs.length;

        let target;
        if (event.key === next) target = this.tabs[(index + 1) % count];
        else if (event.key === prev) target = this.tabs[(index - 1 + count) % count];
        else if (event.key === "Home") target = this.tabs[0];
        else if (event.key === "End") target = this.tabs[count - 1];
        else if (event.key === "Enter" || event.key === " ") {
            if (this.options.activation === "manual") {
                event.preventDefault();
                this.select(current);
            }
            return;
        } else return;

        event.preventDefault();
        if (this.options.activation === "auto" && !this.isDisabled(target)) this.select(target);
        else target.focus();
    }
}

export default (el) => new Tabs(el);
