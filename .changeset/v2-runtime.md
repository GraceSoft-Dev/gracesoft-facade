---
'@gracesoft-dev/facade': minor
---

2.x JS runtime: a lazy `data-component` registry and TypeScript ports of the 17 static components (accordion, carousel, combobox, disclosure, dismissible, dropdown, footer, form-validation, menu, modal, sortable-table, stepper, tabs, theme-switcher, toaster, tooltip, tree-view). Each loads as its own chunk only when a page uses it; content added later is initialised and removed content torn down. Components emit bubbling `facade:*` events. `<span data-icon="…">` hosts render from the local icon sprites. 1.x behaviours and exports are unchanged.
