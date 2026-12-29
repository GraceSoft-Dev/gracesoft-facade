# @gracesoft-dev/facade

## 2.1.0

### Minor Changes

- 8817996: 378 new Lucide icons (2,537 in total), from the update to `lucide-static` 1.96. No icon names were removed.

## 2.0.0

### Major Changes

- 2b19cff: Cascade layers, reset and element styles, and a rewritten Tailwind bridge. Every rule ships in `@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities` (replacing `@layer components`); classless element styles and the site header, menu, theme switcher, footer and breadcrumb are ported from the static design. The Tailwind bridge no longer loads Preflight, maps 2.x tokens (`p-s`, `text-h1`, `rounded-s`, `bg-error-subtle`) while keeping 1.x names, and places Facade below Tailwind utilities. CSS is built with Lightning CSS for Chrome/Edge 123+, Firefox 120+ and Safari 17.5+.
- 542513e: Facade 2.0: adopt the GraceSoft design language from gracesoft-facade-static. Fluid (Utopia) type, space, grid and container tokens under the `gs` prefix, `light-dark()` colour roles that theme any region, classless element styles in `@layer facade.*`, the static site header, menu, theme switcher, footer and breadcrumb, lazy `data-component` behaviours, an optional Tailwind bridge and opt-in utilities. Every 1.x token and `gs-*` class keeps working through deprecated aliases for the whole 2.x line; `facade migrate` rewrites the rest. See docs/MIGRATION-v2.md.

### Minor Changes

- 005cf5e: Bootstrap's component set, in Facade's design. New: button, list and input groups, floating labels, progress bars, skeletons, pagination, navs and pills, close button, popover and scrollspy. Newly styled: accordion, tabs, carousel, dropdown, drawer, 2.x toasts and tooltips (which now sit beside their button). Kanban cards can show checklist progress as a thin bar that people can switch off.
- e91b82e: `facade check` gains 2.x rules: unknown `data-component` names, yellow/amber/highlighter text and unknown `data-icon` hosts are errors; renamed 1.x tokens, `gs-*` classes with a 2.x pattern and colour primitives outside token definitions are warnings (they don't fail the run). `facade icons --scan` now finds 2.x `data-icon` hosts (new `scanIconHosts()`). `headTags({ fontsUrl })` and Blade's `facade.fonts_url` preload the body font. A drift test keeps Blade and `@gracesoft-dev/facade/server` output identical.
- cc287a2: Docs: `docs/MIGRATION-v2.md` (shipped in the package) covers moving a product from 1.x to 2.x. `AI-RULES.md` and the `facade skill` output gain the 2.x rules: role tokens, no yellow text, `data-component`, `data-icon`, and Tailwind or Facade utilities.
- 1330062: Kanban board (`data-component="kanban"`), brought over from GraceSoft Skylight: columns and cards that move by drag and drop, keyboard or click-to-place, quick-add forms, column controls, coloured cards and a card panel. New colour roles: `--gs-color-card-yellow`, `-pink`, `-blue`, `-green`.
- 9bfedb3: `facade migrate`: rewrites 1.x token names to 2.x (`--gs-text` → `--gs-color-text`, `--gs-space-4` → `--gs-space-s`, …) across templates, scripts and CSS, with `--dry-run`, and notes what keeps working unchanged. `facade check` accepts hex values in `<input type="color">`.
- c4547f3: The paper look, synced from the design source at `static-m9`.
  
  - **Paper:** warm cream pages and warm charcoal dark mode, purple ink, a highlighter for `<mark>`. The dark `theme-color` default is now `#221d18`.
  - **Sheets and elevation** (`.sheet`, `data-elevation`), **registers** (`data-register`: expressive, editorial, quiet) and **density** (`data-density`), which `gs-*` components follow too.
  - **Long text:** `prose`, a legal kit (numbered clauses, definitions, "Last updated"), print styles in their own layer.
  - **Layout hooks** for marketing, app, sign-in and error pages.
  - **New components:** `toc`, `heading-anchors`, `responsive-table`, `attr-switch`. The Bootstrap-set styles are replaced by the design source's own.
  - **Theme:** `data-gs-theme-keys` moves a choice saved under a product's older key before first paint.
  - **Server helpers:** `register`, `density` and `legacyThemeKeys` on `htmlAttributes()`.
  - **`facade check`:** `--no-tailwind`, ignore comments with a reason, unknown register, density and elevation values.
  
  To migrate: pages that use role tokens need no change. `--gs-accent` now recolours fills only; re-point the `--gs-color-accent-*` steps to change a product's ink. See `docs/MIGRATION-v2.md`.
- 0cbb674: Reflow and table fixes in the base layer: form controls, iframes and video never outgrow their container, `pre` scrolls sideways, and `[data-table-scroll]` regions scroll wide tables. The site footer's newsletter no longer overflows its column at 1024px. The playground gains `/playground/v2/`: static's page set running on Facade under the strict CSP.
- ad39811: 2.x JS runtime: a lazy `data-component` registry and TypeScript ports of the 17 static components (accordion, carousel, combobox, disclosure, dismissible, dropdown, footer, form-validation, menu, modal, sortable-table, stepper, tabs, theme-switcher, toaster, tooltip, tree-view). Each loads as its own chunk only when a page uses it; content added later is initialised and removed content torn down. Components emit bubbling `facade:*` events. `<span data-icon="…">` hosts render from the local icon sprites. 1.x behaviours and exports are unchanged.
- 8d93b5a: Theme: a choice saved by the static site under `facade:theme` is picked up once and moved to `gs-theme`; `facade:theme-change` fires alongside `gs:themechange`. `headTags()` and `<x-gs::head>` emit a theme-color meta per colour scheme (new `themeColorDark` / `facade.theme_color_dark`), and the browser UI colour follows an explicit light/dark choice.

### Patch Changes

- 2802985: Print and form fixes.
  
  - Printed pages keep the column headings of sortable tables and the titles of accordion sections.
  - In a `data-field`, a long checkbox, radio or switch label wraps beside its box instead of dropping below it.
- 8885ad4: Layout fixes.
  
  - `gs-field` fills its form again: the 2.x base styles for `main form` shrank each field to its content.
  - The 2.x site header gives its menu the room it needs, so a long menu no longer runs under the search box.

## 2.0.0-next.1

### Minor Changes

- 005cf5e: Bootstrap's component set, in Facade's design. New: button, list and input groups, floating labels, progress bars, skeletons, pagination, navs and pills, close button, popover and scrollspy. Newly styled: accordion, tabs, carousel, dropdown, drawer, 2.x toasts and tooltips (which now sit beside their button). Kanban cards can show checklist progress as a thin bar that people can switch off.
- 1330062: Kanban board (`data-component="kanban"`), brought over from GraceSoft Skylight: columns and cards that move by drag and drop, keyboard or click-to-place, quick-add forms, column controls, coloured cards and a card panel. New colour roles: `--gs-color-card-yellow`, `-pink`, `-blue`, `-green`.
- c4547f3: The paper look, synced from the design source at `static-m9`.
  
  - **Paper:** warm cream pages and warm charcoal dark mode, purple ink, a highlighter for `<mark>`. The dark `theme-color` default is now `#221d18`.
  - **Sheets and elevation** (`.sheet`, `data-elevation`), **registers** (`data-register`: expressive, editorial, quiet) and **density** (`data-density`), which `gs-*` components follow too.
  - **Long text:** `prose`, a legal kit (numbered clauses, definitions, "Last updated"), print styles in their own layer.
  - **Layout hooks** for marketing, app, sign-in and error pages.
  - **New components:** `toc`, `heading-anchors`, `responsive-table`, `attr-switch`. The Bootstrap-set styles are replaced by the design source's own.
  - **Theme:** `data-gs-theme-keys` moves a choice saved under a product's older key before first paint.
  - **Server helpers:** `register`, `density` and `legacyThemeKeys` on `htmlAttributes()`.
  - **`facade check`:** `--no-tailwind`, ignore comments with a reason, unknown register, density and elevation values.
  
  To migrate: pages that use role tokens need no change. `--gs-accent` now recolours fills only; re-point the `--gs-color-accent-*` steps to change a product's ink. See `docs/MIGRATION-v2.md`.

### Patch Changes

- 8885ad4: Layout fixes.
  
  - `gs-field` fills its form again: the 2.x base styles for `main form` shrank each field to its content.
  - The 2.x site header gives its menu the room it needs, so a long menu no longer runs under the search box.

## 2.0.0-next.0

### Major Changes

- 2b19cff: Cascade layers, reset and element styles, and a rewritten Tailwind bridge. Every rule ships in `@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities` (replacing `@layer components`); classless element styles and the site header, menu, theme switcher, footer and breadcrumb are ported from the static design. The Tailwind bridge no longer loads Preflight, maps 2.x tokens (`p-s`, `text-h1`, `rounded-s`, `bg-error-subtle`) while keeping 1.x names, and places Facade below Tailwind utilities. CSS is built with Lightning CSS for Chrome/Edge 123+, Firefox 120+ and Safari 17.5+.
- 542513e: Facade 2.0: adopt the GraceSoft design language from gracesoft-facade-static. Fluid (Utopia) type, space, grid and container tokens under the `gs` prefix, `light-dark()` colour roles that theme any region, classless element styles in `@layer facade.*`, the static site header, menu, theme switcher, footer and breadcrumb, lazy `data-component` behaviours, an optional Tailwind bridge and opt-in utilities. Every 1.x token and `gs-*` class keeps working through deprecated aliases for the whole 2.x line; `facade migrate` rewrites the rest. See docs/MIGRATION-v2.md.

### Minor Changes

- e91b82e: `facade check` gains 2.x rules: unknown `data-component` names, yellow/amber/highlighter text and unknown `data-icon` hosts are errors; renamed 1.x tokens, `gs-*` classes with a 2.x pattern and colour primitives outside token definitions are warnings (they don't fail the run). `facade icons --scan` now finds 2.x `data-icon` hosts (new `scanIconHosts()`). `headTags({ fontsUrl })` and Blade's `facade.fonts_url` preload the body font. A drift test keeps Blade and `@gracesoft-dev/facade/server` output identical.
- cc287a2: Docs: `docs/MIGRATION-v2.md` (shipped in the package) covers moving a product from 1.x to 2.x. `AI-RULES.md` and the `facade skill` output gain the 2.x rules: role tokens, no yellow text, `data-component`, `data-icon`, and Tailwind or Facade utilities.
- 9bfedb3: `facade migrate`: rewrites 1.x token names to 2.x (`--gs-text` → `--gs-color-text`, `--gs-space-4` → `--gs-space-s`, …) across templates, scripts and CSS, with `--dry-run`, and notes what keeps working unchanged. `facade check` accepts hex values in `<input type="color">`.
- 0cbb674: Reflow and table fixes in the base layer: form controls, iframes and video never outgrow their container, `pre` scrolls sideways, and `[data-table-scroll]` regions scroll wide tables. The site footer's newsletter no longer overflows its column at 1024px. The playground gains `/playground/v2/`: static's page set running on Facade under the strict CSP.
- ad39811: 2.x JS runtime: a lazy `data-component` registry and TypeScript ports of the 17 static components (accordion, carousel, combobox, disclosure, dismissible, dropdown, footer, form-validation, menu, modal, sortable-table, stepper, tabs, theme-switcher, toaster, tooltip, tree-view). Each loads as its own chunk only when a page uses it; content added later is initialised and removed content torn down. Components emit bubbling `facade:*` events. `<span data-icon="…">` hosts render from the local icon sprites. 1.x behaviours and exports are unchanged.
- 8d93b5a: Theme: a choice saved by the static site under `facade:theme` is picked up once and moved to `gs-theme`; `facade:theme-change` fires alongside `gs:themechange`. `headTags()` and `<x-gs::head>` emit a theme-color meta per colour scheme (new `themeColorDark` / `facade.theme_color_dark`), and the browser UI colour follows an explicit light/dark choice.

## 1.0.0

### Major Changes

- e912f8e: GraceSoft Facade 1.0: first stable release. Tokens, self-hosted fonts, Tailwind v4 layer, Light/Dark/System theming, brand assets and stage tags, the core `gs-*` component set, `BRAND.md` and `AI-RULES.md`.
  
  Migration from 0.x: none required; 0.1.0 was the only pre-release and the API is unchanged.

### Minor Changes

- d2ea8b0: Colour variants and a full-height page shell.
  
  - `gs-page`: put on `<body>` so the page fills the viewport from first paint and the footer sits at the bottom of short pages.
  - Alerts: `gs-alert--brand` (brand purple); toasts accept `variant: 'brand'`.
  - Cards: `gs-card--neutral`, `--brand`, `--success`, `--warning`, `--danger`, `--info`.
  - Tables: `gs-table--neutral`, `--brand`, `--success`, `--warning`, `--danger`, `--info` (header and frame) and row colours `gs-table__row--*`.
  - Empty states: muted `gs-empty--neutral`, `--brand`, `--success`, `--warning`, `--danger`, `--info`.
  - New token `--gs-accent-border` (Tailwind `border-accent-border`).
- a30a897: Lucide and Phosphor icons ship with Facade.
  
  - `lucide-static` and `@phosphor-icons/core` are now dependencies, so every install includes them (SVG assets only, no runtime JS).
  - Sprites for `lucide`, `ph`, `ph-thin`, `ph-light`, `ph-bold`, `ph-fill`, `ph-duotone` in `dist/icons/` (export `@gracesoft-dev/facade/icons/*`).
  - Markup `<i data-gs-icon="lucide:house">` (rendered by facade.js, including content added later), `createIcon` / `iconHTML` / `renderIcons`, Node `icon()` from `@gracesoft-dev/facade/icons`, Blade `<x-gs::icon>`.
  - `facade icons` CLI: copy sprites, build trimmed sprites from your templates (`--scan`), `--search`, `--list`.
  - `facade check` flags unknown icon names. The playground has a searchable, copy-on-click icon browser.

## 0.1.0

First pre-release, built milestone by milestone (see `docs/PROGRESS.md`).

- **Tokens:** Purple + Black brand palettes, semantic scales, light/dark role tokens via `light-dark()`, type, spacing, radii, shadows, layers, motion. Every text/background pair is WCAG AA in both themes. Products override only `--gs-accent` / `--gs-accent-contrast`.
- **Fonts:** self-hosted variable Montserrat, Playfair Display and Source Code Pro (Latin + Latin Extended), metric-matched fallbacks, `OFL.txt`.
- **Tailwind v4:** one-line `@import '@gracesoft-dev/facade/tailwind.css'`; default palette removed; `dark:` bound to `data-theme`.
- **Theming:** Light / Dark / System with no flash of wrong theme; CSP nonce or published SHA-256 hash; cross-tab and live OS sync.
- **Brand & stage:** `brand/` filename convention, `facade brand` favicon generator, dark logo variants, `GRACESOFT_STAGE` badges, banner and feedback link.
- **Components:** button, form controls, card, badge/tag, alert/toast, dialog, header/nav, footer, table, empty state, pricing, icons (Lucide).
- **Docs & tooling:** `BRAND.md`, `AI-RULES.md` (+ Claude skill), brand webpage, `facade check`, Node `server` helpers, type declarations.

### Migration notes

None: first release.
