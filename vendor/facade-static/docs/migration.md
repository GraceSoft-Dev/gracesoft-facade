# Migrating a product to the paper revamp

For products that use the pre-revamp Facade (`styles/main.css` copied in, or loaded from this repo) and
are moving to `@gracesoft/facade`. Nothing public was removed. The changes are about **order**
(cascade layers), **new hooks** and a few **renamed tokens** with aliases kept.

Checked against `main` at the start of the revamp: 0 utility classes removed (56 added), 0 tokens
removed (138 added).

## 1. Install and swap the stylesheet

```bash
npm install @gracesoft/facade
```

| Before | After |
|---|---|
| `<link rel="stylesheet" href="/facade/styles/main.css">` | `import "@gracesoft/facade/css";` |
| Facade + Tailwind side by side | `import "@gracesoft/facade/css/core";` and the Tailwind bridge (`docs/tailwind.md`) |
| `<script type="module" src="/facade/scripts/main.js">` | `import { start } from "@gracesoft/facade/js"; await start();` |

Add `<meta name="facade-root" content="/">` to pages that use root-relative paths in the nav config. The
bundled script can't work out the site root from its own URL any more.

## 2. Cascade layers: your overrides now win without `!important`

All of Facade now sits in `facade.reset, tokens, base, components, utilities, print`. **Any unlayered
CSS in the product beats every Facade rule, whatever the specificity.**

- Remove `!important` and specificity hacks that were added only to beat Facade.
- Watch for the opposite: a broad product rule (`a { color: … }`, `button { … }`) used to lose to
  Facade's more specific selectors and now wins. Search the product CSS for bare element selectors and
  either delete them or put them in a layer of their own *before* Facade's:
  `@layer product.base, facade.reset, …;`.
- Component selectors are wrapped in `:where()` (zero specificity), so one class is enough to restyle them.

## 3. Tokens

| Old | New | Status |
|---|---|---|
| `--shadow-s` | `--elevation-raised` | alias kept, deprecated |
| `--shadow-m` | `--elevation-stacked` | alias kept, deprecated |
| `--shadow-l` | `--elevation-float` | alias kept, deprecated |
| `--color-surface` for menus and popovers | `--color-surface-float` | old still works; new matches the paper look |
| — | `--color-surface-raised`, `--color-surface-inset`, `--desk-bg`, `--color-paper-*` | new |

Find the deprecated names:

```bash
grep -rn -- "--shadow-[sml]\b" resources/ src/
```

The aliases will be removed in the next major release.

## 4. Markup hooks that changed

| Component | Change |
|---|---|
| Breadcrumb | Needs `data-breadcrumb` on the `<nav>`. Its CSS moved from `facade.css` to `components/navigation.css`. |
| Pagination | Needs `data-pagination` on the `<nav>`; jump/per-page forms take `data-pagination-form`. |
| Buttons | Bare `<button>` is the primary button. Use `data-variant="secondary|tertiary|ghost|danger|link"` for the others. |
| Responsive tables | New and optional: wrap in `[data-table-responsive]` and add `responsive-table` to `data-component` to stack rows into cards in narrow containers. |
| Sortable tables | Wide tables go inside `<div role="region" aria-label="…" tabindex="0" data-table-scroll>`. |
| Tooltips and popovers | No markup change. Anchor positioning is set by the script. Use `data-placement="center"` for a centred popover. |

New hooks you can adopt, all optional: `data-register="expressive|editorial|quiet"`,
`data-density="spacious|comfortable|compact"`, `.sheet`, and the layout hooks in
`styles/components/layouts.css` (`data-hero`, `data-app-shell`, `data-toolbar`, `data-auth`,
`data-error-page`, …). The templates in `templates/` show each one.

## 5. Behaviour changes in the scripts

- `markCurrentLinks()` now compares the query string as well as the path. `?page=2` and `?page=3` are no
  longer both marked `aria-current="page"`. If a product relied on the old behaviour for filtered list
  links, mark the link yourself.
- `init(container)` replaces any hand-written per-component bootstrapping after Livewire/Alpine/fetch
  updates.

## 6. Check the product

1. `npm run build` in the product: no missing-file warnings for fonts.
2. Load the pages in both themes. Look for rules from step 2 that now win when they used to lose.
3. Run the product's own accessibility checks. Facade's contrast pairs are already audited (420 pairs,
   0 failing), but product colours that are layered on top are not.
