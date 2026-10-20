# GraceSoft Facade: rules for AI-written UI

Paste this into the product's `CLAUDE.md` (or install the `gracesoft-facade` skill). Full guideline: `node_modules/@gracesoft-dev/facade/docs/BRAND.md`.

## Hard rules

1. **Use a `gs-*` component whenever one exists** (list below). Never restyle one from scratch.
2. **Use Tailwind utilities for layout and spacing only**: `flex`, `grid`, `gap-*`, `p-*`, `m-*`, `w-*`, `max-w-*`, responsive prefixes.
3. **Never use raw colours, font names or arbitrary values.** No hex/rgb/hsl, no `bg-[#…]`, no `text-[13px]`, no `font-['…']`, no inline `style=""`. Tailwind's default palette does not exist here (`bg-indigo-600`, `text-gray-500` produce nothing).
4. **Never invent `gs-*` classes.** If something is missing, compose existing components with utilities, and flag it.
5. Colours come from role utilities only: `bg-bg`, `bg-bg-alt`, `bg-surface`, `bg-surface-hover`, `bg-accent`, `bg-accent-subtle`, `bg-brand`, `text-fg`, `text-fg-muted`, `text-accent-text`, `text-accent-contrast`, `border-border`, `border-border-strong`, and `{success,warning,danger,info}` with `-subtle`, `-text`, `-border`, `-contrast`. In plain CSS use the `var(--gs-…)` tokens.
6. Fonts: `font-sans` (default UI), `font-display` (one headline per view, or `gs-display`), `font-mono` (IDs, dates, code, or `gs-meta`).
7. Every page supports light and dark. Don't use `dark:` to pick colours; role utilities already switch.
8. Accessibility is required: visible labels, real `<button>`/`<a>` elements, `aria-label` on icon-only buttons, `aria-hidden="true"` on decorative icons, `alt` on images, keyboard operable, no colour-only meaning.
9. Icons: Lucide and Phosphor ship with Facade. Write `<i data-gs-icon="lucide:house"></i>` (sets: `lucide`, `ph`, `ph-thin`, `ph-light`, `ph-bold`, `ph-fill`, `ph-duotone`); in Blade use `<x-gs::icon name="lucide:house" />`. Add `data-gs-icon-label` / `label` only when the icon has meaning. Only use names that exist (`npx facade icons --search <term>`; `facade check` flags unknown ones). Never load icons, fonts or scripts from a CDN.
10. Copy: sentence case, plain verbs on buttons ("Save settings"), errors that say how to fix the problem.

## Components

| Need                 | Use                                                                                                                                                                                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Button / link button | `gs-btn` + `gs-btn--primary` (one per view) / `gs-btn--secondary` / `gs-btn--ghost` / `gs-btn--danger`; `gs-btn--sm`, `gs-btn--lg`, `gs-btn--icon`, `gs-btn--block`                                                                                                                                                      |
| Form field           | `gs-field` > `gs-label`, one of `gs-input` / `gs-textarea` / `gs-select`, `gs-help`, `gs-error`                                                                                                                                                                                                                          |
| Choice               | `<label class="gs-check">` wrapping `gs-checkbox` / `gs-radio` / `gs-switch` (`role="switch"`); group in `gs-fieldset` + `gs-legend`                                                                                                                                                                                     |
| Card                 | `gs-card` > `gs-card__header` (`gs-card__title`, `gs-card__subtitle`), `gs-card__body`, `gs-card__footer`; `gs-card--elevated`, `gs-card--flat`, `gs-card--interactive` + `gs-card__link`; colours `gs-card--neutral` / `gs-card--brand` / `gs-card--success` / `gs-card--warning` / `gs-card--danger` / `gs-card--info` |
| Status               | `gs-badge` + `gs-badge--success` / `gs-badge--warning` / `gs-badge--danger` / `gs-badge--info` / `gs-badge--accent`                                                                                                                                                                                                      |
| Tag / chip           | `gs-tag` (+ `gs-tag__remove` button)                                                                                                                                                                                                                                                                                     |
| Message              | `gs-alert` + `gs-alert--info` / `gs-alert--success` / `gs-alert--warning` / `gs-alert--danger` / `gs-alert--neutral` / `gs-alert--brand` (announcements); `gs-alert__icon`, `gs-alert__content`, `gs-alert__title`, `gs-alert__body`                                                                                     |
| Toast                | JS: `toast('Saved', { variant: 'success' })` (renders `gs-toast-region` / `gs-toast`)                                                                                                                                                                                                                                    |
| Modal                | `<dialog class="gs-dialog" id="x">` > `gs-dialog__header` (`gs-dialog__title`, `gs-dialog__close`), `gs-dialog__body`, `gs-dialog__footer`; open with `data-gs-dialog-open="x"`, close with `data-gs-dialog-close`                                                                                                       |
| Site header          | `gs-header` > `gs-header__inner` > `gs-header__brand`, `gs-header__nav` (`gs-nav` > `gs-nav__link`), `gs-header__actions` (+ `gs-header__menu-toggle` with `data-gs-nav-toggle`)                                                                                                                                         |
| Site footer          | `gs-footer` > `gs-footer__inner` > `gs-footer__brand`, `gs-footer__links` (Terms of Service, Privacy Policy), `gs-footer__meta`                                                                                                                                                                                          |
| Table                | `<div class="gs-table-wrap" role="region" aria-label="…" tabindex="0"><table class="gs-table">`; `gs-num` for numbers; header colour `gs-table--brand` (also `--neutral`, `--success`, `--warning`, `--danger`, `--info`); row colour `<tr class="gs-table__row--brand">` (same six)                                     |
| Nothing to show      | `gs-empty` > `gs-empty__icon`, `gs-empty__title`, `gs-empty__body`, `gs-empty__actions`; muted colours `gs-empty--neutral` / `gs-empty--brand` / `gs-empty--success` / `gs-empty--warning` / `gs-empty--danger` / `gs-empty--info`                                                                                       |
| Pricing              | `gs-pricing` > `gs-plan` (`gs-plan--featured`) > `gs-plan__name`, `gs-plan__price` (`gs-plan__amount`, `gs-plan__period`), `gs-plan__desc`, `gs-plan__features`, `gs-plan__cta`                                                                                                                                          |
| Logo                 | `<img class="gs-logo gs-logo--wordmark" src="/brand/wordmark.svg" alt="…" data-gs-logo>` (`gs-logo-swap` when server-rendered)                                                                                                                                                                                           |
| Theme toggle         | `gs-theme-toggle` (`data-gs-theme-toggle`) or `gs-theme-switch`                                                                                                                                                                                                                                                          |
| Stage                | `<span data-gs-stage-badge></span>` (renders `gs-stage-badge`), `<div data-gs-stage-banner></div>` (renders `gs-banner`)                                                                                                                                                                                                 |
| Layout helpers       | `gs-page` (on `<body>`: full-height, footer at the bottom), `gs-container`, `gs-display`, `gs-meta`, `gs-sr-only`, `gs-skip-link`, `gs-icon`, `gs-spinner`                                                                                                                                                               |

## Page skeleton

```html
<html lang="en">
  <head>
    <!-- theme-init inline script first, then app.css -->
  </head>
  <body class="gs-page">
    <a class="gs-skip-link" href="#main">Skip to content</a>
    <div data-gs-stage-banner></div>
    <header class="gs-header">…</header>
    <main id="main" class="gs-container py-10">…</main>
    <footer class="gs-footer">…</footer>
  </body>
</html>
```

## Example

```html
<section class="gs-card">
  <div class="gs-card__body grid gap-4">
    <h2 class="gs-card__title">Invite a teammate</h2>
    <div class="gs-field">
      <label class="gs-label" for="invite-email">Email</label>
      <input class="gs-input" id="invite-email" type="email" autocomplete="email" />
      <p class="gs-help">They'll get a link that expires in 7 days.</p>
    </div>
  </div>
  <footer class="gs-card__footer justify-end">
    <button class="gs-btn gs-btn--ghost" type="button">Cancel</button>
    <button class="gs-btn gs-btn--primary" type="submit">Send invite</button>
  </footer>
</section>
```
