# GraceSoft Facade — 02 · Milestones

> Delivery plan from empty repo to v1.0. Each milestone ends with clear **exit criteria**; don't start the next one until they pass.
> Status: **Stable**: `@gracesoft-dev/facade@1.0.0` published 2026-10-20 and declared stable 2026-12-02. Still open: M8 pilot, M6 playground hosting, manual checklist items. · Owner: D.L. · Last updated: 2026-12-02 · Log: `docs/PROGRESS.md`
>
> **Next:** Facade 2.0 is planned in `06-v2-milestones.md` (test gate `07-v2-test-checklist.md`, log `docs/PROGRESS-V2.md`).

---

## Overview

| # | Milestone | Outcome | Depends on |
|---|---|---|---|
| M0 | Foundation | Repo, tooling, CI, package skeleton | — |
| M1 | Tokens & fonts | Single source of truth + self-hosted type | M0 |
| M2 | Tailwind layer | `@theme` mapping with palette guardrail | M1 |
| M3 | Theming | Light / Dark / System, no flash, CSP-safe | M1 |
| M4 | Brand assets & stage tags | Filename-based logos, favicon generator, beta tags | M1, M3 |
| M5 | Core components | First set of `gs-*` components | M2, M3 |
| M6 | Playground | Kitchen sink + per-component test pages, visual + a11y tests | M5 |
| M7 | Brand guideline & AI rules | `BRAND.md`, `AI-RULES.md`, brand webpage | M5 |
| M8 | Pilot adoption | Facade running in one real product | M6, M7 |
| M9 | v1.0 release | Stable, documented, published | M8 |
| M10 | Adapters (post-v1) | Blade / Svelte / React wrappers as needed | M9 |

---

## M0 — Foundation

- [x] Create `facade` repo (decide: standalone vs. monorepo with Footing) — standalone
- [x] pnpm, Vite (library mode), TypeScript configured
- [x] Stylelint, ESLint, Prettier; Stylelint rule blocking raw colors outside `tokens.css`
- [x] Vitest + Playwright installed
- [x] Changesets configured
- [x] CI (GitHub Actions): lint → unit → build → playwright
- [x] Package name `@gracesoft-dev/facade`, publish target GitHub Packages
- [x] `package.json` `exports` map stubbed

**Exit criteria:** `pnpm build` produces an empty-but-valid `dist/`; CI is green.

## M1 — Tokens & fonts

- [x] Color tokens: indigo + black base palette, neutrals, semantic (`success`, `warning`, `danger`, `info`), surface/text/border roles
- [x] Light and dark values for every role token
- [x] `--gs-accent` (+ contrast pair) as the only per-product override
- [x] Type scale, line heights, letter spacing
- [x] Spacing scale, radii, shadows, z-index, motion durations/easings
- [x] Vendor Montserrat, Playfair Display, Source Code Pro as variable `.woff2` (Latin + Latin Ext subset)
- [x] `fonts.css` with `font-display: swap` + metric-adjusted fallbacks
- [x] Include `OFL.txt`

**Exit criteria:** a plain HTML page using only `tokens.css` + `fonts.css` renders correctly offline with zero external requests; all text/background role pairs meet WCAG AA in both themes.

## M2 — Tailwind layer

- [x] `tailwind.css` imports tokens, fonts, components
- [x] `@theme` maps tokens → `bg-*`, `text-*`, `font-sans|display|mono`, spacing, radii, shadows
- [x] `--color-*: initial` removes Tailwind defaults
- [x] `@custom-variant dark` bound to `data-theme="dark"`
- [x] Verify in a fresh Laravel + Vite app and a fresh SvelteKit/Astro app (Laravel 13 + Astro, 2026-10-19)

**Exit criteria:** `bg-indigo-600` produces no CSS; `bg-brand` does; both test apps build with one import line.

## M3 — Theming

- [x] `theme-init.js` inline head script (applies theme before paint)
- [x] Nonce support + published SHA-256 hash for hash-based CSP
- [x] `theme.ts`: get/set/cycle, `localStorage` (`gs-theme`), cross-tab sync, live `prefers-color-scheme` updates
- [x] `gs-theme-toggle` component (3-state, accessible labels)
- [x] Graceful behaviour when `localStorage` is blocked

**Exit criteria:** no flash of wrong theme on hard reload in all three states; works under a strict CSP with no `unsafe-inline`.

## M4 — Brand assets & stage tags

- [x] `brand/` folder convention documented
- [x] `facade brand` script (sharp): `logo-s.png` → favicon set + `site.webmanifest`
- [x] Head partial/snippet referencing favicons + `og.png`
- [x] Logo/wordmark component that swaps to `.dark` variant when present
- [x] Stage config: `GRACESOFT_STAGE` env / `data-gs-stage`
- [x] `gs-stage-badge`, dismissible `gs-stage-banner`, optional feedback link
- [x] Stages: alpha, beta, early-access, preview, stable

**Exit criteria:** replacing files in `brand/` changes logo, favicon and OG image with no code changes; toggling stage changes or removes the badge.

## M5 — Core components

Build in this order, each with light/dark/disabled/focus states:

- [x] Button (primary, secondary, ghost, danger; sizes; loading)
- [x] Form controls (input, textarea, select, checkbox, radio, switch, field + label + help + error)
- [x] Card
- [x] Badge / tag
- [x] Alert + toast
- [x] Modal / dialog (native `<dialog>`)
- [x] Header / nav (with wordmark, stage badge, theme toggle slots)
- [x] Footer (legal links slot: ToS, Privacy Policy)
- [x] Table
- [x] Empty state
- [x] Pricing table
- [x] Decide icon library — **Lucide** (ISC), inline SVG, `gs-icon` sizing

**Exit criteria:** every component is pure CSS + optional vanilla JS, uses only tokens, and is overridable with Tailwind utilities.

## M6 — Playground

- [x] Kitchen-sink page: every component, every variant
- [x] Per-component pages
- [x] Controls: theme switch, stage switch, accent color picker
- [x] Playwright screenshot baselines (light + dark) — win32 + linux committed
- [x] axe-core run on every page, both themes
- [ ] Deploy playground (e.g. `preview.gracesoft.dev/facade`) — `pnpm build:site` + `pages.yml` ready; needs GitHub Pages enabled or a host for `preview.gracesoft.dev`

**Exit criteria:** CI fails on visual regressions or new a11y violations.

## M7 — Brand guideline & AI rules

- [x] `BRAND.md`: voice, logo usage, colors, type, spacing, components, do/don't
- [x] `AI-RULES.md`: short imperative rules for `CLAUDE.md`
- [x] Optional: package `AI-RULES.md` as a Claude skill (`dist/skill/gracesoft-facade/SKILL.md`, `facade skill`)
- [x] Brand webpage generated from `BRAND.md` (`/playground/guide/`, deployed with `site/`)

> Exit criterion still to run by a human: the fresh-session AI smoke test (`docs/AI-SMOKE-TEST.md`). `facade check` makes the result objective.

**Exit criteria:** a fresh Claude Code session given only `AI-RULES.md` builds an on-brand page without raw colors or invented classes.

## M8 — Pilot adoption

> Waiting on a product repo (neither Footing nor Capture is available in this workspace). Integration guide: `docs/INTEGRATION.md`; one-line import verified in fresh Laravel 13 and Astro apps.

- [ ] Choose pilot product (candidates: Footing as the default starter, or Capture)
- [ ] Integrate Facade; remove product-local duplicate styles
- [ ] Log friction points → fix in Facade

**Exit criteria:** pilot ships to production on Facade with no local overrides beyond `--gs-accent`.

## M9 — v1.0 release

- [ ] All checklist items in `03-test-checklist.md` pass — all 🤖 items automated and green; manual browser/device items remain
- [x] Changelog + migration notes (`CHANGELOG.md`, pending `.changeset/facade-v1.md` major bump)
- [x] Tag and publish `1.0.0` — published to GitHub Packages as `@gracesoft-dev/facade@1.0.0` on 2026-10-20 (ahead of the M8 pilot); declared stable 2026-12-02
- [ ] Build-in-public post / LinkedIn announcement

**Exit criteria:** `@gracesoft-dev/facade@1.0.0` published; Footing depends on it.

## M10 — Adapters (post-v1, on demand)

- [x] `gracesoft/facade-blade` Composer package (Blade components) — `adapters/blade`; needs a split repo to publish
- [ ] Svelte and/or React wrappers, only when a product needs them — not built: no product needs them yet (Node products can use `@gracesoft-dev/facade/server` helpers or plain markup)
- [x] Adapters output exactly the same markup as the CSS layer (PHPUnit + drift test against `@gracesoft-dev/facade/server`)

---

## Decision log

| Date | Decision |
|---|---|
| 2026-10-19 | Name: **GraceSoft Facade** |
| 2026-10-19 | Tailwind v4 supported; core stays CSS-framework-agnostic (tokens + `gs-*` classes) |
| 2026-10-19 | Fonts self-hosted (Montserrat, Playfair Display, Source Code Pro) |
| 2026-10-19 | Favicon always from `logo-s.png`; OG image always `og.png` |
| 2026-10-20 | GitHub org `GraceSoft-Dev` (`GraceSoft` taken) → npm package `@gracesoft-dev/facade` on GitHub Packages |
