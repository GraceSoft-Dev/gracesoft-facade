# GraceSoft Brand & Design Guideline

> The single source of truth for how GraceSoft products look, read and behave.
> Implemented by **GraceSoft Facade** (`@gracesoft-dev/facade`). The brand webpage is generated from this file.
> Version 2.0 · Owner: Davina Leong · Last updated: 12 Dec 2026

## Contents

1. [Brand](#1-brand)
2. [Logo and wordmark](#2-logo-and-wordmark)
3. [Colour](#3-colour)
4. [Typography](#4-typography)
5. [Spacing, shape and motion](#5-spacing-shape-and-motion)
6. [Light, dark and system themes](#6-light-dark-and-system-themes)
7. [Product stages](#7-product-stages)
8. [Components](#8-components)
9. [Accessibility](#9-accessibility)
10. [Privacy and security](#10-privacy-and-security)
11. [Do and don't](#11-do-and-dont)
12. [Revision](#12-revision)

---

## 1. Brand

GraceSoft makes software with grace: calm, considerate tools that are **privacy-first and security-first**. The look is **paper and ink**: sheets of warm cream paper on a desk, deep purple as the only ink colour, and a yellow highlighter used like a real one, for the one thing that matters. Dark mode is the same desk at night: warm charcoal, never pure black.

### Voice

- **Clear.** Plain words, short sentences. Say what happens: "Delete project", not "Proceed".
- **Calm.** No hype, no exclamation marks in UI, no false urgency.
- **Honest.** State limits and trade-offs. Never dark patterns.
- **Warm.** Write to a person. "You" and "we", not "the user".

### Writing rules

- Sentence case for headings, buttons and labels ("Save settings", not "Save Settings").
- British English in brand material (colour, organisation); products may follow their market.
- Buttons are verbs that name the outcome ("Start free trial", "Send feedback").
- Errors say what went wrong **and** how to fix it ("Enter a valid email address, like name@example.com.").
- Dates and IDs in technical contexts use ISO 8601 and the monospace face (`2026-10-19`, `ws_8f3a2c`).

---

## 2. Logo and wordmark

The company wordmark and the product logo are each supplied in three colourways: **Brand colours**, **Black** and **White**.

### Wordmark

The company name in full caps, **Montserrat italic**: "GRACE" at weight 800, "SOFT" at weight 600. On a new line beneath, the full product name is spread out (letter-spaced) to the width of the company name, never wider. Example: GraceSoft Sentinel.

### Logo

The logo and favicon take the **first two capital letters of the product name** (GraceSoft Sentinel → **ST**), in the same colour pattern as the company logo.

### Files

Every product keeps its marks in a `brand/` folder. Facade refers to them **by filename only**:

| File                | Use                                                           |
| ------------------- | ------------------------------------------------------------- |
| `logo.svg`          | Initials logo, brand colours (light theme)                    |
| `logo.dark.svg`     | Initials logo for dark theme (the white colourway). Optional. |
| `logo-s.png`        | Initials on a square canvas, ≥ 512×512. Source of every icon. |
| `wordmark.svg`      | Wordmark, brand colours (light theme)                         |
| `wordmark.dark.svg` | Wordmark for dark theme (the white colourway). Optional.      |
| `og.png`            | Open Graph image, 1200×630                                    |

Favicons are always generated from `logo-s.png` (`facade brand`); the Open Graph image is always `og.png`. Show marks with `gs-logo` (`gs-logo--wordmark` for the wordmark); `gs-logo-swap` pairs the light and dark files when rendered on the server.

### Usage

- **Clear space:** at least the height of the "G" around the wordmark; half the logo height around the logo.
- **Minimum size:** wordmark 96px wide on screen; logo 24px.
- **Colourways:** brand colours on paper or white; white colourway on warm charcoal (Paper 850 to 975) or Purple 600 and darker; black colourway for single-colour print.
- Don't recolour, outline, stretch, rotate, add shadows or effects, or place the brand-colour version on purple or busy imagery.

---

## 3. Colour

Three things make the look: **paper** (surfaces), **purple** (the ink: actions, links, focus) and the **highlighter** (one mark that matters). Dark mode gives the same swatches different roles; it is not a second palette. Status scales (green, amber, red, blue) exist only for status.

### Paper (surfaces and text)

| Token                  | Hex       | Where it is used                                   |
| ---------------------- | --------- | -------------------------------------------------- |
| `--gs-color-paper-25`  | `#fffdf9` | Light: floating sheets (menus, dialogs)            |
| `--gs-color-paper-50`  | `#fdfbf6` | Light: sheets and cards; text on purple            |
| `--gs-color-paper-100` | `#f6f0e1` | Light: the page                                    |
| `--gs-color-paper-150` | `#ede6d8` | Light: alternate band. Dark: text                  |
| `--gs-color-paper-200` | `#e8dcc0` | Light: the desk, hover, hairlines                  |
| `--gs-color-paper-300` | `#d6c39c` | Dark: muted text                                   |
| `--gs-color-paper-400` | `#b59f78` | Dark: field borders                                |
| `--gs-color-paper-500` | `#8a785a` | Light: field borders, disabled text                |
| `--gs-color-paper-600` | `#6b5d48` | Light: strong borders                              |
| `--gs-color-paper-700` | `#4e4436` | Light: muted text                                  |
| `--gs-color-paper-750` | `#413930` | Dark: hover, hairlines                             |
| `--gs-color-paper-800` | `#3b342b` | Dark: floating sheets                              |
| `--gs-color-paper-850` | `#332d26` | Dark: raised sheets                                |
| `--gs-color-paper-900` | `#2a241e` | Dark: surfaces, alternate band                     |
| `--gs-color-paper-950` | `#221d18` | Dark: the page. Light: text. Both: text on a mark  |
| `--gs-color-paper-975` | `#1a1612` | Dark: the desk, inset fields, text on status fills |

### Highlighter

| Token                    | Hex       | Theme |
| ------------------------ | --------- | ----- |
| `--gs-color-stabilo-400` | `#f9f44d` | Light |
| `--gs-color-stabilo-300` | `#ffe45e` | Dark  |

Yellow is a **background only**, through `--gs-color-highlight` with `--gs-color-on-highlight` on top. Yellow text is unreadable on paper, so it is never used, and `facade check` reports it.

- `<mark>` highlights a phrase the reader must not miss ("We never sell your personal data."). It works in every register.
- `data-highlight` is decoration: a stroke behind a word in a headline. It shows in the expressive register only, and at most twice on a screen.

### Purple (the ink)

| Token             | Hex       |
| ----------------- | --------- |
| `--gs-purple-50`  | `#f2f1fb` |
| `--gs-purple-100` | `#e4e2f7` |
| `--gs-purple-200` | `#c9c5ef` |
| `--gs-purple-300` | `#a79fe4` |
| `--gs-purple-400` | `#7c71d6` |
| `--gs-purple-500` | `#5a4cc7` |
| `--gs-purple-600` | `#372aac` |
| `--gs-purple-700` | `#2e2392` |
| `--gs-purple-800` | `#251c78` |
| `--gs-purple-900` | `#1c155e` |
| `--gs-purple-950` | `#120e3f` |

### Black (neutral greys)

For single-colour print and the near-white page of the quiet register. Text and surfaces use paper.

| Token            | Hex       |
| ---------------- | --------- |
| `--gs-white`     | `#ffffff` |
| `--gs-black-50`  | `#f5f5f5` |
| `--gs-black-100` | `#e5e5e5` |
| `--gs-black-200` | `#cccccc` |
| `--gs-black-300` | `#b3b3b3` |
| `--gs-black-400` | `#999999` |
| `--gs-black-500` | `#808080` |
| `--gs-black-600` | `#666666` |
| `--gs-black-700` | `#4d4d4d` |
| `--gs-black-800` | `#333333` |
| `--gs-black-900` | `#1a1a1a` |
| `--gs-black-950` | `#000000` |

### Status scales

Each has steps 50 to 950; the full list is in [TOKENS.md](TOKENS.md). Use the roles below, not the steps.

| Scale | Subtle (light)        | Text (light)           | Text (dark)            |
| ----- | --------------------- | ---------------------- | ---------------------- |
| Green | `--gs-color-green-50` | `--gs-color-green-800` | `--gs-color-green-300` |
| Amber | `--gs-color-amber-50` | `--gs-color-amber-800` | `--gs-color-amber-300` |
| Red   | `--gs-color-red-50`   | `--gs-color-red-700`   | `--gs-color-red-300`   |
| Blue  | `--gs-color-blue-50`  | `--gs-color-blue-700`  | `--gs-color-blue-300`  |

### Role tokens

**Always use roles in product code.** They switch between light and dark by themselves. Palette tokens exist to build roles.

| Role                    | Token                       | Light       | Dark        |
| ----------------------- | --------------------------- | ----------- | ----------- |
| Page                    | `--gs-color-bg`             | Paper 100   | Paper 950   |
| Alternate band          | `--gs-color-bg-alt`         | Paper 150   | Paper 900   |
| Desk (expressive page)  | `--gs-color-desk`           | Paper 200   | Paper 975   |
| Page, quiet register    | `--gs-color-bg-quiet`       | Black 50    | Paper 950   |
| Sheet                   | `--gs-color-surface`        | Paper 50    | Paper 900   |
| Raised sheet            | `--gs-color-surface-raised` | Paper 50    | Paper 850   |
| Floating sheet          | `--gs-color-surface-float`  | Paper 25    | Paper 800   |
| Inset (fields)          | `--gs-color-surface-inset`  | Paper 100   | Paper 975   |
| Hover                   | `--gs-color-surface-hover`  | Paper 200   | Paper 750   |
| Hairline (decorative)   | `--gs-color-border`         | Paper 200   | Paper 750   |
| Strong line             | `--gs-color-border-strong`  | Paper 600   | Paper 300   |
| Field border (≥ 3:1)    | `--gs-color-border-field`   | Paper 500   | Paper 400   |
| Text                    | `--gs-color-text`           | Paper 950   | Paper 150   |
| Muted text              | `--gs-color-text-muted`     | Paper 700   | Paper 300   |
| Disabled text           | `--gs-color-text-disabled`  | Paper 500   | Paper 400   |
| Links, accent text      | `--gs-color-accent`         | Purple 600  | Purple 300  |
| Main button             | `--gs-color-accent-fill`    | Purple 600  | Purple 300  |
| Text on the main button | `--gs-color-on-accent`      | Paper 50    | Purple 950  |
| Accent tint             | `--gs-color-accent-subtle`  | Purple 50   | Purple 950  |
| Focus ring              | `--gs-color-focus-ring`     | Purple 600  | Purple 300  |
| Highlighter             | `--gs-color-highlight`      | Stabilo 400 | Stabilo 300 |

In dark mode the main button is **light purple with dark ink**, not deep purple: it has to lift off charcoal.

Each status (`success`, `warning`, `error`, `info`) has five roles:

| Purpose           | Example (`success`)         |
| ----------------- | --------------------------- |
| Text, icon        | `--gs-color-success`        |
| Tinted background | `--gs-color-success-subtle` |
| Border            | `--gs-color-success-border` |
| Solid fill        | `--gs-color-success-fill`   |
| Text on the fill  | `--gs-color-on-success`     |

The 1.x names (`--gs-bg`, `--gs-text`, `--gs-danger`, …) and Tailwind names (`bg-bg`, `text-fg`, `bg-surface`) still work and point at these roles. `error` is the 2.x word for `danger`.

### Product accent

A product may change its ink, and only its ink. Re-point the eight accent steps; buttons, links, hover, tints and focus follow in both themes:

```css
:root {
  --gs-color-accent-50: #f0fdfa; /* tint, light */
  --gs-color-accent-100: #ccfbf1; /* selected text, light */
  --gs-color-accent-200: #99f6e4; /* hover, dark */
  --gs-color-accent-300: #5eead4; /* text and buttons, dark: ≥ 4.5:1 on Paper 750 */
  --gs-color-accent-600: #115e59; /* text and buttons, light: ≥ 4.5:1 on Paper 200 */
  --gs-color-accent-700: #134e4a; /* hover, light */
  --gs-color-accent-800: #134e4a; /* selected text, dark */
  --gs-color-accent-950: #042f2e; /* label on the dark button */
}
```

The 1.x pair (`--gs-accent`, `--gs-accent-contrast`) still recolours fills, but hover, link, tint and focus colours no longer follow it. Use the steps. Fonts, radii, paper and the highlighter are shared by every product.

### Contrast

Every text and background role pair passes **WCAG AA** in both themes: 4.5:1 for text, 3:1 for large text, field borders, disabled text and focus rings. Every build checks it.

---

## 4. Typography

| Role        | Font                 | Token               | Tailwind       | Use                                        |
| ----------- | -------------------- | ------------------- | -------------- | ------------------------------------------ |
| UI          | **Montserrat**       | `--gs-font-sans`    | `font-sans`    | Body, UI, navigation (default)             |
| Brand voice | **Playfair Display** | `--gs-font-display` | `font-display` | Headings, hero copy, quotes (`gs-display`) |
| Technical   | **Source Code Pro**  | `--gs-font-mono`    | `font-mono`    | Metadata, labels, code, IDs (`gs-meta`)    |

All three are self-hosted variable fonts (SIL OFL 1.1), subset to Latin + Latin Extended, with metric-matched fallbacks. Fonts never load from a third party.

### Scale

Sizes are fluid: they grow with the window between 320px and 1440px, and still follow the reader's own font size. Plain elements get them without a class.

| Element   | Token                   | Size              | Face                                   |
| --------- | ----------------------- | ----------------- | -------------------------------------- |
| `h1`      | `--gs-text-h1-size`     | 2.125rem to 4rem  | Playfair Display (Montserrat in quiet) |
| `h2`      | `--gs-text-h2-size`     | fluid             | Playfair Display (Montserrat in quiet) |
| `h3`      | `--gs-text-h3-size`     | fluid             | Playfair Display (Montserrat in quiet) |
| `h4`–`h6` | `--gs-text-h4-size` …   | fluid             | Montserrat                             |
| Body      | `--gs-text-body-size`   | 1rem to 1.125rem  | Montserrat                             |
| Button    | `--gs-text-button-size` | 0.9375rem to 1rem | Montserrat                             |
| Small     | `--gs-text-small-size`  | 85%, min 0.75rem  | Montserrat                             |
| Code      | `--gs-text-code-size`   | 0.9em             | Source Code Pro                        |

For other sizes use the steps `--gs-step--2` to `--gs-step-5`. The 1.x sizes (`--gs-text-xs` to `--gs-text-6xl`, Tailwind `text-xs` to `text-6xl`) map to the nearest step.

Weights: `--gs-font-weight-light` 300, `--gs-font-weight-regular` 400, `--gs-font-weight-medium` 500, `--gs-font-weight-semibold` 600, `--gs-font-weight-bold` 700, `--gs-font-weight-extrabold` 800.
Line heights: `--gs-leading-tight` 1.15, `--gs-leading-snug` 1.3, `--gs-leading-normal` 1.55, `--gs-leading-relaxed` 1.7.
Letter spacing: `--gs-tracking-tight` −0.02em (display), `--gs-tracking-normal`, `--gs-tracking-wide` 0.04em, `--gs-tracking-wider` 0.08em (uppercase labels).

**Reading.** Wrap long text in `prose`: it sets the rhythm, underlines links and keeps lines at a comfortable length (`--gs-prose-measure`, set by the register). Figures in tables, prices and stats are tabular, so they line up.

Rules: one display headline per view; body copy at body size or larger; never set body text in Playfair Display or Source Code Pro.

---

## 5. Spacing, shape and motion

**Spacing** is fluid and named by size: `--gs-space-3xs`, `--gs-space-2xs`, `--gs-space-xs`, `--gs-space-s`, `--gs-space-m`, `--gs-space-l`, `--gs-space-xl`, `--gs-space-2xl`, `--gs-space-3xl`. Pairs such as `--gs-space-s-m` grow faster, for gaps that should open up on wide screens. The 1.x 4px grid (`--gs-space-1` to `--gs-space-24`, Tailwind `p-4`) still works.

**Containers:** `--gs-container-s` 40rem, `--gs-container-m` 48rem, `--gs-container-l` 64rem, `--gs-container-xl` 80rem, `--gs-container-2xl` 90rem, with a fluid gutter. (`gs-container` is the 1.x class.)

**Radii:** `--gs-radius-s` (tags, checkboxes), `--gs-radius-m` (buttons, fields, cards), `--gs-radius-l` (large panels), `--gs-radius-full` (pills).

### Sheets and elevation

Everything that holds content is a **sheet** of paper on the desk: `class="sheet"`. Cards, dialogs and menus are sheets already. Height says how close something is to the reader, so use the lowest level that works:

| `data-elevation` | Use                                              |
| ---------------- | ------------------------------------------------ |
| `flat`           | Grouping without lift                            |
| `raised`         | Cards and panels (the default)                   |
| `stacked`        | One featured sheet: two more peek out behind it  |
| `float`          | Above the page: menus, popovers, dialogs, toasts |
| `inset`          | Pressed into the sheet: fields, wells            |

In dark mode sheets get **lighter** as they rise, because shadows don't show on charcoal. Add `data-interactive` to a sheet that is a link: it lifts on hover and settles when pressed. `data-grain` adds paper grain and `data-tilt="left"` or `"right"` a slight tilt; both are decoration, off by default, and tilt only shows in the expressive register. Never clip a sheet with `overflow: hidden`: it cuts off focus rings and menus.

### Registers

One component set, three voices. Set it once on `<html data-register="…">`, or on a container that speaks differently from its page:

| Register     | For                         | Looks like                                                                                      |
| ------------ | --------------------------- | ----------------------------------------------------------------------------------------------- |
| `expressive` | Marketing                   | Warm desk, stacked sheets, grain, slight tilt, large Playfair headlines, decorative highlighter |
| `editorial`  | Legal pages, docs, articles | One centred sheet, relaxed lines, Playfair headings, highlighter on `<mark>` only               |
| `quiet`      | Admin, dashboards           | Near-neutral flat page, lines instead of shadows, Montserrat headings, wider text               |

Leave it out and you get the default: raised sheets on a paper page. The register changes looks only; markup and components stay the same.

### Density

`data-density` sets the room around controls, table cells and sheets, in `gs-*` components too: `spacious`, `comfortable` (default) or `compact` (tables and admin screens). Controls never drop below a 24px target, and main actions on touch screens keep 44px.

**Borders and focus:** hairlines are 1px. Focus rings are `--gs-focus-ring-width` wide with a `--gs-focus-ring-offset` gap, in `--gs-color-focus-ring`. Never remove one.

**Layers:** `--gs-z-base`, `--gs-z-dropdown`, `--gs-z-sticky` (header), `--gs-z-banner`, `--gs-z-overlay`, `--gs-z-modal`, `--gs-z-toast`.

**Motion:** quick and functional. `--gs-duration-fast` 120ms (hover, press), `--gs-duration-base` 200ms (enter), `--gs-duration-slow` 320ms. Nothing moves on page load. Under `prefers-reduced-motion`, durations drop to 0.

**Print:** pages print on white with dark ink, whatever the theme. Navigation, shadows and grain are dropped, and link addresses are written out.

---

## 6. Light, dark and system themes

Every product supports **Light**, **Dark** and **System** (the default). The choice is stored in `localStorage` under `gs-theme`, applied as `data-theme` on `<html>` before first paint, follows OS changes live in System mode and syncs across tabs. Offer the three-way switch (`data-component="theme-switcher"`) in the header; the 1.x one-button `gs-theme-toggle` and `gs-theme-switch` still work. Use one control per page.

Dark mode is warm: charcoal (`#221d18`), off-white text (`#ede6d8`), light purple buttons. Never pure black or pure white. Fonts never change between themes. `data-theme="dark"` on a section themes only that section. Drawings on a transparent background get a light sheet in dark mode if you ask for it; photos are never inverted.

---

## 7. Product stages

Products declare a stage once (`GRACESOFT_STAGE` or `data-gs-stage`): `alpha`, `beta`, `early-access`, `preview` or `stable`. Pre-release stages show `gs-stage-badge` beside the wordmark (`gs-stage-badge--alpha`, `gs-stage-badge--beta`, `gs-stage-badge--early-access`, `gs-stage-badge--preview`) and may show a dismissible `gs-banner gs-banner--stage` (with `gs-banner__body`, `gs-banner__link`, `gs-banner__close`) and a "Send feedback" link. `stable` shows nothing.

---

## 8. Components

Use a Facade component whenever one exists, and write only the layout around it. New markup uses plain elements and `data-*` hooks, listed next; the `gs-*` classes below are the 1.x set and work for all of 2.x. Full markup: the playground and [FEATURES.md](FEATURES.md).

### 2.x components

| Need           | Markup                                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Button         | `<button data-variant="primary">` (also `secondary`, `tertiary`, `ghost`, `danger`, `link`), `data-size="sm"` or `"lg"`  |
| Card           | `<article data-card>`, in a `<ul role="list" data-card-grid>`; `data-variant="pricing"`, `"media"`, `"stat"`, `"empty"`  |
| Badge          | `<span data-badge data-variant="success">`                                                                               |
| Message        | `<div data-alert data-variant="info">`                                                                                   |
| Data table     | `<div data-table-responsive>` around `<table data-component="responsive-table">`: cards when narrow                      |
| Dialog, drawer | `<dialog data-component="modal">`, with `data-variant="drawer"`                                                          |
| Page sections  | `data-hero`, `data-band`, `data-section-intro`, `data-logo-row`, `data-testimonial`, `data-actions`                      |
| App and auth   | `data-app-shell` with `data-app-nav` and `data-app-main`, `data-toolbar`, `data-filters`, `data-auth`, `data-error-page` |
| Legal page     | `data-legal-layout`, `data-legal`, `data-clauses`, `data-definitions`, `data-updated`                                    |
| Long pages     | `data-component="toc"`, `data-component="heading-anchors"`                                                               |

### Buttons: `gs-btn`

Variants `gs-btn--primary` (one per view, the main action), `gs-btn--secondary` (default look), `gs-btn--ghost` (low emphasis, inline), `gs-btn--danger` (destructive, confirm first). Sizes `gs-btn--sm`, `gs-btn--lg`; `gs-btn--icon` for icon-only (needs `aria-label`); `gs-btn--block` for full width. Loading: `setButtonLoading(button, true)` sets `aria-busy` and shows a spinner (`gs-spinner` standalone); `<form data-gs-loading>` does it on submit. Disabled: `disabled`, or `aria-disabled="true"` to keep it focusable.

### Form controls

`gs-field` wraps `gs-label` (+ optional `gs-label__hint`), one control, `gs-help` and `gs-error`. Controls: `gs-input`, `gs-textarea`, `gs-select`; groups use `gs-fieldset` + `gs-legend`; choices use `gs-check` labels wrapping `gs-checkbox`, `gs-radio` or `gs-switch` (`role="switch"`). Facade links labels, help and errors (`aria-describedby`, `aria-invalid`) automatically; `setFieldError(field, message)` sets or clears an error. Always show a visible label; placeholders are examples, not labels.

### Cards: `gs-card`

Parts `gs-card__header`, `gs-card__title`, `gs-card__subtitle`, `gs-card__body`, `gs-card__footer`, `gs-card__media`. Modifiers `gs-card--elevated`, `gs-card--flat`, `gs-card--interactive` (make the whole card a target with `gs-card__link`). Colours tint the surface, border, title and footer: `gs-card--neutral`, `gs-card--brand` (brand purple; feature or recommended option), `gs-card--success`, `gs-card--warning`, `gs-card--danger`, `gs-card--info`. Combined with `--flat` or `--elevated`, a colour keeps its tint and drops the border.

### Badges and tags

`gs-badge` (`gs-badge--neutral` is the default look) with `gs-badge--accent`, `gs-badge--success`, `gs-badge--warning`, `gs-badge--danger`, `gs-badge--info`, and an optional `gs-badge__dot`. Badges show status; they are not buttons. `gs-tag` labels content, with an optional `gs-tag__remove` button.

### Alerts and toasts

`gs-alert` with `gs-alert--info` (the default look), `gs-alert--success`, `gs-alert--warning`, `gs-alert--danger`, `gs-alert--neutral`, `gs-alert--brand` (brand purple: announcements and product news, not status); parts `gs-alert__icon`, `gs-alert__content`, `gs-alert__title`, `gs-alert__body`, `gs-alert__close`. Use `role="status"`, or `role="alert"` only for urgent errors. Toasts (`toast(message, { variant, title })`) appear in `gs-toast-region` as `gs-toast`, are announced politely, never take focus and dismiss after 5 seconds (paused on hover/focus). Never put the only copy of important information in a toast.

### Dialog: `gs-dialog`

Native `<dialog>` with `gs-dialog__header`, `gs-dialog__title`, `gs-dialog__close`, `gs-dialog__body`, `gs-dialog__footer`; sizes `gs-dialog--sm`, `gs-dialog--lg`. Open with `data-gs-dialog-open="<id>"`, close with `data-gs-dialog-close`. Focus is trapped, Esc closes, focus returns to the trigger; `data-gs-dialog-static` disables backdrop dismissal. Put the safe action first (left) and the primary or destructive action last.

### Header and navigation: `gs-header`

`gs-header__inner` holds `gs-header__brand` (wordmark + stage badge), `gs-header__nav` (a `gs-nav` list of `gs-nav__link`, current page marked `aria-current="page"`) and `gs-header__actions` (theme toggle, account). Below 768px the nav collapses behind `gs-header__menu-toggle` (`data-gs-nav-toggle`).

### Footer: `gs-footer`

`gs-footer__inner` with `gs-footer__brand` (+ `gs-footer__tagline`), `gs-footer__links` (always Terms of Service and Privacy Policy; add more `gs-footer__links` groups, each with its own `aria-label`, e.g. the playground's "Lighthouse reports" links for mobile and desktop) and `gs-footer__meta` (copyright).

### Table: `gs-table`

Always wrap in `gs-table-wrap` (`role="region"`, `aria-label`, `tabindex="0"`) so it scrolls on small screens. Modifiers `gs-table--striped`, `gs-table--hover`, `gs-table--compact`; right-align numbers with `gs-num`. Table colours tint the header and frame: `gs-table--neutral`, `gs-table--brand`, `gs-table--success`, `gs-table--warning`, `gs-table--danger`, `gs-table--info`. Row colours highlight single rows (they override striping; hover still shows): `gs-table__row--neutral`, `gs-table__row--brand`, `gs-table__row--success`, `gs-table__row--warning`, `gs-table__row--danger`, `gs-table__row--info`. Pair status colours with text (never colour alone).

### Empty state: `gs-empty`

`gs-empty__icon`, `gs-empty__title`, `gs-empty__body`, `gs-empty__actions`. Explain what will appear and offer the next step. Muted colours (a soft tint, coloured dashed border and icon): `gs-empty--neutral`, `gs-empty--brand` (onboarding, first run), `gs-empty--success` (all done), `gs-empty--warning`, `gs-empty--danger` (failed to load), `gs-empty--info`.

### Pricing: `gs-pricing`

A grid of `gs-plan` (feature one with `gs-plan--featured` and `gs-plan__flag`). Parts `gs-plan__name`, `gs-plan__price`, `gs-plan__amount`, `gs-plan__period`, `gs-plan__desc`, `gs-plan__features` (mark missing items `gs-plan__feature--excluded` with hidden "Not included" text), `gs-plan__cta`.

### Brand, theme and utilities

`gs-logo`, `gs-logo--wordmark`, `gs-logo-swap`, `gs-logo-swap__light`, `gs-logo-swap__dark`; `gs-theme-toggle` with `gs-theme-toggle__icon`, `gs-theme-toggle__icon--light`, `gs-theme-toggle__icon--dark`, `gs-theme-toggle__icon--system`; `gs-theme-switch`; `gs-banner`. Utilities: `gs-page` (on `<body>`: fills the viewport from first paint so the footer sits at the bottom; `<main>` or `gs-page__main` takes the spare height), `gs-container`, `gs-display` (headline type), `gs-meta` (technical metadata), `gs-sr-only` (screen-reader only), `gs-skip-link`.

### Icons

Two icon libraries ship with every install of Facade: **Lucide** (ISC; outline, 2,100+ icons) and **Phosphor** (MIT; 1,500 icons in six weights). Name icons `<set>:<icon>`: `lucide:house`, `ph:house` (regular), `ph-thin:`, `ph-light:`, `ph-bold:`, `ph-fill:`, `ph-duotone:`.

- **Markup:** `<i data-gs-icon="lucide:house"></i>` (add `data-gs-icon-label="Home"` when the icon carries meaning). `facade.js` swaps it for an SVG that uses a same-origin sprite.
- **Blade:** `<x-gs::icon name="ph-bold:gear" label="Settings" />`. **Node/SSR:** `icon('lucide:house')` from `@gracesoft-dev/facade/icons` returns inline SVG.
- **Find icons:** the playground's icon browser (search, then click to copy), or `npx facade icons --search arrow`.

Icons take `currentColor`. Size them with `gs-icon` (1.25em), `gs-icon--sm`, `gs-icon--lg`. Use **Lucide** for interface chrome (navigation, actions) and **Phosphor** when you need weight or fill variation (status, emphasis, illustration). Don't mix both libraries inside one control. Decorative icons are `aria-hidden="true"` by default; icon-only buttons need an `aria-label`.

---

## 9. Accessibility

- WCAG 2.2 AA is the minimum. Every playground page is checked with axe-core in both themes.
- Every interactive element has distinct hover, active, focus-visible and disabled states; focus is always visible.
- Everything works with a keyboard: Tab order follows reading order, Esc closes overlays, focus returns where it came from.
- Respect `prefers-reduced-motion`. Pages must work at 320px wide and at 200% zoom without horizontal scrolling.
- Don't rely on colour alone: pair status colours with text or icons.

## 10. Privacy and security

- No third-party requests: fonts, icons and scripts are served from the product's own origin.
- Works under a strict CSP (`default-src 'self'`). The only inline script is `theme-init.js`, allowed by nonce or its published hash.
- No cookies. Storage is limited to `gs-theme` (`localStorage`) and banner dismissals (`sessionStorage`).

## 11. Do and don't

| Do                                                         | Don't                                                     |
| ---------------------------------------------------------- | --------------------------------------------------------- |
| Use role tokens and Tailwind role utilities (`bg-surface`) | Use raw colours, hex values or Tailwind's default palette |
| Highlight the one phrase that matters                      | Set yellow text, or highlight whole paragraphs            |
| Pick one register per page type                            | Restyle components to get a marketing or admin look       |
| Use Facade components, then lay out around them            | Invent `gs-*` classes or restyle components from scratch  |
| One primary button per view                                | Several competing primary actions                         |
| Playfair Display for one headline per view                 | Display type for body copy, labels or buttons             |
| Sentence case, plain verbs                                 | Title Case Buttons, "Click here", "Submit"                |
| Change only the accent steps per product                   | Change fonts, radii or paper per product                  |
| Show the stage badge for pre-release products              | Hide that a product is in beta                            |
| Self-host everything                                       | Load fonts, icons or scripts from a CDN                   |

## 12. Revision

| Date        | Person       | Changes                                                                                 |
| ----------- | ------------ | --------------------------------------------------------------------------------------- |
| 20 Apr 2026 | Davina Leong | First brand guideline                                                                   |
| 27 May 2026 | Davina Leong | Logo and wordmarks                                                                      |
| 01 Sep 2026 |              | Full Purple and Black swatches; dark mode                                               |
| 19 Oct 2026 |              | Facade v1: role tokens, semantic colours, type scale, spacing, components, AI rules     |
| 12 Dec 2026 |              | Facade v2: paper, highlighter, sheets and elevation, registers, density, warm dark mode |
