# Facade — Implementation progress

Running log of implementation against [`_internal-docs/02-milestones.md`](../_internal-docs/02-milestones.md).
Checklist boxes are ticked in that file as each milestone lands; this file records what was built, decisions taken along the way, and anything that needs a human.

> **Facade 2.0** has its own log: [`PROGRESS-V2.md`](PROGRESS-V2.md).

| Milestone                  | Status                                       |
| -------------------------- | -------------------------------------------- |
| M0 Foundation              | ✅ Done                                      |
| M1 Tokens & fonts          | ✅ Done                                      |
| M2 Tailwind layer          | ✅ Done                                      |
| M3 Theming                 | ✅ Done                                      |
| M4 Brand assets & stage    | ✅ Done                                      |
| M5 Core components         | ✅ Done                                      |
| M6 Playground              | ✅ Done (deploy pending: needs hosting)      |
| M7 Brand guideline & rules | ✅ Done (AI smoke test: needs fresh session) |
| M8 Pilot adoption          | ⏸ Waiting: needs a pilot product repo        |
| M9 v1.0 release            | ✅ 1.0.0 published 2026-10-20; stable        |
| M10 Adapters               | ✅ Blade done (split repo to publish)        |

### What still needs a person

1. **M8 pilot:** choose the pilot (Footing or Capture), integrate using `docs/INTEGRATION.md` and remove local styles. Neither repo is on this machine.
2. ~~**Package scope**~~: done. Repo transferred to `GraceSoft-Dev`; package is `@gracesoft-dev/facade`.
3. ~~**Publish 1.0.0**~~: done. Published 2026-10-20 (before the pilot); declared **stable** 2026-12-02.
4. **Deploy the playground and brand webpage:** enable GitHub Pages and run `Deploy playground`, or host `site/` at `preview.gracesoft.dev/facade` (`BASE=/facade/ pnpm build:site`).
5. **Blade adapter:** split `adapters/blade` into its own repo or put it on Packagist.
6. **Manual checks** in `_internal-docs/03-test-checklist.md`: Firefox, Safari, a mobile device, a screen reader, favicon/iOS icon, link previews, and the fresh-session AI smoke test (`docs/AI-SMOKE-TEST.md`).
7. Build-in-public / LinkedIn announcement.

---

## M0 — Foundation (2026-10-19)

**Built**

- Standalone repo (`GraceSoft-Dev/gracesoft-facade`), pnpm 9, Vite 8 library mode, TypeScript 6 (strict).
- `pnpm build` → `scripts/clean.mjs` → `vite build` (JS) → `scripts/build-css.mjs` (CSS layers) → `scripts/build-meta.mjs` (theme-init hash + export check).
- Stylelint (`stylelint-config-standard` + `color-no-hex`, `color-named: never`, colour functions disallowed outside `tokens.css`, `gs-` class prefix enforced), ESLint 10 flat config + typescript-eslint, Prettier.
- Vitest (jsdom) for unit tests, Playwright + `@axe-core/playwright` for E2E.
- Changesets configured (`.changeset/config.json`, restricted access).
- GitHub Actions: `ci.yml` (lint → typecheck → build → unit → audit → Playwright), `update-snapshots.yml` (manual, commits Linux visual baselines), `release.yml` (manual changesets publish to GitHub Packages).
- `package.json` named `@gracesoft-dev/facade`, `publishConfig.registry` = GitHub Packages, full `exports` map.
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
- `examples/vite-app`: pnpm workspace consumer (`@import '@gracesoft-dev/facade/tailwind.css'` + `@tailwindcss/vite`), built in CI.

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
- `facade brand` CLI (`bin/facade.mjs` → `scripts/brand.mjs`, also importable as `@gracesoft-dev/facade/brand`): `logo-s.png` → `favicon.ico` (16/32/48), `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`; copies brand files to `<out>/brand/`; writes `<out>/brand/head.html`. Warns when `logo-s.png` < 512×512 or not square, and when `og.png` is missing or not 1200×630.
- `@gracesoft-dev/facade/server` (Node): `stageFromEnv`, `feedbackUrlFromEnv`, `htmlAttributes`, `headTags` (theme-init first, nonce, favicons, manifest, OG with absolute `og:image`), `logoHTML` (CSS-switched light/dark pair when the `.dark` file exists, so no flash), `stageBadgeHTML`, `themeToggleHTML`, `themeInit`.
- Browser: `logo.ts` swaps `img[data-gs-logo]` to the `.dark` file in dark mode and falls back to the light file on 404; `stage.ts` fills `[data-gs-stage-badge]`, `[data-gs-stage-banner]`, `[data-gs-feedback-link]` from `<html data-gs-stage data-gs-feedback-url>`; `banner.ts` handles any `[data-gs-dismissible]` banner (session-only dismissal, no cookies).
- CSS: `gs-logo`, `gs-logo--wordmark`, `gs-logo-swap`, `gs-stage-badge` (+ alpha/early-access/preview colourways), `gs-banner`, `gs-banner--stage`.
- Type declarations are now emitted to `dist/types` and wired into `exports` (`facade.js`, `server`).
- `docs/INTEGRATION.md`: install, `<head>` + CSP, `brand/` convention, `facade brand`, stage config for Node and Laravel, behaviour API, accent override.
- Playground `brand.html` uses favicons generated by the real CLI (`scripts/playground-assets.mjs`, run before serving). Tests: `tests/unit/{stage,logo,server,brand}.test.ts`, `tests/e2e/brand.spec.ts` (favicons/manifest/og resolve, dark logo swap + 404 fallback, all stage labels, stable hides everything, dismissal persists, no overflow at 320px).

**Decisions**

- `sharp` and `png-to-ico` are **optional peer dependencies**: only the CLI needs them, so the browser package keeps zero runtime dependencies. The CLI explains how to install them if missing.
- Feedback URLs are restricted to `http(s):`, `mailto:` and relative paths.
- A dismissed stage banner reappears if the stage changes (dismissal key is per stage).

## M5 — Core components (2026-10-19)

**Built** (one CSS file per component in `src/components/`, all inside `@layer components`, tokens only)

| Component     | Classes                                                                                                                                                         | Behaviour (`facade.js`)                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Button        | `gs-btn` + `--primary/--secondary/--ghost/--danger`, `--sm/--lg`, `--icon`, `--block`; `gs-spinner`                                                             | `setButtonLoading()` (aria-busy + aria-disabled, announced, repeat clicks blocked); `form[data-gs-loading]`  |
| Form controls | `gs-field`, `gs-label`, `gs-input`, `gs-textarea`, `gs-select`, `gs-help`, `gs-error`, `gs-fieldset/legend`, `gs-check`, `gs-checkbox`, `gs-radio`, `gs-switch` | `initFields()` links label `for`, help/error `aria-describedby`, `aria-invalid`; `setFieldError()`           |
| Card          | `gs-card`, `__header/__title/__subtitle/__body/__footer/__media/__link`, `--elevated/--flat/--interactive`                                                      | —                                                                                                            |
| Badge / tag   | `gs-badge` + `--accent/--success/--warning/--danger/--info`, `gs-badge__dot`; `gs-tag`, `gs-tag__remove`                                                        | —                                                                                                            |
| Alert / toast | `gs-alert` + variants, `__icon/__content/__title/__body/__close`; `gs-toast-region`, `gs-toast`                                                                 | `toast(message, { variant, title, duration })`: polite live region, never takes focus, pauses on hover/focus |
| Dialog        | `gs-dialog` (native `<dialog>`), `--sm/--lg`, `__header/__title/__close/__body/__footer`                                                                        | `[data-gs-dialog-open]`, `[data-gs-dialog-close]`, backdrop click, focus returns to trigger                  |
| Header / nav  | `gs-header`, `__inner/__brand/__nav/__actions/__menu-toggle`; `gs-nav`, `gs-nav__link` (`aria-current="page"`)                                                  | `[data-gs-nav-toggle]`: aria-expanded, focus into menu, Esc closes + returns focus, outside click closes     |
| Footer        | `gs-footer`, `__inner/__brand/__tagline/__links/__meta`                                                                                                         | —                                                                                                            |
| Table         | `gs-table-wrap` (horizontal scroll region), `gs-table` + `--striped/--hover/--compact`, `gs-num`                                                                | —                                                                                                            |
| Empty state   | `gs-empty`, `__icon/__title/__body/__actions`                                                                                                                   | —                                                                                                            |
| Pricing       | `gs-pricing`, `gs-plan` + `--featured`, `__flag/__name/__price/__amount/__period/__desc/__features/__feature--excluded/__cta`                                   | —                                                                                                            |
| Icons         | `gs-icon`, `--sm/--lg`                                                                                                                                          | —                                                                                                            |

- New tokens for pressed states: `--gs-surface-active`, `--gs-accent-active`, `--gs-danger-active` (contrast-tested).
- Every interactive component has distinct hover, active, `:focus-visible` (2px focus ring, ≥3:1) and disabled styles.
- Icons, chevrons and check marks are drawn with tokens (inline SVG with `currentColor`, CSS gradients/borders), never with colours baked into data URIs.
- Tests: `tests/unit/components.test.ts` (loading/double-submit, field linking, dialog focus return, toast live region + escaping, nav toggle/Esc/outside click); `tailwind.test.ts` now checks `gs-btn` lands in `@layer components` and utilities override it.

**Decisions**

- **Icon library: Lucide** (ISC). No runtime dependency: icons are inline SVG; products can use `lucide-static` or an adapter package.
- Loading buttons use `aria-disabled` instead of `disabled`, so focus stays on the button and screen readers hear the state.
- `form[data-gs-loading]` intercepts in the capture phase; an app that cancels a submit for validation calls `resetFormLoading(form)`.

**Fixed along the way**

- `src/tokens/tokens.css` comment rules had been double-encoded (`â”€`) by a PowerShell rewrite during M1; restored to UTF-8.

## M6 — Playground (2026-10-19)

**Built**

- `playground/src/layout.html` + `playground/src/sections/*.html` → generated by `scripts/playground-assets.mjs` (runs before every serve / E2E run; output gitignored):
  - `/playground/`: kitchen sink, every component and variant (typography, buttons, forms, cards, badges/tags, alerts/toasts, dialog, table, empty state, pricing, header/nav/footer, theme toggle, stage banner).
  - `/playground/components/<name>.html`: one page per component, plus an index.
  - Hand-written pages: `theme.html`, `brand.html`, `tokens-only.html`.
- Controls bar on every page: theme switch, stage select (re-renders badge/banner live), accent colour picker with a live contrast check against the accent rule, reset.
- `pnpm build:site` (`scripts/build-site.mjs`): static, deployable copy in `site/` with theme-init inlined under a `<meta>` CSP that allows only its hash, and paths rebased for any `BASE` (e.g. `/facade/`). Verified locally under `--plain` serving: theme applied pre-paint, no console errors.
- `.github/workflows/pages.yml`: manual GitHub Pages deploy of `site/`.
- `scripts/ci-docker.sh` / `pnpm ci:docker`: the full CI pipeline on Linux in `mcr.microsoft.com/playwright:v1.64.1-noble`, which also creates the Linux visual baselines.

**Tests (Playwright, 168 total)**

- `visual.spec.ts` (`@visual`): full-page screenshots of all 16 pages × light/dark, per-platform baselines (`tests/e2e/__screenshots__/{win32,linux}`), 1% pixel tolerance.
- `a11y.spec.ts`: axe-core (WCAG 2.0/2.1/2.2 A+AA + best practice) on every page × both themes, plus the open dialog and the open mobile menu. Fails on any serious/critical violation.
- `components.spec.ts`: button states all distinct (rest/hover/active/focus/disabled), loading blocks clicks + keeps its accessible name + is announced; form labelling/descriptions and validation; checkbox/radio/switch keyboard; dialog focus trap + Esc + focus return + backdrop/static; toast live region without focus steal; table scrolls inside its wrapper at 320px and via keyboard; mobile nav keyboard/ARIA; no horizontal scroll on any page at 320/768/1440px; reduced motion; accent override; Tailwind utility overriding `gs-btn`.
- `security.spec.ts`: every page under `default-src 'self'`: zero third-party requests, zero CSP violations, zero console errors, zero cookies, storage limited to `gs-theme` and `gs-dismissed:*`; CLS < 0.1 with throttled fonts; text visible while fonts load.

**Fixed along the way (found by the new tests)**

- Loading buttons lost their accessible name (`visibility: hidden` on the label). Now `color: transparent` only.
- Native `showModal()` let Tab escape to browser UI; `dialog.ts` now wraps Tab/Shift+Tab inside the open modal.
- Footer brand stretched the wordmark; playground spacing and the tokens-only page at 320px.

**Not done here (needs a human)**

- Deploying the playground: the workflow and static build are ready, but Pages must be enabled for the repo (or the `site/` artifact pointed at `preview.gracesoft.dev/facade` with `BASE=/facade/`).

## M7 — Brand guideline & AI rules (2026-10-19)

**Built**

- `docs/BRAND.md`: the source of truth. Brand and voice, writing rules, logo/wordmark construction and usage, `brand/` files, full palettes, role tokens (light/dark/Tailwind), semantic roles, accent rule, contrast, type roles and scale, spacing/radii/shadows/layers/motion, theming, stages, every component with its classes and usage, accessibility, privacy/security, do/don't, revision history.
- `docs/AI-RULES.md`: ten hard rules plus a "need → component" table that names every component block, a page skeleton and an example. Short enough for a product's `CLAUDE.md`.
- Claude skill: `pnpm build` writes `dist/skill/gracesoft-facade/SKILL.md` from `AI-RULES.md`; `facade skill` installs it into `.claude/skills/`.
- Brand webpage: `scripts/build-docs.mjs` renders `BRAND.md` with Facade itself (headings with anchors, tables as `gs-table`, colour swatches for every colour token via a generated stylesheet, no inline styles) at `/playground/guide/`. It's in the axe, security, responsive and visual suites, and ships in `site/`.
- `facade check <files…>` (`scripts/check.mjs`): lints templates/CSS for unknown `gs-*` classes, raw colours, inline styles, Tailwind arbitrary values, Tailwind default-palette classes and font names. Used for the AI smoke test and usable in product CI.
- `docs/AI-SMOKE-TEST.md`: the fresh-session procedure and pass criteria.
- Tests: `tests/unit/docs.test.ts` fails if any token or `gs-*` class is missing from `BRAND.md`, if `AI-RULES.md` omits a component block or mentions a class that doesn't exist; `tests/unit/check.test.ts` covers the checker and runs it over every playground section and the AI-RULES examples.

**Fixed along the way (found by `facade check`)**

- `gs-alert--info`, `gs-stage-badge--beta` and `gs-badge--neutral` were documented/used but had no selector (they only worked as the default look). They are now real modifiers. Removed an unused `gs-banner--<stage>` class.
- `package.json` said `UNLICENSED`; the repo is MIT, so it now says MIT and ships `LICENSE`.

**Needs a human**

- The M7 exit criterion (fresh Claude Code session given only `AI-RULES.md`). It can't be run from inside this session. Follow `docs/AI-SMOKE-TEST.md`.

## M9 — v1.0 release preparation (2026-10-19)

**Built**

- `CHANGELOG.md` (0.1.0 entry + migration notes) and a pending changeset `.changeset/facade-v1.md` (major → 1.0.0). Running the manual `Release` workflow versions and publishes.
- `tests/unit/pack.test.ts`: `npm pack --dry-run` must contain dist (CSS, JS, types, theme-init hash, skill), all 12 fonts, `OFL.txt`, docs, `README`, `CHANGELOG`, `LICENSE`, CLI scripts, and no source maps, sources, tests or playground.
- `pnpm size` (`scripts/size.mjs`) + `size-baseline.json`, run in CI: fails on > 10% gzip growth. Current: `facade.css` 11.5 KiB gz (tokens 2.5, fonts 0.9, components 8.4), `facade.js` 4.2 KiB gz, `theme-init.js` 0.2 KiB gz.
- `pnpm audit --prod`: no known vulnerabilities (zero runtime dependencies).
- Installation verified from the packed tarball in fresh Laravel 13 and Astro apps (M2).

**Blockers (need a human)**

- **Package scope vs. GitHub owner.** GitHub Packages only accepts `@<owner>/…` packages from repos owned by `<owner>`. The repo was `gsDavina/gracesoft-facade` and the package `@gracesoft/facade`. _Resolved 2026-10-20: org `GraceSoft-Dev`, package renamed to `@gracesoft-dev/facade`; the repo transfer is the remaining manual step._
- Publishing `1.0.0` should wait for the M8 pilot (milestone order), then run the `Release` workflow.
- Build-in-public / LinkedIn post.

## M10 — Adapters (2026-10-19)

**Built: `adapters/blade` (`gracesoft/facade-blade`)**

- Laravel package (auto-discovered `FacadeServiceProvider`, Laravel 11–13, PHP ≥ 8.2) with anonymous components under the `gs` namespace: `<x-gs::head>`, `button`, `field`, `check`, `card`, `badge`, `alert`, `dialog`, `empty`, `logo`, `stage-badge`, `stage-banner`, `theme-toggle`, plus the `@facadeHtmlAttributes` directive and `config/facade.php` (`GRACESOFT_STAGE`, `GRACESOFT_FEEDBACK_URL`, brand/icon URLs).
- `<x-gs::head>` inlines the shipped theme-init script with `Vite::cspNonce()` (or an explicit `nonce`), so it works under strict CSPs; `<x-gs::field>` links label/help/error and reads Laravel's shared `$errors`; `<x-gs::logo>` renders the no-flash light/dark pair when `brand/<kind>.dark.svg` exists.
- Markup parity: `resources/generated/{theme-init.json,theme-toggle.html}` are written by `pnpm build` from the JS package; `tests/unit/adapters.test.ts` fails if they drift, and checks stage labels match.
- Tests: 11 PHPUnit/Testbench tests; new CI job runs them on PHP 8.3 and 8.4.
- Verified in the fresh Laravel 13 scratch app via a Composer `path` repository: real `GRACESOFT_STAGE=beta` env produced `data-gs-stage="beta"`, nonce applied, components rendered.

**Not built**

- Svelte/React wrappers: the milestone says "only when a product needs them", and none does yet.

**Needs a human**

- Publishing the Blade package: Composer can't install from a sub-folder of a Git repo. Split `adapters/blade` into its own repo (`git subtree split --prefix adapters/blade`) and tag it, or register it on Packagist.

## Improvements: colour variants, full-height pages, report links (2026-10-20)

**Built**

- **Full-height page:** new `gs-page` utility (on `<body>`): flex column, `min-height: 100dvh` (with a `100vh` fallback), `<main>`/`gs-page__main` takes the spare height. Pure CSS, so it holds from the first paint. Applied to every playground page and the brand webpage.
- **Alerts:** `gs-alert--brand` (accent-subtle background, new `--gs-accent-border`, accent icon). Toasts take `variant: 'brand'` (Lucide "sparkles"); the Blade `<x-gs::alert>` supports it too.
- **Cards:** colour variables (`--gs-card-bg/-border/-divider/-footer-bg/-accent`) with `gs-card--neutral/brand/success/warning/danger/info`. The title takes the colour; the footer is tinted to match. Combined with `--flat`/`--elevated`, a colour keeps its tint and drops the border.
- **Tables:** `gs-table--neutral/brand/success/warning/danger/info` tint the header and (via `:has()`) the frame; `gs-table__row--*` colour single rows, overriding stripes while hover still shows.
- **Empty states:** muted `gs-empty--neutral/brand/success/warning/danger/info`: the subtle colour mixed 50% with the page background, plus a coloured dashed border and icon.
- **Footer:** a second `gs-footer__links` group, "Lighthouse reports", linking to `/playground/reports/lighthouse-mobile.html` and `-desktop.html`. These are generated placeholder pages (a neutral empty state with the `npx lighthouse` command). The generator never overwrites a real report saved in their place.
- Token `--gs-accent-border` (Tailwind `border-accent-border`); docs (`BRAND.md`, `AI-RULES.md`) list every new class; changeset `colour-variants` (minor).

**Tests added**

- Contrast: muted text on `--gs-accent-subtle` and on every semantic subtle colour, both themes.
- E2E: `gs-page` fills a 1400px-tall viewport before scripts run, with the footer at the bottom; the report links resolve; every card/empty/row colour renders a distinct background, and brand alerts match brand table headers. The new pages join the axe, CSP, responsive and visual suites.

**Fixed along the way**

- The report pages' long command overflowed at 320/768px and then became a keyboard-unreachable scroll region (axe). Playground code blocks now wrap.

**Size:** `components.css` grew from 8.4 to 9.6 KiB gzip (`facade.css` 11.5 → 12.7 KiB) for the 30 new variants; `size-baseline.json` updated deliberately.

## Icons: Lucide + Phosphor (2026-10-20)

**Built**

- **Always included:** `lucide-static` (ISC, 2,159 icons) and `@phosphor-icons/core` (MIT, 1,512 icons × 6 weights) are `dependencies` of `@gracesoft-dev/facade`, so any install pulls them in. They're SVG assets only; nothing runs in the browser from them.
- **One naming scheme:** `<set>:<icon>` with sets `lucide`, `ph`, `ph-thin`, `ph-light`, `ph-bold`, `ph-fill`, `ph-duotone`.
- **Sprites:** `scripts/build-icons.mjs` (part of `pnpm build`) writes `dist/icons/<set>.svg` (one `<symbol id="name">` per icon, root fill/stroke kept so everything is `currentColor`), `index.json` (names + Lucide search tags) and both licences. Full sprites are 97–225 KiB gzip each and are only fetched when an icon from that set is used.
- **Ways in:**
  - Markup `<i data-gs-icon="lucide:house" data-gs-icon-label="Home">`, which `facade.js` turns into `<svg class="gs-icon"><use href="/icons/lucide.svg#house">`. A MutationObserver picks up placeholders added later. The JS API is `createIcon`, `iconHTML` and `renderIcons`, and `<html data-gs-icons>` sets the sprite URL.
  - Node `@gracesoft-dev/facade/icons`: `icon()` (inline SVG for SSR), `listIcons`, `buildSprite`, `scanIconNames` (typed).
  - Blade `<x-gs::icon name label class>` (sprite URL in `config('facade.icons_sprite_url')`).
  - CLI `facade icons`: `--out` copies full sprites; `--scan <dirs>` / `--only <names>` build trimmed sprites; `--search` and `--list` find names.
  - Playground **Icons** page: search (names + Lucide tags), set/weight switch, "Show more" paging, click to copy as HTML / Blade / Node / name. A kitchen-sink section shows all weights and icons inside components.
- `facade check` now reports unknown icon names (and ignores `*.svg#id` sprite refs when looking for raw colours).
- Docs: `INTEGRATION.md` §6 Icons, `BRAND.md` icon guidance (Lucide for interface chrome, Phosphor for weight/fill variation), `AI-RULES.md` rule 9, Blade README, README exports.

**Tests:** `tests/unit/icons.test.ts` (sets, inline output, errors, sprites, dist contents/licences, scan + trimmed sprites), `icons-browser.test.ts` (placeholder upgrade, base URL, labels, escaping), checker and package/tarball tests updated; `tests/e2e/icons.spec.ts`: every placeholder paints (non-zero `<use>` bounding box) from all 7 sprites, `currentColor` inheritance, search/set switch/clipboard copy in HTML and Blade formats, paging. The icon pages are in the axe, CSP, responsive and visual suites. Blade: `<x-gs::icon>` test.

**Decision**

- "Zero runtime dependencies" becomes "only the two icon asset packages": `package.test.ts` now pins exactly those two. `pnpm audit --prod` stays in CI.

**Size:** `facade.js` 4.3 → 5.1 KiB gzip for the icon renderer; `size-baseline.json` updated deliberately. Icon sprites aren't part of the CSS/JS budget: they load on demand per set, and `--scan` trims them.

**Fixed along the way:** the brand webpage rendered HTML inside inline code as live markup (marked v18 hands code spans over unescaped), so examples like `<html …>` or `<dialog>` were injected into the page. The new icon example exposed it as a 404 on Linux. `build-docs.mjs` now escapes code spans; `tests/unit/guide.test.ts` guards it.

**Verified in a clean consumer:** installing only the packed `@gracesoft-dev/facade` tarball into the Astro scratch app pulled in both icon packages; `npx facade icons --scan src` built 3 trimmed sprites; `icon()` rendered inline during Astro SSR.

## Rename to `@gracesoft-dev/facade` (2026-10-20)

- The `GraceSoft` organisation name was taken, so the org is **`GraceSoft-Dev`** and the npm scope is its lowercase form, **`@gracesoft-dev`**. Renamed everywhere: `package.json` name and `repository.url` (`GraceSoft-Dev/gracesoft-facade`), release workflow scope, changesets, CHANGELOG, every import path in docs/examples/tests, CSS banners, Blade adapter comments, `pnpm-lock.yaml` (regenerated). Earlier PROGRESS entries now show the new name too.
- `INTEGRATION.md` install section now covers the `.npmrc`, `npm login` with a `read:packages` token, and CI access.
- Unchanged: CSS classes (`gs-*`), tokens (`--gs-*`), CLI name (`facade`), Composer name `gracesoft/facade-blade` (Composer vendor names aren't tied to the GitHub org).
- Remaining by hand: transfer the repo to `GraceSoft-Dev`, then `git remote set-url origin https://github.com/GraceSoft-Dev/gracesoft-facade.git`.

## Fix: Release workflow couldn't version the package (2026-10-20)

The first `Release` run on GitHub failed with _Found changeset … for package @gracesoft-dev/facade which is not in the workspace_. `pnpm-workspace.yaml` listed only `examples/*`, so Changesets didn't treat the root package as a workspace package. Added `'.'` to the workspace. Verified locally that `changeset version` bumps to **1.0.0** and writes the changelog (then reverted, so the workflow does it). CI and `ci-docker.sh` now run `changeset status` so this fails in CI instead of at release time.

Follow-up: `changeset status` failed in CI (it needs git history to diff against `main`; CI checks out one commit), and `status --since=HEAD` doesn't catch the workspace error. CI now runs the real `changeset version` and then `git checkout -- .`. Verified locally that this fails on the old workspace config and passes on the fixed one.

Follow-up 2: the CI dry run failed on the "Version packages" PR itself (_No unreleased changesets found_), because that branch has already consumed them. The step now runs only when `.changeset/` holds a changeset other than README; tested in Linux against both `main` and `changeset-release/main`. The Release workflow itself worked: it opened the PR with version **1.0.0**.

## Declared stable (2026-12-02)

- `@gracesoft-dev/facade@1.0.0` was published to GitHub Packages on 2026-10-20 (dist-tag `latest`). The project is now flagged **stable**.
- Status lines updated: `README.md`, `_internal-docs/01-tech-stack.md`, `02-milestones.md` (M9 publish ticked), `03-test-checklist.md` (1.0.0 sign-off row).
- The playground itself now runs as `stable`, so pages show no beta badge or banner. The stage selector in the controls bar still previews every stage, and the Brand & stage demo page (`playground/brand.html`) stays on `beta` on purpose, since it demonstrates the feature.
- Still open (not blockers for stable): M8 pilot in a real product, hosting the playground/brand page, Blade adapter repo split, and the manual browser/device/screen-reader checks and AI smoke test.

## Playground: back links and simulated sites (2026-12-09)

- **Back links:** every component page links back to the component index; every Theming and Brand page links back to the playground.
- **Theming** (`/playground/theme.html`) is now a simulated single-page product site showing every component, with the theme controls and a purple/blue/green/amber accent select.
- **Brand** (`/playground/brand.html` + `brand/{product,workspace,pricing,account}.html`) is now a simulated multi-page site on brand-purple surfaces, in both themes. The logo and stage demos live on its home page.
- Both are generated by `scripts/playground-showcase.mjs` from `playground/src/showcase/` (shared blocks, so one edit updates both) and are gitignored like the other generated pages.
- **Stand-in styles:** Facade ships no CSS yet for tabs, accordion, carousel, dropdown, combobox, stepper, tooltip, tree view and drawer (they wait for static, V2-D1). `playground/showcase.css` gives them a playground-only look; drop each rule as the real one lands.
- Tests: `tests/e2e/showcase.spec.ts` fails if a registered component is missing from either site, and covers the back links, accent select and demo forms. The new pages join the a11y, CSP, responsive and visual suites.

## Fix: visual tests failed after the package update (2026-12-28)

CI failed on three `@visual` tests after the minor/patch package update (Playwright 1.64 → 1.66, Lucide 1.59 → 1.96). Reproduced on Linux with the same pixel counts.

- **Icons page (light, dark):** expected change. Lucide grew from 2,159 to 2,537 icons (none removed), so the first 240 on the page shifted. Linux and Windows baselines regenerated for this page only.
- **Buttons in forced colours:** a real test problem, so the baseline was kept. The new Chromium drops forced colours during a full-page capture (`matchMedia` still says they're active). The test now grows the viewport to the page height and captures that instead.
- **Hidden by the same bug:** the forms, paper and reading forced-colours tests were passing without testing high contrast, because the default colour threshold (0.2) can't tell cream paper from white. Forced-colours snapshots now use `threshold: 0.05`, which fails on all four broken captures; the existing baselines pass.
- `pnpm ci:docker` now uses the Playwright 1.66.1 image, matching the installed version. Bump the two together.
