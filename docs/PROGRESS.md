# Facade — Implementation progress

Running log of implementation against [`_internal-docs/02-milestones.md`](../_internal-docs/02-milestones.md).
Checklist boxes are ticked in that file as each milestone lands; this file records what was built, decisions taken along the way, and anything that needs a human.

| Milestone                  | Status  |
| -------------------------- | ------- |
| M0 Foundation              | ✅ Done |
| M1 Tokens & fonts          | ✅ Done |
| M2 Tailwind layer          | ✅ Done |
| M3 Theming                 | ⏳      |
| M4 Brand assets & stage    | ⏳      |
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
