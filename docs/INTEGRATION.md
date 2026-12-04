# Integrating Facade into a product

This guide covers installation, the `<head>` setup, the `brand/` folder, product stages and the
behaviour script. For design rules (colours, type, components) see [BRAND.md](BRAND.md).

## 1. Install

Facade is published to GitHub Packages by the `GraceSoft-Dev` organisation (npm scope `@gracesoft-dev`).
Add an `.npmrc` to the product and commit it (it holds no secret):

```ini
@gracesoft-dev:registry=https://npm.pkg.github.com
```

GitHub Packages needs a login even to install. Once per machine, sign in with a classic token that has
`read:packages` (enter your GitHub username, and the token as the password):

```bash
npm login --scope=@gracesoft-dev --auth-type=legacy --registry=https://npm.pkg.github.com
```

```bash
pnpm add @gracesoft-dev/facade
```

In CI, give the product repo read access on the package (Package settings → Manage Actions access),
then authenticate `setup-node` with `registry-url: https://npm.pkg.github.com`, `scope: '@gracesoft-dev'`
and `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}` (job permission `packages: read`).

### With Tailwind v4 (Laravel, SvelteKit, Astro, React, …)

One line in your main stylesheet (Laravel: `resources/css/app.css`):

```css
@import '@gracesoft-dev/facade/tailwind.css';

/* your usual @source lines */
@source '../views';
```

This brings in Tailwind's theme and utilities, Facade's tokens, fonts, reset, element styles and
components, and the theme mapping, and removes Tailwind's default palette. Layer order:

```css
@layer theme, base, facade, components, utilities;
```

so a Tailwind utility always beats a Facade component (`gs-btn w-full` is full width), and your own
unlayered CSS beats both. **Preflight is not loaded:** Facade's reset (`@layer facade.reset`)
replaces it, so the two never fight. If you configure Tailwind yourself, keep it that way and
import the pieces instead of `tailwindcss`:

```css
@layer theme, base, facade, components, utilities;
@import 'tailwindcss/theme.css' layer(theme);
@import 'tailwindcss/utilities.css' layer(utilities);
@import '@gracesoft-dev/facade/tokens.css';
@import '@gracesoft-dev/facade/fonts.css';
@import '@gracesoft-dev/facade/components.css';
@import '@gracesoft-dev/facade/tailwind-theme.css';
```

**Never load Facade's `utilities.css` with Tailwind.** Both define `container`, `grid`,
`rounded-*`, `font-*`, `leading-*`, `gap-*` and `text-*` with different meanings. With the bridge,
Tailwind's names map to Facade tokens (`p-s`, `gap-m-l`, `text-h1`, `rounded-s`, `bg-error-subtle`;
1.x names such as `bg-brand` and `text-fg` still work).

The reset is on by default in `components.css` / `facade.css`. It sits in the lowest layer, so a
product with its own reset (an existing Laravel app) wins over it without `!important`.

### Without a build step (Tauri, static HTML)

Copy `node_modules/@gracesoft-dev/facade/dist/` into your static folder and link:

```html
<link rel="stylesheet" href="/facade/facade.css" />
<script type="module" src="/facade/facade.js"></script>
```

`facade.css` = `tokens.css` + `fonts.css` + `components.css`. Keep `dist/fonts/` next to it.
Without Tailwind you can add the opt-in utility classes (`p-s`, `gap-m`, `bg-alt`, …):
`<link rel="stylesheet" href="/facade/utilities.css" />` (see `examples/plain`).

## 2. `<head>`

The theme must be applied before first paint. Inline `dist/theme-init.js` **first** in `<head>`:

```html
<script nonce="{{ $cspNonce }}">
  /* contents of @gracesoft-dev/facade/theme-init.js */
</script>
```

- **Nonce-based CSP:** add your per-request nonce as above.
- **Hash-based CSP:** omit the nonce and add the published hash to `script-src`. It is in
  `@gracesoft-dev/facade/theme-init.json` (`csp` field, e.g. `'sha256-…'`). The inline content must be
  byte-identical to `theme-init.js`, so don't reformat it.
- `'unsafe-inline'` is never required. Facade sets no inline styles and makes no third-party requests,
  so `default-src 'self'` works.

Node products can render the whole head block:

```js
import { headTags, htmlAttributes } from '@gracesoft-dev/facade/server';

const html = `<!doctype html>
<html lang="en"${htmlAttributes()}>
<head>
  ${headTags({ nonce: res.locals.nonce, url: req.url, title: 'GraceSoft Capture' })}
  …`;
```

Laravel (Blade):

```blade
@php($facade = json_decode(file_get_contents(base_path('node_modules/@gracesoft-dev/facade/dist/theme-init.json')), true))
<script nonce="{{ Vite::cspNonce() }}">{!! $facade['script'] !!}</script>
```

## 3. The `brand/` folder

Each product keeps its brand files in a `brand/` folder at the project root. Facade only ever refers
to them **by filename**, so replacing a file replaces the brand with no code changes.

| File                | Required | Purpose                                              |
| ------------------- | -------- | ---------------------------------------------------- |
| `logo.svg`          | ✅       | Product initials mark, brand colours (light theme)   |
| `logo.dark.svg`     |          | Dark-theme variant (usually the white colourway)     |
| `logo-s.png`        | ✅       | Square mark, **≥ 512×512**. Source for every favicon |
| `wordmark.svg`      | ✅       | Company + product wordmark (light theme)             |
| `wordmark.dark.svg` |          | Dark-theme variant                                   |
| `og.png`            | ✅       | Open Graph image, 1200×630                           |

`.dark` variants are optional. Without them, the light file is used in both themes.

### Generate derived assets

```bash
pnpm add -D sharp png-to-ico   # once; only the CLI needs them
pnpm exec facade brand --out public --name "GraceSoft Capture"
```

This writes to `public/`: `favicon.ico` (16/32/48), `favicon-32.png`, `apple-touch-icon.png` (180),
`icon-192.png`, `icon-512.png`, `site.webmanifest`, copies the brand files to `public/brand/`, and
writes `public/brand/head.html` with the matching `<link>`/`<meta>` tags. It warns if `logo-s.png`
is smaller than 512×512 or `og.png` is missing or the wrong size. Options: `--brand <dir>`,
`--base <url path>`, `--short-name`, `--theme-color`, `--background-color`.

Re-run it whenever `brand/` changes (or add it to your build).

### Showing logos

```html
<img
  class="gs-logo gs-logo--wordmark"
  src="/brand/wordmark.svg"
  alt="GraceSoft Capture"
  data-gs-logo
/>
```

`facade.js` swaps to `wordmark.dark.svg` in dark mode, and falls back to the light file if the dark
one doesn't exist. Server-rendered products can avoid any swap flicker with `logoHTML()` from
`@gracesoft-dev/facade/server`, which checks for the `.dark` file and renders a CSS-switched pair.

## 4. Product stage (alpha / beta tags)

Stages: `alpha`, `beta`, `early-access`, `preview`, `stable` (renders nothing).

Set it once per product:

- **Env var:** `GRACESOFT_STAGE=beta` (and optionally `GRACESOFT_FEEDBACK_URL=https://…`).
- **HTML:** `<html data-gs-stage="beta" data-gs-feedback-url="https://…">`.

Node: `htmlAttributes()` from `@gracesoft-dev/facade/server` reads both env vars and emits the attributes.
Laravel:

```blade
{{-- config/services.php: 'gracesoft' => ['stage' => env('GRACESOFT_STAGE', 'stable'), 'feedback_url' => env('GRACESOFT_FEEDBACK_URL')] --}}
<html lang="en"
      data-gs-stage="{{ config('services.gracesoft.stage') }}"
      @if(config('services.gracesoft.feedback_url')) data-gs-feedback-url="{{ config('services.gracesoft.feedback_url') }}" @endif>
```

Then place slots; `facade.js` fills them:

```html
<div data-gs-stage-banner></div>
<!-- dismissible top banner -->
<span data-gs-stage-badge></span>
<!-- badge beside the wordmark -->
<a data-gs-feedback-link href="#">Send feedback</a>
<!-- hidden when no URL is set -->
```

Banner dismissal lasts for the browser session (`sessionStorage`). Facade sets no cookies.

## 5. Behaviour script

`facade.js` auto-initialises on load: theme controls, logos, stage UI, dismissible banners and the
interactive components. To control initialisation yourself, add `data-gs-no-auto-init` to `<html>` and
call `initFacade()`.

```js
import { setTheme, cycleTheme, renderStage, initFacade } from '@gracesoft-dev/facade/facade.js';
```

Theme API: `getThemeChoice()`, `resolveTheme()`, `setTheme('light' | 'dark' | 'system')`,
`cycleTheme()`, and the `gs:themechange` event on `document`.

## 6. Icons (Lucide + Phosphor)

Both libraries are dependencies of `@gracesoft-dev/facade`, so they are installed whenever Facade is. No extra install, no CDN.

| Set            | Name prefix                                                                     | Style                         |
| -------------- | ------------------------------------------------------------------------------- | ----------------------------- |
| Lucide (ISC)   | `lucide:`                                                                       | 2px outline, 24×24            |
| Phosphor (MIT) | `ph:` (regular), `ph-thin:`, `ph-light:`, `ph-bold:`, `ph-fill:`, `ph-duotone:` | six weights, same 1,512 names |

**1. Serve the sprites** (once, and in your build). Icons are SVG sprites served from your own origin:

```bash
npx facade icons --out public/icons                       # every icon in every set
npx facade icons --out public/icons --scan resources,src  # only the icons your files use (recommended for production)
```

Sprites must be same-origin (browsers don't allow cross-origin `<use>`). If they live somewhere other than `/icons/`, say so on `<html data-gs-icons="/assets/icons/">` (Blade: `config('facade.icons_sprite_url')`). Vite users can also import a URL directly: `import url from '@gracesoft-dev/facade/icons/lucide.svg?url'`.

**2. Use them:**

```html
<i data-gs-icon="lucide:house"></i>
<!-- decorative -->
<i data-gs-icon="ph-bold:gear" data-gs-icon-label="Settings" class="gs-icon--lg"></i>
```

```blade
<x-gs::icon name="ph-duotone:sparkle" label="New" />
```

```js
// Browser (from facade.js)
import { createIcon, iconHTML, renderIcons } from '@gracesoft-dev/facade/facade.js';
button.append(createIcon('lucide:download'));
renderIcons(container); // placeholders added later are picked up automatically too

// Node / SSR: inline SVG, no sprite needed
import { icon } from '@gracesoft-dev/facade/icons';
html += icon('lucide:house', { class: 'gs-icon--lg', label: 'Home' });
```

**3. Find icons:** open the playground's **Icons** page (search, switch set or weight, click to copy as HTML, Blade, Node or a bare name), or from a terminal:

```bash
npx facade icons --search arrow
npx facade icons --list ph-fill
```

`facade check` reports any icon name that doesn't exist. Licences ship in `dist/icons/LICENSE-*.txt`, and `facade icons` copies them next to the sprites.

## 7. Product accent

Products may override only the accent pair:

```css
:root {
  --gs-accent: #115e59; /* ≥ 4.5:1 against Black 100 (#e5e5e5) */
  --gs-accent-contrast: #fff;
}
```

Hover, link, subtle and focus colours derive from it in both themes. Fonts, radii and the base
palette stay shared.
