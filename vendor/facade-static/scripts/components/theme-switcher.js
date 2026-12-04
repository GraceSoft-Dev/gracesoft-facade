/**
 * Theme switcher — System / Light / Dark radio group.
 *
 * <fieldset data-component="theme-switcher">
 *   <legend>Theme</legend>
 *   <label><input type="radio" name="theme" value="system" checked> System</label>
 *   <label><input type="radio" name="theme" value="light"> Light</label>
 *   <label><input type="radio" name="theme" value="dark"> Dark</label>
 * </fieldset>
 *
 * Native radios give the keyboard behaviour (Tab in, arrows to move) and the
 * fieldset/legend give the accessible group name, so no extra ARIA is needed.
 *
 * Choosing "light"/"dark" sets <html data-theme> (see styles/tokens/color.css) and
 * saves it; "system" removes the attribute so color-scheme follows the OS.
 * scripts/theme-init.js reapplies the saved choice before paint on the next load.
 *
 * Options:
 *   data-target   selector of the element to theme (default: html)
 *   data-storage  localStorage key, "" to not persist (default: facade:theme)
 *
 * Events: facade:themechange { theme: "system"|"light"|"dark", resolved: "light"|"dark" }
 * API:    instance.set(theme), instance.theme, instance.resolved
 */
import { readOptions, emit } from "../core/utils.js";

const DEFAULTS = { target: "html", storage: "facade:theme" };
const THEMES = ["system", "light", "dark"];
const darkQuery = matchMedia("(prefers-color-scheme: dark)");

export class ThemeSwitcher {
    constructor(el) {
        this.el = el;
        this.options = readOptions(el, DEFAULTS);
        this.target = document.querySelector(this.options.target) ?? document.documentElement;
        this.radios = [...el.querySelectorAll('input[type="radio"]')].filter((r) => THEMES.includes(r.value));

        this.sync();
        el.addEventListener("change", (e) => {
            if (this.radios.includes(e.target)) this.set(e.target.value);
        });
        // Keep "resolved" accurate when the OS theme changes while on System.
        darkQuery.addEventListener("change", () => {
            if (this.theme === "system") emit(this.el, "themechange", { theme: "system", resolved: this.resolved });
        });
    }

    get theme() {
        const attr = this.target.getAttribute("data-theme");
        return attr === "light" || attr === "dark" ? attr : "system";
    }

    get resolved() {
        return this.theme === "system" ? (darkQuery.matches ? "dark" : "light") : this.theme;
    }

    /** @param {"system"|"light"|"dark"} theme */
    set(theme) {
        if (!THEMES.includes(theme)) return;
        if (theme === "system") this.target.removeAttribute("data-theme");
        else this.target.setAttribute("data-theme", theme);

        if (this.options.storage) {
            try {
                if (theme === "system") localStorage.removeItem(this.options.storage);
                else localStorage.setItem(this.options.storage, theme);
            } catch { /* storage blocked: choice lasts for this page only */ }
        }
        this.sync();
        emit(this.el, "themechange", { theme, resolved: this.resolved });
    }

    /** Check the radio that matches the current theme. */
    sync() {
        const current = this.theme;
        for (const radio of this.radios) radio.checked = radio.value === current;
    }
}

export default (el) => new ThemeSwitcher(el);
