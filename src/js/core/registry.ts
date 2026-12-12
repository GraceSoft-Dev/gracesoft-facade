// Component registry (V2-M6). Ported from gracesoft-facade-static scripts/core/registry.js.
//
// Any element with data-component="<name>" is initialised by the matching module. Modules are
// lazy-loaded (one chunk each), so a page only downloads what it uses. An element may host
// several components: data-component="menu tooltip".
//
// Facade additions over static: content added later is initialised by a MutationObserver (1.x
// behaviour), and a removed element's instances are torn down (`destroy()` when they have one).

/** What every component module default-exports. */
export type ComponentInit = (element: HTMLElement) => unknown;
export type ComponentLoader = () => Promise<{ default: ComponentInit }>;

interface Destroyable {
  destroy?: () => void;
}

const modules: Record<string, ComponentLoader> = {
  accordion: () => import('../components/accordion'),
  'attr-switch': () => import('../components/attr-switch'),
  carousel: () => import('../components/carousel'),
  combobox: () => import('../components/combobox'),
  disclosure: () => import('../components/disclosure'),
  dismissible: () => import('../components/dismissible'),
  dropdown: () => import('../components/dropdown'),
  footer: () => import('../components/footer'),
  'form-validation': () => import('../components/form-validation'),
  'heading-anchors': () => import('../components/heading-anchors'),
  kanban: () => import('../components/kanban'),
  menu: () => import('../components/menu'),
  modal: () => import('../components/modal'),
  popover: () => import('../components/popover'),
  'responsive-table': () => import('../components/responsive-table'),
  scrollspy: () => import('../components/scrollspy'),
  'sortable-table': () => import('../components/sortable-table'),
  stepper: () => import('../components/stepper'),
  tabs: () => import('../components/tabs'),
  'theme-switcher': () => import('../components/theme-switcher'),
  toc: () => import('../components/toc'),
  toaster: () => import('../components/toast'),
  tooltip: () => import('../components/tooltip'),
  'tree-view': () => import('../components/tree-view'),
};

/** Component names Facade ships. */
export const COMPONENTS = Object.freeze(Object.keys(modules));

const instances = new Map<Element, Map<string, unknown>>();
let observer: MutationObserver | null = null;

/** Register (or override) a component loader. */
export function register(name: string, loader: ComponentLoader): void {
  modules[name] = loader;
}

const namesOf = (el: Element): string[] =>
  (el.getAttribute('data-component') ?? '').split(/\s+/).filter(Boolean);

/** Initialise every uninitialised [data-component] inside root (root included). */
export async function initComponents(root: ParentNode = document): Promise<void> {
  const elements = [...root.querySelectorAll<HTMLElement>('[data-component]')];
  if (root instanceof HTMLElement && root.matches('[data-component]')) elements.unshift(root);
  await Promise.all(elements.flatMap((el) => namesOf(el).map((name) => initOne(el, name))));
}

async function initOne(el: HTMLElement, name: string): Promise<unknown> {
  const store = instances.get(el) ?? new Map<string, unknown>();
  if (store.has(name)) return store.get(name);
  instances.set(el, store);

  const loader = modules[name];
  if (!loader) {
    console.warn(`[facade] Unknown component "${name}"`, el);
    return undefined;
  }

  // Reserve the slot so concurrent calls don't double-initialise.
  store.set(name, null);
  try {
    const module = await loader();
    const instance = await module.default(el);
    store.set(name, instance);
    el.dataset.initialised = [el.dataset.initialised, name].filter(Boolean).join(' ');
    return instance;
  } catch (error) {
    store.delete(name);
    console.error(`[facade] Failed to initialise "${name}"`, el, error);
    return undefined;
  }
}

/** The instance of a component attached to an element, or null. */
export function getInstance<T = unknown>(el: Element, name: string): T | null {
  return (instances.get(el)?.get(name) as T | undefined) ?? null;
}

/** Tear down every instance on elements inside root that left the document. */
export function destroyComponents(root?: Node): void {
  for (const [el, store] of instances) {
    if (el.isConnected || (root && !root.contains(el) && root !== el)) continue;
    for (const instance of store.values()) (instance as Destroyable | null)?.destroy?.();
    instances.delete(el);
    if (el instanceof HTMLElement) delete el.dataset.initialised;
  }
}

/** Initialise now, then keep initialising added content and tearing down removed content. */
export function watchComponents(root: Element = document.documentElement): () => void {
  void initComponents(root);
  if (observer || typeof MutationObserver === 'undefined') return () => {};
  observer = new MutationObserver((records) => {
    let removed = false;
    for (const record of records) {
      if (record.type === 'attributes') {
        if (record.target instanceof HTMLElement) void initComponents(record.target);
        continue;
      }
      record.addedNodes.forEach((n) => n instanceof HTMLElement && void initComponents(n));
      if (record.removedNodes.length) removed = true;
    }
    if (removed) destroyComponents();
  });
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-component'],
  });
  return () => {
    observer?.disconnect();
    observer = null;
  };
}
