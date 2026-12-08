# Moving a product from Facade 1.x to 2.x

Facade 2.0 adopts the GraceSoft design language from `gracesoft-facade-static`: fluid type and
space, `light-dark()` colour roles, classless element styles, the static site header, menu,
footer and breadcrumb, and a `data-component` runtime.

**Nothing you wrote for 1.x stops working in 2.x.** Every 1.x token, `gs-*` class, attribute,
event, storage key, JS export, server helper and Blade component is kept for the whole 2.x line
(V2-D4). Some things look different, and a few cascade rules changed. This page lists both, then
the steps.

## What changes when you upgrade

### Breaking (check these)

| Change                                                                                                                                                                               | What to do                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Cascade layers.** All Facade CSS is in `@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities` (1.x used `@layer base` and `@layer components`).    | Your **unlayered** CSS now beats Facade whatever its specificity. Rules that used `!important` to beat Facade can drop it. If you put your own CSS in layers, declare their order after `facade`. |
| **Tailwind bridge.** Layer order is `theme, base, facade, components, utilities`, and **Preflight is not loaded** (Facade's reset replaces it).                                      | If your stylesheet imports `tailwindcss` itself, import the pieces instead (see [INTEGRATION.md](INTEGRATION.md#with-tailwind-v4-laravel-sveltekit-astro-react-)). Don't add Preflight back.      |
| **Browser floor.** CSS is built with Lightning CSS for Chrome/Edge 123+, Firefox 120+, Safari/iOS 17.5+ (`light-dark()`, `@property`, nesting, `:has()`). 1.x had no declared floor. | Older browsers get unstyled colour roles. Check your analytics before upgrading a product with an older audience.                                                                                 |
| **Status colours re-based** on the static scale. `--gs-danger*` now aliases the `error` roles.                                                                                       | Values change slightly; the token tests still hold every text/background pair to WCAG AA. Visual baselines that include alerts, badges or status tables will need updating.                       |
| **Element styles.** Headings, links, lists, tables, forms and code get classless styles from static (`facade.base`). Links inside text keep an underline.                            | Pages that relied on unstyled elements (bare `<table>`, `<pre>`) now look like the rest of GraceSoft. Wrap wide tables in a scroll region (`gs-table-wrap` or `data-table-scroll`).               |
| **`facade check` has warnings.** 1.x tokens, `gs-*` classes with a 2.x pattern, and colour primitives outside token definitions are reported as warnings.                            | Warnings never fail the run. Errors still do, including two new ones: unknown `data-component` names and yellow or amber text.                                                                    |

### New, opt-in

- **2.x tokens** with static's names behind the `gs` prefix: `--gs-color-text`, `--gs-space-s`, `--gs-step-0`, `--gs-text-h1-size`, `--gs-radius-m`. See [TOKENS.md](TOKENS.md).
- **`data-component` runtime**: accordion, carousel, combobox, disclosure, dismissible, dropdown, footer, form-validation, kanban, menu, modal, sortable-table, stepper, tabs, theme-switcher, toaster, tooltip, tree-view. Each loads only when a page uses it.
- **`data-icon` hosts**: `<span data-icon="mail"></span>` renders from the local sprites.
- **Facade utilities without Tailwind**: `@gracesoft-dev/facade/utilities.css`.
- **Head**: a theme-color per colour scheme (`themeColorDark` / `facade.theme_color_dark`) and an optional body-font preload (`fontsUrl` / `facade.fonts_url`).
- **Events**: `facade:theme-change` fires alongside `gs:themechange`; components emit bubbling `facade:*` events.

## Steps

1. **Update the package.**

   ```bash
   pnpm add @gracesoft-dev/facade@^2
   ```

2. **Check your stylesheet entry.** With Tailwind, `@import '@gracesoft-dev/facade/tailwind.css';`
   is all you need. Without Tailwind, import `@gracesoft-dev/facade/facade.css` (and
   `utilities.css` if you want Facade's utilities).

3. **See what the codemod would change, then run it.**

   ```bash
   npx facade migrate --dry-run resources src
   npx facade migrate resources src
   ```

   It rewrites 125 1.x token names to their 2.x names (`--gs-text` → `--gs-color-text`,
   `--gs-space-4` → `--gs-space-s`, `--gs-radius-md` → `--gs-radius-m`, …) in `.html`,
   `.blade.php`, `.astro`, `.svelte`, `.vue`, JS/TS and CSS. Running it twice changes nothing.
   It skips `node_modules`, `dist`, `vendor` and dot-folders.

4. **Read its notes.** The codemod doesn't guess. It lists:
   - 13 1.x tokens with no 2.x equivalent. They keep working through the 1.x aliases; replace
     them when the design calls for it.
   - `gs-*` classes that have a 2.x pattern (44 of 159). They keep working; move when you touch
     that markup.

5. **Lint.**

   ```bash
   npx facade check resources/views resources/css
   ```

   Fix errors. Warnings are your 2.x to-do list.

6. **Re-run your visual tests** and accept the intended changes (status colours, element
   styles, the theme-color pair). Nothing should move by more than that.

### Manual steps

- **Overrides of 1.x tokens.** If the product sets `--gs-accent` (or another 1.x token) to
  re-theme Facade, it still works: Facade's 1.x components keep reading 1.x names. When you
  migrate the product's own CSS, rename the override and its usages together (the codemod does
  both in one run), so they stay in step.
- **Storage.** `gs-theme` is unchanged. A choice saved by the static site under `facade:theme` is
  picked up once and moved to `gs-theme`.
- **Content-Security-Policy.** Unchanged: `theme-init` is still the only inline script, with the
  same nonce or hash mechanism. The hash is in `@gracesoft-dev/facade/theme-init.json`.

## Timeline

| Version | 1.x names                                                                                                                                                                             |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.x     | All work. `facade check` warns on the ones with a 2.x replacement.                                                                                                                    |
| 3.0     | Planned (V2-D4): the 1.x token aliases (`compat-v1.css`) and `gs-*` class aliases are removed. Whether `gs:themechange` and the `facade:theme` fallback go too is decided before 3.0. |

Every 1.x name and its 2.x replacement is in `node_modules/@gracesoft-dev/facade/scripts/migration-map.json`.
