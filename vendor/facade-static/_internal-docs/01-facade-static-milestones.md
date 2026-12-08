# GraceSoft Facade Static — Milestones

Dev notes and roadmap for the paper revamp of **gracesoft-facade-static**, the pure HTML/CSS/JS
version of GraceSoft Facade. Once the design is final, GraceSoft Facade adopts it and every
GraceSoft product consumes it as a package.

- **Repo:** `gracesoft-facade-static`
- **Companion doc:** `facade-static-test-checklist.md`
- **Status key:** ☐ not started · ◐ in progress · ☑ done

---

## Decision log

| # | Decision | Date |
|---|---|---|
| D1 | Facade keeps its own architecture (fluid Utopia tokens, `light-dark()` roles, generated utilities). PaperStack contributes the **visual language** (warm surfaces, elevation, inset fields, texture, highlighter), not its code. | 2026-12-04 |
| D2 | **Purple is the ink.** Purple stays the only accent. | 2026-12-04 |
| D3 | **Stabilo yellow** is a secondary colour used sparingly: as a background only (never text), for `<mark>`, and for decorative marketing accents in the expressive register. | 2026-12-04 |
| D4 | **PaperStack will be deprecated** in favour of Facade. | 2026-12-04 |
| D5 | **Dark mode is warm charcoal**, not pure black. | 2026-12-04 |
| D6 | **Every element gets a dark-mode variant wherever dark contrast is low.** Buttons get a light fill in dark mode. Enforced by role tokens plus a contrast audit, not by hand. | 2026-12-04 |
| D7 | One component set with three **registers** (expressive / editorial / quiet) and three **densities** (spacious / comfortable / compact), switched with data attributes that change token values only. | proposed |
| D8 | Facade does not depend on Tailwind. Tailwind becomes an optional bridge for existing products. Each product uses either Facade utilities or Tailwind utilities, never both. | proposed |
| D9 | No custom bundler: Vite (library mode) for JS and Lightning CSS for CSS. | proposed |
| D10 | Distribute as the npm package `@gracesoft/facade`, with Changesets and Dependabot/Renovate auto-merge for minor/patch releases. | proposed |

### Open questions

- [ ] Is Facade internal-only, or sellable later? (Affects the licence and whether the npm package is public or private.)
- [ ] npm public scope `@gracesoft` vs GitHub Packages under GraceSoft-Dev?
- [ ] Also serve a CDN build (e.g. `cdn.gracesoft.dev/facade/v1/`) for static sites, or npm only?
- [ ] Final cream and charcoal values for the paper scale (after contrast checks).
- [ ] Highlighter style for `<mark>`: stroke (bottom ~60%) everywhere, or stroke in expressive and flat fill in editorial/quiet?

---

## Ground rules (apply to every milestone)

1. **Components use role tokens only**, never primitives (`--color-purple-600` etc.). Primitives exist to build roles.
2. **Every colour role is `light-dark(<light>, <dark>)`.** If a role fails contrast in dark mode, it gets a different dark swatch. The component never changes for it.
3. **Tokens stay pure custom properties.** No component selectors inside token files (PaperStack's density file did this; don't copy it).
4. **No `overflow: hidden` on surfaces.** It clips focus rings, popovers and sticky children.
5. **Colour is never the only cue** (WCAG 1.4.1).
6. **Motion only responds to user action**, stays under ~250 ms, and drops to zero with `prefers-reduced-motion`.
7. **Token and class names are public API.** A rename is a major version; keep the old name as a deprecated alias for one major.

---

## M0 — Housekeeping ☐

**Goal:** a clean starting point and a written record of decisions.

- [ ] Create a `revamp/paper` branch.
- [ ] Copy the decision log above into the repo (e.g. `docs/decisions.md`).
- [ ] Harvest from PaperStack into a `_reference/` note (not code): elevation names, density modes, texture SVG, `check-contrast.mjs`, icon sprite pipeline, design-principles wording.
- [ ] Rewrite PaperStack's design principles as Facade's (purple ink, warm paper, registers).
- [ ] Update the README "no styling yet" wording once M1 lands.

**Done when:** the branch exists, the decisions are written down, and the reference notes are in the repo.

---

## M1 — Colour foundation ☐

**Goal:** warm paper neutrals, warm charcoal dark mode, highlighter roles, every role passes in both themes.

- [ ] Add a primitive `--color-paper-{50…950}` scale, cream → warm charcoal (start from parchment `#F6F0E1` / `#E8D9B5` and dark `#221D18` / `#332D26` / `#3B342B`).
- [ ] Remap the surface roles to the paper scale: `--color-bg`, `--color-bg-alt`, `--color-surface`, `--color-surface-hover`, borders.
- [ ] Text: warm near-black in light mode, warm off-white (around `#EDE6D8`) in dark mode. No pure white text.
- [ ] Keep `--color-black-*` only for places that must be truly neutral.
- [ ] **Fix the button fills (D6):**
  - [ ] `--color-accent-fill: light-dark(purple-600, purple-300)`
  - [ ] `--color-accent-fill-hover: light-dark(purple-700, purple-200)`
  - [ ] `--color-on-accent: light-dark(paper-50, purple-950)`
- [ ] Status `--color-on-*` in dark mode: warm ink instead of `#000`.
- [ ] Add `--color-highlight` (`#F9F44D` light / `#FFE45E` dark) and `--color-on-highlight` (dark ink in **both** themes).
- [ ] `--color-shadow`: warm-tinted `light-dark()` (light around `rgb(60 50 30 / …)`).
- [ ] Remove the "known gap" comment about the Purple 600 fill once it's fixed.
- [ ] **Contrast audit as a build gate:** port `check-contrast.mjs` into `tools/`, give it a list of role pairs, test both themes on every surface, and exit non-zero on any failure. Run it from `tools/tokens.mjs`.
- [ ] Update the ratio comments in `color.css` from the audit output.

**Done when:** the audit passes with zero failures in light and dark, and the ratio comments match the audit.

---

## M2 — Surfaces, elevation and texture ☐

**Goal:** the paper look, built on tokens.

- [ ] Elevation scale replacing `--shadow-s/m/l`: `flat`, `raised`, `stacked`, `float`, `drawer`, plus `inset-1/2` for fields. Keep `s/m/l` as deprecated aliases.
- [ ] **Dark-mode elevation:** surfaces get lighter as they rise (desk → sheet → raised → float steps up the paper scale), plus a faint top-edge highlight. Shadows stay only as a supporting cue.
- [ ] `.sheet` component: `data-elevation="flat|raised|stacked|float|inset"`, padding variants, `data-interactive` lift on hover/active.
- [ ] Stacked-sheets edge (pseudo-elements, no `overflow: hidden`).
- [ ] Grain texture as a token-driven overlay: `--sheet-grain` opacity; `multiply` in light, `soft-light` at lower opacity in dark; zero by default.
- [ ] Form fields use the inset surface.
- [ ] Forced colours: sheets keep a visible border when backgrounds and shadows are dropped.

**Done when:** an elevation demo page reads clearly as stacked paper in light, dark and forced colours.

---

## M3 — Registers and density ☐

**Goal:** one system that can be eye-catching, sturdy for legal text, or plain for admin.

- [ ] `data-register="expressive|editorial|quiet"` on `<html>` or any container. It only sets tokens: `--desk-bg`, `--sheet-shadow`, `--sheet-grain`, `--sheet-tilt`, `--heading-family`, `--highlight-decor`.
  - [ ] **Expressive (marketing):** warm desk, stacked/float sheets, slight tilt allowed, grain, decorative highlighter, large Playfair display.
  - [ ] **Editorial (legal/policy):** one centred sheet, raised only, `--measure` body, relaxed leading, Playfair h1–h3, `<mark>` only.
  - [ ] **Quiet (admin):** near-neutral flat page, borders instead of shadows, no grain, no tilt, sans headings throughout.
- [ ] `data-density="spacious|comfortable|compact"`: token multipliers for padding, control height, table cell padding, list rows.
- [ ] Register and density nest and override correctly (e.g. a quiet admin page with one expressive promo card).
- [ ] **Test-harness page:** the same content (hero, card grid, form, table, long text) shown in all three registers side by side, with light/dark toggles.

**Done when:** the harness page shows three clearly different registers without any component-specific CSS.

---

## M4 — Typography, prose and legal pages ☐

**Goal:** long text that reads well and prints well.

- [ ] Prose styles for the editorial register: paragraph rhythm, lists, block quotes, tables inside prose, footnotes.
- [ ] `<mark>`: highlighter stroke (or flat fill per register), dark ink text in both themes, `Mark`/`MarkText` in forced colours.
- [ ] Legal-page kit: numbered clauses (CSS counters), anchor links on headings, sticky table of contents, "Last updated" stamp, definitions list styling.
- [ ] **Print stylesheet:** always the light theme, no shadows or grain, URLs after external links, sensible page breaks, the ToC hidden or flattened.
- [ ] `font-variant-numeric: tabular-nums` for tables, prices and stats (check Montserrat's support).
- [ ] Check Playfair at small heading sizes; confirm h4–h6 stay sans.

**Done when:** a full policy page (e.g. the Privacy Policy draft) reads and prints cleanly.

---

## M5 — Cascade layers and the Tailwind stance ☐

**Goal:** Facade plays nicely with anything a product brings.

- [ ] Wrap everything in layers: `@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities;`
- [ ] Audit generated utility names that collide with Tailwind but mean something different (`container`, `grid`, `rounded-*`, `font-*`, `leading-*`, `gap-*`, `text-*`). Decide: rename, prefix, or document as "Facade-only".
- [ ] Write a decision note: Facade utilities vs Tailwind per product.
- [ ] (Later, optional) `tailwind.css` bridge: Tailwind v4 `@theme` mapping to Facade variables, Preflight disabled.

**Done when:** Facade loaded next to a Tailwind v4 page shows no reset fight and no surprising overrides.

---

## M6 — Restyle the elements pages ☐

**Goal:** every native element looks right in paper style, in both themes and all registers.

- [ ] `elements/sections.html`
- [ ] `elements/text.html`
- [ ] `elements/inline.html` (including `<mark>`, `<kbd>`, `<code>`, `<ins>`/`<del>`)
- [ ] `elements/media.html` (opt-in light sheet behind transparent diagrams; never invert photos)
- [ ] `elements/tables.html` (zebra rows, selected row, sticky header, compact density)
- [ ] `elements/inputs.html` (every input type; `accent-color` from the role)
- [ ] `elements/forms.html` (fieldset, validation, `progress`, `meter`)
- [ ] `elements/interactive.html` (`details`, `dialog`, `popover`)
- [ ] `elements/document-metadata.html` (`theme-color` meta for both schemes)
- [ ] Code blocks: a syntax-highlighting palette for each theme.

**Done when:** each page passes its row in the test checklist.

---

## M7 — Restyle components ☐

**Goal:** every component in paper style with a dark-mode variant where needed.

| Component | Status | Notes |
|---|---|---|
| Accordion | ☐ | |
| Alert | ☐ | status fills, dark on-colours |
| Breadcrumb | ☐ | already styled; re-skin |
| Card | ☐ | built on `.sheet` |
| Carousel | ☐ | |
| Combobox | ☐ | float elevation |
| Disclosure | ☐ | |
| Drawer | ☐ | drawer elevation |
| Dropdown | ☐ | float elevation |
| Modal | ☐ | float elevation, backdrop |
| Pagination | ☐ | |
| Popover | ☐ | |
| Sortable table | ☐ | compact density |
| Stepper | ☐ | |
| Tabs | ☐ | paper tabs / folder tabs |
| Toast | ☐ | |
| Tooltip | ☐ | |
| Kanban board | ☐ | from Skylight; re-skin (float elevation for a dragged card) |
| Tree view | ☐ | |
| Header / menu / mega menu | ☐ | already styled; re-skin |
| Footer | ☐ | already styled; re-skin |
| Theme switcher | ☐ | |
| Buttons (all variants) | ☐ | dark light-fill (D6) |

- [ ] Review the backlog on `components/index.html` and decide which items must exist before handover.

**Done when:** every row is ☑ and passes the component matrix in the test checklist.

---

## M8 — Showcase templates ☐

**Goal:** prove the three registers on realistic pages.

- [ ] Marketing landing page (expressive)
- [ ] Policy page (editorial), using real GraceSoft legal copy once the lawyer's review is back
- [ ] Admin dashboard: sidebar, table, filters, form, empty state (quiet, compact)
- [ ] Auth pages (sign in / sign up), likely quiet
- [ ] Error pages (404/500)

**Done when:** all templates pass the full test checklist.

---

## M9 — Build and packaging ☐

**Goal:** a package every GraceSoft product can install and update.

- [ ] `package.json` for `@gracesoft/facade` with subpath exports: `./css`, `./css/tokens`, `./css/components/*`, `./js`, `./js/components/*`, `./fonts/*`, (later) `./tailwind`.
- [ ] Vite library mode for JS (keep the lazy `data-component` registry; check chunking).
- [ ] Lightning CSS to bundle the `@import` chain, minify, and set browser targets.
- [ ] `tools/tokens.mjs` and the contrast audit run before the build; the build fails if the audit fails.
- [ ] Self-hosted fonts shipped with OFL licence files.
- [ ] Changesets for versioning and changelog.
- [ ] CI: token generation, contrast audit, build, smoke tests.
- [ ] Publish 0.x to the chosen registry.
- [ ] Dependabot/Renovate config template for products (auto-merge minor/patch).
- [ ] Try it in one Laravel product (Vite) and one Node/Astro product.

**Done when:** a test product installs the package, builds, and picks up a patch release automatically.

---

## M10 — Handover and PaperStack deprecation ☐

**Goal:** Facade adopts the design; PaperStack is retired responsibly.

- [ ] Port the finished design into GraceSoft Facade.
- [ ] Migration guide for existing products (token renames, Tailwind bridge, class changes).
- [ ] PaperStack: stop new sales on Lemon Squeezy.
- [ ] PaperStack: honour existing Core/Pro licences and keep downloads available.
- [ ] PaperStack: publish an end-of-life date, with security fixes only until then.
- [ ] PaperStack: `npm deprecate` any published `@paperstack/*` packages.
- [ ] PaperStack: archive the repo after end of life.

**Done when:** at least one GraceSoft product runs on the new Facade and PaperStack's end of life is announced.

---

## Dev notes

_Running notes. Newest at the top._

- **2026-12-08** — Kanban board brought over from GraceSoft Skylight (`components/kanban.html`), with `--color-card-*` roles for its card colours.
- **2026-12-04** — Revamp planned. Decisions D1–D6 agreed, D7–D10 proposed. Facade static already has fluid tokens, `light-dark()` roles, generated utilities, styled header/menu/footer/breadcrumbs, and the `tools/audit.js` a11y/SEO smoke test.
