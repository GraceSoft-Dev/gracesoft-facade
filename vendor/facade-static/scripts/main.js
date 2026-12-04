/**
 * GraceSoft Facade — entry point.
 *
 * 1. Pull in shared partials (header, footer).
 * 2. Initialise every [data-component] on the page.
 * 3. Mark the current page in navigation.
 *
 * Loaded as an ES module:
 *   <script type="module" src="../scripts/main.js"></script>
 */
import { includePartials } from "./core/include.js";
import { initComponents, getInstance, register } from "./core/registry.js";
import { markCurrentLinks } from "./core/site.js";
import { watchIcons, renderIcons } from "./core/icons.js";

// Inline [data-icon] SVGs now and as partials / components add more (Lucide + Phosphor).
watchIcons(document.documentElement);

await includePartials(document);
await initComponents(document);
markCurrentLinks(document);

document.documentElement.dataset.ready = "";

// Small public API for the console and inline demos.
window.Facade = {
    init: initComponents,
    get: getInstance,
    register,
    icons: renderIcons,
    async toast(options) {
        const { toast } = await import("./components/toast.js");
        return toast(options);
    },
};

document.dispatchEvent(new CustomEvent("facade:ready"));
