# Facade — Implementation progress

Running log of implementation against [`_internal-docs/02-milestones.md`](../_internal-docs/02-milestones.md).
Checklist boxes are ticked in that file as each milestone lands; this file records what was built, decisions taken along the way, and anything that needs a human.

| Milestone                  | Status  |
| -------------------------- | ------- |
| M0 Foundation              | ✅ Done |
| M1 Tokens & fonts          | ✅ Done |
| M2 Tailwind layer          | ✅ Done |
| M3 Theming                 | ✅ Done |
| M4 Brand assets & stage    | ✅ Done |
| M5 Core components         | ⏳      |
| M6 Playground              | ⏳      |
| M7 Brand guideline & rules | ⏳      |
| M8 Pilot adoption          | ⏳      |
| M9 v1.0 release            | ⏳      |
| M10 Adapters               | ⏳      |

---

## M0 — Foundation (2026-10-19)

**Built**

- Standalone repo (`gsDavina/gracesoft-facade`), pnpm 9, Vite 8 library mode, TypeScript 6 (strict).
- `pnpm build` → `scripts/clean.mjs` → `vite build` (JS) → `scripts/build-css.mjs` (CSS layers) → `scripts/build-meta.mjs` (theme-init hash + export check).
- Stylelint (`stylelint-config-standard` + `color-no-hex`, `color-named: never`, colour functions disallowed outside `tokens.css`, `gs-` class prefix enforced), ESLint 10 flat config + typescript-eslint, Prettier.
- Vitest (jsdom) for unit tests, Playwright + `@axe-core/playwright` for E2E.
- Changesets configured (`.changeset/config.json`, restricted access).
- GitHub Actions: `ci.yml` (lint → typecheck → build → unit → audit → Playwright), `update-snapshots.yml` (manual, commits Linux visual baselines), `release.yml` (manual changesets publish to GitHub Packages).
- `package.json` named `@gracesoft/facade`, `publishConfig.registry` = GitHub Packages, full `exports` map.
- `scripts/serve.mjs`: zero-dependency static server that serves the playground under a strict CSP (`default-src 'self'`) with a per-request nonce.

**Decisions**

- Standalone repo rather than a monorepo with Footing (the repo already existed standalone).
- TypeScript pinned to 6.0 because typescript-eslint does not yet support TS 7.
- CSS is assembled by a small Node script rather than Vite: Vite's library mode is JS-first and the CSS layers are plain files that only need `@import` inlining.
- Visual baselines are stored per platform (`tests/e2e/__screenshots__/{platform}`); CI generates missing Linux baselines and the `Update snapshots` workflow commits them.
- Release workflow is manual-only so a push to `main` can never publish by accident.

## M1 — Tokens & fonts (2026-10-19)

**Built**

- `src/tokens/tokens.css`: Purple (brand) and Black palettes from the brand guideline; semantic green/amber/red/blue scales; role tokens for surfaces, borders, text, brand/accent and semantic states; type scale, leading, tracking; 4px spacing scale; radii; borders/focus; shadows; z-index; motion (zeroed under `prefers-reduced-motion`).
- Theming via `light-dark()` + `color-scheme`: `data-theme="light|dark"` on `<html>` (or any subtree) picks the scheme; without it the OS preference applies, so `tokens.css` alone works with no JS.
- Dark-mode role assignments follow the brand guideline's Dark Mode section exactly (Black 950/900/800/700 surfaces, Black 50/300/500 text, Purple 300-equivalent links, Purple 600 button fill).
- Accent: products override `--gs-accent` (+ `--gs-accent-contrast`); hover, link, subtle and focus colours are derived with `color-mix()`, so they re-theme automatically.
- `scripts/build-fonts.mjs`: subsets the official variable TTFs to Latin + Latin Extended `.woff2` (12 files, normal + italic) with `subset-font`, keeps the `wght` axis, writes `fonts.css` (`font-display: swap`, `unicode-range`) and metric-adjusted local fallbacks (`size-adjust`/`ascent-override`, measured against Arial / Times New Roman / Courier New). Combined `OFL.txt` ships with the fonts.
- Tests: `tests/unit/tokens.test.ts` evaluates every text/background role pair in both themes (WCAG AA: 4.5:1 text, 3:1 UI/disabled/focus) plus sample product accents; `tests/unit/fonts.test.ts` checks faces, local URLs, fallbacks, OFL and Latin Ext glyph coverage; `tests/e2e/tokens.spec.ts` loads `playground/tokens-only.html` (tokens + fonts only) and asserts zero external requests and correct OS / `data-theme` theming.

**Decisions**

- Light mode is not specified in the brand guideline; it uses White / Black 50 / Black 100 surfaces, Black 900 text, Black 700 muted text and Purple 600 accent. All pairs pass AA.
- Semantic colours are not in the brand palette; small green/amber/red/blue scales were added and are AA-checked like everything else.
- **Accent rule:** a product accent must reach 4.5:1 against Black 100 (≈5.6:1 against white). An accent that only clears 4.5:1 on white fails on hover surfaces; a test pins that behaviour.
- Fonts are generated from `_internal-docs/fonts` and committed; regenerate with `pnpm build:fonts`.

## M2 — Tailwind layer (2026-10-19)

**Built**

- `src/tailwind/theme.css` (→ `dist/tailwind-theme.css`): `@theme inline` mapping of tokens. Colours, fonts, text sizes, leading, tracking, radii, shadows and easings are reset with `--*-*: initial`, so only GraceSoft values exist. Spacing uses `--spacing: var(--gs-space-unit)`.
- Role utilities: `bg-brand`, `bg-accent`, `text-accent-contrast`, `text-accent-text`, `bg-bg`, `bg-bg-alt`, `bg-surface`, `bg-surface-hover`, `border-border`, `border-border-strong`, `text-fg`, `text-fg-muted`, `text-fg-disabled`, `text-fg-inverse`, `ring-focus`, `{success,warning,danger,info}{,-contrast,-subtle,-text,-border}`. The brand palette (`purple-*`, `black-*`, `white`) is also available for illustration.
- `@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *))`.
- `src/tailwind/tailwind.css` (→ `dist/tailwind.css`): `@import 'tailwindcss'` + tokens + fonts + components + theme. Consumers add one line. `tailwind-theme.css` is exported separately for apps that configure Tailwind themselves.
- `tests/unit/tailwind.test.ts` compiles the published entry with the Tailwind CLI: `bg-indigo-600`/`text-red-500` produce nothing; `bg-brand`, `text-fg`, `font-display`, `rounded-md`, `shadow-md`, `p-4` are generated from tokens; `dark:` targets `data-theme`; layer order keeps utilities above components.
- `examples/vite-app`: pnpm workspace consumer (`@import '@gracesoft/facade/tailwind.css'` + `@tailwindcss/vite`), built in CI.

**Verified by hand (scratch apps, not committed)**

- Fresh **Laravel 13** app (`composer create-project laravel/laravel`) with the packed tarball (`pnpm pack`) and one import line in `resources/css/app.css`: builds; `bg-brand` generated, no `indigo`; all Facade fonts bundled as same-origin assets.
- Fresh **Astro** app (`create-astro --template minimal`) + `@tailwindcss/vite`: same result.

**Decisions**

- Text colours are exposed as `fg-*` (`text-fg-muted`) rather than `text-text-muted`.
- `@theme inline` so utilities reference `var(--gs-*)` directly; there is one set of variables, not two.

## M3 — Theming (2026-10-19)

**Built**

- `src/js/theme-init.ts` → `dist/theme-init.js`: ~300-byte classic inline script. Reads `gs-theme`, resolves `system` against `prefers-color-scheme`, sets `data-theme` and `data-gs-theme-choice` on `<html>` before first paint. Survives blocked storage.
- `dist/theme-init.json`: `{ script, sha256, csp }`, so hash-based CSPs can allow exactly the shipped bytes (`'sha256-…'`). Nonce-based CSPs just add `nonce` to the inline tag. `'unsafe-inline'` is never needed.
- `src/js/theme.ts`: `getThemeChoice`, `resolveTheme`, `applyTheme`, `setTheme`, `cycleTheme` (Light → Dark → System), `initTheme`. Persists to `localStorage` (`gs-theme`; `system` removes the key), falls back to in-memory when storage is blocked, live OS changes in system mode, cross-tab sync via the `storage` event, `gs:themechange` event.
- Controls: `[data-gs-theme-toggle]` (cycling icon button, accessible name such as "Theme: Dark. Switch to system.") and `[data-gs-theme-set]` buttons (`aria-pressed`). Changes are announced through a shared polite live region (`src/js/announce.ts`).
- Components: `gs-theme-toggle` (icons follow `data-gs-theme-choice`, so the right icon shows before JS runs) and `gs-theme-switch` (segmented). Also added `@layer base` element defaults and `gs-sr-only`, `gs-display`, `gs-meta`, `gs-container`, `gs-skip-link`.
- `dist/facade.js` auto-initialises (opt out with `<html data-gs-no-auto-init>`); exports `initFacade()` and the theme API. JS bundles are minified with `oxc-minify` in `build-meta.mjs` (Vite skips minifying ES libraries).
- `scripts/serve.mjs` injects the real `theme-init.js` into `__THEME_INIT__`, with a nonce CSP by default or a hash CSP with `?csp=hash`.
- Tests: 18 unit tests (`tests/unit/theme.test.ts`), 13 E2E (`tests/e2e/theme.spec.ts`): no flash in all states under both nonce and hash CSP (theme checked at the moment `<body>` is created), no CSP violations, an injected inline script is blocked, toggle cycle + persistence + accessible names, live OS change, cross-tab sync, blocked `localStorage`.

**Decisions**

- Icon library: **Lucide** (ISC licence). Icons are inlined as SVG in markup, with no runtime dependency. Recorded under M5 as well.
- `system` is stored as the absence of the key, so clearing site data returns to the default.

## M4 — Brand assets & stage tags (2026-10-19)

**Built**

- `brand/`: GraceSoft's own assets under the filename convention (`logo.svg`, `logo.dark.svg` ← white colourway, `logo-s.png`, `wordmark.svg`, `wordmark.dark.svg`, `og.png`), copied from `_internal-docs/assets` per the asset map.
- `facade brand` CLI (`bin/facade.mjs` → `scripts/brand.mjs`, also importable as `@gracesoft/facade/brand`): `logo-s.png` → `favicon.ico` (16/32/48), `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`; copies brand files to `<out>/brand/`; writes `<out>/brand/head.html`. Warns when `logo-s.png` < 512×512 or not square, and when `og.png` is missing or not 1200×630.
- `@gracesoft/facade/server` (Node): `stageFromEnv`, `feedbackUrlFromEnv`, `htmlAttributes`, `headTags` (theme-init first, nonce, favicons, manifest, OG with absolute `og:image`), `logoHTML` (CSS-switched light/dark pair when the `.dark` file exists, so no flash), `stageBadgeHTML`, `themeToggleHTML`, `themeInit`.
- Browser: `logo.ts` swaps `img[data-gs-logo]` to the `.dark` file in dark mode and falls back to the light file on 404; `stage.ts` fills `[data-gs-stage-badge]`, `[data-gs-stage-banner]`, `[data-gs-feedback-link]` from `<html data-gs-stage data-gs-feedback-url>`; `banner.ts` handles any `[data-gs-dismissible]` banner (session-only dismissal, no cookies).
- CSS: `gs-logo`, `gs-logo--wordmark`, `gs-logo-swap`, `gs-stage-badge` (+ alpha/early-access/preview colourways), `gs-banner`, `gs-banner--stage`.
- Type declarations are now emitted to `dist/types` and wired into `exports` (`facade.js`, `server`).
- `docs/INTEGRATION.md`: install, `<head>` + CSP, `brand/` convention, `facade brand`, stage config for Node and Laravel, behaviour API, accent override.
- Playground `brand.html` uses favicons generated by the real CLI (`scripts/playground-assets.mjs`, run before serving). Tests: `tests/unit/{stage,logo,server,brand}.test.ts`, `tests/e2e/brand.spec.ts` (favicons/manifest/og resolve, dark logo swap + 404 fallback, all stage labels, stable hides everything, dismissal persists, no overflow at 320px).

**Decisions**

- `sharp` and `png-to-ico` are **optional peer dependencies**: only the CLI needs them, so the browser package keeps zero runtime dependencies. The CLI explains how to install them if missing.
- Feedback URLs are restricted to `http(s):`, `mailto:` and relative paths.
- A dismissed stage banner reappears if the stage changes (dismissal key is per stage).
