# Facade 2.0 — Implementation progress

Running log of the V2 revamp against [`_internal-docs/06-v2-milestones.md`](../_internal-docs/06-v2-milestones.md) (plan) and [`07-v2-test-checklist.md`](../_internal-docs/07-v2-test-checklist.md) (release gate). The 1.x log stays in [`PROGRESS.md`](PROGRESS.md).

**Design source:** `gracesoft-facade-static` at commit `93b0d8e` (2026-12-05, "Imported specs docs."). Every port below is from that commit; a later static change is ported from its own recorded commit (kanban: `01f09ce`).

| Milestone                                  | Status                                                                                 |
| ------------------------------------------ | -------------------------------------------------------------------------------------- |
| V2-M0 Prep & API inventory                 | ✅ Done                                                                                |
| V2-M1 Token architecture                   | ✅ Done                                                                                |
| V2-M2 Paper colour                         | ⏸ Gated: static M1 not started                                                         |
| V2-M3 Surfaces, elevation, texture         | ⏸ Gated: static M2 not started                                                         |
| V2-M4 Registers & density                  | ⏸ Gated: static M3 not started                                                         |
| V2-M5 Base, prose, layers, Tailwind bridge | ◐ Layers + bridge done; prose gated (static M4)                                        |
| V2-M6 JS runtime                           | ✅ Done (V2 playground parity checked in M9)                                           |
| V2-M7 Components                           | ◐ Header, menu, footer, breadcrumb, kanban ported; Bootstrap set built; the rest gated |
| V2-M8 Brand, theme & stages                | ◐ Theme done; stage/brand look gated (static M1)                                       |
| V2-M9 Playground, templates & tests        | ◐ Static page set on Facade + suites done; controls/templates pending                  |
| V2-M10 Adapters & tooling                  | ◐ migrate, check rules, drift test done; Blade components gated (M7)                   |
| V2-M11 Docs & AI rules                     | ◐ AI rules, migration guide, setup docs done; BRAND.md gated (static M1)               |
| V2-M12 Prerelease, pilot & 2.0.0           | ☐                                                                                      |

### What still needs a person

1. **Confirm the defaults taken for open decisions** (see "Decisions taken" below): V2-D3 token prefix kept, `error` replaces `danger`, all `gs-*` classes aliased.
2. **Protect the `v1` branch** on GitHub (Settings → Branches). It was pushed from `1.0.0` (`5aae85d`).
3. **Static backlog (V2-D1):** add badge, empty state, pricing table, stage badge/banner and page shell to gracesoft-facade-static so they are designed there before Facade restyles them (M7).
4. **Feed back to static:** `--text-button-*` is read but never defined; links inside text need an underline (WCAG 1.4.1); `--border*` / `--focus-ring` names collide with Facade 1.x tokens; the reflow and target-size gaps in the V2-M9 table below.

---

## Decisions taken

The plan left a few calls open. To keep moving, the recommended option was taken in each case; each one is cheap to reverse until `2.0.0` ships.

| Question                         | Taken                                                                                                                                                                                                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| V2-D3 token prefix               | **Prefix kept.** Static names map 1:1 behind `--gs-`: `--color-bg` → `--gs-color-bg`, `--space-s` → `--gs-space-s`, `--step-0` → `--gs-step-0`, `--text-h1-size` → `--gs-text-h1-size`.                                                                                                    |
| Prefix collisions                | Three static shorthands would land on v1 colour tokens with a different meaning, so they are renamed: `--border` → `--gs-stroke`, `--border-strong` → `--gs-stroke-strong`, `--border-field` → `--gs-stroke-field`, `--focus-ring` → `--gs-focus-outline`. To feed back to static (V2-D1). |
| `danger` vs `error`              | **`error`** (static's name). `--gs-danger*` tokens alias the `error` roles; `gs-*--danger` classes stay.                                                                                                                                                                                   |
| Which `gs-*` classes get aliases | **All 159.** Every v1 class keeps rendering through 2.x (`scripts/migration-map.json` records the v2 equivalent where one exists).                                                                                                                                                         |
| Branching                        | Work on `main` behind `changeset pre enter next`; `v1` branch cut from `1.0.0` for maintenance (V2-D12).                                                                                                                                                                                   |

---

## V2-M0 — Prep & API inventory (2026-12-05)

**Built**

- `scripts/inventory.mjs`: lists every public v1 name from source (tokens, component tokens, `gs-*` classes, `data-gs-*` attributes, JS and server exports, events, storage keys, CLI commands, Blade components). Run on `1.0.0` and frozen in `_internal-docs/api-v1.json`: 167 tokens, 26 component tokens, 159 classes, 22 attributes, 47 JS exports, 10 server exports, 1 event, 2 storage keys, 4 CLI commands, 14 Blade components.
- `scripts/migration-map.json`: one row per v1 name. Tokens carry their v2 name (`to`, rewritten by `facade migrate`) or, where static has no equivalent, the value the compat layer defines (`value`). Type and space sizes map to the nearest fluid step.
- `tests/unit/migration.test.ts`: fails if any v1 name has no row, if a token has neither a v2 name nor a value, and pins `danger` → `error`.
- Changesets prerelease mode (`.changeset/pre.json`, tag `next`) and a `major` changeset describing 2.0.
- `v1` branch at `5aae85d` (`1.0.0`, stable).

**Decisions**

- `api-v1.json` lives in `_internal-docs/` and is never regenerated: it is the frozen 1.x surface that the map is tested against. `scripts/inventory.mjs` stays for re-running against the `v1` branch.

## V2-M1 — Token architecture (2026-12-05)

**Built**

- `scripts/tokens/tokens.config.mjs` + `generate.mjs`: static's Utopia generator, ported with every token behind `--gs-` (`--gs-step-*`, `--gs-text-{h1…h6,body,code,small,button}-*`, `--gs-space-*`, `--gs-grid-*`, `--gs-container-*`, `--gs-clamp-*`, radius / icon / control / header sizes). Output is run through Prettier; `--check` fails on stale files and `tests/unit/parity.test.ts` runs the same check.
- `src/tokens/` split like static: hand-written `color.css`, `font.css`, `system.css`; generated `type.css`, `space.css`, `grid.css`, `container.css`, `clamp.css`; `tokens.css` imports them (inlined by `build-css.mjs`).
- Colour roles are static's `light-dark()` roles. `[data-theme]` sets `color-scheme` on any element, so a region can be themed.
- **Accent scale (V2-D9):** the accent roles read `--gs-color-accent-{50,100,200,300,600,700,800,950}`, which default to purple. A product re-points those eight shades; every accent role follows in both themes.
- `src/tokens/compat-v1.css`, generated from `scripts/migration-map.json`: all 167 1.x tokens alias their 2.x role (or a value where static has none). 1.x components render unchanged apart from static's values.
- `src/utilities/utilities.css` (generated, 2.8k lines): static's utility classes on prefixed tokens, shipped as the opt-in `@gracesoft-dev/facade/utilities.css` (V2-D6).
- `docs/TOKENS.md`: generated reference of every token by file (441 rows).
- `vendor/facade-static/` + `scripts/sync-static.mjs`: text snapshot of the static repo at `93b0d8e` (`SOURCE.json`), so parity tests and the V2 playground build in CI without the sibling checkout.
- Tests: `tokens.test.ts` rewritten as the 2.x contrast audit (static's pair list in both themes, 3 sample accent scales, a rejected too-light accent, the 1.x pairs through the aliases); `parity.test.ts` checks every static token exists behind the prefix with the same value (colours resolved in both themes). Token helper reads the split files and `var()` fallbacks.
- Stylelint: raw colours only in `color.css` / `compat-v1.css`; primitive swatches (`--gs-color-purple-*`, 1.x `--gs-purple-*`, …, the accent scale) banned outside `src/tokens` and the Tailwind theme.

**Decisions**

- Static's element styles read `--text-button-*`, which static never defines (buttons inherit body text). Facade defines `--gs-text-button-*` to render the same way. **Feed back to static.**
- The contrast audit runs in `pnpm test` (CI), not `pnpm build`: it needs the TS resolver. `pnpm build` runs the generated-files check instead.
- 1.x `--gs-danger-hover/active` aliases lighten in dark mode (the error fill is light there; darkening it failed 4.5:1 under its black label).
- Visual baselines regenerated: 1.x pages now show static's leading, tracking, status hues and z-index values.

## V2-M5 — Cascade layers, reset, base, Tailwind bridge (2026-12-05)

Layers, reset, element styles and the bridge are done. Prose, legal kit, print and `<mark>` wait for static M4.

**Built**

- Every rule in `dist/` sits in `@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities` (v1's `@layer components` is gone). `@font-face` and `@property` stay unlayered (no cascade). Each file restates the layer order first, so it holds whichever Facade file loads first.
- **Lightning CSS** (V2-D13): `build-css.mjs` runs every file through Lightning CSS with the `browserslist` field (Chrome/Edge 123+, Firefox 120+, Safari/iOS 17.5+). Invalid CSS fails the build; output stays unminified.
- `src/base/reset.css` (static's reset) and `scripts/port-static.mjs`: splits the vendored static `facade.css` by section banner into `src/base/elements.css` (classless `:where()` element styles, `.flow`, `.visually-hidden`, skip link) and `src/components/{site-header,menu,theme-switcher,site-footer,breadcrumb}.css`, prefixing every custom property. Generated files are not edited by hand; `--check` runs in `pnpm build` and `tests/unit/ported.test.ts`.
- `src/base/facade.css`: Facade-only element rules. First one: links inside running text keep an underline (axe `link-in-text-block`, WCAG 1.4.1). Static underlines only on hover. **Feed back to static.**
- 1.x `gs-*` component files lose their own `@layer components` wrapper; `components/index.css` loads the 2.x ports, then the 1.x aliases.
- **Tailwind bridge** rewritten: Tailwind's theme and utilities only (no Preflight); layer order `theme, base, facade, components, utilities`; `dark:` follows `[data-theme="dark"]` and the OS when unset; `@theme` maps to 2.x roles, fluid space (`p-s`, `gap-m-l`), text roles (`text-h1`), radius (`rounded-s`) and keeps every 1.x name (`bg-brand`, `text-fg`, `rounded-md`, `text-2xl`).
- `examples/plain`: a Vite app without Tailwind (`facade.css` + `utilities.css`); both examples build in CI.
- Tests: `tailwind.test.ts` rewritten for the 2.x bridge (guardrail, 1.x and 2.x names, dark variant, layer order, no Preflight); `ported.test.ts` (ported files up to date, every `var(--gs-*)` without fallback is defined, no unlayered rules in any `dist/*.css`, utilities kept out of `facade.css`).
- `docs/INTEGRATION.md`: layer order, Preflight, the collision list (`container`, `grid`, `rounded-*`, `font-*`, `leading-*`, `gap-*`, `text-*`) and the reset decision.

**Decisions**

- **Reset on by default** in `components.css` / `facade.css`. It is the lowest layer, so a product's own reset wins without `!important`; no separate entry needed.
- Stylelint: ported `src/base/**` files skip the formatting rules static doesn't follow; `.flow` and `.visually-hidden` join the allowed class names.
- Lightning CSS normalises `0ms` to `0s`; the reduced-motion test compares numbers.
- Visual baselines regenerated (reset + element styles shift spacing by a few pixels; no component changes).

## V2-M6 — JS runtime (2026-12-05)

**Built**

- `src/js/core/`: TypeScript ports of static's `registry.js` and `utils.js` (`readOptions`, `emit`, `focusables`, `onMedia`, …) and the current-page helpers from `site.js`.
- `src/js/components/`: all 17 static components in TypeScript with an exported class and a default `init(element)`: accordion, carousel, combobox, disclosure, dismissible, dropdown, footer, form-validation, menu, modal, sortable-table, stepper, tabs, theme-switcher, toaster, tooltip, tree-view.
- **Lazy chunks:** `vite.config.ts` writes each component to `dist/components/<name>.js`; a page downloads only what its `data-component` attributes name. Largest chunk: menu, 3.7 KiB gzip. `scripts/size.mjs` tracks every chunk and fails any above 5 KiB gzip.
- **Registry additions over static:** `watchComponents()` initialises content added later (MutationObserver, 1.x behaviour) and tears down removed content (`destroy()` where a component holds document listeners or timers). `initFacade()` runs it, marks current nav links, sets `<html data-ready>` and fires `facade:ready`.
- **Icons:** static's `<span data-icon="search">` hosts (Lucide default, `ph:` + `data-icon-weight`) render from the same-origin sprites, not static's CDN (V2-D8). `iconSpec()` maps a spec to a sprite name.
- **Menu configs:** `registerMenu(key, config)` + `data-config` replace static's site-specific `config/navigation.js`. The registry lives in core so registering a config doesn't load the menu chunk.
- Exports: registry API, `registerMenu`, `showToast` (lazy), `markCurrentLinks`, `isCurrentUrl`, `emit`, `iconSpec` and every component class as a type. All documented in `docs/FEATURES.md`.
- Tests: `tests/unit/runtime.test.ts` (33: registry once-only, multi-component, unknown warning, add/remove lifecycle, options, events, and ARIA + keyboard for every component); `tests/e2e/runtime.spec.ts` (real Chromium under the playground CSP: only used chunks load, no console errors, tabs/menu/modal from the keyboard, mobile menu, late content, icon hosts).

**Decisions (where 1.x and static overlap)**

| Overlap                                                | Taken                                                                                                                                                                         |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `theme.ts` ↔ theme-switcher                            | **1.x API wins.** The switcher calls `setTheme()` (`gs-theme` key, `gs:themechange`) and also emits static's `facade:themechange`. Static's `facade:theme` storage key is M8. |
| `toast.ts` ↔ toaster                                   | **Both.** `toast()` keeps its 1.x signature and `gs-toast` markup; the static region is `data-component="toaster"` + `showToast()`. One API in 3.0.                           |
| `dialog.ts` ↔ modal                                    | **Both.** `data-gs-dialog-*` / `openDialog()` unchanged; `data-modal-open` + `data-component="modal"` for 2.x markup.                                                         |
| `nav.ts` ↔ menu                                        | **Both.** `data-gs-nav-toggle` for the 1.x header; the menu component for 2.x site headers.                                                                                   |
| `fields.ts` ↔ form-validation                          | **Both.** `setFieldError()` for server errors on `.gs-field`; form-validation for client-side checks on `[data-field]`.                                                       |
| `banner.ts` ↔ dismissible                              | **Both.** Session-only `gs-dismissed:*` for 1.x banners; `facade:dismissed` in localStorage for `data-remember`.                                                              |
| Static `include.js` (HTML partials), `resolveFromRoot` | **Not ported.** Site-specific: products render their own header and footer on the server.                                                                                     |

- Static's toast/stepper/form/footer demo copy uses an em dash ("Demo — nothing was sent"); Facade's ports use a colon.
- 2.x components are behaviour only until M7 styles them (static ships styles for the header, menu, theme switcher, footer and breadcrumb only).

## V2-M11 (part) — Docs & AI rules (2026-12-05)

**Built**

- `docs/MIGRATION-v2.md` (shipped in the package, linked from the README): what breaks (cascade layers, no Preflight, browser floor, re-based status colours, element styles, check warnings), what's opt-in, the six steps with `facade migrate` and `facade check`, the manual steps (1.x token overrides, storage, CSP), and the 3.0 timeline (aliases removed per V2-D4; events and the `facade:theme` fallback to be decided).
- `docs/AI-RULES.md` (and the generated skill): rules 11–16 for 2.x: role tokens only (2.x names; primitives only in token definitions), no yellow/amber text, behaviour through the 17 `data-component` names, `data-icon` hosts, Tailwind or Facade utilities (not both), table scroll regions. A 2.x example is linted by `check.test.ts` like the 1.x one.
- `docs/USING-FACADE.md`: what the bridge brings (reset, element styles, no Preflight, layer order), the no-Tailwind path, `data-icon` hosts and `facade icons --scan`.
- `_internal-docs/01-tech-stack.md`: the 2.0 architecture and toolchain table above the 1.x one.

**Gated / needs a person**

- `BRAND.md` rewrite (paper, purple ink, highlighter, registers, density, elevation): static M1–M4 haven't started.
- The AI smoke test (a fresh session given only `AI-RULES.md` builds a page that passes `facade check`): run it by hand, see `docs/AI-SMOKE-TEST.md`.
- Static's README pointing at the package: once 2.0 ships.

## V2-M10 (part) — check rules, drift test, server head (2026-12-05)

**Built**

- `facade check` 2.x rules. Errors: `unknown-component` (names from the registry, shipped as `dist/components.json`), `yellow-text` (amber, yellow or highlighter in `color:` or a `text-*` class), and unknown 2.x `data-icon` hosts. Warnings, which don't fail the run: `deprecated-token` (1.x tokens `facade migrate` renames, with the new name), `deprecated-class` (`gs-*` classes with a 2.x pattern), `primitive-token` (`var(--gs-color-purple-600)` outside a custom-property definition). The CLI prints warnings separately and exits 1 on errors only. Fewer false positives: `<datalist>` colour presets, `#1001`-style IDs in text, `data-component="…"` in prose. All 33 ported static pages pass with no warnings (test).
- **`facade icons` missed V2 markup:** `scanIconNames()` didn't see bare `data-icon="mail"` (Lucide) or `data-icon-weight`, so `facade icons --scan` would have dropped them from trimmed sprites. New `scanIconHosts()` resolves hosts exactly as the runtime's `iconSpec()` does.
- **Drift test:** `scripts/drift-fixtures.mjs` renders `headTags`, `stageBadgeHTML`, `htmlAttributes`, `logoHTML` and `themeToggleHTML` from `dist/server.js` into `adapters/blade/tests/fixtures/drift.json` (14 cases, every stage). `DriftTest.php` renders the matching Blade and compares (head: same tags, theme script first). `tests/unit/drift.test.ts` fails if the fixture is stale.
- `headTags({ fontsUrl })` / `facade.fonts_url` (`FACADE_FONTS_URL`): opt-in preload of the body face. Static doesn't preload; Facade 1.x relied on `font-display: swap`.

**Gated**

- Blade components for the 2.x set (modal, tabs, accordion, dropdown, breadcrumb, pagination) and V2 markup for the existing ones: static designs them first (M6–M7, V2-D1). `register` / `density` on `<x-gs::head>` and `headTags()`: static M3.

## V2-M9 (part) — 2.x playground (2026-12-05)

**Built**

- `scripts/port-playground.mjs` builds `/playground/v2/` from static's 33 pages (`index`, `elements/*`, `components/*`, `layout/*`), run by `playground-assets.mjs` (output gitignored). Each page runs on Facade's `dist/` (`facade.css`, `utilities.css`, `facade.js`, nonce'd theme-init) under the playground's strict CSP:
  - static's SEO block, favicon and entry points are replaced; `<style>` and `style=""` dropped;
  - inline demo modules move to `<page>.demo-N.js`, their imports pointed at Facade's component chunks (`toast` → `showToast`); inline handlers (`oninput=`) move to `<page>.handlers.js`;
  - `<object>` shows its fallback, `<embed>` says CSP blocks it, the import-map demo is dropped;
  - binaries the text snapshot lacks (audio, video, AVIF/WebP, the deliberately broken image) are not requested (`data-v2-missing-src`); `og.png` / `logo-s.png` come from Facade's brand set;
  - bare demo tables get static's own scroll region (`role="region" tabindex="0" data-table-scroll`).
- `playground/v2.js` registers static's `navigation.js` menus (hrefs rebased) with `registerMenu()`, then starts Facade: static's header, menu, footer and theme switcher run on Facade's runtime (M6 parity).
- All 33 pages are in `pages.json`, so the a11y (axe, both themes), security (CSP, third-party, cookies, storage), responsive (320/1440px) and visual suites cover them automatically. Visual baselines for the V2 pages are above the fold (static owns their content; full-page was 21 MB and timed out on Linux).
- Tests: `tests/unit/port-playground.test.ts` (head swap, CSP-clean output, demo/handler extraction, URL rebasing, missing assets, table regions).

**Gaps in static closed in Facade** (feed back; each rule is Facade-only and named for its WCAG criterion)

| Where                 | Gap                                                                                        | Facade rule                                               |
| --------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| `src/base/facade.css` | Links in text underlined only on hover (1.4.1)                                             | Unclassed links keep their underline outside nav/chrome   |
| `src/base/facade.css` | File inputs, `<textarea cols>`, `<iframe width>`, `<pre>` widen the page at 320px (1.4.10) | `max-inline-size: 100%` on controls/embeds; `pre` scrolls |
| `static-gaps.css`     | Split-menu toggle 15px wide (2.5.8)                                                        | `min-inline-size: var(--gs-target-min)`                   |
| `static-gaps.css`     | Footer newsletter overflows its column at 1024px (static itself: 80px) (1.4.10)            | `minmax(0, 1fr)` tracks                                   |
| `static-gaps.css`     | `[data-table-scroll]` used in markup but has no CSS (1.4.10)                               | `overflow-x: auto; position: relative`                    |

**Still to do in M9**

- Controls (register, density, direction, stage, accent) and showcase templates: gated on static M3/M8.
- Parity diff (static page vs V2 page): needs static's binary assets and fonts, which the text snapshot doesn't carry.
- Port `tools/audit.js`; forced-colours and print snapshots; deploy the playground.

## V2-M10 (part) — `facade migrate` (2026-12-05)

**Built**

- `scripts/migrate.mjs` + `facade migrate [--dry-run] [--quiet] <files or folders…>`: rewrites 1.x tokens to 2.x names from `migration-map.json` in HTML, Blade, Astro, Svelte, Vue, JS/TS and CSS; notes 1.x-only tokens and classes with a 2.x pattern instead of guessing; skips `node_modules`, `dist`, `vendor`, dot-folders. Idempotent. Shipped in the package with the map.
- **Tried on Facade's own 1.x component CSS, then reverted.** The rewrite was pixel-identical, but the Linux e2e caught a break: a product that overrides `--gs-accent` (1.x API) no longer re-themed `gs-btn`, because the component now read `--gs-color-accent-fill` directly. **Decision:** Facade's 1.x `gs-*` CSS keeps reading 1.x names for the whole 2.x line, so 1.x overrides keep working (V2-D4); it picks up 2.x values through the aliases. In a product, migrate rewrites overrides and usages together, so this doesn't arise.
- `facade check` no longer flags hex values HTML requires: `<input type="color" value>` (it already skipped `<meta>`).
- Tests: `tests/unit/migrate.test.ts`: CSS and markup rewrites, look-alike names left alone, idempotency over the whole static stylesheet, notes, CLI write/dry-run, and the M10 exit criterion: **the migrated 1.x playground passes `facade check` with zero problems**.

**Still gated (M7)**

Static has styled only the site header, menu, theme switcher, footer and breadcrumb (ported in M5, behaviour in M6). Every other component waits for static M6–M7 (V2-D1: design in static first). The 1.x-only components (badge, empty state, pricing, stage, logo, page shell) need adding to static's backlog: that is a request for D.L.

## V2-M8 (part) — Theme (2026-12-05)

**Built**

- `theme-init.ts` and `theme.ts` read `gs-theme`; a choice the static site saved under `facade:theme` is moved to `gs-theme` once and the old key removed. `gs-theme` wins if both exist. `theme-init.json` (script, SHA-256, CSP) regenerated by the build.
- `theme.ts` fires `facade:theme-change` alongside `gs:themechange` (same `detail: { choice, theme }`); new exports `THEME_CHANGE_EVENT`, `LEGACY_THEME_STORAGE_KEY`. The 2.x theme-switcher component (M6) also emits static's `facade:themechange`. Cross-tab sync and live OS updates unchanged from 1.x.
- **theme-color pair:** `headTags()` and `<x-gs::head>` emit one `<meta name="theme-color">` per scheme (`themeColor` default `#372aac`, new `themeColorDark` / `facade.theme_color_dark` default `#000000`, the 2.x dark background). `theme.ts` points their `media` at an explicit light/dark choice so the browser UI follows the user, not just the OS.
- Tests: legacy key pickup (theme-init and theme.ts), precedence, both events, theme-color sync, server pair.

**Decisions**

- `facade seo`: not in 2.0. Static's `tools/seo.mjs` reads static's own page list; products have their own routing. Revisit after the pilot.
- Stage badge/banner and the brand page keep their 1.x look until static designs paper (static M1); behaviour is unchanged.

## V2-M7 (part) — Kanban board (2026-12-08)

**Built**

- Skylight's board, as a product-neutral component. Built in static first (`components/kanban.html`, commit `01f09ce`), then ported: `src/components/kanban.css` (by `port-static.mjs`) and `src/js/components/kanban.ts` (the 18th `data-component`, 3.6 KiB gzip).
- Carried over: columns with counts, move left/right and delete-when-empty; cards with labels, due date, comment/attachment counts, assignees, colour and done state; quick-add card and column forms; toolbar, presence and the slide-over card panel.
- Left in Skylight: its feature panels (portal, automations, AI, scorecard, guests) and Livewire wiring.
- Colour roles `--gs-color-card-{yellow,pink,blue,green}` replace Skylight's raw card fills (contrast-tested in both themes).
- Added over Skylight: moving without dragging (keyboard, and grip-then-click, WCAG 2.5.7), spoken status. Every change is a cancelable `facade:kanban-*` event.
- Tests: `runtime.test.ts` (7), `tests/e2e/kanban.spec.ts` (drag, cancel, auto-scroll, keyboard, two clicks, panel, touch); the page joins the a11y, security, responsive and visual suites.

**Still to do:** a Blade component, and moving Skylight onto this one.

## V2-M7 (part) — Bootstrap's component set and kanban progress (2026-12-09)

**Requested list, item by item**

| Item                                          | Status                                            |
| --------------------------------------------- | ------------------------------------------------- |
| Bootstrap components missing in Facade        | ✅ Built now (below)                              |
| Component pages: "Back" link                  | ✅ Already done (`0bcac98`); new pages get it too |
| Component index: vertical list                | ✅ Built now                                      |
| Theming: single-page showcase, "Back" link    | ✅ Already done (`0bcac98`); new components added |
| Brand: multi-page, brand colours, "Back" link | ✅ Already done (`0bcac98`); new components added |
| Kanban: toggleable thin progress bar on cards | ✅ Built now                                      |

**Built**

- **New:** button group, list group, input group, floating label, range, progress, skeleton, pagination, nav/pills, close button; `popover` and `scrollspy` (the 19th and 20th `data-component`).
- **Newly styled** (behaviour existed, look didn't): accordion, tabs, carousel, dropdown, modal/drawer, 2.x toaster, tooltip. Their stand-ins are gone from `playground/showcase.css`.
- `core/position.ts` places tooltips and popovers beside their button and flips them when there is no room (CSS anchor positioning is newer than the browser floor).
- **Kanban progress:** `<progress data-kanban-progress>`, `setProgress()`, `toggleProgress()`, `data-kanban-progress-toggle`, `facade:kanban-progress-toggle`. See `FEATURES.md`.
- Playground: six new component pages (accordion, wayfinding, overlays, groups, progress, kanban).
- Tests: `tests/e2e/bootstrap.spec.ts`, kanban progress in `runtime.test.ts`; `showcase.spec.ts` now also requires the attribute components on both sites.

**Decisions**

- **Exception to V2-D1:** these are Facade-only files, not ported from static, because the request was for Facade. Feed back to static; a later port replaces them.
- Data attributes, not `gs-*` classes (V2-D4: `gs-*` goes away in 3.0).
- Not repeated, because Facade has them: alert, badge, breadcrumb, button, card, checks/switches, collapse (`disclosure`), navbar (header/menu), spinner, table, validation.

**Still to do:** refresh the Linux visual baselines (run the Update snapshots workflow); Blade components; Skylight calling `setProgress()`; combobox, stepper and tree view still wait for static.

## Sync with static-m9, and pre-adoption fixes (2026-12-12)

Covers V2-M2, M3, M4 and the rest of M5, M7, M9, M10 and M11. Item by item, with what is left:
`_internal-docs/GS_CHK_Facade-Maintenance-Todo.md`.

**Built**

- **Port:** static at `074ab47` (tag `static-m9`): paper, elevation, registers, density, prose, legal, print, layout hooks and all component styles. The Facade-only Bootstrap-set files are deleted. New `data-component`s: `attr-switch`, `heading-anchors`, `responsive-table`, `toc`.
- **Theme:** `data-gs-theme-keys` moves a choice saved under an older key before first paint, with one script and one CSP hash for all products.
- **Helpers and Blade:** register, density and legacy keys on `htmlAttributes()` and `@facadeHtmlAttributes`; nine Blade components; `markup` config for 2.x output.
- **`facade check`:** `--no-tailwind`, ignore comments that need a reason, register, density and elevation values.
- **Tests:** axe per register, static's audit on every page, forced-colours and print snapshots, font weight ranges, and `scripts/parity.mjs` (screenshots against static).
- **Docs:** `BRAND.md` 2.0; layout and Astro without Tailwind; Shadow DOM; migration notes.

**Decisions**

- **Permanent renames (V2-D3):** static's `--border`, `--border-strong`, `--border-field` and `--focus-ring` are `--gs-stroke`, `--gs-stroke-strong`, `--gs-stroke-field` and `--gs-focus-outline` here, because the prefixed names belong to 1.x. `port-static.mjs` does the mapping.
- **Layout without Tailwind:** components, layout hooks and scoped CSS; no flex or position utilities (the recommendation in the to-do, open to D.L.).
- **Blade prints 1.x markup by default**, so upgrading changes no HTML.
- **Accent:** products re-point the eight `--gs-color-accent-*` steps. `--gs-accent` has recoloured fills only since V2-M1; the docs said more.

**Still to do:** Linux visual baselines, manual passes, sign-off on defaults, release.
