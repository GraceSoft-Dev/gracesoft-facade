# GraceSoft Facade

GraceSoft's shared UI framework: brand tokens, self-hosted fonts, `gs-*` components, light/dark/system
theming, Lucide + Phosphor icons, brand assets and product-stage tags for every GraceSoft product.
Works with Tailwind CSS v4 or without any build step. No third-party requests, strict-CSP friendly;
the only dependencies are the two icon libraries (SVG assets, no runtime JS).

**Status: stable.** `@gracesoft-dev/facade@1.0.0` is published on GitHub Packages. Setup: [docs/USING-FACADE.md](docs/USING-FACADE.md).

```css
/* app.css (Laravel, SvelteKit, Astro, React…) */
@import '@gracesoft-dev/facade/tailwind.css';
```

```html
<button class="gs-btn gs-btn--primary">Save settings</button>
```

## Documentation

| Doc                                            | What's in it                                                                     |
| ---------------------------------------------- | -------------------------------------------------------------------------------- |
| [docs/FEATURES.md](docs/FEATURES.md)           | Every feature, function, CLI option, attribute and component (reference)         |
| [docs/USING-FACADE.md](docs/USING-FACADE.md)   | Step-by-step setup for a product repo in GraceSoft-Dev (install, Laravel, CI)    |
| [docs/INTEGRATION.md](docs/INTEGRATION.md)     | Install, `<head>` + CSP, `brand/` folder, `facade brand`, stages, JS API, accent |
| [docs/MIGRATION-v2.md](docs/MIGRATION-v2.md)   | Moving a product from 1.x to 2.x: what changes, `facade migrate`, timeline       |
| [docs/BRAND.md](docs/BRAND.md)                 | Brand & design guideline: logo, colour, type, spacing, every component           |
| [docs/AI-RULES.md](docs/AI-RULES.md)           | Short rules to paste into a product's `CLAUDE.md` (or `facade skill`)            |
| [docs/AI-SMOKE-TEST.md](docs/AI-SMOKE-TEST.md) | How to verify the AI rules with a fresh session                                  |
| [docs/PROGRESS.md](docs/PROGRESS.md)           | Implementation log and decisions                                                 |
| [docs/PROGRESS-V2.md](docs/PROGRESS-V2.md)     | 2.x implementation log and decisions                                             |

## What's in the package

| Export                                     | Contents                                                                       |
| ------------------------------------------ | ------------------------------------------------------------------------------ |
| `@gracesoft-dev/facade/tailwind.css`       | Tailwind v4 + tokens + fonts + components + theme mapping (one-line setup)     |
| `@gracesoft-dev/facade/tailwind-theme.css` | Just the `@theme` mapping and `dark:` variant                                  |
| `@gracesoft-dev/facade/tokens.css`         | Design tokens (CSS custom properties, light/dark via `light-dark()`)           |
| `@gracesoft-dev/facade/fonts.css`          | Montserrat, Playfair Display, Source Code Pro (`./fonts/*.woff2`, `OFL.txt`)   |
| `@gracesoft-dev/facade/components.css`     | `gs-*` components in `@layer components`                                       |
| `@gracesoft-dev/facade/facade.css`         | tokens + fonts + components, for no-build pages                                |
| `@gracesoft-dev/facade/facade.js`          | Behaviour (theme, stage, logos, dialogs, toasts, nav, forms); auto-initialises |
| `@gracesoft-dev/facade/theme-init.js`      | Inline head script (apply theme before paint); hash in `theme-init.json`       |
| `@gracesoft-dev/facade/server`             | Node helpers: `headTags`, `htmlAttributes`, `logoHTML`, `stageFromEnv`, …      |
| `@gracesoft-dev/facade/icons`              | Node: `icon('lucide:house')` inline SVG, `listIcons`, `buildSprite`            |
| `@gracesoft-dev/facade/icons/*.svg`        | Lucide + Phosphor (6 weights) sprites; `<i data-gs-icon="ph-bold:gear">`       |
| `facade` CLI                               | `facade brand`, `facade icons`, `facade check`, `facade skill`                 |

## Development

```bash
pnpm install
pnpm build          # dist/: CSS layers, JS, types, fonts, theme-init hash, skill, brand webpage
pnpm dev            # build + playground at http://localhost:4321/playground/
pnpm lint           # stylelint (no raw colours outside tokens.css), eslint, prettier
pnpm test           # unit tests (Vitest): contrast, Tailwind output, theme, stage, components, docs
pnpm test:e2e       # Playwright: visual regression, axe, keyboard, CSP/privacy, responsive
pnpm ci:docker      # the whole CI pipeline on Linux (also creates Linux visual baselines)
pnpm build:site     # static playground + brand webpage in site/ (set BASE for sub-paths)
pnpm build:fonts    # regenerate subset woff2 files from _internal-docs/fonts
pnpm changeset      # describe a change for the next release
```

Playground pages: `/playground/` (kitchen sink), `/playground/components/`, `/playground/theme.html`
(Theming: a simulated single-page site), `/playground/brand.html` (Brand: a simulated multi-page site),
`/playground/tokens-only.html`, `/playground/guide/` (brand webpage).

## Licence

Code: [MIT](LICENSE). Fonts: SIL Open Font License 1.1 (`dist/fonts/OFL.txt`).
Icons: Lucide (ISC) and Phosphor (MIT), installed as dependencies; licences in `dist/icons/`.
