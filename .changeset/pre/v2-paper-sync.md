---
'@gracesoft-dev/facade': minor
---

The paper look, synced from the design source at `static-m9`.

- **Paper:** warm cream pages and warm charcoal dark mode, purple ink, a highlighter for `<mark>`. The dark `theme-color` default is now `#221d18`.
- **Sheets and elevation** (`.sheet`, `data-elevation`), **registers** (`data-register`: expressive, editorial, quiet) and **density** (`data-density`), which `gs-*` components follow too.
- **Long text:** `prose`, a legal kit (numbered clauses, definitions, "Last updated"), print styles in their own layer.
- **Layout hooks** for marketing, app, sign-in and error pages.
- **New components:** `toc`, `heading-anchors`, `responsive-table`, `attr-switch`. The Bootstrap-set styles are replaced by the design source's own.
- **Theme:** `data-gs-theme-keys` moves a choice saved under a product's older key before first paint.
- **Server helpers:** `register`, `density` and `legacyThemeKeys` on `htmlAttributes()`.
- **`facade check`:** `--no-tailwind`, ignore comments with a reason, unknown register, density and elevation values.

To migrate: pages that use role tokens need no change. `--gs-accent` now recolours fills only; re-point the `--gs-color-accent-*` steps to change a product's ink. See `docs/MIGRATION-v2.md`.
