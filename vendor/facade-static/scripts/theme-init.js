/*
 * Theme init — a classic (blocking) script loaded in <head> before the stylesheet,
 * so a saved light/dark choice is applied before first paint (no flash).
 *
 * Saved choice: localStorage "facade:theme" = "light" | "dark". Missing or "system"
 * means follow the OS (no data-theme attribute; color-scheme: light dark).
 * The theme-switcher component writes the same key.
 */
(function () {
    try {
        var theme = localStorage.getItem("facade:theme");
        if (theme === "light" || theme === "dark") {
            document.documentElement.setAttribute("data-theme", theme);
        }
    } catch (e) {
        /* storage blocked: follow the OS */
    }
})();
