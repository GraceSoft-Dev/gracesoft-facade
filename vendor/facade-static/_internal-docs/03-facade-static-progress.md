# GraceSoft Facade Static — Progress log

Running log of the paper revamp, one entry per iteration (implement → document → update
checklists → commit and push). Newest at the top.

- **Branch:** `revamp/paper`
- **Roadmap:** `01-facade-static-milestones.md` · **Tests:** `02-facade-static-test-checklist.md`
- **Decisions:** `docs/decisions.md`

## Status at a glance

| Milestone | Status | Notes |
|---|---|---|
| M0 Housekeeping | ☑ | |
| M1 Colour foundation | ☑ | audit: 278 pairs, 0 failing |
| M2 Surfaces, elevation, texture | ☑ | demo: `layout/surfaces.html` |
| M3 Registers and density | ☑ | harness: `layout/registers.html` |
| M4 Typography, prose, legal | ☑ | template: `templates/policy.html` |
| M5 Cascade layers, Tailwind | ☑ | `docs/tailwind.md` |
| M6 Elements pages | ☑ | `styles/elements.css`, `components/button.css` |
| M7 Components | ☑ | 10 files in `styles/components/` |
| M8 Showcase templates | ☑ | real legal copy pending (needs a person) |
| M9 Build and packaging | ☑ | publish + real-product trials need a person |
| M10 Handover | ◐ | docs done (`docs/migration.md`, `docs/handover.md`); rollout and PaperStack EOL need a person |

## Items that need a person

Things an agent can't finish from inside this repo. Each is also left unticked in the milestones.

- **Legal copy.** The policy template uses placeholder copy until the lawyer-reviewed text is ready (M8).
- **Publishing.** Choose the registry and licence (open questions in `docs/decisions.md`), then set `private: false`, `publishConfig` and the `NPM_TOKEN` secret (M9).
- **Real product trials.** Install the package in one Laravel and one Astro product (M9). A scratch Vite app worked.
- **Sample media.** `elements/media.html` points at sample video, audio and PDF files that aren't in the repo.
- **Handover and PaperStack end of life.** Port into GraceSoft Facade, move a product over, set the EOL
  date, turn off Lemon Squeezy sales, announce, `npm deprecate`, archive. Steps in `docs/handover.md` (M10).
- **Decision sign-off.** D7–D11 in `docs/decisions.md` are proposed or awaiting sign-off.
- **Manual accessibility passes.** Forced colours, keyboard-only, screen readers, real devices (test checklist).
- **Push access.** `git push` fails: the remote is `https://gsDavina@github.com/…` and there is no stored
  credential for that account (the `gh` CLI is logged in as a different account that can't see the repo).
  Commits are made locally on `revamp/paper`; run `git push -u origin revamp/paper` once authenticated.

---

## Log

### 2026-12-04 — Feedback: large submenus, responsive tables

- **Large submenus.** The Components mega menu rendered its five columns as one stacked panel about
  1,150px tall, past the bottom of the window. On desktop, mega panels now span the header (capped at
  72rem), lay their columns out with `auto-fill` grid tracks, put descriptions under each link, put the
  featured block beside the columns, and stretch the footer link across the bottom. Each panel scrolls
  inside itself with a cap of the viewport height minus the header. Dropdowns without flyouts scroll the
  same way. Dropdowns with nine or more items split into two CSS columns, so reading order and arrow-key
  order stay the same. The mobile sheet is unchanged.
- **Responsive tables** (Adrian Roselli's pattern): `styles/components/table.css` and
  `scripts/components/responsive-table.js`, demo `components/responsive-table.html`.
  - Opt in with a `[data-table-responsive]` wrapper (a container query, so it reacts to its own width)
    plus `data-component="responsive-table"`.
  - Below 40rem the rows become cards: the row header is the title, and each cell shows its label
    from `data-label` as a floated `::before` with empty alt text. The HTML stays a real table for
    crawlers and reader modes.
  - The script restores ARIA table roles (a `display` change drops table semantics in some
    browsers), fills `data-label` from the column headers, and labels rows added later.
  - Sortable tables keep their header row as sort buttons when stacked. The dashboard invoices
    table uses both components.
- Fixed while testing: sortable-table icons were missing on columns after an initially sorted one, and
  missing entirely before the first sort.
- Smoke 43 pages, 0 issues; contrast 420 pairs, 0 failing; build includes `css/components/table.css` and
  `js/components/responsive-table.js`.

### 2026-12-04 — M10 Handover (docs)

- `docs/migration.md`: for products moving from pre-revamp Facade. Compared against `main`: no utility
  classes or tokens were removed (56 utilities and 138 tokens added). Covers the stylesheet/JS swap,
  `facade-root` meta, cascade layers (unlayered product CSS now wins, so check bare element selectors),
  deprecated `--shadow-s/m/l` → `--elevation-*`, `data-breadcrumb` / `data-pagination` / `data-variant` /
  `data-table-scroll` hooks, and `markCurrentLinks()` now matching the query string.
- `docs/handover.md`: Part 1 is porting into GraceSoft Facade (consume the package rather than copy) with a
  checklist. Part 2 is the PaperStack retirement runbook: seven `@paperstack/*` packages at 1.0.0, Core/Pro
  EULAs, Lemon Squeezy steps that keep downloads working, an `npm view` check before `npm deprecate`
  (never unpublish), archive at EOL, and a draft announcement with placeholders for date and links.
- Milestones: migration guide ticked. Porting and every PaperStack step left unticked with a pointer to
  the runbook, since each needs an account, a date or a public announcement.

### 2026-12-04 — M9 Build and packaging

- `package.json`: `@gracesoft/facade`, `private: true` (open question), ESM, `files: dist`, subpath exports
  `.`/`./js`, `./js/components/*`, `./css`, `./css/core`, `./css/tokens`, `./css/components/*`, `./fonts/*`,
  `./tailwind`. Scripts: `build` (tokens + contrast gate → CSS → JS), `test`, `changeset`, `release`.
- `tools/build-css.mjs` (Lightning CSS): bundles `main.css`, `core.css`, `tokens.css` and each component
  (wrapped in `@layer facade.components`), minifies, targets browsers with `light-dark()` (nothing
  down-levelled), rewrites font URLs, copies woff2 + `OFL.txt`. Lightning CSS drops the leading `@layer`
  order statement. Without it, `facade.print` would come before `facade.utilities` in facade.css, so each
  bundle now restates the order.
- `vite.config.mjs`: library mode, ES only. Entries are `scripts/index.js` (new package entry, no partial
  fetching) and every component module. The registry's lazy `import()`s point at those same files, so
  pages still load only what they use. `site.js` now honours `<meta name="facade-root">`, because the
  bundled module can't infer the site root from its own URL.
- `styles/tokens.css` (new): tokens-only entry; `core.css` now imports it.
- `tools/smoke.mjs` (`npm test`): runs `audit.js`'s checks on static HTML with linkedom, plus local links,
  no inline `style=""`, and that every exported dist path exists. `audit.js` got linkedom fallbacks
  (labels, `type`, caption). The smoke test found one real no-JS gap: the icon-only tooltip demo's button
  only got a name from script, so it now has an `aria-label` fallback. Sample media in `elements/media.html`
  is listed as known placeholders.
- Changesets (`.changeset/`, private packages versioned, access restricted) with a first `minor` changeset
  for the paper revamp. `changeset version` was checked in a scratch copy: 0.0.0 → 0.1.0 with a changelog.
- `.github/workflows/ci.yml` (tokens + contrast, SEO, generated files committed, build, smoke, pack) and
  `release.yml` (Changesets "Version packages" PR; publish no-ops while private). `.github/dependabot.yml`
  for this repo; `docs/product-setup/` has Renovate and Dependabot + auto-merge templates for products.
- End-to-end: `npm pack` → installed into a scratch Vite app → built → ran in the browser. Components
  initialised, the tooltip anchored, fonts bundled by Vite, no console errors.
- Needs a person: registry and licence decisions, then publishing; trials in a real Laravel and Astro
  product; CI has not run on GitHub yet (push access).

### 2026-12-04 — M8 Showcase templates

- New templates (scaffolded with `tools/new-page.mjs`, added to `site.config.mjs`, linked from `templates/index.html`):
  - `templates/landing.html` (expressive): hero with display type, decorative highlighter and a stack of
    sheets; logo row; feature cards; testimonial band; three pricing cards; FAQ accordion; CTA band.
    All copy is sample copy for a fictional product and says so.
  - `templates/dashboard.html` (quiet, compact): sidebar app nav with current item, toolbar, stat cards,
    warning alert, filter form, sortable table with sticky header in a scroll region, pagination,
    invite form, empty state, "New invoice" modal.
  - `templates/sign-in.html`, `templates/sign-up.html` (quiet): one centred sheet, autocomplete tokens,
    password hint, terms consent, "or" divider, single sign-on.
  - `templates/error.html` (500, noindex) and the root `404.html` now share the error-page layout.
- `styles/components/layouts.css` (new): `[data-hero]`, `[data-actions]`, `[data-band]`, `[data-logo-row]`,
  `[data-section-intro]`, `figure[data-testimonial]`, `[data-app-shell]` / `[data-app-nav]` / `[data-app-main]`,
  `[data-toolbar]`, `form[data-filters]`, `[data-auth]`, `[data-divider]`, `[data-error-page]`.
- Fixes found on the way: the card grid used `auto-fill` (empty columns), so it is now `auto-fit`. Footer
  column labels overflowed their 10rem columns in Playfair at h4 size; they are now sans at body size.
  The footer newsletter form overflowed its column by 10px (grid track sized to content), and now uses
  `minmax(0, 1fr)`. The app shell's implicit grid columns grew to their content at 375px.
- Checked: every template in light and dark, at 1280px and 375px; no horizontal page scroll at 320px
  (400% zoom). Smoke audit 42 pages, 0 issues; contrast 420 pairs, 0 failing.
- Needs a person: real GraceSoft legal copy for the policy page; Lighthouse and screen-reader runs;
  the look-and-feel sign-off in the test checklist.

### 2026-12-04 — M7 Components

- Ten new stylesheets in `styles/components/`, each imported into `facade.components` by `core.css`:
  - `accordion.css`: accordion as one raised sheet, chevron triggers, native `details[name]` groups join;
    disclosure as a quiet ink button; toggletip note.
  - `alert.css`: alerts with a thick status rule plus the tone in words; callouts (note, tip); banner; dismiss ×.
  - `card.css`: card on sheet paper, stretched heading link with a whole-card focus ring, bleed media,
    pricing / media / stat / empty variants, badges and tags, skeleton loader.
  - `navigation.css`: breadcrumb (moved out of facade.css; collapsed middle opens a float list) and pagination
    (current page is a raised tile + bold).
  - `tabs.css`: folder tabs. The selected tab joins the panel, has an ink top rule and bold text; vertical
    variant collapses to a row under 40rem.
  - `floating.css`: dropdown menu, combobox listbox, tooltip and popover on the float elevation. Tooltips
    and invoked popovers use CSS anchor positioning with flip fallbacks.
  - `overlay.css`: modal (sticky header/footer, sizes, fullscreen) and drawer (four sides, bottom-sheet handle)
    with rise/slide motion that turns off under reduced motion.
  - `sequence.css`: carousel slides as sheets, dot picker on 24px targets, scroll-snap scroller, stepper with
    numbered / ticked circles and connecting rules.
  - `data.css`: tree view (chevrons, guide lines, selected row tint + ink bar) and sortable table headers.
  - `toast.css`: corner stack of float notes with a status rule; the region never blocks clicks.
- Re-skin: header, menu panels, mobile sheet and skip link use `--elevation-*` and `--color-surface-float`
  (no more `--shadow-*` aliases); the theme switcher is a recessed inset tray.
- Script changes: `tooltip.js` names a CSS anchor per tooltip (CSSOM, CSP-safe) and sets `data-anchored`.
  `site.js` `isCurrentUrl` now compares the query string too. Before this, every `?page=N` link on
  pagination.html was marked `aria-current="page"`.
- Demo markup: `data-breadcrumb` / `data-pagination` hooks on the demos; the second sortable table is
  wrapped in a focusable scroll region; the JS-toggled popover is centred (it has no invoker to anchor to).
- Backlog on `components/index.html` reviewed: ToC, switch and skeleton marked as built; nothing else is
  needed for handover (D11, proposed default, awaiting sign-off).
- Checked in the browser: every component page in dark at 1280px, the main ones in light, and every page
  at 375px for horizontal overflow (fixed: stepper nav, unwrapped table). Smoke audit 38 pages, 0 issues;
  contrast 420 pairs, 0 failing.
- Fixes found while checking: hidden="until-found" accordion panels kept their padding; empty-state logo
  caught by the bleed-image rule; bottom sheet stretched to full height; sort arrows doubled with the
  script's own glyphs; dropdown items centred and wrapping.
- Not covered: keyboard and screen-reader passes, forced colours (code review only), dropdown/combobox
  flipping upward near the viewport bottom.

### 2026-12-04 — M6 Elements pages

- `styles/elements.css` (new, `facade.base`): lead paragraph, blockquote, list variants, `dl` metadata,
  `abbr`, `ins`/`del`/`u` (never colour-only), inline `code`/`samp`, `kbd`, `pre`; zebra, selected and
  sticky-header tables; form grid, `[data-field]` rows, hints, errors and error summary, fieldsets;
  range, colour, file, input group, `output`, `progress`/`meter`, `role=switch`, autofill; `details`,
  `dialog` and `[popover]` as float sheets; forced-colours rules.
- `styles/components/button.css` (new): primary, secondary, tertiary/ghost, danger, link; sm/lg; full width;
  icon-only; pressed, disabled, loading; links with `data-variant`.
- Code syntax palette: `--color-code-*` roles for Prism and highlight.js classes, audited on inset, surface,
  hover and bg in both themes. `[data-diagram]` puts a light sheet behind transparent diagrams.
- `--text-button-*` tokens now generated (the base button referenced them but nothing defined them).
- Contrast audit: 420 pairs, 0 failing (adds code roles, progress/meter/switch fills on the inset track).
- `tools/audit.js` reads its page list from `sitemap.xml` (+ `404.html`): 38 pages, 0 issues.
- Fixes found while checking each page in light and dark at 375/1280px: `samp` inside `pre` had a background,
  inputs page had no section spacing, lone checkbox stacked above its label, disabled checkbox invisible,
  dialogs off-centre from the flow margin, footer `<details>` caught by the details styles.
- Not covered: screen reader, forced colours (code review only), RTL and print per page; dialog focus trap
  and popover light-dismiss are native behaviour, not re-tested by hand.

### 2026-12-04 — M5 Cascade layers and the Tailwind stance

- `styles/core.css` (new): reset, tokens, base, components and print, each imported into a layer:
  `facade.reset, facade.tokens, facade.base, facade.components, facade.utilities, facade.print`. No unlayered
  Facade rules remain. `styles/main.css` = `core.css` + `utilities.css` in `facade.utilities`.
- `styles/tailwind.css` (new, optional): Tailwind v4 bridge. Imports only Tailwind's theme and utilities (no
  Preflight), clears Tailwind's default scales and maps Facade roles, space, type, radii, elevation, containers
  and the tablet/desktop/large tiers in `@theme inline reference`, so utilities compile to `var(--facade-token)`
  and no theme variables are emitted.
- `docs/tailwind.md` (new): which entry to load, layer order, the bridge, and the collision audit. Method: all
  913 Facade utility names fed to a stock Tailwind v4.3.5 build; 30 names exist in both. Decision: keep them as
  Facade-only (never-both rule; Tailwind products load `core.css`).
- Verified: site pages look the same after layering (logo swap, sheet shadows, register headings checked in the
  browser). Tailwind build tested in the scratchpad: no Preflight, no `:root` variables; next to `core.css` list
  bullets survive, `p-xs` beats `.sheet` padding, `tablet:p-l` applies at 1280px.
- README structure updated.

### 2026-12-04 — M4 Typography, prose and legal pages

- `styles/components/prose.css`: `.prose` measure and leading from the register, em-based rhythm, section and
  heading spacing, underlined links in running text (1.4.1), lists and markers, block quotes with an ink rule,
  inline code and `pre` (scrolls), tables, `hr`, footnotes (`[data-footnote-ref]`, `section[data-footnotes]`),
  `.table-scroll` wrapper (focusable), `.tabular` / `data` tabular figures.
- `styles/components/legal.css`: `[data-legal-layout]` (sticky ToC beside one centred sheet from 1024px),
  CSS-counter numbering for h2 / h3 / `ol[data-clauses]` (1.1, then (a), then (i)), hanging clause numbers so
  inline links don't break the layout, `[data-heading-anchor]` (shown on hover/focus, always tabbable),
  `[data-updated]` stamp, `dl[data-definitions]`, ToC with `aria-current` shown by rule + weight + colour.
- `scripts/components/toc.js` (`toc`): highlights the section in view with IntersectionObserver, can build its
  list from headings if the HTML has none. `scripts/components/heading-anchors.js` (`heading-anchors`): adds
  labelled "Link to section" anchors and ids.
- `styles/print.css` (imported with `print` media): forces `color-scheme: light`, white canvas, no shadows,
  grain, tilt, desk or sheet backgrounds; hides header, footer, breadcrumb, ToC, anchors and buttons; prints
  external URLs; keeps headings with their content and table rows whole; repeats table headers.
- Editorial register now also sets `--text-h2-size` / `--text-h3-size`; `tools/tokens.mjs` emits
  `--text-*-size-base` so other registers can restore the generated sizes when nested.
- New Templates section (`templates/index.html`) and `templates/policy.html`: editorial register, sample privacy
  policy (clearly marked as placeholder copy, not GraceSoft's policy), definitions, nested clauses, table,
  block quote, footnote, external link.
- Browser checks: 1440px light and dark, 375px mobile (no horizontal scroll), ToC tracks scrolling, 10 labelled
  heading anchors, print simulated by loading `print.css` as a screen stylesheet from dark mode (prints light).
  Fixed while testing: section spacing too tight vs sub-headings; editorial h2 too large; heavy mobile padding.
- Montserrat's latin subset has tabular figures; Playfair is only used for h1–h3 (≥ 19px), h4–h6 stay sans.

### 2026-12-04 — M3 Registers and density

- `styles/tokens/register.css` (tokens only): default plus `expressive`, `editorial`, `quiet`. Each owns
  `--desk-bg`, `--sheet-shadow/-bg/-border/-grain/-tilt`, `--text-h{1,2,3}-family`, `--text-h1-size/-leading`,
  `--text-body-leading`, `--prose-measure`, `--highlight-decor`, `--mark-background`. Because custom properties
  resolve where they're declared, registers redeclare the consumed tokens, not just their inputs.
  Quiet flattens resting elevation (`--elevation-raised/-stacked` → flat, stack offset 0, neutral surfaces);
  expressive and editorial restore the `-base` values so nesting works both ways.
- `styles/tokens/density.css`: `spacious|comfortable|compact` set `--control-padding-*`, `--control-min-size`
  (always ≥ 24px), `--cell-padding-*`, `--row-padding-block`, `--sheet-padding`, `--stack-gap`. Buttons, fields
  and table cells now read them.
- New roles `--color-bg-quiet` (neutral `black-50` in light, the one deliberate use of the neutral scale) and
  `--color-surface-quiet`; `--color-desk` is now `paper-200` in light. Audit extended: 354 pairs, 0 failing.
- New `--text-display-*` type tokens (40→88px) for the expressive hero; h1–h3 now use `--font-heading`.
- `facade.css`: body paints `--desk-bg`; `[data-register]` containers re-apply body text tokens; `[data-desk]`;
  `[data-highlight]` decorative stroke; `<mark>` with `--mark-background` and `Mark`/`MarkText` in forced
  colours; `.prose` measure; base table styles (density-aware padding, tabular numbers); `.auto-grid[data-min]`.
- `sheet.css`: tilt is opt-in (`data-tilt="left|right"`), only non-zero in expressive; only default/raised sheets
  take `--sheet-bg`/`--sheet-shadow`.
- `scripts/components/attr-switch.js` (registered as `attr-switch`): radios that set an attribute on a target.
- Harness `layout/registers.html`: hero, cards, form, table, long text in all three registers side by side, with
  theme and density switches, plus a nesting section. No component-specific CSS.
- Browser checks (1440px, light and dark, compact): registers clearly distinct; switches apply live; smallest
  compact control 35px. Bugs found and fixed: (1) the expressive marker stroke left dark ink on charcoal in dark
  mode, so dark marks now fill fully; the decorative highlight moves under the text in dark (no yellow behind
  light text); (2) quiet's flat shadows leaked into a nested expressive card; (3) `none` inside a shadow list
  invalidated the whole `box-shadow`, so `--elevation-flat` is now a transparent zero shadow.

### 2026-12-04 — M2 Surfaces, elevation and texture

- `styles/tokens/elevation.css` (new, tokens only): `--elevation-{flat,raised,stacked,float,drawer,inset-1,inset-2}`
  from PaperStack's warm two/three-layer shadows, built on `--color-shadow(-soft)` so they follow the theme;
  `--elevation-surface-*` (dark sheets lighten as they rise); `--elevation-edge` (dark top-edge highlight);
  `--sheet-grain` (0 by default), `--grain-texture` (one SVG noise data URI), `--grain-blend` /
  `--grain-strength` (multiply in light, softer soft-light in dark, honouring `data-theme`); `--sheet-tilt`.
  `--shadow-s/m/l` moved here from `system.css` as deprecated aliases (header and menus still use them).
- `styles/components/sheet.css` (new): `.sheet` with `data-elevation`, `data-padding`, `data-interactive`
  (lift on hover/focus, settle on press, no lift with reduced motion), `data-grain`. Stacked edges are layered
  box-shadows that mirror in RTL. Forced colours: `CanvasText` border, grain hidden. Print: no shadow/grain/tilt.
  Components live in `styles/components/` from now on (M9 exports them as `./css/components/*`).
- Fields use `--color-surface-inset` plus `--elevation-inset-1`.
- `.auto-grid` layout helper in `facade.css` (auto-fit columns, reflows to one column).
- `tools/new-page.mjs`: scaffolds a page from `layout/index.html` for `tools/seo.mjs` to finish.
- Demo: `layout/surfaces.html` (levels, interactive, grain, fields + popover, forced theme regions), added to
  `site.config.mjs` and `layout/index.html`. No inline styles (grain demo uses `data-grain`).
- Checked in the browser, light and dark: levels distinguishable, dark sheets lighten as they rise, grain
  subtle (strength lowered after a first look darkened the sheet), no console errors.
- Not verified in a browser: forced colours (no emulation available here); covered by code review only.

### 2026-12-04 — M1 Colour foundation

- `styles/tokens/color.css`: new `--color-paper-{25…975}` scale (cream → warm charcoal, anchored on
  parchment `#F6F0E1` and charcoal `#221D18`/`#2A241E`/`#332D26`/`#3B342B`) and `--color-stabilo-{300,400}`.
- Surface roles remapped and extended, bottom to top: `desk` → `bg` → `bg-alt` → `surface` →
  `surface-raised` → `surface-float`, plus `surface-inset` (fields) and `surface-hover`. In dark mode each
  step is lighter. `edge-highlight` adds a faint top edge for dark sheets (used in M2).
- Text is warm near-black (`paper-950`) / warm off-white (`paper-150`, `#EDE6D8`). No pure black or white.
- D6: `--color-accent-fill` is purple-300 in dark with `--color-on-accent` purple-950. The old dark-mode
  accent border workaround in `facade.css` and the "known gap" comment are gone.
- Status `--color-on-*` use warm `paper-975` in dark instead of `#000`.
- `--color-highlight` / `--color-on-highlight` added; warm `--color-shadow`, new `--color-shadow-soft`.
- Field borders now clear 3:1 (`paper-500` / `paper-400`), as the test checklist requires.
- `tools/contrast.mjs`: reads `color.css`, resolves `light-dark()`/`var()`, checks 278 role pairs in both
  themes. `--report` writes `docs/contrast-report.md`, `--comments` rewrites the ratio comments.
  `tools/tokens.mjs` runs it with both and exits 1 on a failure (verified by breaking `--color-text`).
- `theme-color` meta and manifest now `#f6f0e1` / `#221d18` (`tools/site.config.mjs`, re-ran `tools/seo.mjs`).
- README updated (no more "no styling yet"; contrast audit documented).
- Checked in the browser: home page in light and dark.

### 2026-12-04 — M0 Housekeeping

- Created branch `revamp/paper`.
- `docs/decisions.md`: decision log D1–D10 and open questions, with the default used until each is answered.
- `_reference/paperstack-harvest.md`: elevation names, density modes, texture, contrast checker,
  icon pipeline and principles, read from the local `gracesoft-paperstack` checkout. Notes only, no code.
- `docs/design-principles.md`: PaperStack's principles rewritten for Facade (purple ink, warm paper,
  highlighter, registers).
- README "no styling yet" wording is updated in M1 once styles land (tracked there).
