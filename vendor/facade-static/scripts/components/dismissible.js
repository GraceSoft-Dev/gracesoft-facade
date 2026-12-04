/**
 * Dismissible — removes or hides a block (alerts, banners, callouts).
 *
 * <div data-component="dismissible" data-dismiss-mode="remove|hide" data-remember="promo-2026">
 *   <p>Message</p>
 *   <button type="button" data-dismiss aria-label="Dismiss announcement">×</button>
 * </div>
 *
 * Options:
 *   data-dismiss-mode  "remove" (default) deletes the node; "hide" sets hidden
 *   data-remember      localStorage key — stays dismissed across visits
 *   data-focus-after   selector to receive focus after dismissal (default: <main>)
 *
 * Events: facade:dismiss (cancelable)
 */
import { readOptions, emit } from "../core/utils.js";

const DEFAULTS = { dismissMode: "remove", remember: "", focusAfter: "main" };
const STORE = "facade:dismissed";

const remembered = () => {
    try { return new Set(JSON.parse(localStorage.getItem(STORE) ?? "[]")); }
    catch { return new Set(); }
};

export class Dismissible {
    constructor(el) {
        this.el = el;
        this.options = readOptions(el, DEFAULTS);

        if (this.options.remember && remembered().has(this.options.remember)) {
            this.apply();
            return;
        }
        el.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-dismiss]");
            if (btn && btn.closest('[data-component~="dismissible"]') === el) this.dismiss();
        });
    }

    dismiss() {
        if (!emit(this.el, "dismiss")) return;
        const hadFocus = this.el.contains(document.activeElement);
        if (this.options.remember) {
            const set = remembered();
            set.add(this.options.remember);
            try { localStorage.setItem(STORE, JSON.stringify([...set])); } catch { /* storage unavailable */ }
        }
        this.apply();
        if (hadFocus) document.querySelector(this.options.focusAfter)?.focus();
    }

    apply() {
        if (this.options.dismissMode === "hide") this.el.hidden = true;
        else this.el.remove();
    }
}

export default (el) => new Dismissible(el);
