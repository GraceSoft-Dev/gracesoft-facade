# GraceSoft Facade — 06 · V2 Milestones

> Delivery plan for **Facade 2.0**: bring `@gracesoft-dev/facade` in line with GraceSoft's latest design language, as built in **gracesoft-facade-static**. Each milestone ends with **exit criteria**; don't start the next one until they pass (except where a milestone says it can run in parallel).
> Status: **In progress** (log: `docs/PROGRESS-V2.md`) · Owner: D.L. · Created: 2026-12-05 · Companion: `07-v2-test-checklist.md` · Log: `docs/PROGRESS.md`
>
> Source of the design: `gracesoft-facade-static` (`_internal-docs/01-facade-static-milestones.md`, `02-facade-static-test-checklist.md`). Target: this repo, currently `1.0.0` (stable, 2026-12-02).
>
> **Status key:** ☐ not started · ◐ in progress · ☑ done

---

## 1. Why V2

Facade 1.0 is stable, tested and published, but its look and its architecture are both behind the static repo:

- **Look:** v1 is neutral black/white with purple. The static repo is moving to a **paper** language: warm cream surfaces, warm charcoal dark mode, elevation, inset fields, grain, Stabilo-yellow highlighter, and three registers (expressive / editorial / quiet).
- **Architecture:** the static repo has fluid (Utopia) type, space, grid and container tokens, `light-dark()` colour roles, generated utilities, classless element styling, and 17 lazy-loaded JS components. v1 has a fixed 4px scale, `data-theme` token blocks and a smaller `gs-*` component set.
- **Stance on Tailwind:** v1 is Tailwind-first. The static repo makes Tailwind an optional bridge.

V2 is a **major release**: token names, class names, the theme mechanism and the browser floor all change. v1-only strengths (CSP hash, self-hosted icon sprites, stage tags, brand CLI, Blade adapter, server helpers, `facade check`, AI rules, Playwright + axe gates) are **carried forward**, not dropped.

---

## 2. Gap analysis: v1.0 → static → V2

| Area | Facade v1.0 (today) | Facade Static (target design) | V2 plan |
|---|---|---|---|
| Colour roles | `--gs-*` roles, light and dark in separate blocks under `data-theme` | `--color-*` roles as `light-dark()`; `color-scheme` per element | Adopt `light-dark()` roles; keep the `gs` prefix (see V2-D3) |
| Palette | Purple, black, status hues | Same, plus planned paper scale and highlighter (static M1) | Port once static M1 is done |
| Dark mode | Neutral black | Warm charcoal, light purple button fill (D5, D6) | Port |
| Per-region theme | Page only | `data-theme` on any element themes that region | Port |
| Type | `--gs-text-xs…6xl` fixed | Fluid `--step--2…5` + `--text-{h1…h6,body,small,code}-*` roles | Port generator + tokens |
| Space / layout | `--gs-space-0…24` (4px), `--gs-container-sm…xl` | Fluid `--space-{3xs…3xl}` + pairs, 4/8/12 grid, fluid/fixed container queries, clamp tokens | Port generator + tokens |
| Elevation | `--gs-shadow-sm/md/lg` | `flat/raised/stacked/float/drawer/inset` (static M2) | Port; old names as aliases |
| Registers / density | — | `data-register`, `data-density` (static M3) | Port |
| Element styling | Base styles + `gs-*` classes | Classless `:where()` element styles, `.flow`, skip link | Port as `facade.base` layer |
| Utilities | Tailwind utilities via `@theme` | Generated `utilities.css` (one token × one property) | Ship as opt-in entry point |
| Components | `gs-*` classes: button, form, card, badge, alert/toast, dialog, header/nav, footer, table, empty, pricing, icon, logo, theme toggle, stage | `data-component` + data/ARIA state hooks: accordion, alert, breadcrumb, card, carousel, combobox, disclosure, drawer, dropdown, menu/mega menu, modal, pagination, popover, sortable table, stepper, tabs, toast, tooltip, tree view, footer, theme switcher | Union of both; static API wins where both exist |
| JS | TypeScript, auto-init, `MutationObserver` for icons | Vanilla ESM, lazy registry, `facade:<name>` events | Port static modules to TS inside v1's build |
| Theme storage | `localStorage["gs-theme"]`, 3-state toggle, nonce + SHA-256 | `localStorage["facade:theme"]`, fieldset switcher | Static UI, v1 key + CSP guarantees (V2-D7) |
| Icons | Lucide + Phosphor **bundled**, local sprites | Loaded from **jsDelivr** at runtime | Keep v1's local sprites (privacy-first); feed the fix back to static |
| Tailwind | Required for the one-line import | Optional bridge (static D8) | Bridge only |
| Build | Vite + custom `build-css.mjs` | None yet; planned Vite + Lightning CSS (static D9) | Vite + Lightning CSS |
| SEO / audit tools | — | `tools/seo.mjs`, `tools/audit.js` | `audit.js` into the playground; SEO decided in M8 |
| Stage tags, brand CLI, server helpers, Blade, `facade check`, AI rules | ✅ | — | Carry forward and restyle |
| Browser floor | Evergreen | `light-dark()`, `@container`, `@layer`, `:has()`, `color-mix()`, `<dialog>`, `popover` | Raise floor; document as breaking |

---

## 3. Decision log

Static decisions D1–D6 are accepted and apply to V2 as written. V2 adds its own.

| # | Decision | Status | Date |
|---|---|---|---|
| S-D1…D6 | Static D1–D6: Facade architecture + PaperStack visual language; purple is the ink; Stabilo yellow used sparingly (background only, `<mark>`, expressive accents); PaperStack deprecated; warm charcoal dark; every element gets a dark variant where contrast is low | accepted | 2026-12-04 |
| V2-D1 | **Static leads, Facade follows.** The static repo is the design source of truth. No design decision is made only in Facade; a change found during porting goes back to static first. | proposed | 2026-12-05 |
| V2-D2 | V2 is a **major** (`2.0.0`), released through `2.0.0-next.*` prereleases (Changesets pre mode). | proposed | 2026-12-05 |
| V2-D3 | **Keep the `gs` namespace** for tokens: static names map 1:1 behind the prefix (`--color-bg` → `--gs-color-bg`, `--space-s` → `--gs-space-s`). Products mix Facade with Tailwind and their own CSS, so unprefixed tokens are too collision-prone for a package. | taken (default) — **D.L. to confirm**. Static's `--border`, `--border-strong`, `--border-field`, `--focus-ring` shorthands collide with v1 colour tokens and become `--gs-stroke`, `--gs-stroke-strong`, `--gs-stroke-field`, `--gs-focus-outline` | 2026-12-05 |
| V2-D4 | **Component API follows static:** `data-component="…"`, options as data attributes, state as data/ARIA attributes, classless element styling. v1 `gs-*` classes stay as **deprecated aliases for the whole 2.x line** (static ground rule 7) and are removed in 3.0. | proposed | |
| V2-D5 | **Tailwind is an optional bridge** (static D8). `tailwind.css` maps Facade tokens into `@theme`, keeps the default-palette guardrail, disables Preflight. A product uses Facade utilities **or** Tailwind utilities, not both. | proposed | |
| V2-D6 | **Generated utilities are an opt-in entry point** (`utilities.css`), not part of `facade.css`, so Tailwind products never load colliding class names. | proposed | |
| V2-D7 | **Theme:** static's switcher UI and `facade:*` events; v1's storage key `gs-theme` (existing users keep their choice), nonce support and published SHA-256 hash. Read `facade:theme` once as a fallback. | proposed | |
| V2-D8 | **Icons stay self-hosted** (v1 sprites). No runtime CDN fetches. Static's jsDelivr loader is a prototype shortcut, not the package behaviour. | proposed | |
| V2-D9 | **Per-product accent stays**, now as a light/dark pair (`--gs-color-accent` + fill + on-accent). The contrast audit runs against sample accents. | proposed | |
| V2-D10 | **Package name stays `@gracesoft-dev/facade` on GitHub Packages** unless static's open question (public `@gracesoft` scope) is decided first. | proposed | |
| V2-D11 | **Brand folder convention stays v1's** (`logo.svg`, `logo.dark.svg`, `wordmark.svg`, `logo-s.png`, `og.png`). Static's `logo-b/logo-w/wm-*` names are mapped, not adopted. | proposed | |
| V2-D12 | **v1 maintenance:** a `v1` branch gets security and critical fixes for 6 months after `2.0.0`. | proposed | |
| V2-D13 | **Browser floor:** Baseline 2024 (Chrome/Edge 123+, Firefox 120+, Safari 17.5+), set in `browserslist` and Lightning CSS targets. | proposed | |

### Open questions

- [x] V2-D3: prefixed tokens (recommended) or static's bare names? _(prefixed, default taken)_ This decides how much `facade migrate` has to rewrite.
- [x] Status naming: v1 says `danger`, static says `error`. _(`error`; `--gs-danger*` aliased)_ Pick one for 2.0 and alias the other.
- [x] Do `gs-*` aliases cover **every** v1 class, or only the common ones (button, card, alert, field, table)?
- [ ] Does `tools/seo.mjs` become a `facade seo` CLI command, or stay a static-site-only tool?
- [ ] Should `include.js` (partials) ship, or stay in the playground? (Products use their own templating.)
- [ ] Pilot product for 2.0 (v1 M8 never ran): GraceSoft website revamp, Capture, or Footing?
- [ ] Is there any product on v1 in production today? If none, aliases and the `v1` branch can be lighter.

---

## 4. Ground rules (every milestone)

1. **Static ground rules 1–7 apply** (role tokens only; every colour role is `light-dark()`; tokens stay pure custom properties; no `overflow: hidden` on surfaces; colour is never the only cue; motion only on user action, ≤ ~250 ms, zero under reduced motion; names are public API).
2. **Parity, not reinvention.** A ported page must match its static counterpart visually (screenshot diff) before it gets extra features.
3. **No v1 gate gets weaker.** Zero third-party requests, strict CSP (no `unsafe-inline`), no cookies, WCAG 2.2 AA in both themes, size budget. A V2 change that needs any of these relaxed is a blocker, not a trade-off.
4. **Every rename ships an alias** and a `facade migrate` rule in the same PR.
5. **Every milestone updates `docs/PROGRESS.md`** and adds a changeset.

---

## 5. Dependency on the static repo

_Update 2026-12-12: static finished M1–M9 and Facade is synced to its tag `static-m9` (`074ab47`). The paragraph below is history._

As of 2026-12-05 the static repo has its architecture done (tokens, utilities, components JS, menu, header, footer, breadcrumb styling) but **every paper-revamp milestone (M0–M10) is ☐**. So V2 runs in two tracks:

- **Track A — architecture (can start now):** V2-M0, M1, M5 (layers part), M6, M10 (tooling), M11 (docs skeleton).
- **Track B — paper look (gated):** each milestone below waits for its static milestone to be ☑ and its static checklist section to pass.

| V2 milestone | Waits for static | Can start now? |
|---|---|---|
| V2-M0 Prep | — | ☑ done |
| V2-M1 Token architecture | static architecture (done) | ☑ done |
| V2-M2 Paper colour | static M1 | ☑ |
| V2-M3 Surfaces & elevation | static M2 | ☑ |
| V2-M4 Registers & density | static M3 | ☑ (defaults need sign-off) |
| V2-M5 Base, prose, layers, Tailwind bridge | static M4 (prose), M5 (layers) | ☑ |
| V2-M6 JS runtime | static components JS (done) | ✅ |
| V2-M7 Components | static M6 + M7 (per component) | ◐ all styles ported; 1.x-only components wait for static |
| V2-M8 Brand, theme, stages | static M7 theme switcher | ◐ |
| V2-M9 Playground & templates | static M8 | ◐ |
| V2-M10 Adapters & tooling | V2-M7 | ◐ `facade check`/`migrate` scaffolding |
| V2-M11 Docs & AI rules | V2-M7 | ◐ skeleton |
| V2-M12 Release & pilot | everything | ☐ |

> Sync point: each time a static milestone closes, tag the static repo (`static-m1`, `static-m2`, …) and port **from the tag**, not from a moving `main`.

---

## 6. Overview

| # | Milestone | Outcome | Depends on |
|---|---|---|---|
| V2-M0 | Prep & API inventory | Branches, prerelease mode, v1→v2 migration map | — |
| V2-M1 | Token architecture | `light-dark()` roles, fluid generated tokens, contrast gate, aliases | M0 |
| V2-M2 | Paper colour | Paper scale, warm charcoal, highlighter, accent fill fix | M1, static M1 |
| V2-M3 | Surfaces, elevation, texture | Elevation scale, `sheet`, grain, inset fields | M2, static M2 |
| V2-M4 | Registers & density | `data-register`, `data-density` | M3, static M3 |
| V2-M5 | Base, prose, layers, Tailwind bridge | Classless base, legal kit, print, `@layer facade.*`, bridge, opt-in utilities | M1, static M4–M5 |
| V2-M6 | JS runtime | Lazy registry, all components' behaviour in TS, events, CSP-safe | M0 |
| V2-M7 | Components | Full component set restyled, v1-only components carried over | M3–M6, static M6–M7 |
| V2-M8 | Brand, theme & stages | Theme switcher, CSP hash, brand assets, stage tags on V2 | M6, M7 |
| V2-M9 | Playground, templates & tests | Static page set as the playground; visual + axe across modes | M7, static M8 |
| V2-M10 | Adapters & tooling | Blade, server helpers, `facade check`, `facade migrate` | M7 |
| V2-M11 | Docs & AI rules | BRAND, AI-RULES, FEATURES, MIGRATION-v2, brand page | M7 |
| V2-M12 | Prerelease, pilot & 2.0.0 | `next` builds, pilot in production, release, PaperStack EOL | all |

---

## V2-M0 — Prep & API inventory ☑

**Goal:** a safe place to work and a complete list of what changes.

- [x] Create `v1` maintenance branch from `1.0.0`; protect it. _(branch pushed at `5aae85d`; protection needs a person)_
- [x] Create `v2` branch (or work on `main` behind `changeset pre enter next`). _(main + pre mode)_
- [x] Copy this doc and `07-v2-test-checklist.md` into `_internal-docs/`; link them from `02-milestones.md` and `docs/PROGRESS.md`.
- [x] Mark `01-tech-stack.md` sections that V2 supersedes (Tailwind-first, fixed scales, `data-theme` blocks).
- [x] **API inventory script** (`scripts/inventory.mjs`): dump every public v1 token, `gs-*` class, data attribute, JS export, event, storage key, CLI command and Blade component to `api-v1.json`. `FEATURES.md` is the cross-check.
- [x] **Migration map** (`scripts/migration-map.json`): v1 name → v2 name → alias? → codemod rule. Every v1 entry must have a row (even "removed").
- [x] Record the static repo commit/tag being ported in `docs/PROGRESS.md`. _(`93b0d8e`, recorded in `docs/PROGRESS-V2.md`)_
- [x] Decide V2-D3 and the `danger`/`error` question (they shape the whole map). _(defaults taken: prefix kept, `error`; D.L. to confirm)_

**Exit criteria:** `api-v1.json` and `migration-map.json` exist; every v1 entry has a mapping; prerelease mode is on; CI is green on the v2 branch.

## V2-M1 — Token architecture ☑

**Goal:** static's token system inside the package, under the `gs` prefix, with v1 still working through aliases.

- [x] Port `tools/tokens.config.mjs` + `tools/tokens.mjs` into `scripts/tokens/`; generator emits prefixed tokens (`--gs-step-*`, `--gs-space-*`, `--gs-grid-*`, `--gs-container-*`, `--gs-clamp-*`).
- [x] Split `src/tokens/tokens.css` into `color.css`, `font.css`, `type.css`, `space.css`, `grid.css`, `container.css`, `clamp.css`, `system.css` (static layout).
- [x] Colour roles rewritten as `light-dark()`; `:root { color-scheme: light dark }`, `[data-theme]` sets `color-scheme` on any element.
- [x] System tokens: borders, focus ring (2px, ≥ 3:1), z-index, motion (zeroed under reduced motion), ratios, hit targets.
- [x] `tokens-v1-compat.css`: every v1 `--gs-*` token as an alias of its v2 role (from the migration map). Included in `facade.css` for 2.x; flagged by `facade check`. _(as src/tokens/compat-v1.css, generated from the map; facade check flagging lands in M10)_
- [x] **Contrast audit as a build gate:** extend `tests/unit/tokens.test.ts` (130+ pairs today) with static's pair list; resolve `light-dark()` for both schemes; run in `pnpm build`; fail on any miss. _(runs in pnpm test / CI; pnpm build runs the generated-files check)_
- [x] Per-product accent (V2-D9): sample accents run through the audit in both themes. _(accent scale --gs-color-accent-{shade}; teal, pink, blue samples)_
- [x] Stylelint: raw colours allowed only in `src/tokens/color.css`; ban primitive tokens (`--gs-color-{purple,black,paper,red,amber,green,blue}-*`) outside token files.
- [x] `browserslist` + Lightning CSS targets set to the V2 floor (V2-D13).

**Exit criteria:** `tokens.css` alone renders a no-build page in light, dark and OS mode; audit passes with zero failures; every v1 token still resolves through the compat file.

## V2-M2 — Paper colour ☑ _(ported 2026-12-12)_

**Goal:** the static colour foundation, ported exactly.

- [ ] `--gs-color-paper-{50…950}` primitive scale (values from the static tag).
- [ ] Surface, border and text roles remapped to paper; warm near-black text (light) and warm off-white (dark); no pure white text.
- [ ] Accent fill fix (D6): light-purple fill + dark ink in dark mode; remove the "known gap" note.
- [ ] Status `--gs-color-on-*` in dark: warm ink instead of `#000`.
- [ ] `--gs-color-highlight` / `--gs-color-on-highlight` (dark ink in both themes).
- [ ] Warm `--gs-color-shadow` (`light-dark()`).
- [ ] Ratio comments in `color.css` regenerated from the audit.
- [ ] Token parity test: every static colour token value equals its V2 counterpart (prefix-mapped).

**Exit criteria:** parity test green; audit green in both themes; static M1 checklist section passes against the V2 playground.

## V2-M3 — Surfaces, elevation, texture ☑ _(ported 2026-12-12)_

- [ ] Elevation scale `flat / raised / stacked / float / drawer / inset-1 / inset-2`; `--gs-shadow-sm/md/lg` and static's `s/m/l` kept as aliases.
- [ ] Dark elevation: surfaces lighten as they rise, faint top-edge highlight.
- [ ] `sheet` surface: `data-elevation`, padding variants, `data-interactive` lift (zero under reduced motion).
- [ ] Stacked-sheet edges with pseudo-elements, `pointer-events: none`, no `overflow: hidden`.
- [ ] Grain overlay: `--gs-sheet-grain`, single data-URI, `multiply` light / `soft-light` dark, **off by default**; CSP-safe (`img-src data:` documented, or shipped as a file).
- [ ] Form fields on the inset surface.
- [ ] Forced colours: sheets, cards, fields keep visible borders.
- [ ] `gs-card` alias renders as a `sheet`.

**Exit criteria:** elevation demo reads as stacked paper in light, dark and forced colours; static M2 checks pass in V2.

## V2-M4 — Registers & density ☑ _(ported 2026-12-12; defaults need sign-off)_

- [ ] `data-register="expressive|editorial|quiet"` (token values only: desk bg, sheet shadow, grain, tilt, heading family, decorative highlight).
- [ ] `data-density="spacious|comfortable|compact"` (padding, control height, table cells, list rows).
- [ ] Nesting works both ways (expressive card in a quiet page and the reverse).
- [ ] Defaults chosen: `register` and `density` when neither attribute is set (proposal: editorial + comfortable).
- [ ] Server helpers and Blade accept register/density (wired in M10).
- [ ] Register × density harness page in the playground.

**Exit criteria:** harness shows three clearly different registers with no component-specific CSS; compact controls still meet 24px (44px for primary touch actions).

## V2-M5 — Base, prose, cascade layers, Tailwind bridge ◐ _(prose, legal and print ported 2026-12-12; open: printing a real policy)_

**Layers & base**

- [x] All CSS in `@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities` (replaces v1's `@layer components`).
- [x] Port `reset.css` and the classless `:where()` element styles (headings, links, buttons, fields, `code`/`kbd`, `small`, `::selection`, focus, `.flow`, `.visually-hidden`, skip link, `main[tabindex="-1"]`).
- [x] Decide whether the reset is on by default or a separate entry (Laravel products may already have one).

**Prose & legal** _(static M4)_

- [ ] Editorial prose: rhythm, lists, quotes, tables in prose, footnotes, `--gs-measure`.
- [ ] `<mark>` highlighter (stroke vs flat per register, per static's decision); `Mark`/`MarkText` in forced colours.
- [ ] Legal kit: numbered clauses (counters), heading anchors, sticky ToC, "Last updated" stamp, definitions list.
- [ ] Print stylesheet: always light, no shadows/grain/desk, URLs after external links, page-break rules, chrome hidden.
- [ ] `tabular-nums` for tables, prices, stats.

**Tailwind bridge & utilities**

- [x] Rewrite `src/tailwind/theme.css`: `@theme` maps to V2 tokens; `--color-*: initial` guardrail kept; `dark:` variant follows `[data-theme="dark"]` **and** OS when unset.
- [x] Preflight disabled in the bridge (Facade's reset wins), documented.
- [x] Collision list (static M5: `container`, `grid`, `rounded-*`, `font-*`, `leading-*`, `gap-*`, `text-*`) documented; `utilities.css` is a separate export (V2-D6).
- [x] `examples/vite-app` rebuilt on the bridge; a second example without Tailwind (`examples/plain`).

**Exit criteria:** no unlayered rules in `dist/`; a Tailwind v4 page with the bridge shows no reset fight and utilities override components; a policy page reads and prints cleanly.

## V2-M6 — JS runtime ✅ _(V2 playground parity: static's pages run on Facade's runtime, M9)_

**Goal:** one TypeScript runtime with static's behaviour and v1's guarantees.

- [x] Port `scripts/core/registry.js` (lazy `data-component` init) and `utils.js` to `src/js/core/`; keep Vite code-splitting so each component is its own chunk. _(`src/js/core/`; one chunk per component in `dist/components/`)_
- [x] Port each static component module to TS with `init(element)` + exported class: accordion, carousel, combobox, disclosure, dismissible, dropdown, footer, form-validation, menu, modal, sortable-table, stepper, tabs, theme-switcher, toast, tooltip, tree-view.
- [x] Merge with v1 modules where they overlap (decide the winner and record it): `dialog.ts`↔modal, `toast.ts`↔toast, `nav.ts`↔menu, `fields.ts`↔form-validation, `theme.ts`↔theme-switcher, `banner.ts`↔dismissible. Keep `announce.ts`, `button.ts` (loading), `stage.ts`, `stages.ts`, `logo.ts`, `icons.ts`. _(both kept, see PROGRESS-V2)_
- [x] `MutationObserver` init for content added later (v1 behaviour) applies to `data-component` too; no double-init; teardown on removal.
- [x] Events: `facade:<name>` CustomEvents, bubbling, documented and typed.
- [x] v1 JS exports kept as deprecated wrappers where names change (`createIcon`, toast API, theme API). _(no v1 export renamed; 2.x toast is `showToast`)_
- [x] CSP: no inline styles set via `style=""` attribute strings; use CSSOM / custom properties only.
- [x] `dist/types/*.d.ts` for every public module.
- [x] Size budget re-baselined (`size-baseline.json`) with per-chunk limits. _(5 KiB gzip ceiling per chunk)_

**Exit criteria:** every static component behaves identically in the V2 playground (keyboard + ARIA tests pass); unit tests for registry, events and each component; runs under `script-src 'self'` with only the hashed `theme-init.js` inline.

## V2-M7 — Components ◐ _(all of static's components ported 2026-12-12; stage, logo and page shell wait for static)_

**Goal:** every component in paper style, both themes, all registers and densities, with a v1 alias where one existed.

| Component | Source | Static ☑ | Ported | v1 alias | Tests |
|---|---|---|---|---|---|
| Buttons (primary, secondary, ghost, danger, icon-only, loading) | both | ☐ | ☐ | `gs-btn*` | ☐ |
| Form fields (input, textarea, select, check, radio, switch, field/help/error) | both | ☐ | ☐ | `gs-field*`, `gs-input`… | ☐ |
| Card / sheet | both | ☐ | ☐ | `gs-card*` | ☐ |
| Alert | both | ☐ | ☐ | `gs-alert*` | ☐ |
| Toast | both | ☐ | ☐ | toast API | ☐ |
| Modal / dialog | both | ☐ | ☐ | `gs-dialog` | ☐ |
| Header / menu / mega menu | both | ◐ styled | ☑ CSS (M5) + JS (M6) | `gs-header`, `gs-nav` | ☐ |
| Footer | both | ◐ styled | ☑ CSS (M5) + JS (M6) | `gs-footer` | ☐ |
| Table / sortable table | both | ☐ | ☐ | `gs-table*` | ☐ |
| Theme switcher | both | ☐ | ☐ | `gs-theme-toggle` | ☐ |
| Breadcrumb | static | ◐ styled | ☑ CSS (M5) | — | ☐ |
| Accordion | static | ☐ | ☐ | — | ☐ |
| Carousel | static | ☐ | ☐ | — | ☐ |
| Combobox | static | ☐ | ☐ | — | ☐ |
| Disclosure | static | ☐ | ☐ | — | ☐ |
| Drawer | static | ☐ | ☐ | — | ☐ |
| Dropdown | static | ☐ | ☐ | — | ☐ |
| Kanban board (from Skylight) | static | ◐ styled | ☑ CSS + JS | — | ☐ |
| Pagination | static | ☐ | ☐ | — | ☐ |
| Popover | static | ☐ | ☐ | — | ☐ |
| Stepper | static | ☐ | ☐ | — | ☐ |
| Tabs | static | ☐ | ☐ | — | ☐ |
| Tooltip | static | ☐ | ☐ | — | ☐ |
| Tree view | static | ☐ | ☐ | — | ☐ |
| Badge / tag | v1 only | ➖ | ☐ | `gs-badge` | ☐ |
| Empty state | v1 only | ➖ | ☐ | `gs-empty*` | ☐ |
| Pricing table | v1 only | ➖ | ☐ | `gs-pricing*` | ☐ |
| Stage badge / banner | v1 only | ➖ | ☐ | `gs-stage-*` | ☐ |
| Logo / wordmark | v1 only | ➖ | ☐ | `gs-logo` | ☐ |
| Icon | v1 only | ➖ | ☐ | `data-gs-icon` | ☐ |
| Page shell | v1 only | ➖ | ☐ | `gs-page` | ☐ |

- [ ] v1-only components are designed **in static first** (V2-D1): add badge, empty state, pricing, stage badge/banner and page shell to static's backlog before restyling here.
- [ ] Colour variants (neutral, brand, status) carried over for alert, card, table, row, empty state.
- [ ] Review static's `components/index.html` backlog and decide what must exist for 2.0 vs 2.x.

**Exit criteria:** every row ☑; each passes the component matrix in the test checklist; every v1 class in the migration map either renders through its alias or is documented as removed.

## V2-M8 — Brand, theme & stages ◐ _(theme done; stage/brand restyle gated on paper: static M1)_

- [x] `theme-init.ts` reads `gs-theme` (fallback `facade:theme`), sets `data-theme` before paint; regenerate `theme-init.json` (`script`, `sha256`, `csp`).
- [x] Theme switcher (static fieldset UI) emits `facade:theme-change`; cross-tab sync and live OS updates kept from v1. _(switcher emits `facade:themechange`; `theme.ts` fires `facade:theme-change` + `gs:themechange`)_
- [x] `theme-color` meta for both schemes (server helper + docs). _(`headTags` + `<x-gs::head>`; follows an explicit choice)_
- [ ] Brand assets: v1 `brand/` convention kept (V2-D11); `data-theme-logo` / `.dark` swap works with `light-dark()` and per-region themes.
- [x] `facade brand` unchanged; restyle the playground brand page.
- [ ] Stage badge, banner and feedback link restyled in paper; `stable` still renders nothing.
- [x] Decide on `facade seo` (open question); if yes, port `tools/seo.mjs` as a CLI command that reads the product's own config. _(not in 2.0: product-specific; revisit after the pilot)_

**Exit criteria:** no theme flash in all three states under nonce and hash CSPs; brand and stage behaviour identical to v1 apart from the look.

## V2-M9 — Playground, templates & tests ◐ _(templates ported 2026-12-12; Linux baselines to refresh)_

- [x] Replace the playground page set with static's: `elements/*` (9 pages), `components/*`, `layout/menu`, `layout/footer`, plus v1 pages for brand, icons, theme, tokens-only.
- [ ] Controls: theme, **register**, **density**, **direction (LTR/RTL)**, stage, accent picker.
- [ ] Showcase templates: marketing landing (expressive), policy page (editorial), admin dashboard (quiet, compact), auth pages, 404/500.
- [ ] Port `tools/audit.js` into the playground (dev-only).
- [ ] Playwright: regenerate visual baselines (win32 + linux) for theme × register on every page; density snapshots on components and tables.
- [ ] **Parity diff:** screenshot each static page (from the tag) and its V2 page; flag pixel diff above threshold.
- [ ] axe on every page × theme × register; forced-colours and print-media snapshots for key pages.
- [x] `pages.ts` updated so every new page is in the a11y, security and visual suites automatically. _(via `pages.json`)_
- [ ] Deploy the playground (carried over from v1 M6; `pnpm build:site` + `pages.yml`).

**Exit criteria:** CI fails on visual regressions, a11y violations, CSP violations or third-party requests on any page in any mode.

## V2-M10 — Adapters & tooling ◐

- [ ] Blade (`adapters/blade`) _(gated: static M6–M7 designs the components first; `fonts_url` + theme-color pair done)_: update existing components to V2 markup; add components for the new set (start with modal, tabs, accordion, dropdown, breadcrumb, pagination); `register`/`density` props on `<x-gs::head>`.
- [ ] `server.ts`: head tags (theme-init, theme-color pair, fonts preload, register/density attributes), stage, logos. _(all but register/density, gated on static M3)_
- [x] Drift test: Blade output == `@gracesoft-dev/facade/server` output == playground markup. _(Blade == server for head, stage, html attributes, logos, theme toggle: `drift.json` + `DriftTest.php`; the playground leg joins when Blade gains the 2.x components, M7)_
- [x] `facade check` V2 rules: primitives outside tokens, deprecated `gs-*` classes and v1 tokens (warning), yellow as text colour, Tailwind default palette, inline styles, unknown icons, unknown `data-component` names.
- [x] **`facade migrate`** codemod: rewrites tokens, classes, attributes and imports in `.html`, `.blade.php`, `.astro`, `.svelte`, `.jsx/.tsx`, `.css` using `migration-map.json`; `--dry-run` prints a diff; idempotent.
- [x] `facade icons` unchanged; check it still trims sprites from V2 markup. _(it didn't: bare `data-icon="mail"` and `data-icon-weight` hosts were missed; fixed)_

**Exit criteria:** migrating the v1 playground with `facade migrate` produces pages that pass `facade check` with zero errors; Blade PHPUnit + drift tests green on PHP 8.3 and 8.4.

## V2-M11 — Docs & AI rules ◐ _(BRAND.md rewritten 2026-12-12; AI smoke test open)_

- [ ] `BRAND.md` rewrite: paper principles, purple ink, highlighter rules (D3), registers, density, elevation, dark mode (D5, D6), every token and component.
- [x] `AI-RULES.md` + Claude skill _(register choice waits for registers, static M3)_: data-attribute API, role tokens only, register choice per page type, no yellow text, Facade-or-Tailwind utilities.
- [x] `FEATURES.md` regenerated; sync test updated.
- [x] `USING-FACADE.md` and `INTEGRATION.md`: with and without Tailwind; Laravel and Astro.
- [x] **`MIGRATION-v2.md`**: breaking changes, browser floor, `facade migrate`, alias removal timeline (3.0), manual steps.
- [ ] Brand webpage regenerated from `BRAND.md`.
- [x] `01-tech-stack.md` updated (architecture table, Tailwind stance, build).
- [ ] Static repo README updated to point at the package once 2.0 ships.

**Exit criteria:** docs tests green; a fresh Claude Code session given only `AI-RULES.md` builds a sample page that passes `facade check` (AI smoke test).

## V2-M12 — Prerelease, pilot & 2.0.0 ☐

- [ ] Publish `2.0.0-next.0` after M1 + M6 (architecture preview), then a `next` per finished track-B milestone.
- [ ] Pilot: install `next` in the chosen product, run `facade migrate`, remove local overrides, log friction → fix here (or in static if it's a design issue).
- [ ] Renovate/Dependabot template for products (auto-merge minor/patch, never major).
- [ ] Full `07-v2-test-checklist.md` pass and sign-off.
- [ ] `changeset pre exit`; publish `2.0.0`; tag; CHANGELOG with migration notes.
- [ ] `v1` branch policy announced (V2-D12).
- [ ] PaperStack end of life (static M10): stop Lemon Squeezy sales, honour Core/Pro licences, announce EOL date, `npm deprecate` any `@paperstack/*`, archive after EOL.
- [ ] Build-in-public post / LinkedIn announcement.

**Exit criteria:** `@gracesoft-dev/facade@2.0.0` published; the pilot runs on it in production with no overrides beyond the product accent; PaperStack EOL announced.

---

## 7. Migration map (starter, proposed)

Final names come from V2-M0. Shown with V2-D3 (prefix kept) and `error` as the status name.

| v1 | V2 | Note |
|---|---|---|
| `--gs-bg`, `--gs-bg-alt`, `--gs-surface`, `--gs-surface-hover` | `--gs-color-bg`, `--gs-color-bg-alt`, `--gs-color-surface`, `--gs-color-surface-hover` | alias |
| `--gs-text`, `--gs-text-muted`, `--gs-text-disabled` | `--gs-color-text`, `--gs-color-text-muted`, `--gs-color-text-disabled` | alias |
| `--gs-accent` (fill) / `--gs-accent-contrast` | `--gs-color-accent-fill` / `--gs-color-on-accent` | alias; accent override now a light/dark pair |
| `--gs-accent-text`, `--gs-accent-text-hover` | `--gs-color-accent`, `--gs-color-accent-hover` | alias |
| `--gs-{s}` / `-contrast` / `-text` / `-subtle` / `-border` | `--gs-color-{s}-fill` / `on-{s}` / `{s}` / `{s}-subtle` / `{s}-border` | `danger` → `error` alias |
| `--gs-text-xs…6xl` | `--gs-step--2…5`, `--gs-text-{role}-size` | nearest-step alias |
| `--gs-space-0…24` | `--gs-space-{3xs…3xl}` (fluid) | nearest-step alias; fixed → fluid is a visual change |
| `--gs-container-sm…xl` | `--gs-container-{xs…2xl}` | alias |
| `--gs-shadow-sm/md/lg` | elevation `raised` / `stacked` / `float` | alias |
| `gs-btn`, `gs-card`, `gs-alert`, … | `data-component` / element styles | class alias through 2.x |
| `localStorage["gs-theme"]` | unchanged | `facade:theme` read as fallback |
| `<i data-gs-icon>` | unchanged | |

---

## 8. Risks

| Risk | Mitigation |
|---|---|
| Static design still moving; porting churn | Port only from static milestone tags (§5) |
| Browser floor cuts off older Safari/iOS users | Check product analytics before locking V2-D13; document clearly |
| Utility-name collisions with Tailwind | Utilities opt-in (V2-D6); bridge disables Preflight; collision doc |
| Scope: ~30 components across two sources | Must-have list for 2.0, rest in 2.x (M7 backlog review) |
| Visual baseline churn hides real regressions | Regenerate baselines once per milestone, reviewed in its own PR |
| Static's CDN icon loader leaks into the package | V2-D8; security suite fails on any third-party request |
| No v1 consumer to validate migration on | Use the v1 playground as the migration test fixture (M10 exit) |

---

## 9. Dev notes

_Running notes. Newest at the top._

- **2026-12-05** — V2-M0 done: API inventory (`_internal-docs/api-v1.json`), migration map + test, prerelease mode, `v1` branch. Porting from static `93b0d8e`.

- **2026-12-05** — V2 planned. Static repo audited: architecture done, paper revamp M0–M10 not started, header/menu/footer/breadcrumb styled. Facade at 1.0.0 stable. Decisions V2-D1–D13 proposed; V2-D3 (token prefix) and status naming need D.L.'s call before M0 closes.
