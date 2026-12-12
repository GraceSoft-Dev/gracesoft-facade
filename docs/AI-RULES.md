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

## Facade 2.x

Everything above keeps working for the whole 2.x line. These rules add the 2.x API; `npx facade check` enforces them.

11. **Role tokens only.** In plain CSS use 2.x names: `--gs-color-text`, `--gs-color-text-muted`, `--gs-color-bg`, `--gs-color-bg-alt`, `--gs-color-surface`, `--gs-color-border`, `--gs-color-accent` (+ `-fill`, `-subtle`), `--gs-color-link`, and `--gs-color-{success,warning,error,info}` (+ `-subtle`, `-border`, `-fill`, and `--gs-color-on-*` for text on a fill). Spacing is `--gs-space-{3xs,2xs,xs,s,m,l,xl,2xl,3xl}` (fluid pairs such as `--gs-space-s-m`). Never use a primitive (`--gs-color-purple-600`) except when defining a token. 1.x names (`--gs-text`, `--gs-space-4`) still work, but `facade check` warns; `npx facade migrate` renames them.
12. **Never set text in yellow, amber or the highlighter colour.** It is unreadable on paper. Those colours are for backgrounds and marks only.
13. **Behaviour comes from `data-component`**, never from hand-written JS: `accordion`, `attr-switch`, `carousel`, `combobox`, `disclosure`, `dismissible`, `dropdown`, `footer`, `form-validation`, `heading-anchors`, `kanban`, `menu`, `modal`, `popover`, `responsive-table`, `scrollspy`, `sortable-table`, `stepper`, `tabs`, `theme-switcher`, `toaster`, `toc`, `tooltip`, `tree-view`. Any other name is an error. Content added later initialises by itself.
14. **2.x icons:** `<span data-icon="mail"></span>` (Lucide by default), `<span data-icon="ph:github-logo" data-icon-weight="bold"></span>` for Phosphor. They are decorative unless you add `data-icon-label="…"`.
15. **Utilities: Tailwind or Facade, not both.** With Tailwind v4, load the bridge and use Tailwind for layout. Without Tailwind, import `@gracesoft-dev/facade/utilities.css` and use its classes (`p-s`, `gap-m`, `bg-alt`, `container-fixed-l`).
16. Wide tables sit in a scroll region: `<div role="region" aria-labelledby="caption-id" tabindex="0" data-table-scroll>` (or `gs-table-wrap`).
17. **Pick the register for the page type** on `<html>`: `data-register="expressive"` (marketing), `"editorial"` (legal, docs, articles), `"quiet"` with `data-density="compact"` (admin, dashboards); leave it out for everything else. Never restyle components to get a mood.
18. **Layout order:** a layout hook first (`data-hero`, `data-band`, `data-section-intro`, `data-actions`, `data-logo-row`, `data-testimonial`, `data-card-grid`, `data-toolbar`, `data-app-shell`, `data-auth`, `data-error-page`), then a utility, then a few lines of scoped CSS with `--gs-*` tokens. In a product without Tailwind never write `md:`, `hover:` or `w-[…]`: they do nothing.
19. **Surfaces are sheets:** `class="sheet"`, height by `data-elevation` (`flat`, `raised`, `stacked`, `float`, `inset`). No custom shadows, no `overflow: hidden` on a sheet.
20. **Long text** goes in `<article class="prose">`. Policies use `data-legal` with `<ol data-clauses>` (numbers are automatic: never type "1.1"), `data-definitions`, `data-updated` and a `toc`. Don't invent legal wording.
21. **`<mark>`** is for the one phrase a reader must not miss. `data-highlight` is decoration for expressive headlines, twice a screen at most.
22. **Demos that imitate another app** (a WhatsApp chat) may use that app's colours, but only as custom properties on the demo's own root, with a comment that says why, and a visible label ("Simulated chat"):

    ```css
    /* facade-check-ignore raw-colour: imitates WhatsApp */
    .demo-chat {
      --demo-bubble: #d9fdd3;
    }
    ```

    The comment covers the next rule only and must give a reason. Never use it to get a colour Facade doesn't have.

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
| Groups               | `data-button-group` (joined `gs-btn`s), `data-input-group` (> `data-input-addon`, field, `gs-btn`), `data-list-group` on `ul` / `ol`, `data-floating` (field with `placeholder=" "`, then label)                                                                                                                         |
| Progress / loading   | `<progress value max aria-label>` (`data-variant`), `gs-spinner`, `data-skeleton` (`data-width="75"`); kanban card checklist: `<progress data-kanban-progress>`                                                                                                                                                          |
| Finding your way     | `<nav data-pagination>`, `<nav data-nav>` (`data-variant="pills"`), `data-component="tabs"`, `data-component="scrollspy"`                                                                                                                                                                                                |
| Drawer / popover     | `<dialog data-component="modal" data-variant="drawer">`; `<div popover data-component="popover">`; close button `<button data-close aria-label="Close">`                                                                                                                                                                 |
| Logo                 | `<img class="gs-logo gs-logo--wordmark" src="/brand/wordmark.svg" alt="…" data-gs-logo>` (`gs-logo-swap` when server-rendered)                                                                                                                                                                                           |
| Theme control        | New pages: `data-component="theme-switcher"`. 1.x: `gs-theme-toggle` (`data-gs-theme-toggle`) or `gs-theme-switch`                                                                                                                                                                                                       |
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

## 2.x example

```html
<div data-component="tabs">
  <div role="tablist" aria-label="Account">
    <button type="button" role="tab" aria-selected="true" aria-controls="tab-profile">
      <span data-icon="user"></span> Profile
    </button>
    <button type="button" role="tab" aria-controls="tab-billing">
      <span data-icon="credit-card"></span> Billing
    </button>
  </div>
  <div role="tabpanel" id="tab-profile"><p>Profile settings.</p></div>
  <div role="tabpanel" id="tab-billing"><p>Billing settings.</p></div>
</div>
```
