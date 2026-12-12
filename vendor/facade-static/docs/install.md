# Using Facade in a product

`@gracesoft/facade` ships built CSS, JavaScript and fonts. Build it here with `npm run build`; products
install it from the registry once it's published (see "Publishing" below).

## Install

```bash
npm install @gracesoft/facade
```

## What the package exports

| Import | File | Use |
|---|---|---|
| `@gracesoft/facade/css` | `dist/css/facade.css` | Everything: reset, tokens, base, components, utilities, print |
| `@gracesoft/facade/css/core` | `dist/css/core.css` | Everything except Facade's utilities (products on Tailwind, D8) |
| `@gracesoft/facade/css/tokens` | `dist/css/tokens.css` | Custom properties only |
| `@gracesoft/facade/css/components/<name>` | `dist/css/components/<name>.css` | One component, already in `@layer facade.components` |
| `@gracesoft/facade/js` (or the bare name) | `dist/js/facade.js` | `start()`, `init()`, `register()`, `get()`, `toast()` |
| `@gracesoft/facade/js/components/<name>` | `dist/js/components/<name>.js` | One component module (default export `init(element)`) |
| `@gracesoft/facade/fonts/<family>/<file>` | `dist/fonts/…` | Self-hosted woff2 and each family's `OFL.txt` |
| `@gracesoft/facade/tailwind` | `dist/tailwind.css` | The Tailwind v4 bridge (see `docs/tailwind.md`) |

All CSS is in the `facade.*` cascade layers, so the product's own unlayered CSS always wins.

## Vite (Laravel, plain Vite)

```js
// resources/js/app.js
import "@gracesoft/facade/css";
import { start } from "@gracesoft/facade/js";

await start(); // icons, every [data-component] on the page, aria-current on nav links
```

Vite copies the fonts the CSS references into the build. A page only downloads the component modules
its `data-component` attributes name.

After rendering new markup (Livewire, Alpine, a fetch), initialise just that part:

```js
import { init } from "@gracesoft/facade/js";
await init(container);
```

## Astro / other bundlers

The same two imports work in any bundler that understands `exports` and CSS imports. In Astro, put them in
the layout's frontmatter (`import "@gracesoft/facade/css";`) and call `start()` from a client `<script>`.

## Page setup

```html
<html lang="en" data-register="quiet" data-density="compact">  <!-- optional: register and density (D7) -->
<head>
    <meta name="color-scheme" content="light dark">
    <meta name="facade-root" content="/">  <!-- where root-relative paths in nav config resolve from -->
</head>
```

- `data-theme="light|dark"` on `<html>` forces a theme; without it Facade follows the system.
- Registers: `expressive` (marketing), `editorial` (legal, docs), `quiet` (admin). Densities:
  `spacious`, `comfortable` (default), `compact`. Both nest on any container.

## Tailwind products

Load `css/core` (no Facade utilities) and build the bridge with Tailwind v4. See `docs/tailwind.md`.

## Updates

Copy `docs/product-setup/renovate.json` (or the Dependabot pair in the same folder) into the product. Minor
and patch releases merge themselves once the product's CI passes; majors wait for a person and come with
migration notes in `CHANGELOG.md`.

## Publishing (this repo)

1. Every change that products will see adds a changeset: `npx changeset`.
2. On `main`, the Release workflow opens a "Version packages" PR. Merging it runs `npm run release`.
3. Publishing is blocked while `package.json` has `"private": true`. Before the first release, decide
   the registry (npm `@gracesoft` or GitHub Packages) and whether Facade is internal-only (open questions in
   `docs/decisions.md`). Then set `private: false`, add `publishConfig`, and add the `NPM_TOKEN` secret.
