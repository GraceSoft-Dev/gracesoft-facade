/**
 * Site + page metadata — the single source of truth for SEO.
 * After editing, run:  node tools/seo.mjs
 *
 * `url` must be the real production origin (no trailing slash). Canonical
 * URLs, Open Graph, JSON-LD and sitemap.xml are all built from it.
 * Override without editing:  SITE_URL=https://… node tools/seo.mjs
 */
export const site = {
    url: process.env.SITE_URL ?? "https://facade.example.com",
    name: "GraceSoft Facade",
    titleSuffix: " — GraceSoft Facade Static",
    locale: "en_SG",
    language: "en",
    themeColor: { light: "#f6f0e1", dark: "#221d18" }, // browser UI tint per colour scheme (matches --color-bg)
    image: { path: "assets/og.png", width: 1200, height: 630, alt: "GraceSoft Facade — semantic UI building blocks" },
    organization: {
        name: "GraceSoft",
        logo: "assets/logo.svg",
        sameAs: [], // e.g. ["https://github.com/gracesoft", "https://www.linkedin.com/company/gracesoft"]
    },
    twitter: "", // e.g. "@gracesoft"
};

/** Section index pages, used to build breadcrumbs. */
export const sections = {
    elements: { name: "Elements", path: "elements/index.html" },
    components: { name: "Components", path: "components/index.html" },
    layout: { name: "Layout", path: "layout/index.html" },
    templates: { name: "Templates", path: "templates/index.html" },
};

/**
 * Pages. `name` is the short label (breadcrumb, menu); `title` defaults to name.
 * `type` is the schema.org page type. `noindex` keeps a page out of search and the sitemap.
 */
export const pages = [
    { path: "index.html", name: "Home", title: "GraceSoft Facade Static", type: "WebPage",
        description: "Semantic HTML elements, accessible components and layout patterns — the plain HTML and JavaScript reference behind GraceSoft Facade.",
        priority: 1.0 },
    { path: "404.html", name: "Page not found", noindex: true,
        description: "The page you asked for doesn't exist or has moved." },

    // Elements
    { path: "elements/index.html", name: "Elements", title: "Native HTML elements", type: "CollectionPage",
        description: "Every current HTML element with sensible variants, grouped into metadata, sections, text, inline, media, tables, inputs, forms and interactive elements.",
        priority: 0.9 },
    { path: "elements/document-metadata.html", name: "Document metadata",
        description: "Reference for html, head, title, base, link, meta, style, script, noscript, template and slot — with every common variant." },
    { path: "elements/sections.html", name: "Sections & landmarks",
        description: "How to use header, nav, main, section, article, aside, footer, address, search, hgroup and headings to build accessible landmarks." },
    { path: "elements/text.html", name: "Text content",
        description: "Paragraphs, blockquotes, preformatted text, lists, description lists, figures and thematic breaks with practical variants." },
    { path: "elements/inline.html", name: "Inline text",
        description: "Links, emphasis, code, quotes, abbreviations, time, data, ruby annotations and edit markers — inline HTML semantics explained by example." },
    { path: "elements/media.html", name: "Images & media",
        description: "Responsive images, picture, image maps, video with captions, audio, iframes, embeds, inline SVG, MathML and canvas." },
    { path: "elements/tables.html", name: "Tables",
        description: "Accessible data tables: captions, row and column headers, spanning cells, complex headers, grouped rows and responsive wrappers." },
    { path: "elements/inputs.html", name: "Inputs",
        description: "All 22 HTML input types with labels, hints, autocomplete, validation states and mobile keyboard hints." },
    { path: "elements/forms.html", name: "Forms",
        description: "Form structure, fieldsets, selects, textareas, buttons, output, progress, meter and accessible validation with an error summary." },
    { path: "elements/interactive.html", name: "Interactive",
        description: "Native details, dialog and popover, plus behaviour-changing global attributes like inert, hidden=until-found and contenteditable." },

    // Layout
    { path: "layout/index.html", name: "Layout", title: "Layout patterns", type: "CollectionPage",
        description: "Site-wide structural patterns: a configurable menu and mega menu, and a responsive footer.", priority: 0.8 },
    { path: "layout/menu.html", name: "Menu & mega menu",
        description: "Accessible site navigation that scales from a link bar to dropdowns, flyouts and mega menus — configured in HTML or JavaScript." },
    { path: "layout/surfaces.html", name: "Surfaces & elevation",
        description: "Paper sheets on a desk: flat, raised, stacked, float and inset elevation, grain, and interactive cards in light and dark." },
    { path: "layout/registers.html", name: "Registers & density",
        description: "The same content in the expressive, editorial and quiet registers side by side, with theme and density switches." },
    { path: "layout/footer.html", name: "Footer",
        description: "A responsive, industry-standard footer: brand, link groups that collapse on mobile, newsletter sign-up and legal bar." },

    // Templates
    { path: "templates/index.html", name: "Templates", title: "Page templates", type: "CollectionPage",
        description: "Realistic page templates in the expressive, editorial and quiet registers: landing, policy, dashboard, auth and error pages.",
        priority: 0.8 },
    { path: "templates/policy.html", name: "Policy page",
        description: "An editorial-register policy page: numbered clauses, definitions, sticky table of contents and a print-ready layout." },
    { path: "templates/landing.html", name: "Landing page",
        description: "An expressive-register marketing page: hero with stacked sheets, features, testimonial, pricing, FAQ and a call to action." },
    { path: "templates/dashboard.html", name: "Dashboard",
        description: "A quiet, compact admin dashboard: sidebar navigation, stats, filters, a sortable table, a form and an empty state." },
    { path: "templates/sign-in.html", name: "Sign in",
        description: "A quiet-register sign-in page: one centred sheet with email, password, remember me and single sign-on." },
    { path: "templates/sign-up.html", name: "Create an account",
        description: "A quiet-register sign-up page with inline validation, a password hint and terms consent." },
    { path: "templates/error.html", name: "Server error", noindex: true,
        description: "A server error (500) page template: what happened, what to do next, and an error reference." },

    // Components
    { path: "components/index.html", name: "Components", title: "Components", type: "CollectionPage",
        description: "Accessible UI components in plain HTML and JavaScript, plus a backlog of industry-standard components still to build.",
        priority: 0.9 },
    { path: "components/accordion.html", name: "Accordion",
        description: "Accessible accordion: single or multiple open panels, non-collapsible mode, find-in-page support and keyboard navigation." },
    { path: "components/disclosure.html", name: "Disclosure",
        description: "Show/hide disclosure buttons: basic, read more, multi-target and toggletip variants following the ARIA pattern." },
    { path: "components/tabs.html", name: "Tabs",
        description: "Accessible tabs with automatic or manual activation, vertical orientation, disabled tabs and deep-linkable URLs." },
    { path: "components/carousel.html", name: "Carousel",
        description: "Accessible carousel with slide picker, swipe, pause on hover and focus, and auto-rotation that respects reduced motion." },
    { path: "components/modal.html", name: "Modal",
        description: "Modal dialogs on native dialog: focus return, scroll lock, alert dialogs, scrollable content and stacked modals." },
    { path: "components/drawer.html", name: "Drawer",
        description: "Off-canvas drawers and bottom sheets for filters, mobile navigation and carts, built on the native dialog element." },
    { path: "components/dropdown.html", name: "Dropdown",
        description: "Accessible menu button with action items, checkable and radio items, type-ahead and a split-button variant." },
    { path: "components/popover.html", name: "Popover",
        description: "Native popover patterns with zero JavaScript: rich popovers, toggletips, manual and nested popovers." },
    { path: "components/tooltip.html", name: "Tooltip",
        description: "Hover and focus tooltips that meet WCAG 1.4.13 — dismissible, hoverable and persistent." },
    { path: "components/alert.html", name: "Alert & banner",
        description: "Inline alerts, dismissible and remembered banners, live status messages and callouts." },
    { path: "components/toast.html", name: "Toast",
        description: "Accessible toast notifications with polite and assertive live regions, actions and pause-on-hover timers." },
    { path: "components/combobox.html", name: "Combobox",
        description: "Searchable select / autocomplete following the ARIA combobox pattern, with grouped options and must-match mode." },
    { path: "components/stepper.html", name: "Stepper",
        description: "Multi-step form wizard with per-step validation, progress navigation and focus management." },
    { path: "components/sortable-table.html", name: "Sortable table",
        description: "Data table with sortable text, number and date columns, aria-sort and announced sort state." },
    { path: "components/responsive-table.html", name: "Responsive table",
        description: "Data tables that stack into labelled cards in narrow containers, keeping table semantics for screen readers and search engines." },
    { path: "components/groups.html", name: "Groups",
        description: "Button groups and toolbars, list groups, input groups with add-ons and buttons, floating labels and a close button." },
    { path: "components/navs.html", name: "Navs and scrollspy",
        description: "Link navs as underline tabs, pills or a vertical list, pill tabs, and a scrollspy that marks the section being read." },
    { path: "components/progress.html", name: "Progress and loading",
        description: "Progress bars with status variants, sizes and a busy state, and skeleton placeholders for loading content." },
    { path: "components/kanban.html", name: "Kanban board",
        description: "Kanban board with drag and drop, keyboard and click-to-place card moves, quick add, column controls and a card panel." },
    { path: "components/tree-view.html", name: "Tree view",
        description: "Hierarchical tree view with full keyboard support for file explorers and navigation trees." },
    { path: "components/breadcrumb.html", name: "Breadcrumb",
        description: "Breadcrumb navigation variants with aria-current, hidden separators, collapsed paths and structured data." },
    { path: "components/pagination.html", name: "Pagination",
        description: "Pagination patterns: numbered, truncated, first/last, previous/next, jump-to-page and load more." },
    { path: "components/card.html", name: "Card",
        description: "Semantic card patterns: content, pricing, profile, stat, skeleton and empty-state cards." },
];
