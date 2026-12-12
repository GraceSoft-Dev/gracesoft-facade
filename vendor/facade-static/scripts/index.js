/**
 * GraceSoft Facade: library entry for products (`import "@gracesoft/facade/js"`).
 *
 * Unlike scripts/main.js (the reference site's entry), this doesn't fetch the site's header and
 * footer partials: a product renders its own. It initialises every [data-component] already on
 * the page, keeps watching for [data-icon], and exposes the same small API.
 *
 *   import { init, register, get, toast } from "@gracesoft/facade/js";
 *   await init();                        // or init(someContainer) after rendering new markup
 *
 * Components still lazy-load: a page only downloads the modules its data-component names use.
 */
import { initComponents, getInstance, register } from "./core/registry.js";
import { markCurrentLinks } from "./core/site.js";
import { watchIcons, renderIcons } from "./core/icons.js";

export { initComponents as init, getInstance as get, register, renderIcons as icons, markCurrentLinks };

/** Show a toast without importing the toast module up front. */
export async function toast(options) {
    const { toast: show } = await import("./components/toast.js");
    return show(options);
}

/**
 * Start Facade on a page: icons, components, current-page links. Call once.
 * @param {ParentNode} [root=document]
 */
export async function start(root = document) {
    watchIcons(root === document ? document.documentElement : root);
    await initComponents(root);
    markCurrentLinks(root);
    document.documentElement.dataset.ready = "";
    document.dispatchEvent(new CustomEvent("facade:ready"));
}
