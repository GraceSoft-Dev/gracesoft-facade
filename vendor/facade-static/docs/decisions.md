# Facade — Decision log

The design decisions behind the paper revamp. The roadmap lives in
`_internal-docs/01-facade-static-milestones.md`; progress is logged in
`_internal-docs/03-facade-static-progress.md`.

| # | Decision | Status | Date |
|---|---|---|---|
| D1 | Facade keeps its own architecture (fluid Utopia tokens, `light-dark()` roles, generated utilities). PaperStack contributes the **visual language** (warm surfaces, elevation, inset fields, texture, highlighter), not its code. | agreed | 2026-12-04 |
| D2 | **Purple is the ink.** Purple stays the only accent. | agreed | 2026-12-04 |
| D3 | **Stabilo yellow** is a secondary colour used sparingly: as a background only (never text), for `<mark>`, and for decorative marketing accents in the expressive register. | agreed | 2026-12-04 |
| D4 | **PaperStack will be deprecated** in favour of Facade. | agreed | 2026-12-04 |
| D5 | **Dark mode is warm charcoal**, not pure black. | agreed | 2026-12-04 |
| D6 | **Every element gets a dark-mode variant wherever dark contrast is low.** Buttons get a light fill in dark mode. Enforced by role tokens plus a contrast audit, not by hand. | agreed | 2026-12-04 |
| D7 | One component set with three **registers** (expressive / editorial / quiet) and three **densities** (spacious / comfortable / compact), switched with data attributes that change token values only. | implemented (M3), awaiting sign-off | 2026-12-04 |
| D8 | Facade does not depend on Tailwind. Tailwind becomes an optional bridge for existing products. Each product uses either Facade utilities or Tailwind utilities, never both. | implemented (M5, `docs/tailwind.md`), awaiting sign-off | 2026-12-04 |
| D9 | No custom bundler: Vite (library mode) for JS and Lightning CSS for CSS. | implemented (M9), awaiting sign-off | 2026-12-04 |
| D10 | Distribute as the npm package `@gracesoft/facade`, with Changesets and Dependabot/Renovate auto-merge for minor/patch releases. | implemented (M9, `docs/install.md`), not yet published, awaiting sign-off | 2026-12-04 |
| D11 | The components backlog on `components/index.html` (menubar, date picker, command palette …) is **not** required for the paper revamp's handover. Every built component is restyled; backlog items are added when a product needs one, each as its own file. | proposed (agent default), awaiting sign-off | 2026-12-04 |

## Open questions

These need a person to decide. Defaults used until then are noted.

- [ ] Is Facade internal-only, or sellable later? (Affects the licence and whether the npm package is public or private.) — *Default: `package.json` is `"private": true` so nothing can be published by accident.*
- [ ] npm public scope `@gracesoft` vs GitHub Packages under GraceSoft-Dev? — *Default: `publishConfig` left unset.*
- [ ] Also serve a CDN build (e.g. `cdn.gracesoft.dev/facade/v1/`) for static sites, or npm only? — *Default: npm only; `dist/` is CDN-ready if wanted.*
- [ ] Final cream and charcoal values for the paper scale (after contrast checks).
- [ ] Highlighter style for `<mark>`: stroke everywhere, or stroke in expressive and flat fill in editorial/quiet? — *Default implemented: stroke (bottom ~60%) in expressive, flat fill in editorial and quiet (`--mark-background`, register.css). In dark mode the stroke fills fully, because dark ink over charcoal is unreadable. Needs sign-off.*
