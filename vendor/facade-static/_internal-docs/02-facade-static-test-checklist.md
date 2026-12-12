# GraceSoft Facade Static — Test Checklist

Test notes for the paper revamp of **gracesoft-facade-static**. Use it alongside
`facade-static-milestones.md`. A milestone is only done when its section here passes.

- **Status key:** ☐ not tested · ✅ pass · ❌ fail (log it under "Test log") · ➖ not applicable
- **Dev server:** `node tools/serve.mjs` → http://localhost:5173 (ES modules and partials need `http://`)

---

## 1. Test environment

### Browsers (current stable plus one version back)

| Browser | Desktop | Mobile |
|---|---|---|
| Chrome / Edge | ☐ Windows (Legion) | ☐ Android (emulator OK) |
| Firefox | ☐ Windows | ➖ |
| Safari | ☐ macOS (MacBook Air) | ☐ iOS (device or simulator) |

Minimum feature floor: `light-dark()`, `@container`, `@layer`, `:has()`, `color-mix()`, native `<dialog>` and `popover`.

### Viewports

☐ 320 · ☐ 375 · ☐ 640 (tablet tier) · ☐ 1024 (desktop tier) · ☐ 1440 (large tier) · ☐ 1920+

### Modes to cycle on every page

| Axis | Values |
|---|---|
| Theme | light · dark · OS default (`color-scheme: light dark`) |
| Register | expressive · editorial · quiet |
| Density | spacious · comfortable · compact |
| Accessibility | reduced motion · forced colours / Windows High Contrast · 200% zoom · 400% zoom (reflow) · text spacing override |
| Direction | LTR · RTL (`dir="rtl"`) |
| Output | screen · print preview |

### Tools

- [ ] `tools/audit.js` (a11y/SEO smoke test): `const { audit } = await import("/tools/audit.js"); console.table(await audit());`
- [x] Contrast audit (added in M1): zero failures
- [ ] axe DevTools on every page
- [ ] Screen readers: VoiceOver (macOS and iOS), NVDA (Windows)
- [ ] Lighthouse (performance and best practices)
- [ ] Browser DevTools: emulate `prefers-color-scheme`, `prefers-reduced-motion`, `forced-colors`, print media

---

## 2. Global gates (every page, every milestone)

### Contrast (WCAG 2.2 AA), both themes, every surface

- [x] Body, muted and link text: ≥ 4.5:1 on bg, bg-alt, surface, surface-hover
- [x] Large text and disabled text: ≥ 3:1
- [x] Text on fills (`--color-on-*` on `*-fill`): ≥ 4.5:1
- [x] Fills, field borders, status borders, focus ring vs neighbouring surface: ≥ 3:1
- [x] `<mark>` text on highlight: ≥ 4.5:1 in both themes
- [x] Placeholder text meets its target
- [x] **No component uses a primitive colour token directly** (grep for `--color-(purple|black|paper|red|amber|green|blue)-` outside `color.css`)

### Dark mode (D5, D6)

- [x] Background is warm charcoal, not pure black
- [x] Text is warm off-white, not pure white
- [x] Primary buttons use the light purple fill with dark ink text
- [ ] Every element with a low-contrast dark variant has been given its own dark value
- [x] Elevation is still readable without shadows (surfaces lighten as they rise)
- [x] Grain uses the dark blend mode and doesn't muddy text
- [ ] Logos swap correctly (`data-theme-logo`)
- [ ] Scrollbars, native controls, `::selection` and form autofill follow the theme
- [ ] Code blocks use the dark syntax palette
- [ ] Charts or diagrams stay readable (opt-in light sheet behind transparent images)
- [x] `theme-color` meta matches each scheme
- [ ] Forcing `data-theme` on one section works inside a page of the other theme
- [ ] Theme choice persists across page loads with no flash of the wrong theme

### Highlighter use (D3)

- [x] Yellow never appears as text colour
- [ ] In editorial and quiet registers, yellow appears only on `<mark>`
- [ ] In the expressive register, decorative yellow appears at most once or twice per screen
- [x] `<mark>` shows as `Mark`/`MarkText` in forced colours

### Keyboard and focus

- [ ] Every interactive element is reachable by Tab, in a logical order
- [ ] Focus ring visible on every element, in both themes, never clipped (look for `overflow: hidden`)
- [ ] Skip link appears on focus and works
- [ ] No keyboard traps; Escape closes overlays and returns focus to the trigger
- [ ] Focused elements are never hidden behind the sticky header (WCAG 2.4.11)

### Screen reader

- [ ] Landmarks are unique and named
- [ ] Heading levels don't skip
- [ ] Controls have accessible names, and states are announced (`aria-expanded`, `aria-selected`, `aria-current`)
- [x] Decorative paper effects (stack edges, grain, tape) are invisible to assistive tech

### Motion

- [ ] No animation on page load
- [ ] Transitions ≤ ~250 ms and only on user action
- [ ] With reduced motion, all durations are 0 and state changes are still visible

### Forced colours

- [ ] Sheets, cards, buttons and fields keep visible borders when backgrounds and shadows are removed
- [ ] Icons use `currentColor` and stay visible

### Zoom, reflow, text spacing

- [ ] 200% zoom: no lost content or overlap
- [ ] 400% zoom at 1280px wide: single column, no horizontal scroll (except data tables)
- [ ] Text spacing override (line-height 1.5, paragraph spacing 2×, letter-spacing 0.12em, word-spacing 0.16em): nothing clipped

### RTL

- [ ] Logical spacing utilities flip correctly
- [ ] Stack edges, tilt and drawer side mirror where they should
- [ ] Chevrons and arrows point the right way

### Print

- [x] Always prints in the light theme
- [x] No shadows, grain or desk background
- [x] Navigation, header controls and footer chrome hidden
- [x] External link URLs shown
- [ ] Headings never stranded at the bottom of a page; tables don't break badly

### Performance and security

- [ ] Only the font subsets a page needs are downloaded (check the Network tab)
- [ ] `font-display: swap` works with no invisible text
- [x] Texture is a single data-URI or file, not per-element filters that slow scrolling
- [ ] Pages run under a strict CSP (no inline styles or scripts needed; record any exceptions)
- [ ] No third-party requests (privacy-first)

---

## 3. Milestone checks

### M1 — Colour foundation

- [x] Contrast audit runs from `tools/tokens.mjs` and fails the build on a failure (test by breaking one role on purpose)
- [x] Audit covers both themes and every surface role
- [x] Ratio comments in `color.css` match the audit output
- [x] Old `--color-black-*` surface uses removed or deliberately kept
- [x] `--color-highlight` / `--color-on-highlight` exist and pass

### M2 — Surfaces, elevation, texture

- [x] Each elevation level is distinguishable from the next, in light and dark
- [x] `.sheet[data-interactive]` lift works and is disabled under reduced motion
- [x] Stacked edges don't cover content or capture clicks
- [x] Grain is off by default
- [x] Popovers and focus rings inside a sheet are not clipped
- [x] Old `--shadow-s/m/l` aliases still resolve

### M3 — Registers and density

- [x] Harness page: the three registers are clearly different with no component-specific CSS
- [x] Nesting: an expressive card inside a quiet page renders expressive; a quiet table inside an expressive page renders quiet
- [x] Compact density: controls still meet the 24px minimum target (44px on touch for primary actions)
- [x] Changing register or density at runtime updates without reload

### M4 — Typography, prose, legal

- [x] Body text stays within `--measure` in the editorial register
- [x] Clause numbering is correct and survives nesting
- [x] Heading anchor links are keyboard-accessible and have labels
- [x] Sticky ToC highlights the current section and is usable by keyboard
- [ ] Print preview of a full policy page passes the print gates
- [x] Tabular numbers line up in tables and stats

### M5 — Cascade layers and Tailwind

- [x] All Facade CSS is inside `facade.*` layers (no unlayered rules left)
- [x] With a Tailwind v4 page loaded alongside: no double reset, and utilities override components as expected
- [x] Colliding class names are documented or renamed

### M9 — Build and packaging

- [ ] `npm pack` contents: only dist, fonts, licences, README, CHANGELOG
- [ ] Every subpath export resolves in Node and in Vite
- [ ] Bundled CSS has no `@import` left and matches the unbundled look
- [ ] JS component chunks load lazily (check the Network tab)
- [ ] Clean install in a Laravel + Vite project works
- [ ] Clean install in an Astro or Node project works
- [ ] A patch release is picked up by Dependabot/Renovate and auto-merged in the test product
- [ ] Changeset produces the correct semver bump and changelog entry

---

## 4. Elements matrix

Mark each cell ✅ / ❌ / ➖. "Registers" means checked in all three.

| Page | Light | Dark | Registers | Density | Keyboard | SR | Forced colours | RTL | Print |
|---|---|---|---|---|---|---|---|---|---|
| `elements/document-metadata.html` | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/sections.html` | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/text.html` | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/inline.html` | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/media.html` | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/tables.html` | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/inputs.html` | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/forms.html` | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| `elements/interactive.html` | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |

Element-specific checks:

- [x] `<mark>`: highlighter in both themes, dark ink text
- [x] `<kbd>`, `<code>`, `<pre>`: readable in dark; `<pre>` scrolls rather than overflowing
- [x] `<ins>` / `<del>`: not colour-only (underline / strikethrough kept)
- [x] `<table>`: zebra and selected rows pass contrast in dark; caption present
- [x] Every `<input type>`: visible border ≥ 3:1, inset surface, focus ring, disabled and invalid states in both themes
- [x] `<select>`, checkbox, radio, range, colour, file: use `accent-color` and look right in dark
- [x] `<progress>` / `<meter>`: fill vs track ≥ 3:1 in both themes
- [x] `<details>` / `<summary>`: marker visible, keyboard toggles
- [ ] `<dialog>`: float elevation, backdrop readable, focus trapped, Escape closes _(styling ✅ 2026-12-04; focus trap and Escape are native `showModal()` behaviour, still to confirm by hand)_
- [ ] `[popover]`: float elevation, light-dismiss works _(styling ✅; light-dismiss is native, still to confirm by hand)_

---

## 5. Components matrix

| Component | Light | Dark | Registers | Density | Keyboard | SR | Forced colours | RTL | Reduced motion |
|---|---|---|---|---|---|---|---|---|---|
| Accordion | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Alert | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Breadcrumb | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Buttons (all variants) | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Card | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Carousel | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Combobox | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Disclosure | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Drawer | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Dropdown | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Footer | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Header / menu / mega menu | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Modal | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Pagination | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Popover | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Responsive table | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Sortable table | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Stepper | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Tabs | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Theme switcher | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Toast | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Tooltip | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Tree view | ✅ | ✅ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |

Component-specific checks:

- [x] **Buttons:** primary, secondary, ghost, destructive, icon-only; hover, active, focus, disabled, loading, in both themes. Dark primary = light fill + dark ink.
- [x] **Alert / Toast:** each status has an icon or word as well as colour; toasts announced via a live region; dismiss is keyboard-reachable
- [ ] **Modal / Drawer:** focus trap, Escape, focus return, scroll lock, backdrop click behaviour, `inert` on the background _(styling ✅ 2026-12-04; behaviour is native `showModal()` + modal.js, still to confirm by hand)_
- [ ] **Dropdown / Combobox / Popover / Tooltip:** not clipped by parent sheets; flip near viewport edges; correct ARIA pattern; tooltip appears on focus too _(✅ no clipping (no overflow: hidden on sheets); tooltip and popover anchored with `position-try-fallbacks: flip-block, flip-inline`; tooltip shows on focus. Dropdown and combobox don't flip yet: they always open downward)_
- [ ] **Tabs:** arrow keys, Home/End, `aria-selected`, visible active tab not shown by colour alone _(✅ active tab: joins the panel, ink top rule, bold. Keys are tabs.js, not re-tested by hand)_
- [ ] **Carousel:** pause control, no auto-advance under reduced motion, slide position announced
- [ ] **Sortable table:** sort state in `aria-sort`, compact density readable, sticky header in dark _(✅ `aria-sort` + arrow glyph + tinted header; compact and sticky not checked together)_
- [x] **Tree view / Stepper / Pagination / Breadcrumb:** current item marked with `aria-current` plus a non-colour cue
- [ ] **Header / menu:** mobile sheet, mega menu, current page underline, touch targets ≥ 44px _(✅ 2026-12-04: large mega panels lay out in columns across the header and scroll inside themselves; checked at 1440×900 and 1210×520. Long dropdowns split into two columns. Screen reader pass still to do)_
- [ ] **Responsive table:** stacks below 40rem of container width; labels from `data-label`; table roles kept; header announced once; sortable header row usable when stacked _(✅ layout at 375 and 1280, roles and labels checked in the DOM, sorting while stacked. VoiceOver/NVDA pass still to do)_
- [ ] **Theme switcher:** light / dark / system all work, persist, and don't flash

---

## 6. Showcase templates (M8)

| Template | Register | Light | Dark | Keyboard | SR | Zoom 400% | Print | Lighthouse ≥ 95 a11y |
|---|---|---|---|---|---|---|---|---|
| Marketing landing | expressive | ✅ | ✅ | ☐ | ☐ | ✅ | ☐ | ☐ |
| Policy page | editorial | ✅ | ✅ | ✅ | ☐ | ✅ | ✅ | ☐ |
| Admin dashboard | quiet, compact | ✅ | ✅ | ☐ | ☐ | ✅ | ☐ | ☐ |
| Auth pages | quiet | ✅ | ✅ | ☐ | ☐ | ✅ | ☐ | ☐ |
| 404 / 500 | default | ✅ | ✅ | ☐ | ☐ | ✅ | ☐ | ☐ |

Zoom 400% = no horizontal page scroll at 320px CSS width (checked 2026-12-04; wide tables scroll inside their own region). Policy keyboard/print were checked in M4.

Look-and-feel sign-off (subjective, but record it):

- [ ] Marketing page is eye-catching without breaking the "sparingly" yellow rule
- [ ] Policy page is comfortable to read for 10+ minutes
- [ ] Admin dashboard feels plain and gets out of the way
- [ ] All three still look like the same brand

---

## 7. Test log

_Newest at the top. One row per failure or notable finding._

| Date | Page / component | Mode (theme · register · density · browser) | Issue | Severity | Fixed in |
|---|---|---|---|---|---|
| 2026-12-04 | Header / Components mega menu | dark · desktop 1440×900 · Chromium | Columns stacked into one 1,150px panel that ran off the screen | Major | Large panels CSS in `styles/facade.css` |
| 2026-12-04 | Sortable table (dashboard) | any | Columns after an initially sorted one had no ↕ icon; unsorted tables showed no icons until first sort | Minor | `scripts/components/sortable-table.js` |
| 2026-12-04 | Responsive table | 375px | Grid cells stretched badges and would split mixed inline content | Minor | Floated labels in `styles/components/table.css` |

Severity: **Blocker** (fails WCAG AA or breaks function) · **Major** (visible defect in a main mode) · **Minor** (polish).
