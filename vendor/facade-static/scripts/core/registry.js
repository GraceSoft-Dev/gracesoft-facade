/**
 * Component registry.
 *
 * Any element with data-component="<name>" is initialised by the matching
 * module. Modules are lazy-loaded, so a page only downloads what it uses.
 * An element may host several components: data-component="menu tooltip".
 *
 * Every component module default-exports `init(element, options?)` and
 * returns an instance (or a Promise of one).
 */

const modules = {
    menu: () => import("../components/menu.js"),
    footer: () => import("../components/footer.js"),
    accordion: () => import("../components/accordion.js"),
    disclosure: () => import("../components/disclosure.js"),
    tabs: () => import("../components/tabs.js"),
    carousel: () => import("../components/carousel.js"),
    modal: () => import("../components/modal.js"),
    dropdown: () => import("../components/dropdown.js"),
    tooltip: () => import("../components/tooltip.js"),
    toaster: () => import("../components/toast.js"),
    dismissible: () => import("../components/dismissible.js"),
    combobox: () => import("../components/combobox.js"),
    stepper: () => import("../components/stepper.js"),
    "sortable-table": () => import("../components/sortable-table.js"),
    "responsive-table": () => import("../components/responsive-table.js"),
    kanban: () => import("../components/kanban.js"),
    scrollspy: () => import("../components/scrollspy.js"),
    "tree-view": () => import("../components/tree-view.js"),
    "form-validation": () => import("../components/form-validation.js"),
    "theme-switcher": () => import("../components/theme-switcher.js"),
    "attr-switch": () => import("../components/attr-switch.js"),
    toc: () => import("../components/toc.js"),
    "heading-anchors": () => import("../components/heading-anchors.js"),
};

/** @type {WeakMap<Element, Map<string, unknown>>} */
const instances = new WeakMap();

/**
 * Register (or override) a component module loader.
 * @param {string} name
 * @param {() => Promise<{ default: Function }>} loader
 */
export function register(name, loader) {
    modules[name] = loader;
}

/**
 * Initialise every uninitialised [data-component] inside root.
 * @param {ParentNode} [root=document]
 */
export async function initComponents(root = document) {
    const elements = [...root.querySelectorAll("[data-component]")];
    if (root instanceof Element && root.matches("[data-component]")) elements.unshift(root);

    const jobs = [];
    for (const el of elements) {
        for (const name of el.dataset.component.split(/\s+/).filter(Boolean)) {
            jobs.push(initOne(el, name));
        }
    }
    await Promise.all(jobs);
}

async function initOne(el, name) {
    const store = instances.get(el) ?? new Map();
    if (store.has(name)) return store.get(name);
    instances.set(el, store);

    const loader = modules[name];
    if (!loader) {
        console.warn(`[facade] Unknown component "${name}"`, el);
        return;
    }

    // Reserve the slot so concurrent calls don't double-initialise.
    store.set(name, null);
    try {
        const module = await loader();
        const instance = await module.default(el);
        store.set(name, instance);
        el.dataset.initialised = [el.dataset.initialised, name].filter(Boolean).join(" ");
        return instance;
    } catch (error) {
        store.delete(name);
        console.error(`[facade] Failed to initialise "${name}"`, el, error);
    }
}

/**
 * Get a component instance attached to an element.
 * @param {Element} el
 * @param {string} name
 */
export function getInstance(el, name) {
    return instances.get(el)?.get(name) ?? null;
}
