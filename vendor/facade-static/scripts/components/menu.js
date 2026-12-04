/**
 * Menu — modular site navigation that scales from a simple link bar to
 * dropdowns, flyouts and mega menus.
 *
 * Pattern: WAI-ARIA "disclosure navigation" (buttons with aria-expanded that
 * show/hide panels). It deliberately does NOT use role="menu", which is meant
 * for application menus, not site navigation.
 *
 * ─── Authoring in HTML ────────────────────────────────────────────────────
 *
 * <nav data-component="menu" aria-label="Primary"
 *      data-breakpoint="960"      ← below this width the list collapses behind the toggle
 *      data-hover="false"         ← open panels on mouse hover (desktop only)
 *      data-hover-delay="120"
 *      data-close-on-navigate="true">
 *
 *   <button type="button" data-menu-toggle hidden>Menu</button>
 *
 *   <ul data-menu-list>
 *     <li><a href="/">Home</a></li>                     ← plain link
 *
 *     <li data-menu-item>                               ← dropdown
 *       <button type="button" data-menu-trigger>Products</button>
 *       <div data-menu-panel data-variant="dropdown">
 *         <ul>
 *           <li><a href="…">Item</a></li>
 *           <li data-menu-item>…nested flyout…</li>
 *         </ul>
 *       </div>
 *     </li>
 *
 *     <li data-menu-item>                               ← mega menu: same markup,
 *       <button type="button" data-menu-trigger>Solutions</button>      different variant
 *       <div data-menu-panel data-variant="mega">
 *         <div data-mega-columns>
 *           <div data-mega-column>
 *             <span data-mega-heading id="h1">By industry</span>
 *             <ul aria-labelledby="h1">…</ul>
 *           </div>
 *         </div>
 *         <div data-mega-featured>…</div>
 *       </div>
 *     </li>
 *
 *     <li data-menu-item>                               ← split: link + separate toggle
 *       <div data-menu-split>
 *         <a href="/docs">Docs</a>
 *         <button type="button" data-menu-trigger aria-label="Docs submenu">▾</button>
 *       </div>
 *       <div data-menu-panel>…</div>
 *     </li>
 *   </ul>
 * </nav>
 *
 * ─── Authoring from config ────────────────────────────────────────────────
 *
 * <nav data-component="menu" data-config="primary"></nav>
 * …renders from scripts/config/navigation.js → menus.primary. See renderMenu().
 *
 * Switching an item between dropdown and mega is a one-word change:
 * data-variant="dropdown" ↔ data-variant="mega" (or `variant` in config).
 *
 * ─── State hooks for CSS ──────────────────────────────────────────────────
 * nav[data-mode="mobile|desktop"], nav[data-mobile-open], li[data-open],
 * li[data-variant], li[data-depth], li[data-current-trail]
 *
 * ─── Events (bubble from the nav) ─────────────────────────────────────────
 * facade:menu-open, facade:menu-close  { item, trigger, panel }
 * facade:menu-mode                     { mode }
 * facade:menu-mobile                   { open }
 */
import { ensureId, readOptions, onMedia, emit, focusables } from "../core/utils.js";
import { resolveFromRoot, isCurrentUrl } from "../core/site.js";

const DEFAULTS = {
    breakpoint: 960,
    hover: false,
    hoverDelay: 120,
    closeOnNavigate: true,
    config: "",
};

const TRIGGER = ":scope > [data-menu-trigger], :scope > [data-menu-split] > [data-menu-trigger]";
const PANEL = ":scope > [data-menu-panel]";
const BAR_CONTROLS = ":scope > a, :scope > button, :scope > [data-menu-split] > a, :scope > [data-menu-split] > button";

export class Menu {
    /**
     * @param {HTMLElement} nav
     * @param {Partial<typeof DEFAULTS>} [options]
     */
    constructor(nav, options = {}) {
        this.nav = nav;
        this.options = { ...readOptions(nav, DEFAULTS), ...options };
        this.toggle = nav.querySelector("[data-menu-toggle]");
        this.list = nav.querySelector("[data-menu-list]");
        if (!this.list) throw new Error("[facade] Menu requires a [data-menu-list]");

        this.items = [...nav.querySelectorAll("[data-menu-item]")].filter((item) => this.parts(item).panel);
        this.mobileOpen = false;
        this.hoverTimers = new Map();

        this.setup();
        this.bind();

        this.unwatch = onMedia(`(min-width: ${this.options.breakpoint}px)`, (desktop) =>
            this.setMode(desktop ? "desktop" : "mobile"),
        );
    }

    /* ───────────────────────── setup ───────────────────────── */

    parts(item) {
        return {
            trigger: item.querySelector(TRIGGER),
            panel: item.querySelector(PANEL),
        };
    }

    setup() {
        ensureId(this.list, "menu-list");
        if (this.toggle) {
            this.toggle.setAttribute("aria-controls", this.list.id);
            this.toggle.setAttribute("aria-expanded", "false");
        }

        for (const item of this.items) {
            const { trigger, panel } = this.parts(item);
            ensureId(panel, "menu-panel");
            trigger.setAttribute("aria-controls", panel.id);
            trigger.setAttribute("aria-expanded", "false");
            if (trigger.tagName === "BUTTON" && !trigger.hasAttribute("type")) trigger.type = "button";
            panel.hidden = true;
            item.dataset.variant = panel.dataset.variant ?? "dropdown";
            item.dataset.depth = String(this.depth(item));
        }

        // Highlight the branch that contains the current page.
        this.nav.querySelectorAll("a[href]").forEach((link) => {
            if (!isCurrentUrl(link.href)) return;
            let item = link.closest("[data-menu-item]");
            while (item && this.nav.contains(item)) {
                item.dataset.currentTrail = "";
                item = item.parentElement.closest("[data-menu-item]");
            }
        });
    }

    depth(item) {
        let depth = 0;
        let parent = item.parentElement.closest("[data-menu-item]");
        while (parent && this.nav.contains(parent)) {
            depth++;
            parent = parent.parentElement.closest("[data-menu-item]");
        }
        return depth;
    }

    bind() {
        this.onClick = (e) => this.handleClick(e);
        this.onKeydown = (e) => this.handleKeydown(e);
        this.onFocusOut = (e) => this.handleFocusOut(e);
        this.onDocumentPointer = (e) => this.handleDocumentPointer(e);
        this.onPointerOver = (e) => this.handleHover(e, true);
        this.onPointerOut = (e) => this.handleHover(e, false);

        this.nav.addEventListener("click", this.onClick);
        this.nav.addEventListener("keydown", this.onKeydown);
        this.nav.addEventListener("focusout", this.onFocusOut);
        this.nav.addEventListener("pointerover", this.onPointerOver);
        this.nav.addEventListener("pointerout", this.onPointerOut);
        document.addEventListener("pointerdown", this.onDocumentPointer);
    }

    destroy() {
        this.unwatch?.();
        this.nav.removeEventListener("click", this.onClick);
        this.nav.removeEventListener("keydown", this.onKeydown);
        this.nav.removeEventListener("focusout", this.onFocusOut);
        this.nav.removeEventListener("pointerover", this.onPointerOver);
        this.nav.removeEventListener("pointerout", this.onPointerOut);
        document.removeEventListener("pointerdown", this.onDocumentPointer);
        for (const item of this.items) this.parts(item).panel.hidden = false;
        this.list.hidden = false;
        if (this.toggle) this.toggle.hidden = true;
    }

    /* ───────────────────────── state ───────────────────────── */

    get isDesktop() {
        return this.mode === "desktop";
    }

    isOpen(item) {
        return item.hasAttribute("data-open");
    }

    open(item, { focus = null, by = "click" } = {}) {
        const { trigger, panel } = this.parts(item);

        // Close every open item that is not this one or one of its ancestors.
        for (const other of this.items) {
            if (other !== item && this.isOpen(other) && !other.contains(item)) this.close(other);
        }

        if (!this.isOpen(item)) {
            trigger.setAttribute("aria-expanded", "true");
            panel.hidden = false;
            item.dataset.open = "";
            emit(this.nav, "menu-open", { item, trigger, panel });
        }
        item.dataset.openedBy = by;

        if (focus) {
            const targets = focusables(panel);
            (focus === "last" ? targets.at(-1) : targets[0])?.focus();
        }
    }

    close(item, { focusTrigger = false } = {}) {
        const { trigger, panel } = this.parts(item);
        item.querySelectorAll("[data-menu-item][data-open]").forEach((child) => this.close(child));
        if (this.isOpen(item)) {
            trigger.setAttribute("aria-expanded", "false");
            panel.hidden = true;
            delete item.dataset.open;
            delete item.dataset.openedBy;
            emit(this.nav, "menu-close", { item, trigger, panel });
        }
        if (focusTrigger) trigger.focus();
    }

    toggleItem(item) {
        this.isOpen(item) ? this.close(item) : this.open(item);
    }

    closeAll() {
        this.items.filter((item) => this.isOpen(item) && this.depth(item) === 0).forEach((item) => this.close(item));
        this.items.filter((item) => this.isOpen(item)).forEach((item) => this.close(item));
    }

    setMobileOpen(open) {
        if (!this.toggle) return;
        this.mobileOpen = open;
        this.list.hidden = !open;
        this.toggle.setAttribute("aria-expanded", String(open));
        open ? (this.nav.dataset.mobileOpen = "") : delete this.nav.dataset.mobileOpen;
        if (!open) {
            this.closeAll();
            if (this.list.contains(document.activeElement)) this.toggle.focus();
        }
        emit(this.nav, "menu-mobile", { open });
    }

    setMode(mode) {
        this.mode = mode;
        this.nav.dataset.mode = mode;
        this.closeAll();

        if (!this.toggle) {
            this.list.hidden = false;
        } else if (mode === "mobile") {
            this.toggle.hidden = false;
            this.setMobileOpen(false);
        } else {
            this.toggle.hidden = true;
            this.mobileOpen = false;
            this.list.hidden = false;
            this.toggle.setAttribute("aria-expanded", "false");
            delete this.nav.dataset.mobileOpen;
        }
        emit(this.nav, "menu-mode", { mode });
    }

    /* ───────────────────────── events ───────────────────────── */

    handleClick(event) {
        if (this.toggle && event.target.closest("[data-menu-toggle]") === this.toggle) {
            this.setMobileOpen(!this.mobileOpen);
            return;
        }

        const trigger = event.target.closest("[data-menu-trigger]");
        if (trigger && this.nav.contains(trigger)) {
            const item = trigger.closest("[data-menu-item]");
            // A click right after a hover-open keeps the panel open instead of toggling it shut.
            if (this.isOpen(item) && item.dataset.openedBy === "hover") item.dataset.openedBy = "click";
            else this.toggleItem(item);
            return;
        }

        const link = event.target.closest("a[href]");
        if (link && this.options.closeOnNavigate && !link.getAttribute("href").startsWith("#")) {
            this.closeAll();
            if (this.mobileOpen) this.setMobileOpen(false);
        }
    }

    handleFocusOut(event) {
        const next = event.relatedTarget;
        if (next && !this.nav.contains(next) && this.isDesktop) this.closeAll();
    }

    handleDocumentPointer(event) {
        if (this.nav.contains(event.target)) return;
        this.closeAll();
        if (this.mobileOpen) this.setMobileOpen(false);
    }

    handleHover(event, entering) {
        if (!this.options.hover || !this.isDesktop || event.pointerType !== "mouse") return;
        const item = event.target.closest("[data-menu-item]");
        if (!item || !this.items.includes(item)) return;
        // Ignore moves between children of the same item.
        if (event.relatedTarget && item.contains(event.relatedTarget)) return;

        clearTimeout(this.hoverTimers.get(item));
        this.hoverTimers.set(
            item,
            setTimeout(() => {
                if (entering) this.open(item, { by: this.isOpen(item) ? item.dataset.openedBy : "hover" });
                else if (item.dataset.openedBy === "hover") this.close(item);
            }, this.options.hoverDelay),
        );
    }

    /** Focusable controls on the top-level bar, in order. */
    barControls() {
        return [...this.list.children].flatMap((li) => [...li.querySelectorAll(BAR_CONTROLS)]);
    }

    handleKeydown(event) {
        const { key, target } = event;
        if (event.altKey || event.ctrlKey || event.metaKey) return;

        if (key === "Escape") {
            const item = target.closest("[data-menu-item][data-open]");
            if (item && this.nav.contains(item)) {
                event.preventDefault();
                this.close(item, { focusTrigger: true });
            } else if (this.mobileOpen) {
                event.preventDefault();
                this.setMobileOpen(false);
                this.toggle.focus();
            }
            return;
        }

        const bar = this.barControls();
        const onBar = bar.includes(target);
        const triggerItem = target.matches("[data-menu-trigger]") ? target.closest("[data-menu-item]") : null;
        const panel = target.closest("[data-menu-panel]");
        const panelItem = panel?.closest("[data-menu-item]");

        // ── Top-level bar (desktop only, horizontal) ──
        if (onBar && this.isDesktop) {
            const index = bar.indexOf(target);
            const go = (i) => bar[(i + bar.length) % bar.length].focus();
            if (key === "ArrowRight") return event.preventDefault(), go(index + 1);
            if (key === "ArrowLeft") return event.preventDefault(), go(index - 1);
            if (key === "Home") return event.preventDefault(), go(0);
            if (key === "End") return event.preventDefault(), go(bar.length - 1);
        }

        // ── Trigger: open and move into the panel ──
        if (triggerItem && (key === "ArrowDown" || key === "ArrowUp")) {
            const nested = this.depth(triggerItem) > 0;
            if (!nested || this.isOpen(triggerItem)) {
                event.preventDefault();
                this.open(triggerItem, { focus: key === "ArrowUp" ? "last" : "first", by: "keyboard" });
                return;
            }
        }
        if (triggerItem && key === "ArrowRight" && this.depth(triggerItem) > 0 && this.isDesktop) {
            event.preventDefault();
            this.open(triggerItem, { focus: "first", by: "keyboard" });
            return;
        }

        // ── Inside a panel ──
        if (panel && panelItem && !onBar) {
            const controls = focusables(panel).filter(
                (el) => el.closest("[data-menu-panel]") === panel,
            );
            const index = controls.indexOf(target);
            const go = (i) => controls[Math.max(0, Math.min(controls.length - 1, i))]?.focus();

            if (key === "ArrowDown") return event.preventDefault(), go(index + 1);
            if (key === "ArrowUp") {
                event.preventDefault();
                if (index <= 0) return this.close(panelItem, { focusTrigger: true });
                return go(index - 1);
            }
            if (key === "Home") return event.preventDefault(), go(0);
            if (key === "End") return event.preventDefault(), go(controls.length - 1);

            if (!this.isDesktop) return;
            const depth = this.depth(panelItem);

            if (key === "ArrowLeft" && depth > 0) {
                event.preventDefault();
                this.close(panelItem, { focusTrigger: true });
                return;
            }
            if ((key === "ArrowLeft" || key === "ArrowRight") && depth === 0 && panelItem.dataset.variant !== "mega") {
                // Leave the dropdown and move along the bar.
                event.preventDefault();
                const { trigger } = this.parts(panelItem);
                const barIndex = bar.indexOf(trigger);
                this.close(panelItem);
                bar[(barIndex + (key === "ArrowRight" ? 1 : -1) + bar.length) % bar.length].focus();
            }
        }
    }
}

/* ═════════════════════════ Config renderer ═════════════════════════ */

/**
 * @typedef {object} MenuLink
 * @property {string} label
 * @property {string} href            Root-relative or absolute.
 * @property {string} [description]
 * @property {boolean} [external]
 *
 * @typedef {object} MenuColumn
 * @property {string} [heading]
 * @property {MenuEntry[]} items
 *
 * @typedef {object} MenuParent
 * @property {string} label
 * @property {"dropdown"|"mega"} [variant]   Defaults to "mega" when columns are given.
 * @property {string} [href]                  Adds a split link + toggle.
 * @property {MenuEntry[]} [items]
 * @property {MenuColumn[]} [columns]
 * @property {{ heading: string, text?: string, link?: MenuLink }} [featured]
 * @property {MenuLink} [footer]              "View all" style link at the end of a panel.
 *
 * @typedef {MenuLink | MenuParent} MenuEntry
 *
 * @typedef {object} MenuConfig
 * @property {string} [label]                 aria-label of the nav.
 * @property {string} [toggleLabel]
 * @property {Partial<typeof DEFAULTS>} [options]
 * @property {MenuEntry[]} items
 */

let headingCount = 0;

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) {
        if (value === undefined || value === false || value === null) continue;
        node.setAttribute(name, value === true ? "" : String(value));
    }
    node.append(...children.filter((c) => c !== undefined && c !== null));
    return node;
}

function renderLink(link) {
    const a = el("a", {
        href: resolveFromRoot(link.href),
        target: link.external ? "_blank" : undefined,
        rel: link.external ? "noopener noreferrer" : undefined,
    }, link.label);
    if (link.external) a.append(el("span", { class: "visually-hidden" }, " (opens in a new tab)"));

    if (!link.description) return [a];
    const desc = el("span", { id: `menu-desc-${++headingCount}`, "data-menu-description": true }, link.description);
    a.setAttribute("aria-describedby", desc.id);
    return [a, desc];
}

function renderList(entries, depth) {
    const ul = el("ul");
    ul.append(...entries.map((entry) => renderEntry(entry, depth)));
    return ul;
}

function renderMega(entry, depth) {
    const columns = entry.columns ?? [{ items: entry.items ?? [] }];
    const wrap = el("div", { "data-mega-columns": true });

    for (const column of columns) {
        const col = el("div", { "data-mega-column": true });
        const list = renderList(column.items, depth);
        if (column.heading) {
            const id = `mega-heading-${++headingCount}`;
            col.append(el("span", { id, "data-mega-heading": true }, column.heading));
            list.setAttribute("aria-labelledby", id);
        }
        col.append(list);
        wrap.append(col);
    }

    const parts = [wrap];
    if (entry.featured) {
        const { heading, text, link } = entry.featured;
        parts.push(
            el("div", { "data-mega-featured": true },
                el("p", {}, el("strong", {}, heading)),
                text ? el("p", {}, text) : undefined,
                link ? el("p", {}, ...renderLink(link)) : undefined,
            ),
        );
    }
    return parts;
}

function renderEntry(entry, depth = 0) {
    const li = el("li");
    const hasChildren = Boolean(entry.items?.length || entry.columns?.length);
    if (!hasChildren) {
        li.append(...renderLink(entry));
        return li;
    }

    const variant = entry.variant ?? (entry.columns ? "mega" : "dropdown");
    li.dataset.menuItem = "";

    if (entry.href) {
        li.append(
            el("div", { "data-menu-split": true },
                el("a", { href: resolveFromRoot(entry.href) }, entry.label),
                el("button", { type: "button", "data-menu-trigger": true, "aria-label": `${entry.label} submenu` },
                    el("span", { "aria-hidden": "true", "data-icon": "chevron-down" }, "▾")),
            ),
        );
    } else {
        li.append(el("button", { type: "button", "data-menu-trigger": true },
            entry.label,
            el("span", { "aria-hidden": "true", "data-icon": "chevron-down", "data-menu-chevron": true })));
    }

    const panel = el("div", { "data-menu-panel": true, "data-variant": variant });
    if (variant === "mega") {
        panel.append(...renderMega(entry, depth + 1));
    } else {
        // Dropdowns flatten columns into one list.
        const entries = entry.items ?? entry.columns.flatMap((c) => c.items);
        panel.append(renderList(entries, depth + 1));
    }
    if (entry.footer) panel.append(el("p", { "data-menu-footer": true }, ...renderLink(entry.footer)));

    li.append(panel);
    return li;
}

/**
 * Render a menu config into a <nav>. Does not initialise behaviour —
 * pass the nav to `new Menu(nav)` (or let data-component="menu" do it).
 * @param {HTMLElement} nav
 * @param {MenuConfig} config
 */
export function renderMenu(nav, config) {
    for (const [key, value] of Object.entries(config.options ?? {})) {
        if (nav.dataset[key] === undefined) nav.dataset[key] = String(value);
    }
    if (!nav.hasAttribute("aria-label") && !nav.hasAttribute("aria-labelledby")) {
        nav.setAttribute("aria-label", config.label ?? "Main");
    }
    nav.replaceChildren(
        el("button", { type: "button", "data-menu-toggle": true, hidden: true },
            // Two icons; CSS shows one per aria-expanded. The text label stays the accessible name.
            el("span", { "aria-hidden": "true", "data-icon": "menu", "data-menu-toggle-icon": "closed" }),
            el("span", { "aria-hidden": "true", "data-icon": "x", "data-menu-toggle-icon": "open" }),
            el("span", { "data-menu-toggle-label": true }, config.toggleLabel ?? "Menu")),
        el("ul", { "data-menu-list": true }, ...config.items.map((entry) => renderEntry(entry, 0))),
    );
    return nav;
}

/**
 * Component entry point. Renders from config first when data-config is set
 * and the nav has no list yet.
 */
export default async function init(nav, options = {}) {
    const key = options.config ?? nav.dataset.config;
    if (key && !nav.querySelector("[data-menu-list]")) {
        const { menus } = await import("../config/navigation.js");
        if (!menus[key]) throw new Error(`[facade] No menu config named "${key}"`);
        renderMenu(nav, menus[key]);
    }
    return new Menu(nav, options);
}
