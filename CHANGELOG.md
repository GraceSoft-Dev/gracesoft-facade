# @gracesoft-dev/facade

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
