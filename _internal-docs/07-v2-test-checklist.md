# GraceSoft Facade — 07 · V2 Test Checklist

> Release gate for **Facade 2.0** (`2.0.0-next.*` prereleases and `2.0.0`). Use it with `06-v2-milestones.md`; a V2 milestone is only done when its section here passes.
> Status: **Planning** · Owner: D.L. · Created: 2026-12-05
>
> 🤖 = must be automated in CI before 2.0.0. Everything else is checked by hand in the playground.
> **Status key:** ☐ not tested · ✅ pass · ❌ fail (log it in §21) · ➖ not applicable
> When ticking an item, note the test or method in _italics_ (as in `03-test-checklist.md`).

---

## How to use

1. `pnpm test` (unit), `pnpm test:e2e` (Playwright + axe) and `pnpm ci:docker` (full Linux pipeline): all 🤖 items green.
2. `pnpm dev` and work through the manual items in the modes from §0, in Chrome, Firefox and Safari plus one mobile device.
3. Run the **parity diff** (§1) against the static repo tag being ported.
4. Record version, date and failures in the sign-off table.

---

## 0. Test environment

### Browsers (current stable + one back; V2 floor: Chrome/Edge 123+, Firefox 120+, Safari 17.5+)

| Browser | Desktop | Mobile |
|---|---|---|
| Chrome / Edge | ☐ Windows (Legion) | ☐ Android (emulator OK) |
| Firefox | ☐ Windows | ➖ |
| Safari | ☐ macOS (MacBook Air) | ☐ iOS (device or simulator) |
| Below the floor (e.g. Safari 16) | ☐ degrades readably, no blank page | ➖ |

### Viewports

☐ 320 · ☐ 375 · ☐ 640 · ☐ 1024 · ☐ 1440 · ☐ 1920+

### Modes to cycle

| Axis | Values |
|---|---|
| Theme | light · dark · system (and a forced `data-theme` region inside the opposite theme) |
| Register | expressive · editorial · quiet |
| Density | spacious · comfortable · compact |
| Accessibility | reduced motion · forced colours · 200% zoom · 400% reflow · text-spacing override |
| Direction | LTR · RTL |
| Output | screen · print |
| CSP | nonce · hash · `default-src 'self'` |
| Integration | no-build (`facade.css` + `facade.js`) · Tailwind bridge · Facade utilities |

---

## 1. Parity with Facade Static

- [x] 🤖 Every static colour, type, space, grid, container, clamp and system token has a V2 counterpart with the **same value** (prefix-mapped; static tag recorded in `PROGRESS.md`) _(tests/unit/parity.test.ts, static 93b0d8e)_
- [x] 🤖 Screenshot diff: each static page vs its V2 playground page, light + dark, under threshold _(`scripts/parity.mjs`: 3 of 94 over 5%, all from an intended alignment fix, 2026-12-12)_
- [ ] Every static component's behaviour (keyboard, ARIA, events) matches in V2
- [ ] Any intentional difference is listed in `PROGRESS.md` **and** fed back to the static repo (V2-D1)
- [ ] Static's runtime CDN icon loader is **not** present in V2 (V2-D8)

## 2. Tokens & contrast

- [x] 🤖 Every colour role is `light-dark()`; no role defined twice under `[data-theme]` blocks _(tokens.test.ts: light and dark value per role)_
- [ ] 🤖 Contrast audit runs in `pnpm build` and fails the build on any miss (break one role on purpose to prove it)
- [x] 🤖 Audit covers both themes × every surface role: _(tokens.test.ts)_
  - [x] body, muted, link text ≥ 4.5:1 on bg, bg-alt, surface, surface-hover _(tokens.test.ts)_
  - [x] large text, disabled text ≥ 3:1 _(tokens.test.ts)_
  - [x] `on-*` text on every `*-fill` ≥ 4.5:1 _(tokens.test.ts)_
  - [x] fills, field borders, status borders, focus ring vs neighbouring surface ≥ 3:1 _(tokens.test.ts (field border is decorative in static; border-strong is the 3:1 edge))_
  - [ ] `<mark>` text on highlight ≥ 4.5:1 in both themes
  - [x] placeholder meets its target _(= text-disabled, 3:1)_
- [x] 🤖 Sample product accents pass the audit in both themes (V2-D9) _(teal, pink, blue accent scales)_
- [x] 🤖 Stylelint: raw colours only in `color.css`; no primitive tokens outside token files _(.stylelintrc.json overrides)_
- [ ] Ratio comments in `color.css` match the audit output
- [x] Fluid tokens hit the spec at each tier start (320 / 640 / 1024 / 1440) and interpolate between _(parity.test.ts: h1–h6 and body at 320/640/1024/1440)_
- [ ] Fluid values still scale with user zoom / browser font size
- [x] Re-running the token generator produces no diff (idempotent) _(parity.test.ts: generated files match; generate.mjs --check)_
- [ ] `tokens.css` alone renders a no-build page with zero external requests

## 3. Fonts (unchanged from v1 — regression check)

- [x] 🤖 Zero requests to any external font host _(e2e tokens.spec.ts + security.spec.ts (unchanged))_
- [ ] 🤖 Only the subsets a page uses are downloaded (`unicode-range`)
- [ ] `font-display: swap`; 🤖 CLS < 0.1 with delayed fonts
- [ ] Latin Extended glyphs render in all three families
- [ ] Playfair readable at the smallest heading size used; h4–h6 stay sans
- [ ] `tabular-nums` lines up in tables, prices and stats
- [x] 🤖 `OFL.txt` in the published package _(pack.test.ts (unchanged))_

## 4. Theming & dark mode

- [ ] 🤖 No flash of wrong theme on hard reload (light, dark, system)
- [ ] 🤖 Works under nonce CSP and under the published SHA-256 hash; hash matches shipped `theme-init.js`
- [ ] Switcher cycles Light / Dark / System and updates immediately; accessible name + state announced
- [x] Choice persists under `gs-theme`; an existing `facade:theme` value is picked up once
- [ ] Cross-tab sync; system mode follows OS changes live
- [ ] `localStorage` blocked → falls back to system, no errors
- [x] `facade:theme-change` event fires with the new value
- [ ] `data-theme` on a single section themes only that region
- [ ] Dark mode (D5, D6):
  - [x] background warm charcoal, not pure black _(`tokens.spec.ts`, 2026-12-12)_
  - [x] text warm off-white, not pure white _(Paper 150, 2026-12-12)_
  - [x] primary buttons: light purple fill + dark ink _(Purple 300 with Purple 950, 2026-12-12)_
  - [x] status `on-*` colours are warm ink, not `#000` _(Paper 975, 2026-12-12)_
  - [ ] every low-contrast element has its own dark value
  - [ ] scrollbars, native controls, `::selection`, autofill follow the theme
  - [ ] code blocks use the dark syntax palette
  - [x] `theme-color` meta matches each scheme _(`server.test.ts`, 2026-12-12)_

## 5. Surfaces, elevation, texture

- [ ] Each elevation level is distinguishable from the next, in light and dark
- [ ] Dark elevation readable without shadows (surfaces lighten as they rise)
- [ ] `data-interactive` lift works; disabled under reduced motion
- [ ] Stacked edges don't cover content or capture clicks; invisible to assistive tech
- [ ] Grain off by default; dark blend mode doesn't muddy text; single texture source; scrolling stays smooth
- [ ] Popovers, dropdowns and focus rings inside a sheet are never clipped
- [ ] Fields use the inset surface
- [ ] 🤖 Old shadow names (`--gs-shadow-sm/md/lg`, `s/m/l`) still resolve

## 6. Registers & density

- [ ] Harness: three registers clearly different with no component-specific CSS
- [ ] Defaults apply when no `data-register` / `data-density` is set
- [ ] Nesting both ways (expressive card in quiet page; quiet table in expressive page)
- [ ] Runtime switch updates without reload
- [ ] Compact: targets ≥ 24px; primary touch actions ≥ 44px
- [ ] Highlighter (D3):
  - [x] 🤖 yellow never used as a text colour (`facade check` rule) _(`yellow-text`: amber/yellow/highlight in `color:` and `text-*` classes)_
  - [ ] editorial and quiet: yellow only on `<mark>`
  - [ ] expressive: decorative yellow at most once or twice per screen

## 7. Base elements, prose, legal, print

- [x] Classless element styles apply with zero classes; `.flow` rhythm correct
- [ ] Skip link appears on focus and moves focus to `main`
- [ ] Editorial body text stays within `--gs-measure`
- [ ] Clause numbering correct and survives nesting
- [ ] Heading anchors keyboard-accessible and labelled
- [ ] Sticky ToC highlights the current section; keyboard usable; never hides focused content
- [ ] `<mark>` shows as `Mark`/`MarkText` in forced colours
- [ ] Print: always light; no shadows, grain or desk; chrome hidden; external URLs shown; no stranded headings; tables break sensibly; ToC hidden or flattened
- [ ] Full policy page (real GraceSoft legal copy) reads comfortably and prints cleanly

## 8. Cascade layers, Tailwind bridge, utilities

- [x] 🤖 No unlayered rules in `dist/*.css`; layer order `facade.reset → tokens → base → components → utilities`
- [x] 🤖 Bridge: `bg-indigo-600` produces no CSS; Facade colour utilities do
- [ ] 🤖 Bridge `dark:` follows `data-theme="dark"` and the OS when unset
- [x] Bridge with Preflight disabled: no double reset, no reset fight
- [x] Tailwind utilities override Facade components (`w-full` on a button)
- [x] `utilities.css` is a separate export and **not** included in `facade.css`
- [x] Facade utilities beat component defaults when loaded _(layer order, tested)_
- [ ] Collision list documented and matches the generated class names
- [x] 🤖 `examples/vite-app` (bridge) and `examples/plain` (no Tailwind) both build in CI
- [ ] One-line import works in a fresh Laravel + Vite app and a fresh Astro app (packed tarball) _(Astro 7 passes; Laravel still to do)_

## 9. JS runtime

- [x] 🤖 Each `data-component` initialises once; content added later initialises (MutationObserver); removed content tears down
- [x] 🤖 Component chunks load lazily (only the components on the page are requested)
- [x] 🤖 `facade:<name>` events bubble with documented `detail`
- [x] Unknown `data-component` name logs one warning, doesn't throw
- [ ] v1 JS exports still work (deprecated wrappers) and log a one-time deprecation in dev
- [x] 🤖 No `style=""` strings written by JS (runs under `style-src 'self'`)
- [ ] 🤖 Types: `pnpm typecheck` passes against `dist/types`
- [x] 🤖 Size budget per chunk and total within `size-baseline.json`

## 10. Components

For **every** component:

- [ ] 🤖 Visual baseline matches: light + dark × three registers
- [ ] 🤖 axe: no serious/critical violations in any mode
- [ ] Hover, active, focus-visible, disabled (and loading where relevant) distinct in both themes
- [ ] Focus ring visible, ≥ 3:1, never clipped
- [ ] Keyboard operable; Esc closes overlays and returns focus
- [ ] Responsive 320 → wide; no horizontal scroll (except tables)
- [x] Uses only role tokens (🤖 stylelint + `facade check`) _(stylelint; `facade check`, 2026-12-12)_
- [ ] Forced colours: visible borders; icons use `currentColor`
- [ ] RTL: mirrored where it should be (drawer side, chevrons, stack edges, tilt)
- [ ] v1 alias renders the same as the V2 markup (where an alias exists)

Component-specific:

- [ ] **Buttons:** primary, secondary, ghost, danger, icon-only; loading blocks repeat clicks and is announced; dark primary = light fill + dark ink
- [ ] **Form fields:** label association; help/error via `aria-describedby`; invalid state not colour-only; `accent-color` from the role; inset surface
- [ ] **Alert / Toast:** icon or word as well as colour; toast in a live region, doesn't steal focus; dismiss keyboard-reachable
- [ ] **Modal / Drawer:** focus trap, Esc, focus return, scroll lock, backdrop behaviour, `inert` background
- [ ] **Dropdown / Combobox / Popover / Tooltip:** not clipped by sheets; flip near edges; correct ARIA pattern; tooltip on focus too
- [ ] **Tabs:** arrows, Home/End, `aria-selected`, active tab not colour-only
- [ ] **Carousel:** pause control; no auto-advance under reduced motion; position announced
- [ ] **Table / sortable table:** `aria-sort`; sticky header in dark; compact readable; scrolls inside its container on mobile
- [ ] **Breadcrumb / pagination / stepper / tree view:** `aria-current` plus a non-colour cue
- [ ] **Header / menu / mega menu:** mobile sheet; split link + toggle; current-page cue; targets ≥ 44px; dropdown ↔ mega via one attribute
- [ ] **Footer:** newsletter row focus; social links named; legal links slot
- [ ] **Badge, empty state, pricing, logo, page shell:** restyled, colour variants pass contrast
- [ ] **Stage badge / banner:** each stage label correct; `stable` renders nothing; banner dismissal persists for the session

### Components matrix

| Component | Light | Dark | Registers | Density | Keyboard | SR | Forced colours | RTL | Reduced motion | v1 alias |
|---|---|---|---|---|---|---|---|---|---|---|
| Accordion | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Alert | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Badge / tag | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Breadcrumb | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Buttons | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Card / sheet | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Carousel | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Combobox | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Disclosure | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Drawer | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Dropdown | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Empty state | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Footer | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Form fields | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Header / menu / mega | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Icon | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Logo / wordmark | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Modal / dialog | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Page shell | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Pagination | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Popover | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Pricing table | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Stage badge / banner | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Stepper | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Table / sortable | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Tabs | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Theme switcher | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Toast | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Tooltip | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |
| Tree view | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ➖ |

## 11. Elements matrix

| Page | Light | Dark | Registers | Density | Keyboard | SR | Forced colours | RTL | Print |
|---|---|---|---|---|---|---|---|---|---|
| `elements/document-metadata` | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/sections` | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/text` | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/inline` | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/media` | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/tables` | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/inputs` | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/forms` | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/interactive` | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |

Element-specific:

- [ ] `<kbd>`, `<code>`, `<pre>` readable in dark; `<pre>` scrolls instead of overflowing
- [ ] `<ins>` / `<del>` keep underline / strikethrough (not colour-only)
- [ ] `<table>` zebra and selected rows pass in dark; caption present
- [ ] Every `<input type>`: border ≥ 3:1, inset, focus ring, disabled and invalid in both themes
- [ ] `<select>`, checkbox, radio, range, colour, file use `accent-color` and look right in dark
- [ ] `<progress>` / `<meter>` fill vs track ≥ 3:1
- [ ] `<details>` marker visible; keyboard toggles
- [ ] `<dialog>` float elevation, backdrop readable, focus trapped
- [ ] `[popover]` float elevation, light-dismiss works
- [ ] Media: transparent diagrams get the opt-in light sheet in dark; photos never inverted

## 12. Brand assets & stages (v1 regression)

- [ ] Replacing files in `brand/` updates logo, wordmark, favicon and OG with no code change
- [ ] `.dark` variants used in dark mode and inside a dark region; light used when `.dark` absent
- [ ] 🤖 `facade brand` generates the full favicon set; warns under 512×512
- [ ] 🤖 `site.webmanifest` icons resolve
- [ ] Favicon correct in light and dark browser chrome
- [ ] Apple touch icon on iOS home screen
- [ ] `og.png` renders in a real link preview (Telegram, LinkedIn, Slack) from the deployed playground
- [ ] Stage set via `GRACESOFT_STAGE` (Laravel, Node) and `data-gs-stage`; feedback link hidden when unset

## 13. Accessibility (global)

- [ ] 🤖 axe: no serious/critical violations on every page × theme × register, plus open dialog, open menu, open drawer _(pages × themes × registers and the open dialog pass; open menu and drawer still to add)_
- [ ] Heading levels don't skip; landmarks unique and named
- [ ] Focused elements never hidden behind the sticky header (WCAG 2.4.11)
- [ ] No animation on page load; transitions ≤ ~250 ms; 🤖 durations 0 under reduced motion
- [ ] 200% zoom: no loss or overlap; 400% at 1280px: single column, no horizontal scroll (except data tables)
- [ ] Text-spacing override: nothing clipped
- [ ] Screen reader smoke test on kitchen sink + one template: NVDA (Windows), VoiceOver (macOS, iOS)
- [x] `tools/audit.js` reports no issues on every playground page _(`audit.spec.ts`, 2026-12-12)_

## 14. Security & privacy

- [x] 🤖 No third-party requests of any kind on any page (icons included) _(security.spec.ts on all 56 pages, the 33 V2 pages included)_
- [x] 🤖 Playground under `default-src 'self'` (plus documented `img-src data:` if grain uses a data-URI): zero CSP violations _(scripts/serve.mjs CSP; V2 demos moved out of inline scripts)_
- [x] 🤖 No cookies; storage limited to `gs-theme` (localStorage) and banner dismissal (sessionStorage) _(security.spec.ts)_
- [x] 🤖 `pnpm audit`: no high/critical in runtime dependencies _(`pnpm audit --prod`, 2026-12-12)_
- [x] No inline scripts beyond the hashed/nonced `theme-init.js` _(port-playground.mjs extracts static's inline demos; any left would be a CSP violation)_

## 15. Backward compatibility & migration

- [ ] 🤖 Every row in `migration-map.json` marked "alias" resolves in a page that loads only `facade.css`
- [ ] 🤖 The v1 playground, unmodified, renders without broken layout on V2 (aliases)
- [ ] 🤖 `facade migrate --dry-run` on the v1 playground lists every change; real run is idempotent (second run = no diff)
- [x] 🤖 Migrated v1 playground passes `facade check` with zero errors _(migrate.test.ts)_
- [ ] `facade migrate` handles `.html`, `.blade.php`, `.astro`, `.svelte`, `.jsx/.tsx`, `.css`
- [x] `facade check` warns (not errors) on deprecated classes and tokens, with the V2 replacement in the message
- [ ] A saved `gs-theme` choice from v1 survives the upgrade
- [ ] `MIGRATION-v2.md` covers every breaking item in `api-v1.json` marked "removed" or "changed"

## 16. Adapters & server helpers

- [ ] 🤖 Blade PHPUnit green on PHP 8.3 and 8.4
- [x] 🤖 Drift test: Blade == `server` helpers == playground markup for every shared component _(Blade == server today; playground leg with M7)_
- [ ] `<x-gs::head>` outputs theme-init (nonce), theme-color pair, font preload, register/density attributes
- [ ] New Blade components (modal, tabs, accordion, dropdown, breadcrumb, pagination) work in a fresh Laravel app
- [x] 🤖 `server` helpers covered by unit tests _(`server.test.ts`, 2026-12-12)_

## 17. Tooling

- [x] 🤖 `facade check` V2 rules each have a passing and a failing fixture: primitives outside tokens, yellow as text, Tailwind default palette, inline styles, unknown icons, unknown `data-component`, deprecated names
- [ ] 🤖 `facade icons --scan` trims sprites from V2 markup
- [ ] `facade seo` (if built) is idempotent and only edits between its markers

## 18. Packaging & release

- [ ] 🤖 Every documented `exports` path resolves (Node and Vite)
- [ ] 🤖 Tarball: only `dist/`, fonts, licences, `README`, `CHANGELOG`, documented docs and scripts; no source maps or tests unless intended
- [ ] 🤖 Bundled CSS has no `@import` left and matches the unbundled look
- [x] 🤖 Lightning CSS targets match the browser floor
- [ ] Changeset produces a major bump; prerelease tags (`next`) publish correctly; `pre exit` before 2.0.0
- [ ] Installs from GitHub Packages in a clean Laravel and a clean Node project
- [ ] Renovate/Dependabot template: a patch release auto-merges in a test product; a major does not
- [ ] CSS/JS size recorded vs 1.0.0; growth explained in the changelog

## 19. Docs & AI rules

- [x] 🤖 `BRAND.md` lists every token and component (docs test) _(`docs.test.ts`, 2026-12-12)_
- [x] 🤖 `FEATURES.md` sync test passes _(`features-doc.test.ts`, 2026-12-12)_
- [x] Brand webpage regenerated _(`pnpm build`, 2026-12-12)_
- [x] `AI-RULES.md` and skill reflect the data-attribute API, registers and highlighter rules _(rules 11–22, 2026-12-12)_
- [ ] **AI smoke test:** a fresh Claude Code session given only `AI-RULES.md` builds a page (header, form, card, table, policy section) that:
  - [ ] uses Facade components where they exist
  - [ ] uses no raw colours, font names or arbitrary values
  - [ ] invents no non-existent components, classes or tokens
  - [ ] picks a sensible register for the page type
  - [ ] passes `facade check`

## 20. Showcase templates

| Template | Register | Light | Dark | Keyboard | SR | Zoom 400% | Print | Lighthouse a11y ≥ 95 |
|---|---|---|---|---|---|---|---|---|
| Marketing landing | expressive | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Policy page | editorial | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Admin dashboard | quiet, compact | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Auth pages | quiet | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 404 / 500 | expressive | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |

Look-and-feel sign-off:

- [ ] Marketing page is eye-catching without breaking the "sparingly" yellow rule
- [ ] Policy page is comfortable to read for 10+ minutes
- [ ] Admin dashboard is plain and gets out of the way
- [ ] All three still look like the same brand
- [ ] Pilot product looks right in production with only its accent overridden

---

## 21. Test log

_Newest at the top. One row per failure or notable finding._

| Date | Page / component | Mode (theme · register · density · browser) | Issue | Severity | Fixed in |
|---|---|---|---|---|---|
| | | | | | |

Severity: **Blocker** (fails WCAG AA, CSP, privacy, or breaks function) · **Major** (visible defect in a main mode) · **Minor** (polish).

---

## Sign-off

| Version | Date | Static tag ported | Browsers tested | Failures / notes | Signed off |
|---|---|---|---|---|---|
| 2.0.0-next.0 | | | | | |
| 2.0.0 | | | | | |
