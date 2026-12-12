# GraceSoft Facade: features and functions

A complete reference of what `@gracesoft-dev/facade` does and every function, command, attribute and
component it exposes. Setup: [USING-FACADE.md](USING-FACADE.md). Design rules: [BRAND.md](BRAND.md).

**Contents:** [Features](#features) · [Package entry points](#package-entry-points) · [CSS](#css) ·
[HTML attributes](#html-attributes) · [Browser JavaScript](#browser-javascript-facadejs) ·
[Node: server helpers](#node-server-helpers) · [Node: icons](#node-icons) · [CLI](#cli-facade) ·
[Blade components](#blade-components-gracesoftfacade-blade) · [Storage, events and CSP](#storage-events-and-csp)

---

## Features

| Area                      | What you get                                                                                                                                                                                                                         |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Design tokens**         | Paper, purple ink and highlighter, status colours, roles that switch between light and warm dark, fluid type and spacing, sheets with elevation. Every text/background pair passes WCAG AA in both themes.                           |
| **Registers and density** | One component set, three voices (`data-register`: expressive, editorial, quiet) and three densities (`data-density`), on a page or any part of it.                                                                                   |
| **Long text and legal**   | `prose`, numbered clauses, definitions, "Last updated", table of contents, heading links, and print styles.                                                                                                                          |
| **Product accent**        | Re-point the eight `--gs-color-accent-*` steps: buttons, links, hover, tints and focus follow in both themes. (`--gs-accent` still recolours fills only.)                                                                            |
| **Fonts**                 | Montserrat (UI), Playfair Display (headlines), Source Code Pro (technical), self-hosted variable fonts with Latin + Latin Extended and layout-stable fallbacks. No Google Fonts requests.                                            |
| **Tailwind v4**           | One import line. Tailwind's default palette is removed, so only GraceSoft colours exist; utilities like `bg-surface`, `text-fg-muted`, `font-display`; `dark:` follows the site theme.                                               |
| **No-build use**          | `facade.css` + `facade.js` work in plain HTML, Tauri or any server-rendered site.                                                                                                                                                    |
| **Components**            | Buttons, form controls, cards, badges/tags, alerts/toasts, dialogs, header/nav, footer, tables, empty states, pricing, icons, logo, theme toggle, stage badge/banner, page shell. Each has hover, active, focus and disabled states. |
| **Colour variants**       | Neutral, brand and status colours for alerts, cards, tables, table rows and empty states.                                                                                                                                            |
| **Light / Dark / System** | Theme applied before first paint (no flash), remembered across visits, synced between tabs, follows OS changes live.                                                                                                                 |
| **Icons**                 | Lucide (2,159) and Phosphor (1,512 × 6 weights) installed with Facade; markup, JS, Node and Blade access; sprites trimmed to the icons you use; searchable icon browser.                                                             |
| **Brand assets**          | `brand/` folder convention; favicons, web manifest and Open Graph tags generated from one square logo; dark-mode logo variants.                                                                                                      |
| **Product stages**        | `alpha`, `beta`, `early-access`, `preview`, `stable`: badge, dismissible banner and "Send feedback" link from one setting.                                                                                                           |
| **Accessibility**         | WCAG 2.2 AA tested with axe in both themes; keyboard support (focus trap, Esc, focus return); screen-reader announcements; reduced motion respected.                                                                                 |
| **Privacy & security**    | No third-party requests, no cookies, works under a strict Content Security Policy (nonce or published hash).                                                                                                                         |
| **Linting**               | `facade check` flags raw colours, invented `gs-*` classes, inline styles, Tailwind arbitrary values / default palette, font names, unknown icons and `data-component` names, and yellow text.                                        |
| **AI-ready**              | `AI-RULES.md` and a Claude skill (`facade skill`) so AI-written UI stays on-brand.                                                                                                                                                   |
| **Laravel**               | Optional Blade components (`<x-gs::…>`) that output the same markup.                                                                                                                                                                 |

---

## Package entry points

| Import                                     | Use                                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------------- |
| `@gracesoft-dev/facade/tailwind.css`       | Tailwind v4 + tokens + fonts + components + theme mapping (one line)            |
| `@gracesoft-dev/facade/tailwind-theme.css` | Only the `@theme` mapping and `dark:` variant (if you import Tailwind yourself) |
| `@gracesoft-dev/facade/tokens.css`         | Design tokens                                                                   |
| `@gracesoft-dev/facade/fonts.css`          | Self-hosted fonts (`./fonts/*.woff2`)                                           |
| `@gracesoft-dev/facade/components.css`     | `gs-*` components                                                               |
| `@gracesoft-dev/facade/facade.css`         | tokens + fonts + components, for no-build pages                                 |
| `@gracesoft-dev/facade/facade.js`          | Browser behaviour; auto-initialises                                             |
| `@gracesoft-dev/facade/theme-init.js`      | Inline `<head>` script (theme before paint)                                     |
| `@gracesoft-dev/facade/theme-init.json`    | `{ script, sha256, csp }` for CSP hashes                                        |
| `@gracesoft-dev/facade/server`             | Node helpers (head tags, stage, logos)                                          |
| `@gracesoft-dev/facade/icons`              | Node icon helpers                                                               |
| `@gracesoft-dev/facade/icons/*.svg`        | Icon sprites (`lucide.svg`, `ph.svg`, `ph-bold.svg`, …)                         |
| `@gracesoft-dev/facade/fonts/*`            | Font files and `OFL.txt`                                                        |
| `@gracesoft-dev/facade/brand`              | `generateBrand()` (favicon generator, programmatic)                             |

---

## CSS

### Tokens (CSS custom properties)

| Group                                     | Tokens                                                                                                                                                                                                      |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Palette                                   | `--gs-white`, `--gs-purple-50…950`, `--gs-black-50…950`, `--gs-green-*`, `--gs-amber-*`, `--gs-red-*`, `--gs-blue-*`                                                                                        |
| Surfaces                                  | `--gs-bg`, `--gs-bg-alt`, `--gs-surface`, `--gs-surface-hover`, `--gs-surface-active`, `--gs-overlay`                                                                                                       |
| Borders                                   | `--gs-border`, `--gs-border-strong`, `--gs-border-width`                                                                                                                                                    |
| Text                                      | `--gs-text`, `--gs-text-muted`, `--gs-text-disabled`, `--gs-text-inverse`                                                                                                                                   |
| Brand & accent                            | `--gs-brand`, `--gs-accent`, `--gs-accent-contrast`, `--gs-accent-hover`, `--gs-accent-active`, `--gs-accent-text`, `--gs-accent-text-hover`, `--gs-accent-subtle`, `--gs-accent-border`, `--gs-focus-ring` |
| Status (× success, warning, danger, info) | `--gs-{s}`, `--gs-{s}-contrast`, `--gs-{s}-subtle`, `--gs-{s}-text`, `--gs-{s}-border` (+ `--gs-danger-hover`, `--gs-danger-active`)                                                                        |
| Type                                      | `--gs-font-sans`, `--gs-font-display`, `--gs-font-mono`, `--gs-font-weight-*`, `--gs-text-xs…6xl`, `--gs-leading-*`, `--gs-tracking-*`                                                                      |
| Spacing & layout                          | `--gs-space-unit`, `--gs-space-0…24`, `--gs-container-sm/md/lg/xl`                                                                                                                                          |
| Shape, depth, motion                      | `--gs-radius-*`, `--gs-focus-width`, `--gs-focus-offset`, `--gs-shadow-sm/md/lg`, `--gs-z-*`, `--gs-duration-*`, `--gs-ease-*`                                                                              |

Full values and usage: [BRAND.md §3–5](BRAND.md#3-colour).

### Tailwind utilities (with `tailwind.css`)

| Kind      | Examples                                                                                                                                                                                                                                                                                                                   |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colours   | `bg-bg`, `bg-bg-alt`, `bg-surface`, `bg-surface-hover`, `bg-brand`, `bg-accent`, `bg-accent-subtle`, `text-fg`, `text-fg-muted`, `text-fg-disabled`, `text-accent-text`, `text-accent-contrast`, `border-border`, `border-border-strong`, `border-accent-border`, `ring-focus`, `bg-success-subtle`, `text-danger-text`, … |
| Palette   | `bg-purple-600`, `text-black-700`, `bg-white` (illustration only)                                                                                                                                                                                                                                                          |
| Fonts     | `font-sans`, `font-display`, `font-mono`                                                                                                                                                                                                                                                                                   |
| Sizes     | `text-xs…6xl`, `leading-*`, `tracking-*`, `rounded-sm/md/lg/xl/full`, `shadow-sm/md/lg`, spacing on the 4px grid (`p-4` = 1rem)                                                                                                                                                                                            |
| Dark mode | `dark:` targets `data-theme="dark"`                                                                                                                                                                                                                                                                                        |

### Components (`gs-*` classes)

| Component     | Classes                                                                                                                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page shell    | `gs-page` (on `<body>`), `gs-page__main`, `gs-container`, `gs-skip-link`                                                                                                                                            |
| Type helpers  | `gs-display`, `gs-meta`, `gs-sr-only`                                                                                                                                                                               |
| Button        | `gs-btn` + `--primary`, `--secondary`, `--ghost`, `--danger`; `--sm`, `--lg`; `--icon`, `--block`; `gs-spinner`                                                                                                     |
| Forms         | `gs-field`, `gs-label`, `gs-label__hint`, `gs-input`, `gs-textarea`, `gs-select`, `gs-help`, `gs-error`, `gs-fieldset`, `gs-legend`, `gs-check`, `gs-checkbox`, `gs-radio`, `gs-switch`                             |
| Card          | `gs-card` + `__header`, `__title`, `__subtitle`, `__body`, `__footer`, `__media`, `__link`; `--elevated`, `--flat`, `--interactive`; colours `--neutral`, `--brand`, `--success`, `--warning`, `--danger`, `--info` |
| Badge / tag   | `gs-badge` + `--neutral`, `--accent`, `--success`, `--warning`, `--danger`, `--info`, `gs-badge__dot`; `gs-tag`, `gs-tag__remove`                                                                                   |
| Alert / toast | `gs-alert` + `--info`, `--success`, `--warning`, `--danger`, `--neutral`, `--brand`; `__icon`, `__content`, `__title`, `__body`, `__close`; `gs-toast-region`, `gs-toast`                                           |
| Dialog        | `gs-dialog` + `--sm`, `--lg`; `__header`, `__title`, `__close`, `__body`, `__footer`                                                                                                                                |
| Header / nav  | `gs-header`, `__inner`, `__brand`, `__nav`, `__actions`, `__menu-toggle`; `gs-nav`, `gs-nav__link`                                                                                                                  |
| Footer        | `gs-footer`, `__inner`, `__brand`, `__tagline`, `__links`, `__meta`                                                                                                                                                 |
| Table         | `gs-table-wrap`, `gs-table` + `--striped`, `--hover`, `--compact`, colours `--neutral/--brand/--success/--warning/--danger/--info`; rows `gs-table__row--{colour}`; `gs-num`                                        |
| Empty state   | `gs-empty` + `__icon`, `__title`, `__body`, `__actions`; muted colours `--neutral/--brand/--success/--warning/--danger/--info`                                                                                      |
| Pricing       | `gs-pricing`, `gs-plan` + `--featured`, `__flag`, `__name`, `__price`, `__amount`, `__period`, `__desc`, `__features`, `__feature--excluded`, `__cta`                                                               |
| Icons         | `gs-icon`, `gs-icon--sm`, `gs-icon--lg`                                                                                                                                                                             |
| Brand & theme | `gs-logo`, `gs-logo--wordmark`, `gs-logo-swap` (`__light`, `__dark`); `gs-theme-toggle` (+ `__icon--light/dark/system`), `gs-theme-switch`                                                                          |
| Stage         | `gs-stage-badge` + `--alpha`, `--beta`, `--early-access`, `--preview`; `gs-banner`, `gs-banner--stage`, `__body`, `__link`, `__close`                                                                               |

### Surfaces, registers and layout (2.x)

| Hook                                                                         | Does                                                                                                                                                               |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `data-register="expressive\|editorial\|quiet"`                               | The voice of a page or part: desk, sheets, headings, highlighter                                                                                                   |
| `data-density="spacious\|comfortable\|compact"`                              | Room around controls, cells and sheets; targets stay at least 24px                                                                                                 |
| `.sheet`                                                                     | Paper surface; `data-elevation="flat\|raised\|stacked\|float\|inset"`, `data-padding="none\|s\|m\|l"`, `data-interactive`, `data-grain`, `data-tilt="left\|right"` |
| `data-desk`                                                                  | Paints a region with the register's desk colour                                                                                                                    |
| `.auto-grid`                                                                 | Equal columns that wrap; `data-min="s"` for narrower ones                                                                                                          |
| `.flow`, `.visually-hidden`                                                  | Even space between children; text for screen readers only                                                                                                          |
| `data-hero`, `data-hero-art`                                                 | Page top with copy and a stacked-sheet picture                                                                                                                     |
| `data-band`, `data-section-intro`, `data-logo-row`, `data-testimonial`       | Marketing sections                                                                                                                                                 |
| `data-actions`, `data-divider`, `data-badge`, `data-toolbar`, `data-filters` | Button row, "or" line, badge, title with controls, filter form in a row                                                                                            |
| `data-app-shell`, `data-app-nav`, `data-app-main`                            | Sidebar and content                                                                                                                                                |
| `data-auth`, `data-error-page`, `data-error-code`                            | Sign-in sheet; 404 and 500 pages                                                                                                                                   |
| `<mark>`, `data-highlight`                                                   | Highlighter on a phrase; decorative stroke (expressive only)                                                                                                       |
| `data-theme-logo="light\|dark"`                                              | Shows an image in one theme only, without JavaScript                                                                                                               |

### Long text, legal pages and print (2.x)

| Hook                              | Does                                                                                                                  |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `.prose`                          | Rhythm, line length, underlined links, quotes, code, tables and footnotes (`data-footnotes`, `data-footnote-ref`)     |
| `data-legal-layout`, `data-legal` | A centred sheet beside a sticky table of contents; numbers the `h2` and `h3` headings                                 |
| `<ol data-clauses>`               | Clauses numbered 1.1, 1.2 under their heading, then (a), then (i). CSS counters, so they stay right when clauses move |
| `<dl data-definitions>`           | Terms beside their meaning                                                                                            |
| `data-updated`                    | "Last updated" stamp around a `<time>`                                                                                |
| Printing                          | Always light, no navigation, shadows or grain, link addresses written out. Nothing to add                             |

### Attribute components (2.x, no JavaScript unless noted)

| Component      | Markup                                                                                                                     | Bootstrap name  |
| -------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Accordion      | `data-component="accordion"`; `data-variant="flush"`                                                                       | Accordion       |
| Button group   | `[data-button-group]` around `gs-btn`s; `data-orientation="vertical"`; toggles use `aria-pressed`; `[data-button-toolbar]` | Button group    |
| Carousel       | `data-component="carousel"`                                                                                                | Carousel        |
| Close button   | `<button data-close aria-label="Close">`                                                                                   | Close button    |
| Drawer         | `<dialog data-component="modal" data-variant="drawer" data-side="right">` (also `left`, `top`, `bottom`)                   | Offcanvas       |
| Dropdown       | `data-component="dropdown"`; `data-align="end"`; item `data-variant="danger"`                                              | Dropdown        |
| Floating label | `[data-floating]` > field with `placeholder=" "`, then its `<label>`                                                       | Floating labels |
| Input group    | `[data-input-group]` > `[data-input-addon]`, field, `gs-btn`                                                               | Input group     |
| List group     | `[data-list-group]` on `ul` / `ol`; rows `data-variant`; list `data-variant="flush"`, `data-orientation="horizontal"`      | List group      |
| Pagination     | `<nav data-pagination aria-label="…">`                                                                                     | Pagination      |
| Popover        | `[popover]`; `data-component="popover"` + `data-placement` puts it beside its button                                       | Popover         |
| Progress       | `<progress>`; `data-variant="success"`, `"warning"`, `"error"`, `"info"`; `data-size="sm"`, `"lg"`                         | Progress        |
| Range          | `<input type="range">`                                                                                                     | Range           |
| Scrollspy      | `<nav data-component="scrollspy" data-nav>` with `#section` links; `data-offset`                                           | Scrollspy       |
| Skeleton       | `[data-skeleton]` (`title`, `circle`, `block`); `data-width="25"`, `"50"`, `"75"`                                          | Placeholders    |
| Tabs and navs  | `data-component="tabs"`, or `<nav data-nav>` for links; `data-variant="pills"`, `data-orientation="vertical"`              | Navs & tabs     |
| Toasts         | `data-component="toaster"`; `data-position`                                                                                | Toasts          |
| Tooltip        | `data-component="tooltip"`; `data-placement`                                                                               | Tooltip         |

Components live in `@layer components`, so Tailwind utilities (e.g. `gs-btn w-full`) always win.

---

## HTML attributes

`facade.js` reads these; add them to your markup and the behaviour comes for free.

| Attribute                                 | On                          | Does                                                                                                               |
| ----------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `data-theme="light\|dark"`                | `<html>`                    | Active theme (set by theme-init; don't set by hand)                                                                |
| `data-gs-theme-choice`                    | `<html>`                    | The user's choice incl. `system` (set by theme-init)                                                               |
| `data-gs-scheme`                          | `<meta name="theme-color">` | `light` / `dark`: which scheme the meta colours; `theme.ts` points its `media` at the user's explicit choice       |
| `data-gs-theme-keys="old-key"`            | `<html>`                    | Names an older site's `localStorage` keys (space-separated); a saved choice moves to `gs-theme` before first paint |
| `data-gs-theme-toggle`                    | `<button>`                  | Cycles Light → Dark → System; keeps its `aria-label` current                                                       |
| `data-gs-theme-set="light\|dark\|system"` | `<button>`                  | Sets a theme; `aria-pressed` reflects it                                                                           |
| `data-gs-stage="beta"`                    | `<html>`                    | Product stage (`alpha`, `beta`, `early-access`, `preview`, `stable`)                                               |
| `data-gs-feedback-url="…"`                | `<html>`                    | URL for "Send feedback" (http(s), mailto or relative only)                                                         |
| `data-gs-stage-badge`                     | empty `<span>`              | Filled with the stage badge; hidden when stable                                                                    |
| `data-gs-stage-banner`                    | empty `<div>`               | Filled with the dismissible stage banner; hidden when stable                                                       |
| `data-gs-feedback-link`                   | `<a>`                       | Gets the feedback URL; hidden when none or stable                                                                  |
| `data-gs-dismissible="key"`               | banner/alert                | Remembers dismissal for the session                                                                                |
| `data-gs-dismiss`                         | button inside it            | Dismisses the banner                                                                                               |
| `data-gs-logo`                            | `<img>`                     | Swaps to `name.dark.svg` in dark mode, falls back if missing                                                       |
| `data-gs-logo-dark="url\|none"`           | `<img data-gs-logo>`        | Explicit dark file, or no swap                                                                                     |
| `data-gs-icon="lucide:house"`             | `<i>` / `<span>`            | Replaced with the icon (`set:name`)                                                                                |
| `data-gs-icon-label="Home"`               | with `data-gs-icon`         | Makes the icon meaningful (`role="img"`), otherwise decorative                                                     |
| `data-gs-icons="/icons/"`                 | `<html>`                    | Where icon sprites are served (default `/icons/`)                                                                  |
| `data-gs-dialog-open="id"`                | button                      | Opens `<dialog id="id">` as a modal                                                                                |
| `data-gs-dialog-close["=value"]`          | button in dialog            | Closes it (optional return value)                                                                                  |
| `data-gs-dialog-static`                   | `<dialog>`                  | Backdrop clicks don't close it                                                                                     |
| `data-gs-nav-toggle`                      | button with `aria-controls` | Opens/closes the mobile menu                                                                                       |
| `data-gs-loading`                         | `<form>`                    | Puts the submit button into loading state; blocks double submits                                                   |
| `data-gs-no-auto-init`                    | `<html>`                    | Stops `facade.js` auto-initialising (call `initFacade()` yourself)                                                 |

Icon sets: `lucide`, `ph` (regular), `ph-thin`, `ph-light`, `ph-bold`, `ph-fill`, `ph-duotone`.

---

## Browser JavaScript (`facade.js`)

```js
import { setTheme, toast, createIcon } from '@gracesoft-dev/facade/facade.js';
```

`facade.js` initialises everything automatically on load. All functions are safe to call more than once.

### Setup

| Function       | Description                                                               |
| -------------- | ------------------------------------------------------------------------- |
| `initFacade()` | Runs every `init*` below. Automatic unless `<html data-gs-no-auto-init>`. |

### Theme

| Function / constant                               | Description                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `getThemeChoice(): 'light' \| 'dark' \| 'system'` | The user's saved choice (default `system`)                                                 |
| `resolveTheme(choice?): 'light' \| 'dark'`        | The theme actually in effect (system resolved against the OS)                              |
| `setTheme(choice): Theme`                         | Save and apply a choice; announces it to screen readers                                    |
| `cycleTheme(): ThemeChoice`                       | Light → Dark → System → Light                                                              |
| `applyTheme(choice?): Theme`                      | Apply without saving                                                                       |
| `initTheme()`                                     | Wires toggles, live OS changes and cross-tab sync                                          |
| `THEME_STORAGE_KEY`                               | `'gs-theme'`                                                                               |
| `THEME_EVENT`                                     | `'gs:themechange'` (event on `document`, `detail: { choice, theme }`)                      |
| `THEME_CHANGE_EVENT`                              | `'facade:theme-change'`: 2.x name, fires alongside `gs:themechange` with the same `detail` |
| `LEGACY_THEME_STORAGE_KEY`                        | `'facade:theme'` (the static site's key): read once, moved to `gs-theme`                   |

### Icons

| Function / constant                                   | Description                                                                   |
| ----------------------------------------------------- | ----------------------------------------------------------------------------- |
| `createIcon(name, { label?, class? }): SVGSVGElement` | Icon element, e.g. `createIcon('ph-bold:gear')`                               |
| `iconHTML(name, { label?, class? }): string`          | Icon markup as a string                                                       |
| `renderIcons(root?)`                                  | Replace `[data-gs-icon]` placeholders under `root`                            |
| `initIcons()`                                         | Render now and watch for placeholders added later                             |
| `iconBase(): string`                                  | Sprite URL base (from `data-gs-icons`, default `/icons/`)                     |
| `ICON_SETS`                                           | `['lucide', 'ph', 'ph-thin', 'ph-light', 'ph-bold', 'ph-fill', 'ph-duotone']` |
| `iconSpec(spec, weight?): string                      | null`                                                                         | 2.x `data-icon` spec → sprite name: `'search'` → `'lucide:search'`, `'ph:house'` + `fill` → `'ph-fill:house'` |

### Notifications and announcements

| Function                                                      | Description                                                                                                                                        |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `toast(message, { variant?, title?, duration? }): () => void` | Show a toast (`info`, `success`, `warning`, `danger`, `neutral`, `brand`; default 5 s, `0` = stay). Returns a dismiss function. Never takes focus. |
| `announce(message)`                                           | Say something to screen-reader users via a polite live region                                                                                      |

### Buttons and forms

| Function                                                    | Description                                                                            |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `setButtonLoading(button, loading, { label?, doneLabel? })` | Spinner + `aria-busy`; blocks repeat clicks; announces                                 |
| `resetFormLoading(form)`                                    | Re-enable a `data-gs-loading` form after an async submit                               |
| `initButtons()`                                             | Click blocking for busy/disabled buttons and `form[data-gs-loading]`                   |
| `linkField(field)`                                          | Link a `.gs-field`'s label, help and error (`for`, `aria-describedby`, `aria-invalid`) |
| `setFieldError(field, message \| null)`                     | Show or clear a field error                                                            |
| `initFields(root?)`                                         | Link every `.gs-field`                                                                 |

### Dialogs, navigation, banners

| Function                            | Description                                             |
| ----------------------------------- | ------------------------------------------------------- |
| `openDialog(dialog, opener?)`       | Open as a modal; focus returns to `opener` on close     |
| `closeDialog(dialog, returnValue?)` | Close it                                                |
| `initDialogs()`                     | Wires `data-gs-dialog-*`, backdrop click, Tab trapping  |
| `setNavOpen(toggle, open)`          | Open/close the mobile menu controlled by `toggle`       |
| `initNav()`                         | Wires `data-gs-nav-toggle` (Esc, outside click, resize) |
| `dismiss(key)` / `isDismissed(key)` | Session-only banner dismissal                           |
| `initBanners(root?)`                | Hide dismissed banners and wire `data-gs-dismiss`       |

### Stage and logos

| Function / constant                   | Description                                               |
| ------------------------------------- | --------------------------------------------------------- |
| `getStage(): Stage`                   | From `<html data-gs-stage>` (unknown → `stable`)          |
| `getFeedbackUrl(): string \| null`    | From `<html data-gs-feedback-url>` (validated)            |
| `renderStage(stage?, feedbackUrl?)`   | Fill badge, banner and feedback-link slots                |
| `initStage()`                         | Same, on load                                             |
| `normaliseStage(value): Stage`        | `'Early_Access'` → `'early-access'`; unknown → `'stable'` |
| `STAGES`, `STAGE_LABELS`              | The five stages and their labels                          |
| `darkVariant(src): string`            | `/brand/logo.svg` → `/brand/logo.dark.svg`                |
| `updateLogos(theme?)` / `initLogos()` | Swap `img[data-gs-logo]` for the theme                    |

### 2.x components (`data-component`)

Ported from the static design (`popover` is Facade's own). Each loads its own chunk (`dist/components/<name>.js`) when a
page first uses it; content added later is initialised, and removed content is torn down.

| Component          | Markup hook                                                                                                                                                              | Events (`facade:*`, bubbling, cancelable)                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `accordion`        | `[data-accordion-trigger]`, `[data-accordion-panel]`                                                                                                                     | `accordion-toggle`                                                                                                       |
| `attr-switch`      | radios in a `<fieldset>`; `data-attr`, `data-target`                                                                                                                     | `attr-switch`                                                                                                            |
| `carousel`         | `[data-carousel-track]`, `-slide`, `-prev`, `-next`, `-dots`, `-play`                                                                                                    | `slide-change`                                                                                                           |
| `combobox`         | `[data-combobox-input]`, `-listbox`, `-toggle`, `-value`, `-status`                                                                                                      | `combobox-change`                                                                                                        |
| `disclosure`       | button with `aria-controls`                                                                                                                                              | `disclosure-toggle`                                                                                                      |
| `dismissible`      | `[data-dismiss]`; `data-remember`                                                                                                                                        | `dismiss`                                                                                                                |
| `dropdown`         | `[data-dropdown-trigger]`, `[data-dropdown-menu]`                                                                                                                        | `dropdown-open`, `dropdown-close`, `dropdown-select`                                                                     |
| `footer`           | `[data-footer-group]`, `-year`, `-locale`, `[data-newsletter]`, `[data-back-to-top]`                                                                                     | `footer-subscribe`, `locale-change`                                                                                      |
| `form-validation`  | `[data-field]`, `[data-error]`, `[data-error-summary]`, `data-msg-*`, `data-match`                                                                                       | `form-invalid`, `form-valid`                                                                                             |
| `heading-anchors`  | a container of headings; `data-levels`, `data-no-anchor`                                                                                                                 | none                                                                                                                     |
| `kanban`           | `[data-kanban-columns]`, `-column`, `-cards`, `-card`, `-title`, `-grip`, `-add`, `-add-column`, `-progress`, `-progress-toggle`; `data-readonly`, `data-progress="off"` | `kanban-move`, `kanban-add`, `kanban-column-add`, `kanban-column-move`, `kanban-column-remove`, `kanban-progress-toggle` |
| `menu`             | `[data-menu-list]`, `-item`, `-trigger`, `-panel`, `-toggle`; `data-config`                                                                                              | `menu-open`, `menu-close`, `menu-mode`, `menu-mobile`                                                                    |
| `modal`            | `<dialog>`; `[data-modal-open]`, `[data-modal-close]`                                                                                                                    | `modal-open`, `modal-close`                                                                                              |
| `popover`          | `[popover]` + a `popovertarget` button; `data-placement`                                                                                                                 | none                                                                                                                     |
| `responsive-table` | `<table>` inside `[data-table-responsive]`; `data-label`                                                                                                                 | none                                                                                                                     |
| `scrollspy`        | `<nav>` of `#section` links; `data-offset`                                                                                                                               | `scrollspy-change`                                                                                                       |
| `sortable-table`   | `<table>`; `data-sort-type`, `data-sort-value`, `data-sort="false"`                                                                                                      | `table-sort`                                                                                                             |
| `stepper`          | `<form>`; `[data-stepper-step]`, `-goto`, `-prev`, `-next`, `-submit`                                                                                                    | `step-change`, `stepper-submit`                                                                                          |
| `tabs`             | `[role=tablist]`, `[role=tab]`, `[role=tabpanel]`                                                                                                                        | `tab-change`                                                                                                             |
| `theme-switcher`   | radios `system` / `light` / `dark`                                                                                                                                       | `themechange` (plus `gs:themechange`)                                                                                    |
| `toaster`          | region; `[data-toast]` triggers                                                                                                                                          | `toast-show`, `toast-dismiss`                                                                                            |
| `toc`              | `<nav>`; `data-source`, `data-levels`; builds its list if there is none                                                                                                  | `toc-change`                                                                                                             |
| `tooltip`          | `data-tooltip` or `aria-describedby`                                                                                                                                     | none                                                                                                                     |
| `tree-view`        | `[role=tree]`, `[role=treeitem]`, `[role=group]`                                                                                                                         | `tree-select`, `tree-toggle`                                                                                             |

**Kanban checklist progress:** a thin bar along the top of a card, e.g. 3 of 5 checklist items done.

```html
<li data-kanban-card>
  <progress data-kanban-progress value="3" max="5" aria-label="Checklist: 3 of 5 done"></progress>
  …
</li>
<button type="button" data-kanban-progress-toggle aria-controls="board-id">
  Checklist progress
</button>
```

`getInstance(board, 'kanban').setProgress(card, done, total)` adds, updates or (total 0) removes a
bar. It turns green when complete. The button (or `toggleProgress(visible?)`) shows and hides every
bar; save the choice from `facade:kanban-progress-toggle` `{ visible }`, and start hidden with
`data-progress="off"` on the board. After re-rendering cards, call `update()`.

| Function / constant                                             | Description                                                                  |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `COMPONENTS`                                                    | Names of the 20 shipped components                                           |
| `initComponents(root?): Promise<void>`                          | Initialise every `[data-component]` under `root` (idempotent)                |
| `watchComponents(root?): () => void`                            | Initialise now and as content is added; tear down removed content            |
| `destroyComponents(root?)`                                      | Tear down instances whose element left the document (`destroy()` if present) |
| `getInstance(element, name)`                                    | The component instance on an element, or `null`                              |
| `register(name, loader)`                                        | Add or override a component: `register('chart', () => import('./chart'))`    |
| `registerMenu(key, config)`                                     | Menu config for `<nav data-component="menu" data-config="key">`              |
| `showToast({ title?, message?, variant?, duration?, action? })` | 2.x toast in the `toaster` region (lazy). 1.x `toast()` is unchanged         |
| `markCurrentLinks(root?)`                                       | `aria-current="page"` on `nav` links to this page                            |
| `isCurrentUrl(href): boolean`                                   | Does a link point at the current page?                                       |
| `emit(element, name, detail?): boolean`                         | Dispatch `facade:<name>`; `false` when a listener cancelled it               |

---

## Node: server helpers

```js
import { headTags, htmlAttributes, logoHTML } from '@gracesoft-dev/facade/server';
```

| Function / constant                                                                                                   | Description                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `headTags({ nonce?, base?, title?, description?, url?, siteName?, themeColor?, themeColorDark?, fontsUrl? }): string` | Everything for `<head>`: theme-init script first (with nonce), body-font preload when `fontsUrl` is set, favicons, manifest, a theme-color per scheme, Open Graph (`og:image` = `brand/og.png`) |
| `htmlAttributes({ stage?, feedbackUrl?, env?, register?, density?, legacyThemeKeys? }): string`                       | Attributes for `<html>`: stage and feedback URL (empty when stable), `data-register`, `data-density`, `data-gs-theme-keys`. Throws on an unknown register or density                            |
| `stageFromEnv(env?): Stage`                                                                                           | Reads `GRACESOFT_STAGE`                                                                                                                                                                         |
| `feedbackUrlFromEnv(env?): string \| null`                                                                            | Reads `GRACESOFT_FEEDBACK_URL` (validated)                                                                                                                                                      |
| `logoHTML({ alt, kind?, brandUrl?, brandDir?, className? }): string`                                                  | Logo/wordmark markup; light/dark pair (no flash) when the `.dark.svg` file exists                                                                                                               |
| `stageBadgeHTML(stage?): string`                                                                                      | Stage badge markup ('' when stable)                                                                                                                                                             |
| `themeToggleHTML(): string`                                                                                           | The 3-state theme toggle button                                                                                                                                                                 |
| `themeInit(): { script, sha256, csp }`                                                                                | The inline script and its CSP hash                                                                                                                                                              |
| `REGISTERS`, `DENSITIES`                                                                                              | The allowed values                                                                                                                                                                              |
| `normaliseStage(value)`, `STAGES`, `STAGE_LABELS`, `STAGE_MESSAGES`                                                   | Stage helpers and copy                                                                                                                                                                          |

---

## Node: icons

```js
import { icon, listIcons } from '@gracesoft-dev/facade/icons';
```

| Function / constant                      | Description                                                                                                                                   |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `icon(name, { label?, class? }): string` | Inline SVG for one icon (no sprite needed), e.g. for SSR                                                                                      |
| `listIcons(set): string[]`               | All icon names in a set                                                                                                                       |
| `iconSets()`                             | The seven sets with label, licence and source folder                                                                                          |
| `parseIconName(name)`                    | `'ph-bold:gear'` → `{ set: 'ph-bold', icon: 'gear' }` (throws if malformed)                                                                   |
| `readIcon(name)`                         | `{ viewBox, attrs, body }` for one icon                                                                                                       |
| `buildSprite(set, only?): string`        | An SVG sprite (`<symbol id="name">` per icon)                                                                                                 |
| `scanIconNames(text): string[]`          | Every `set:name` reference in a string, plus 2.x `data-icon` hosts                                                                            |
| `scanIconHosts(text)`                    | 2.x `data-icon` hosts resolved like the runtime (`mail` → `lucide:mail`, `ph:x` + `data-icon-weight="bold"` → `ph-bold:x`), with source index |
| `pkgDir(name): string`                   | Folder of an installed package                                                                                                                |
| `PHOSPHOR_WEIGHTS`                       | `regular`, `thin`, `light`, `bold`, `fill`, `duotone`                                                                                         |

Programmatic favicon generation: `import { generateBrand } from '@gracesoft-dev/facade/brand'` takes the same options as `facade brand`.

---

## CLI (`facade`)

Run with `npx facade <command>` in a product.

### `facade brand`: favicons, manifest and brand files

```bash
npx facade brand --out public --name "GraceSoft Capture"
```

| Option                                | Default              | Description                                          |
| ------------------------------------- | -------------------- | ---------------------------------------------------- |
| `--brand <dir>`                       | `./brand`            | Folder with `logo-s.png`, logos, wordmarks, `og.png` |
| `--out <dir>`                         | `./public`           | Where to write output                                |
| `--name`, `--short-name`              | `GraceSoft`          | App name in `site.webmanifest` / Open Graph          |
| `--theme-color`, `--background-color` | `#372aac`, `#ffffff` | Manifest and `<meta name="theme-color">`             |
| `--base <path>`                       | `/`                  | URL path where `--out` is served                     |

Writes `favicon.ico` (16/32/48), `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`,
`site.webmanifest`, `brand/*` and `brand/head.html`. Warns if `logo-s.png` < 512×512 or `og.png` isn't 1200×630.
Needs `sharp` and `png-to-ico` (dev dependencies in the product).

### `facade icons`: icon sprites and search

| Command                                                                | Description                                                            |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `npx facade icons --out public/icons`                                  | Copy full sprites for every set                                        |
| `npx facade icons --out public/icons --scan resources,src`             | Only the icons referenced in those folders (warns about unknown names) |
| `npx facade icons --out public/icons --only lucide:house,ph-bold:gear` | Exactly these icons                                                    |
| `npx facade icons --sets lucide,ph-bold`                               | Limit full copies to some sets                                         |
| `npx facade icons --search arrow`                                      | Find icon names across all sets                                        |
| `npx facade icons --list ph-fill`                                      | List every icon in a set                                               |

### `facade check`: lint templates and CSS

```bash
npx facade check resources/views/welcome.blade.php resources/css/app.css
```

Reports, with file and line: unknown `gs-*` classes, raw colours (hex/rgb/hsl/oklch…), inline `style`
attributes, Tailwind arbitrary values (`bg-[#fff]`), Tailwind default palette classes (`bg-gray-500`),
hard-coded font names, and icon names that don't exist (`lucide:house` strings and 2.x `data-icon`
hosts). 2.x rules: unknown `data-component` names, and yellow, amber or highlighter used as a text
colour (unreadable on paper). Exits non-zero on problems, so it works in CI.

Warnings don't fail the run; they point at the 2.x way: 1.x tokens that `facade migrate` renames,
`gs-*` classes with a 2.x pattern, and colour primitives (`var(--gs-color-purple-600)`) used
outside a token definition, where a role token (`--gs-color-accent`) says what the colour is for.

Unknown `data-register`, `data-density` and `data-elevation` values are errors too. Two extras:

- `npx facade check --no-tailwind src` also reports Tailwind syntax (`md:`, `hover:`, `w-[12px]`), for products that don't use Tailwind.
- A comment turns named rules off, for the next CSS rule or the next line of markup, and must say why:
  `/* facade-check-ignore raw-colour: imitates WhatsApp */` or `<!-- facade-check-ignore raw-colour: … -->`.

### `facade migrate`: move from 1.x to 2.x names

```bash
npx facade migrate --dry-run resources src   # print what would change
npx facade migrate resources src             # rewrite in place
```

Rewrites 1.x tokens to their 2.x names (`--gs-text` → `--gs-color-text`, `--gs-space-4` →
`--gs-space-s`, `--gs-radius-md` → `--gs-radius-m`, …) in `.html`, `.blade.php`, `.astro`,
`.svelte`, `.vue`, JS/TS and CSS, from `scripts/migration-map.json`. Notes what it leaves alone:
1.x tokens with no 2.x equivalent and `gs-*` classes that have a 2.x pattern (both keep working).
Skips `node_modules`, `dist`, `vendor` and dot-folders. Running it twice changes nothing.

### `facade skill`: AI rules for Claude Code

```bash
npx facade skill            # → .claude/skills/gracesoft-facade/SKILL.md
npx facade skill --dir path # custom skills folder
```

---

## Blade components (`gracesoft/facade-blade`)

Optional Composer package for Laravel; outputs exactly the same markup as the CSS layer.

| Component                                           | Props                                                                                                                                     |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `<x-gs::head />`                                    | `title`, `description`, `nonce` (defaults to `Vite::cspNonce()`)                                                                          |
| `<x-gs::button>`                                    | `variant`, `size`, `href` (renders `<a>`), `type`, `block`, `icon`, `loading`, `disabled`                                                 |
| `<x-gs::field />`                                   | `name`, `label`, `as` (`input`/`textarea`/`select`), `type`, `id`, `help`, `error` (defaults to `$errors->first($name)`), `hint`, `value` |
| `<x-gs::check />`                                   | `name`, `label`, `type` (`checkbox`/`radio`/`switch`), `value`, `checked`                                                                 |
| `<x-gs::card>`                                      | `title`, `subtitle`, `variant`; slot `footer`                                                                                             |
| `<x-gs::badge>`                                     | `variant`                                                                                                                                 |
| `<x-gs::alert>`                                     | `variant` (incl. `brand`), `title`                                                                                                        |
| `<x-gs::dialog>`                                    | `id`, `title`, `size`, `static`; slot `footer`                                                                                            |
| `<x-gs::empty>`                                     | `title`; slots `icon`, `actions`                                                                                                          |
| `<x-gs::logo />`                                    | `kind` (`logo`/`wordmark`), `alt`                                                                                                         |
| `<x-gs::icon />`                                    | `name` (`set:icon`), `label`, plus any `class`                                                                                            |
| `<x-gs::stage-badge />`, `<x-gs::stage-banner />`   | (from config)                                                                                                                             |
| `<x-gs::theme-toggle />`                            | n/a                                                                                                                                       |
| `<x-gs::modal>` (2.x)                               | `id`, `title`, `size`, `side` (makes it a drawer), `static`; slot `footer`                                                                |
| `<x-gs::tabs>`, `<x-gs::tab-panel>` (2.x)           | `id`, `label`, `tabs` (`name => text`), `selected`, `vertical`, `manual`; panel `name`                                                    |
| `<x-gs::accordion>`, `<x-gs::accordion-item>` (2.x) | `multiple`, `flush`, `level`; item `title`, `open`                                                                                        |
| `<x-gs::dropdown>`, `<x-gs::dropdown-item>` (2.x)   | `label`, `align`, `variant`; item `href`, `variant`, `separator`                                                                          |
| `<x-gs::breadcrumb />` (2.x)                        | `items` (`text => url`), `label`                                                                                                          |
| `<x-gs::pagination />` (2.x)                        | `paginator` (`paginate()` or `simplePaginate()`), `label`                                                                                 |
| `@facadeHtmlAttributes([...])`                      | Directive for `<html>`: stage, feedback URL, register, density, legacy theme keys; pass `register` or `density` to override one page      |

Config (`config/facade.php`): `stage` (`GRACESOFT_STAGE`), `feedback_url` (`GRACESOFT_FEEDBACK_URL`),
`brand_path`, `brand_url`, `icons_url`, `icons_sprite_url`, `theme_color`, `theme_color_dark`,
`fonts_url` (`FACADE_FONTS_URL`: preload the body font from where `dist/fonts/` is served), `register`,
`density`, `theme_legacy_keys`, and `markup`: `'1.x'` (default) or `'2.x'`, the HTML that button, field,
check, card, badge, alert, dialog and empty print.

---

## Storage, events and CSP

| Item                  | Value                                                                                                                                                           |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `localStorage`        | `gs-theme` (`light` / `dark`; absent = system)                                                                                                                  |
| `sessionStorage`      | `gs-dismissed:<key>` for dismissed banners                                                                                                                      |
| `localStorage` (2.x)  | `facade:dismissed` (JSON list) for `dismissible` with `data-remember`                                                                                           |
| Cookies               | None                                                                                                                                                            |
| Events                | `gs:themechange` and `facade:theme-change` on `document` (`detail: { choice, theme }`); 2.x `facade:*` from components; `facade:ready` on `document` after init |
| Network               | Same-origin only (fonts, icon sprites); no third-party requests                                                                                                 |
| CSP                   | Works with `default-src 'self'`; allow `theme-init.js` by nonce or by the hash in `theme-init.json`                                                             |
| Environment variables | `GRACESOFT_STAGE`, `GRACESOFT_FEEDBACK_URL`                                                                                                                     |
