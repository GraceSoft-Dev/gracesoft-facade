# @gracesoft-dev/facade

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
