/**
 * Navigation config — single source of truth for menus rendered with
 * <nav data-component="menu" data-config="<key>"></nav>.
 *
 * Paths are root-relative (no leading slash) and resolved by core/site.js.
 *
 * Entry shapes:
 *   { label, href, description?, external? }                       → link
 *   { label, variant: "dropdown", items: [...] }                   → dropdown (items may nest)
 *   { label, variant: "mega", columns: [{ heading, items }], featured?, footer? } → mega menu
 *   { label, href, items }                                         → split link + toggle
 *
 * Change `variant` to switch the same entry between dropdown and mega.
 */

const elements = [
    { label: "Overview", href: "elements/index.html" },
    { label: "Document metadata", href: "elements/document-metadata.html" },
    { label: "Sections & landmarks", href: "elements/sections.html" },
    { label: "Text content", href: "elements/text.html" },
    { label: "Inline text", href: "elements/inline.html" },
    { label: "Images & media", href: "elements/media.html" },
    { label: "Tables", href: "elements/tables.html" },
    { label: "Inputs", href: "elements/inputs.html" },
    { label: "Forms", href: "elements/forms.html" },
    { label: "Interactive", href: "elements/interactive.html" },
];

const c = (label, file, description) => ({ label, href: `components/${file}.html`, description });

export const menus = {
    primary: {
        label: "Primary",
        toggleLabel: "Menu",
        // 1200px: below this the bar + search + theme switcher don't fit one header row
        // (keep in sync with the 75rem header layout in styles/facade.css).
        options: { breakpoint: 1200, hover: false },
        items: [
            { label: "Home", href: "index.html" },

            {
                label: "Elements",
                variant: "mega",
                columns: [
                    { heading: "Structure", items: elements.slice(0, 3) },
                    { heading: "Content", items: elements.slice(3, 7) },
                    { heading: "Forms & interaction", items: elements.slice(7) },
                ],
                featured: {
                    heading: "Semantics first",
                    text: "Every native element, with the variants you'll actually use.",
                    link: { label: "Browse all elements", href: "elements/index.html" },
                },
            },

            {
                label: "Components",
                variant: "mega",
                columns: [
                    {
                        heading: "Disclosure",
                        items: [
                            c("Accordion", "accordion", "Stacked collapsible sections"),
                            c("Disclosure", "disclosure", "Single show / hide"),
                            c("Tabs", "tabs", "Switch between panels"),
                            c("Tree view", "tree-view", "Hierarchical navigation"),
                        ],
                    },
                    {
                        heading: "Overlays",
                        items: [
                            c("Modal", "modal", "Blocking dialog"),
                            c("Drawer", "drawer", "Off-canvas panel"),
                            c("Dropdown", "dropdown", "Action menu button"),
                            c("Popover", "popover", "Native popover patterns"),
                            c("Tooltip", "tooltip", "Hover & focus hints"),
                        ],
                    },
                    {
                        heading: "Feedback",
                        items: [
                            c("Alert", "alert", "Inline status messages"),
                            c("Toast", "toast", "Transient notifications"),
                            c("Progress & loading", "progress", "Bars and skeletons"),
                        ],
                    },
                    {
                        heading: "Data & input",
                        items: [
                            c("Carousel", "carousel", "Rotating slides"),
                            c("Combobox", "combobox", "Searchable select"),
                            c("Stepper", "stepper", "Multi-step form"),
                            c("Kanban board", "kanban", "Drag cards between columns"),
                            c("Groups", "groups", "Button, list & input groups"),
                            c("Sortable table", "sortable-table", "Click-to-sort columns"),
                            c("Responsive table", "responsive-table", "Rows become cards when narrow"),
                        ],
                    },
                    {
                        heading: "Navigation & content",
                        items: [
                            c("Breadcrumb", "breadcrumb"),
                            c("Pagination", "pagination"),
                            c("Navs & scrollspy", "navs"),
                            c("Card", "card"),
                        ],
                    },
                ],
                footer: { label: "All components & backlog", href: "components/index.html" },
            },

            {
                label: "Layout",
                variant: "dropdown",
                items: [
                    { label: "Overview", href: "layout/index.html" },
                    { label: "Menu", href: "layout/menu.html" },
                    { label: "Footer", href: "layout/footer.html" },
                ],
            },

            {
                label: "Resources",
                variant: "dropdown",
                items: [
                    { label: "MDN HTML reference", href: "https://developer.mozilla.org/docs/Web/HTML/Element", external: true },
                    { label: "ARIA Authoring Practices", href: "https://www.w3.org/WAI/ARIA/apg/", external: true },
                    {
                        label: "Specs",
                        variant: "dropdown",
                        items: [
                            { label: "HTML Living Standard", href: "https://html.spec.whatwg.org/", external: true },
                            { label: "WCAG 2.2", href: "https://www.w3.org/TR/WCAG22/", external: true },
                        ],
                    },
                ],
            },
        ],
    },

    /** Demo: the same structure rendered as dropdowns only (see layout/menu.html). */
    compact: {
        label: "Compact demo",
        options: { breakpoint: 768, hover: true },
        items: [
            { label: "Home", href: "index.html" },
            { label: "Elements", variant: "dropdown", items: elements },
            {
                label: "Components",
                href: "components/index.html",
                variant: "dropdown",
                items: [
                    c("Accordion", "accordion"),
                    c("Tabs", "tabs"),
                    c("Modal", "modal"),
                ],
            },
        ],
    },
};
