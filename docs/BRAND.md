# GraceSoft Brand & Design Guideline

> The single source of truth for how GraceSoft products look, read and behave.
> Implemented by **GraceSoft Facade** (`@gracesoft-dev/facade`). The brand webpage is generated from this file.
> Version 1.0 · Owner: Davina Leong · Last updated: 19 Oct 2026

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

GraceSoft makes software with grace: calm, considerate tools that are **privacy-first and security-first**. The look is quiet and confident: deep purple on clean neutrals, generous space, one strong headline voice.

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
- **Colourways:** brand colours on white or Black 50; white colourway on Black 900/950 or Purple 600+; black colourway for single-colour print.
- Don't recolour, outline, stretch, rotate, add shadows or effects, or place the brand-colour version on purple or busy imagery.

---

## 3. Colour

Two scales carry the brand: **Purple** and **Black**. Dark mode is a different assignment of roles to the same swatches, not a new palette. Semantic scales (green, amber, red, blue) exist only for status.

### Purple (brand)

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

### Black (neutrals)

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

### Semantic scales

| Scale | 50                        | 100                        | 300                        | 600                        | 700                        | 900                        |
| ----- | ------------------------- | -------------------------- | -------------------------- | -------------------------- | -------------------------- | -------------------------- |
| Green | `--gs-green-50` `#eaf7ef` | `--gs-green-100` `#cdeedb` | `--gs-green-300` `#6fcf97` | `--gs-green-600` `#1e7e46` | `--gs-green-700` `#17663a` | `--gs-green-900` `#0b3a20` |
| Amber | `--gs-amber-50` `#fff6e5` | `--gs-amber-100` `#ffe9bf` | `--gs-amber-300` `#f5c15c` | `--gs-amber-600` `#9a6200` | `--gs-amber-700` `#7a4d00` | `--gs-amber-900` `#3d2700` |
| Red   | `--gs-red-50` `#fdeeee`   | `--gs-red-100` `#f9d4d4`   | `--gs-red-300` `#ef8a8a`   | `--gs-red-600` `#b42323`   | `--gs-red-700` `#921c1c`   | `--gs-red-900` `#4a0d0d`   |
| Blue  | `--gs-blue-50` `#ebf3fc`  | `--gs-blue-100` `#cfe2f8`  | `--gs-blue-300` `#79acea`  | `--gs-blue-600` `#1d5fb0`  | `--gs-blue-700` `#174c8e`  | `--gs-blue-900` `#0b2647`  |

### Role tokens

**Always use role tokens in product code.** They switch automatically between light and dark. Palette tokens are for illustration only.

| Role                       | Token                                     | Light         | Dark                   | Tailwind               |
| -------------------------- | ----------------------------------------- | ------------- | ---------------------- | ---------------------- |
| Page background            | `--gs-bg`                                 | White         | Black 950              | `bg-bg`                |
| Alternate background       | `--gs-bg-alt`                             | Black 50      | Black 900              | `bg-bg-alt`            |
| Card / elevated            | `--gs-surface`                            | White         | Black 900              | `bg-surface`           |
| Hover surface              | `--gs-surface-hover`                      | Black 100     | Black 800              | `bg-surface-hover`     |
| Pressed surface            | `--gs-surface-active`                     | Black 200     | Black 700              | —                      |
| Modal backdrop             | `--gs-overlay`                            | 50% black     | 70% black              | `bg-overlay`           |
| Divider (decorative)       | `--gs-border`                             | Black 200     | Black 700              | `border-border`        |
| Control border (≥3:1)      | `--gs-border-strong`                      | Black 500     | Black 500              | `border-border-strong` |
| Text                       | `--gs-text`                               | Black 900     | Black 50               | `text-fg`              |
| Muted text                 | `--gs-text-muted`                         | Black 700     | Black 300              | `text-fg-muted`        |
| Disabled / placeholder     | `--gs-text-disabled`                      | Black 500     | Black 500              | `text-fg-disabled`     |
| Inverse text               | `--gs-text-inverse`                       | Black 50      | Black 900              | `text-fg-inverse`      |
| Brand                      | `--gs-brand`                              | Purple 600    | Purple 600             | `bg-brand`             |
| Accent fill                | `--gs-accent`                             | Purple 600    | Purple 600             | `bg-accent`            |
| Text on accent             | `--gs-accent-contrast`                    | White         | Black 50               | `text-accent-contrast` |
| Accent hover / pressed     | `--gs-accent-hover`, `--gs-accent-active` | derived       | derived                | `bg-accent-hover`      |
| Links / accent text        | `--gs-accent-text`                        | Purple 600    | ≈ Purple 300 (derived) | `text-accent-text`     |
| Link hover                 | `--gs-accent-text-hover`                  | derived       | ≈ Purple 200 (derived) | —                      |
| Accent tint                | `--gs-accent-subtle`                      | derived       | derived                | `bg-accent-subtle`     |
| Accent border (decorative) | `--gs-accent-border`                      | derived       | derived                | `border-accent-border` |
| Focus ring                 | `--gs-focus-ring`                         | = accent text | = accent text          | `ring-focus`           |

Semantic roles exist for `success`, `warning`, `danger` and `info`, each with five tokens:

| Purpose           | success                 | warning                 | danger                 | info                 |
| ----------------- | ----------------------- | ----------------------- | ---------------------- | -------------------- |
| Fill              | `--gs-success`          | `--gs-warning`          | `--gs-danger`          | `--gs-info`          |
| Text on fill      | `--gs-success-contrast` | `--gs-warning-contrast` | `--gs-danger-contrast` | `--gs-info-contrast` |
| Tinted background | `--gs-success-subtle`   | `--gs-warning-subtle`   | `--gs-danger-subtle`   | `--gs-info-subtle`   |
| Text / icon       | `--gs-success-text`     | `--gs-warning-text`     | `--gs-danger-text`     | `--gs-info-text`     |
| Border            | `--gs-success-border`   | `--gs-warning-border`   | `--gs-danger-border`   | `--gs-info-border`   |

Danger also has `--gs-danger-hover` and `--gs-danger-active` for destructive buttons. Shadows use `--gs-shadow-color` and `--gs-shadow-color-strong`.

### Product accent

Each product may override **only** `--gs-accent` and `--gs-accent-contrast`. Hover, pressed, link, tint and focus colours derive from it in both themes. The accent must reach **4.5:1 against Black 100 (`#e5e5e5`)**, which is roughly 5.6:1 against white. Fonts, radii and the base palette stay shared.

### Contrast

Every text/background role pair passes **WCAG AA** in both themes (4.5:1 for text, 3:1 for large text, UI borders, disabled text and focus rings). This is tested on every build. In dark mode, avoid Purple 400 and darker as text on dark surfaces: use `--gs-accent-text`.

---

## 4. Typography

| Role        | Font                 | Token               | Tailwind       | Use                                         |
| ----------- | -------------------- | ------------------- | -------------- | ------------------------------------------- |
| UI          | **Montserrat**       | `--gs-font-sans`    | `font-sans`    | Body, UI, navigation (default)              |
| Brand voice | **Playfair Display** | `--gs-font-display` | `font-display` | Headlines, hero copy, quotes (`gs-display`) |
| Technical   | **Source Code Pro**  | `--gs-font-mono`    | `font-mono`    | Metadata, labels, code, IDs (`gs-meta`)     |

All three are self-hosted variable fonts (SIL OFL 1.1), subset to Latin + Latin Extended, with metric-matched fallbacks. Fonts never load from a third party.

### Scale

| Token            | Size     | Tailwind    | Typical use                     |
| ---------------- | -------- | ----------- | ------------------------------- |
| `--gs-text-xs`   | 0.75rem  | `text-xs`   | Badges, metadata                |
| `--gs-text-sm`   | 0.875rem | `text-sm`   | Labels, buttons, secondary text |
| `--gs-text-base` | 1rem     | `text-base` | Body, inputs                    |
| `--gs-text-lg`   | 1.125rem | `text-lg`   | Card titles, lead text          |
| `--gs-text-xl`   | 1.25rem  | `text-xl`   | Dialog titles                   |
| `--gs-text-2xl`  | 1.5rem   | `text-2xl`  | Section headings                |
| `--gs-text-3xl`  | 1.875rem | `text-3xl`  | Page headings                   |
| `--gs-text-4xl`  | 2.25rem  | `text-4xl`  | Display headings, prices        |
| `--gs-text-5xl`  | 3rem     | `text-5xl`  | Hero                            |
| `--gs-text-6xl`  | 3.75rem  | `text-6xl`  | Large hero                      |

Weights: `--gs-font-weight-light` 300, `--gs-font-weight-regular` 400, `--gs-font-weight-medium` 500, `--gs-font-weight-semibold` 600, `--gs-font-weight-bold` 700, `--gs-font-weight-extrabold` 800.
Line heights: `--gs-leading-tight` 1.15, `--gs-leading-snug` 1.3, `--gs-leading-normal` 1.55, `--gs-leading-relaxed` 1.7.
Letter spacing: `--gs-tracking-tight` −0.02em (display), `--gs-tracking-normal`, `--gs-tracking-wide` 0.04em, `--gs-tracking-wider` 0.08em (uppercase labels).

Rules: one display headline per view; body copy at `text-base` or larger; never set body text in Playfair Display or Source Code Pro.

---

## 5. Spacing, shape and motion

**Spacing** follows a 4px grid (`--gs-space-unit` = 0.25rem; Tailwind `p-4` = 1rem):
`--gs-space-0`, `--gs-space-px`, `--gs-space-0-5`, `--gs-space-1`, `--gs-space-1-5`, `--gs-space-2`, `--gs-space-3`, `--gs-space-4`, `--gs-space-5`, `--gs-space-6`, `--gs-space-8`, `--gs-space-10`, `--gs-space-12`, `--gs-space-16`, `--gs-space-20`, `--gs-space-24`.

**Containers:** `--gs-container-sm` 40rem, `--gs-container-md` 48rem, `--gs-container-lg` 64rem, `--gs-container-xl` 80rem (`gs-container` centres content with responsive gutters).

**Radii:** `--gs-radius-none`, `--gs-radius-sm` 4px (tags, checkboxes), `--gs-radius-md` 8px (buttons, inputs), `--gs-radius-lg` 12px (cards, dialogs), `--gs-radius-xl` 16px, `--gs-radius-full` (pills, badges).

**Borders and focus:** `--gs-border-width` 1px; focus rings are `--gs-focus-width` 2px with `--gs-focus-offset` 2px in `--gs-focus-ring`.

**Shadows:** `--gs-shadow-sm` (switch, toggles), `--gs-shadow-md` (raised cards, menus), `--gs-shadow-lg` (dialogs, toasts, featured plan).

**Layers:** `--gs-z-base`, `--gs-z-dropdown`, `--gs-z-sticky` (header), `--gs-z-banner`, `--gs-z-overlay`, `--gs-z-modal`, `--gs-z-toast`.

**Motion:** quick and functional. `--gs-duration-instant` 0ms, `--gs-duration-fast` 120ms (hover, press), `--gs-duration-base` 200ms (enter), `--gs-duration-slow` 320ms; easing `--gs-ease-standard`, `--gs-ease-in`, `--gs-ease-out`. Under `prefers-reduced-motion`, durations drop to 0 and non-essential animation stops.

---

## 6. Light, dark and system themes

Every product supports **Light**, **Dark** and **System** (the default). The choice is stored in `localStorage` under `gs-theme`, applied as `data-theme` on `<html>` before first paint, follows OS changes live in System mode and syncs across tabs. Offer the 3-state `gs-theme-toggle` in the header (or the segmented `gs-theme-switch` in settings). Fonts never change between themes.

---

## 7. Product stages

Products declare a stage once (`GRACESOFT_STAGE` or `data-gs-stage`): `alpha`, `beta`, `early-access`, `preview` or `stable`. Pre-release stages show `gs-stage-badge` beside the wordmark (`gs-stage-badge--alpha`, `gs-stage-badge--beta`, `gs-stage-badge--early-access`, `gs-stage-badge--preview`) and may show a dismissible `gs-banner gs-banner--stage` (with `gs-banner__body`, `gs-banner__link`, `gs-banner__close`) and a "Send feedback" link. `stable` shows nothing.

---

## 8. Components

Use a `gs-*` component whenever one exists; use Tailwind utilities only for layout and spacing around them. Components live in `@layer components`, so utilities such as `w-full` override them.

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
| Use `gs-*` components, then utilities for layout           | Invent `gs-*` classes or restyle components from scratch  |
| One primary button per view                                | Several competing primary actions                         |
| Playfair Display for one headline per view                 | Display type for body copy, labels or buttons             |
| Sentence case, plain verbs                                 | Title Case Buttons, "Click here", "Submit"                |
| Override only `--gs-accent` per product                    | Change fonts, radii or neutrals per product               |
| Show the stage badge for pre-release products              | Hide that a product is in beta                            |
| Self-host everything                                       | Load fonts, icons or scripts from a CDN                   |

## 12. Revision

| Date        | Person       | Changes                                                                             |
| ----------- | ------------ | ----------------------------------------------------------------------------------- |
| 20 Apr 2026 | Davina Leong | First brand guideline                                                               |
| 27 May 2026 | Davina Leong | Logo and wordmarks                                                                  |
| 01 Sep 2026 |              | Full Purple and Black swatches; dark mode                                           |
| 19 Oct 2026 |              | Facade v1: role tokens, semantic colours, type scale, spacing, components, AI rules |
