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

### Without Tailwind (Astro, SvelteKit, any Vite site)

Import two stylesheets instead of the bridge, in this order:

```css
/* src/styles/site.css */
@import '@gracesoft-dev/facade/facade.css'; /* tokens, fonts, reset, elements, components */
@import '@gracesoft-dev/facade/utilities.css'; /* optional: p-s, gap-m, bg-alt, container-fixed-l */
```

Vite copies and fingerprints the fonts; there is nothing to configure. How to write layout without
Tailwind: [USING-FACADE.md](USING-FACADE.md#9-layout-without-tailwind).

#### Astro

Checked with Astro 7. The layout:

```astro
---
// src/layouts/Layout.astro
import '../styles/site.css';
import { headTags } from '@gracesoft-dev/facade/server';

const { title, description, register } = Astro.props;
const head = headTags({ title, description, url: Astro.url.href, siteName: 'GraceSoft' });
---

<!doctype html>
<html lang="en" data-register={register}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <Fragment set:html={head} />
  </head>
  <body>
    <slot />
    <script>
      import '@gracesoft-dev/facade/facade.js';
    </script>
  </body>
</html>
```

- `headTags()` prints `theme-init` first, then favicons, manifest, theme colours and Open Graph. Run
  `npx facade brand --out public` before `astro build` so those files exist. Leave out tags it
  already prints.
- The `<script>` has no attributes on purpose: Astro then bundles `facade.js`, and each component's
  code loads only on pages that use it.

**Content-Security-Policy.** Astro hashes the scripts it bundles, but not HTML added with `set:html`,
so give it the hash of `theme-init`. Read it from the package and it stays right after updates:

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import { themeInit } from '@gracesoft-dev/facade/server';

export default defineConfig({
  site: 'https://example.com',
  security: {
    csp: {
      directives: ["default-src 'self'", "img-src 'self' data:", "base-uri 'self'"],
      scriptDirective: {
        resources: ["'self'"],
        hashes: [themeInit().csp.replaceAll("'", '')],
      },
      styleDirective: { resources: ["'self'"] },
    },
  },
});
```

`img-src data:` is for the paper grain, the only `data:` image Facade uses. In `astro dev`, Vite
injects styles inline and this policy would block them: set `security.csp` to `false` for dev.

**Icons.** Use Facade's icons at build time instead of reading `lucide-static` yourself. You get
inline SVG: no sprite to serve and no CSP change.

```astro
---
// src/components/Icon.astro
import { icon } from '@gracesoft-dev/facade/icons';
const { name, label } = Astro.props;
---

<Fragment set:html={icon(name, { label })} />
```

```astro
<a href="/pricing">Pricing <Icon name="lucide:arrow-right" /></a>
```

An unknown name fails the build. Only `data-icon` markup that `facade.js` fills in needs sprites
(`npx facade icons --out public/icons --scan src`).

**Logos.** Print both files and let CSS show the right one, with no flash and no script:

```html
<a href="/" aria-label="GraceSoft home">
  <img src="/brand/wordmark.svg" alt="" width="160" height="32" data-theme-logo="light" />
  <img src="/brand/wordmark.dark.svg" alt="" width="160" height="32" data-theme-logo="dark" />
</a>
```

**Deploying on Vercel.** Commit `.npmrc` with the registry and a variable, never the token itself:

```ini
@gracesoft-dev:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
```

Then, in the Vercel project's environment variables, someone with access adds `NPM_TOKEN`: a classic
token with `read:packages` only, ideally from a machine account, marked sensitive, for Production and
Preview. On your own computer either set `NPM_TOKEN` too, or keep the second line out of the
committed file and put all of it in Vercel's `NPM_RC` variable.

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

### A theme choice saved by an older site

Facade stores the choice under `gs-theme`. If the product used another key, name it on `<html>` and
`theme-init` moves a saved `light` or `dark` over before the first paint, so nobody loses their theme:

```html
<html lang="en" data-gs-theme-keys="gracesoft-theme"></html>
```

Several keys are separated by spaces; the first one with a usable value wins, and all of them are
removed. A choice already in `gs-theme` is never overwritten. The script doesn't change, so neither
does its CSP hash. Node: `htmlAttributes({ legacyThemeKeys: ['gracesoft-theme'] })`. Laravel:
`theme_legacy_keys` in `config/facade.php`. Remove it once returning visitors have come back (six
months is plenty).

### Register and density

Both are attributes on `<html>`: `data-register="expressive"`, `"editorial"` or `"quiet"`, and
`data-density="spacious"`, `"comfortable"` or `"compact"`. From helpers:
`htmlAttributes({ register: 'quiet', density: 'compact' })`, or
`@facadeHtmlAttributes(['register' => 'quiet'])` in Blade. Unknown values throw. What each one is
for: [BRAND.md](BRAND.md#registers).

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

A product changes its ink by re-pointing the eight accent steps. Buttons, links, hover, tints and
focus follow, in both themes:

```css
:root {
  --gs-color-accent-50: #f0fdfa;
  --gs-color-accent-100: #ccfbf1;
  --gs-color-accent-200: #99f6e4;
  --gs-color-accent-300: #5eead4; /* dark theme: ≥ 4.5:1 on #413930 */
  --gs-color-accent-600: #115e59; /* light theme: ≥ 4.5:1 on #e8dcc0 */
  --gs-color-accent-700: #134e4a;
  --gs-color-accent-800: #134e4a;
  --gs-color-accent-950: #042f2e;
}
```

The 1.x pair `--gs-accent` / `--gs-accent-contrast` still recolours fills, but links, hover, tints
and focus rings stay purple: move to the steps. Fonts, radii and paper stay shared.

## 8. Widgets in Shadow DOM

A widget that other sites embed (Concierge's `<gs-concierge>`) keeps its own styles in a shadow
root. Facade's classes and element styles don't reach inside, but **custom properties do**. So read
the roles, with a fallback for pages that don't load Facade:

```css
/* inside the shadow root */
:host {
  --_surface: var(--gs-color-surface-float, light-dark(#fffdf9, #3b342b));
  --_text: var(--gs-color-text, light-dark(#221d18, #ede6d8));
  --_accent: var(--gs-color-accent-fill, light-dark(#372aac, #a79fe4));
  --_on-accent: var(--gs-color-on-accent, light-dark(#fdfbf6, #120e3f));
  --_font: var(--gs-font-sans, system-ui, sans-serif);
  --_radius: var(--gs-radius-m, 0.5rem);
  color-scheme: inherit;
}

.panel {
  background: var(--_surface);
  color: var(--_text);
  font-family: var(--_font);
  border-radius: var(--_radius);
}
```

- **Theme:** on a Facade page the host inherits `color-scheme` from `data-theme`, so `light-dark()`
  follows the visitor's choice. Elsewhere set it yourself: `:host { color-scheme: light dark; }`.
- **Name your own properties** with a `--_` prefix and read Facade's only in `:host`. That is one
  place to change, and the fallbacks are the only raw colours in the widget.
- **Fonts** named in the page work inside the shadow root. Don't load them from the widget: a host
  page without Facade should get its system font, not another download.
- **Behaviour:** `facade.js` doesn't look inside shadow roots. Call
  `initComponents(shadowRoot)` if you use `data-component` there, and bring the component CSS.
