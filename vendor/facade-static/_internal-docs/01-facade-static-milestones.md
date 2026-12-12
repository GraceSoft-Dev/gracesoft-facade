# GraceSoft Facade Static — Milestones

Dev notes and roadmap for the paper revamp of **gracesoft-facade-static**, the pure HTML/CSS/JS
version of GraceSoft Facade. Once the design is final, GraceSoft Facade adopts it and every
GraceSoft product consumes it as a package.

- **Repo:** `gracesoft-facade-static`
- **Companion docs:** `02-facade-static-test-checklist.md` (tests), `03-facade-static-progress.md` (progress log)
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

## M0 — Housekeeping ☑

**Goal:** a clean starting point and a written record of decisions.

- [x] Create a `revamp/paper` branch.
- [x] Copy the decision log above into the repo (e.g. `docs/decisions.md`).
- [x] Harvest from PaperStack into a `_reference/` note (not code): elevation names, density modes, texture SVG, `check-contrast.mjs`, icon sprite pipeline, design-principles wording.
- [x] Rewrite PaperStack's design principles as Facade's (purple ink, warm paper, registers).
- [x] Update the README "no styling yet" wording once M1 lands.

**Done when:** the branch exists, the decisions are written down, and the reference notes are in the repo.

---

## M1 — Colour foundation ☑

**Goal:** warm paper neutrals, warm charcoal dark mode, highlighter roles, every role passes in both themes.

- [x] Add a primitive `--color-paper-{50…950}` scale, cream → warm charcoal (start from parchment `#F6F0E1` / `#E8D9B5` and dark `#221D18` / `#332D26` / `#3B342B`).
- [x] Remap the surface roles to the paper scale: `--color-bg`, `--color-bg-alt`, `--color-surface`, `--color-surface-hover`, borders.
- [x] Text: warm near-black in light mode, warm off-white (around `#EDE6D8`) in dark mode. No pure white text.
- [x] Keep `--color-black-*` only for places that must be truly neutral.
- [x] **Fix the button fills (D6):**
  - [x] `--color-accent-fill: light-dark(purple-600, purple-300)`
  - [x] `--color-accent-fill-hover: light-dark(purple-700, purple-200)`
  - [x] `--color-on-accent: light-dark(paper-50, purple-950)`
- [x] Status `--color-on-*` in dark mode: warm ink instead of `#000`.
- [x] Add `--color-highlight` (`#F9F44D` light / `#FFE45E` dark) and `--color-on-highlight` (dark ink in **both** themes).
- [x] `--color-shadow`: warm-tinted `light-dark()` (light around `rgb(60 50 30 / …)`).
- [x] Remove the "known gap" comment about the Purple 600 fill once it's fixed.
- [x] **Contrast audit as a build gate:** port `check-contrast.mjs` into `tools/`, give it a list of role pairs, test both themes on every surface, and exit non-zero on any failure. Run it from `tools/tokens.mjs`.
- [x] Update the ratio comments in `color.css` from the audit output.

**Done when:** the audit passes with zero failures in light and dark, and the ratio comments match the audit.

---

## M2 — Surfaces, elevation and texture ☑

**Goal:** the paper look, built on tokens.

- [x] Elevation scale replacing `--shadow-s/m/l`: `flat`, `raised`, `stacked`, `float`, `drawer`, plus `inset-1/2` for fields. Keep `s/m/l` as deprecated aliases.
- [x] **Dark-mode elevation:** surfaces get lighter as they rise (desk → sheet → raised → float steps up the paper scale), plus a faint top-edge highlight. Shadows stay only as a supporting cue.
- [x] `.sheet` component: `data-elevation="flat|raised|stacked|float|inset"`, padding variants, `data-interactive` lift on hover/active.
- [x] Stacked-sheets edge (no `overflow: hidden`). *Drawn with layered `box-shadow` instead of pseudo-elements: it can't cover content or catch clicks, needs no stacking-context tricks, and mirrors in RTL.*
- [x] Grain texture as a token-driven overlay: `--sheet-grain` opacity; `multiply` in light, `soft-light` at lower opacity in dark; zero by default.
- [x] Form fields use the inset surface.
- [x] Forced colours: sheets keep a visible border when backgrounds and shadows are dropped.

**Done when:** an elevation demo page reads clearly as stacked paper in light, dark and forced colours.

---

## M3 — Registers and density ☑

**Goal:** one system that can be eye-catching, sturdy for legal text, or plain for admin.

- [x] `data-register="expressive|editorial|quiet"` on `<html>` or any container. It only sets tokens: `--desk-bg`, `--sheet-shadow`, `--sheet-grain`, `--sheet-tilt`, `--heading-family`, `--highlight-decor`.
  - [x] **Expressive (marketing):** warm desk, stacked/float sheets, slight tilt allowed, grain, decorative highlighter, large Playfair display.
  - [x] **Editorial (legal/policy):** one centred sheet, raised only, `--measure` body, relaxed leading, Playfair h1–h3, `<mark>` only.
  - [x] **Quiet (admin):** near-neutral flat page, borders instead of shadows, no grain, no tilt, sans headings throughout.
- [x] `data-density="spacious|comfortable|compact"`: token multipliers for padding, control height, table cell padding, list rows.
- [x] Register and density nest and override correctly (e.g. a quiet admin page with one expressive promo card).
- [x] **Test-harness page:** the same content (hero, card grid, form, table, long text) shown in all three registers side by side, with light/dark toggles.

**Done when:** the harness page shows three clearly different registers without any component-specific CSS.

---

## M4 — Typography, prose and legal pages ☑

**Goal:** long text that reads well and prints well.

- [x] Prose styles for the editorial register: paragraph rhythm, lists, block quotes, tables inside prose, footnotes.
- [x] `<mark>`: highlighter stroke (or flat fill per register), dark ink text in both themes, `Mark`/`MarkText` in forced colours.
- [x] Legal-page kit: numbered clauses (CSS counters), anchor links on headings, sticky table of contents, "Last updated" stamp, definitions list styling.
- [x] **Print stylesheet:** always the light theme, no shadows or grain, URLs after external links, sensible page breaks, the ToC hidden or flattened.
- [x] `font-variant-numeric: tabular-nums` for tables, prices and stats (check Montserrat's support).
- [x] Check Playfair at small heading sizes; confirm h4–h6 stay sans.

**Done when:** a full policy page (e.g. the Privacy Policy draft) reads and prints cleanly.

---

## M5 — Cascade layers and the Tailwind stance ☑

**Goal:** Facade plays nicely with anything a product brings.

- [x] Wrap everything in layers: `@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities;` *(plus `facade.print` last)*
- [x] Audit generated utility names that collide with Tailwind but mean something different (`container`, `grid`, `rounded-*`, `font-*`, `leading-*`, `gap-*`, `text-*`). Decide: rename, prefix, or document as "Facade-only".
- [x] Write a decision note: Facade utilities vs Tailwind per product.
- [x] (Later, optional) `tailwind.css` bridge: Tailwind v4 `@theme` mapping to Facade variables, Preflight disabled.

**Done when:** Facade loaded next to a Tailwind v4 page shows no reset fight and no surprising overrides.

---

## M6 — Restyle the elements pages ☑

**Goal:** every native element looks right in paper style, in both themes and all registers.

- [x] `elements/sections.html`
- [x] `elements/text.html`
- [x] `elements/inline.html` (including `<mark>`, `<kbd>`, `<code>`, `<ins>`/`<del>`)
- [x] `elements/media.html` (opt-in light sheet behind transparent diagrams; never invert photos)
- [x] `elements/tables.html` (zebra rows, selected row, sticky header, compact density)
- [x] `elements/inputs.html` (every input type; `accent-color` from the role)
- [x] `elements/forms.html` (fieldset, validation, `progress`, `meter`)
- [x] `elements/interactive.html` (`details`, `dialog`, `popover`)
- [x] `elements/document-metadata.html` (`theme-color` meta for both schemes)
- [x] Code blocks: a syntax-highlighting palette for each theme.

**Done when:** each page passes its row in the test checklist.

---

## M7 — Restyle components ☑

**Goal:** every component in paper style with a dark-mode variant where needed.

| Component | Status | Notes |
|---|---|---|
| Accordion | ☑ | `components/accordion.css` (+ native `details[name]` join) |
| Alert | ☑ | `components/alert.css`; status rule + word, never colour alone |
| Breadcrumb | ☑ | `components/navigation.css`; moved out of facade.css |
| Card | ☑ | `components/card.css`; sheet paper, stretched link, badges, skeleton |
| Carousel | ☑ | `components/sequence.css` |
| Combobox | ☑ | `components/floating.css` |
| Disclosure | ☑ | `components/accordion.css` |
| Drawer | ☑ | `components/overlay.css`; drawer elevation, slide-in |
| Dropdown | ☑ | `components/floating.css` |
| Modal | ☑ | `components/overlay.css` |
| Pagination | ☑ | `components/navigation.css` |
| Popover | ☑ | `components/floating.css`; anchored to invoker |
| Sortable table | ☑ | `components/data.css` |
| Stepper | ☑ | `components/sequence.css` |
| Tabs | ☑ | `components/tabs.css`; folder tabs |
| Toast | ☑ | `components/toast.css` |
| Tooltip | ☑ | `components/floating.css`; CSS anchor positioning via tooltip.js |
| Tree view | ☑ | `components/data.css` |
| Header / menu / mega menu | ☑ | facade.css: elevation roles replace `--shadow-*` |
| Footer | ☑ | facade.css: paper roles (unchanged structure) |
| Theme switcher | ☑ | facade.css: recessed inset tray |
| Buttons (all variants) | ☑ | `components/button.css` (M6) |
| Kanban board | ☑ | `components/kanban.css`; from Skylight via Facade 2.x; raised cards, floating drag, drawer panel; checklist progress bars |
| Groups (button, list, input), floating label, close | ☑ | `components/groups.css` (Bootstrap's set, fed back from Facade 2.x) |
| Navs, pills, scrollspy | ☑ | `components/tabs.css`; `scripts/components/scrollspy.js` |
| Progress variants, skeleton shapes | ☑ | `elements.css` (`--progress-fill`), `components/card.css` |

- [x] Review the backlog on `components/index.html` and decide which items must exist before handover. _(Default: none block handover — D11, awaiting sign-off. ToC, switch and skeleton marked as built.)_

**Done when:** every row is ☑ and passes the component matrix in the test checklist.

---

## M8 — Showcase templates ☑ (except real legal copy)

**Goal:** prove the three registers on realistic pages.

- [x] Marketing landing page (expressive)
- [ ] Policy page (editorial), using real GraceSoft legal copy once the lawyer's review is back _(page built in M4 with placeholder copy; real copy needs a person)_
- [x] Admin dashboard: sidebar, table, filters, form, empty state (quiet, compact)
- [x] Auth pages (sign in / sign up), likely quiet
- [x] Error pages (404/500)

**Done when:** all templates pass the full test checklist.

---

## M9 — Build and packaging ☑ (except publishing and real-product trials)

**Goal:** a package every GraceSoft product can install and update.

- [x] `package.json` for `@gracesoft/facade` with subpath exports: `./css`, `./css/tokens`, `./css/components/*`, `./js`, `./js/components/*`, `./fonts/*`, (later) `./tailwind`.
- [x] Vite library mode for JS (keep the lazy `data-component` registry; check chunking).
- [x] Lightning CSS to bundle the `@import` chain, minify, and set browser targets.
- [x] `tools/tokens.mjs` and the contrast audit run before the build; the build fails if the audit fails.
- [x] Self-hosted fonts shipped with OFL licence files.
- [x] Changesets for versioning and changelog.
- [x] CI: token generation, contrast audit, build, smoke tests.
- [ ] Publish 0.x to the chosen registry. _(Needs a person: registry and licence are open questions; `private: true` blocks publishing until then.)_
- [x] Dependabot/Renovate config template for products (auto-merge minor/patch).
- [ ] Try it in one Laravel product (Vite) and one Node/Astro product. _(Simulated 2026-12-04: the packed tarball installed into a scratch Vite app, built, and ran: components initialised, fonts bundled, no console errors. A real Laravel and Astro product still need a person.)_

**Done when:** a test product installs the package, builds, and picks up a patch release automatically.

---

## M10 — Handover and PaperStack deprecation ☐

**Goal:** Facade adopts the design; PaperStack is retired responsibly.

- [ ] Port the finished design into GraceSoft Facade. _Plan and checklist in `docs/handover.md` Part 1; needs a person (publish, product rollout)._
- [x] Migration guide for existing products (token renames, Tailwind bridge, class changes). → `docs/migration.md`
- [ ] PaperStack: stop new sales on Lemon Squeezy. _Runbook: `docs/handover.md` Part 2 (needs a person)._
- [ ] PaperStack: honour existing Core/Pro licences and keep downloads available. _Runbook: `docs/handover.md` Part 2 (needs a person)._
- [ ] PaperStack: publish an end-of-life date, with security fixes only until then. _Runbook: `docs/handover.md` Part 2 (needs a person)._
- [ ] PaperStack: `npm deprecate` any published `@paperstack/*` packages. _Runbook: `docs/handover.md` Part 2 (needs a person)._
- [ ] PaperStack: archive the repo after end of life. _Runbook: `docs/handover.md` Part 2 (needs a person)._

**Done when:** at least one GraceSoft product runs on the new Facade and PaperStack's end of life is announced.

---

## Dev notes

_Running notes. Newest at the top._

- **2026-12-09** — Synced with gracesoft-facade 2.x (V2-D1: static leads, so Facade-side additions come back here). Kanban board (`components/kanban.html`, `--color-card-*` roles in the contrast audit) with checklist progress (`setProgress()`, `toggleProgress()`, `data-kanban-progress-toggle`); Bootstrap's set: button groups and toolbars, list groups, input-group add-ons and buttons, floating labels, close button, link navs and pills, scrollspy, progress variants and busy state, skeleton shapes (`components/{groups,navs,progress}.html`). Facade's static-gap fixes fed back: unclassed links underlined outside nav/chrome (WCAG 1.4.1), split-menu toggle target size (2.5.8), controls capped at their container (1.4.10).

- **2026-12-04** — M10 docs done: `docs/migration.md` (layers, deprecated `--shadow-*`, changed hooks, `markCurrentLinks` query matching) and `docs/handover.md` (porting into GraceSoft Facade, PaperStack EOL runbook with Lemon Squeezy steps, `npm deprecate` commands and a draft announcement). The remaining M10 items need a person.

- **2026-12-04** — M9 done except publishing and real-product trials: `package.json` with subpath exports, Lightning CSS (`tools/build-css.mjs`), Vite library build, Changesets, CI + release workflows, Renovate/Dependabot templates, `docs/install.md`.

- **2026-12-04** — M8 done except real legal copy: landing (expressive), dashboard (quiet + compact), sign in / sign up (quiet), 500 template, 404 restyled; layout patterns in `styles/components/layouts.css`.

- **2026-12-04** — M7 done: every built component has a stylesheet in `styles/components/` (accordion, alert, card, navigation, tabs, floating, overlay, sequence, data, toast). Header, menu and theme switcher moved off the deprecated `--shadow-*` aliases. Backlog: none required for handover (D11, awaiting sign-off).

- **2026-12-04** — M6 done: `styles/elements.css` holds every native element style; button variants moved to `styles/components/button.css`; code syntax roles audited in both themes; `tools/audit.js` reads pages from the sitemap.

- **2026-12-04** — M5 done: everything in `facade.*` layers (`styles/core.css` without utilities, `styles/main.css` with), Tailwind v4 bridge `styles/tailwind.css`, collision audit and decision in `docs/tailwind.md` (30 shared names, kept as Facade-only).

- **2026-12-04** — M4 done: `styles/components/prose.css`, `styles/components/legal.css`, `styles/print.css`, `scripts/components/{toc,heading-anchors}.js`, policy template at `templates/policy.html`. Montserrat's subset has tabular figures (checked by measuring `1111` vs `0000`).

- **2026-12-04** — M3 done: `styles/tokens/register.css`, `styles/tokens/density.css`, harness at `layout/registers.html`. Found and fixed while testing: marker stroke unreadable in dark, quiet's flattened shadows leaking into a nested expressive card, `none` breaking shadow lists.

- **2026-12-04** — M2 done: `styles/tokens/elevation.css` (`--elevation-*`, surface per level, grain tokens, deprecated `--shadow-s/m/l` aliases), `styles/components/sheet.css`, demo at `layout/surfaces.html`.
- **2026-12-04** — M1 done: paper scale (`--color-paper-25…975`), stabilo highlight, new surface roles (`desk`, `surface-raised/-float/-inset`, `edge-highlight`), light purple fill in dark (D6). `tools/contrast.mjs` gates `tools/tokens.mjs`: 278 pairs, 0 failing. Port of `check-contrast.mjs` reads `color.css` directly.
- **2026-12-04** — M0 done on branch `revamp/paper`.
- **2026-12-04** — Revamp planned. Decisions D1–D6 agreed, D7–D10 proposed. Facade static already has fluid tokens, `light-dark()` roles, generated utilities, styled header/menu/footer/breadcrumbs, and the `tools/audit.js` a11y/SEO smoke test.
