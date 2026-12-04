# GraceSoft Facade — 01 · Tech Stack

> GraceSoft's shared UI framework: brand tokens, components, theming and brand assets for every GraceSoft product.
> Status: **Stable** (v1.0.0, published 2026-10-20) · Owner: D.L. · Last updated: 2026-12-02
>
> **Superseded for 2.0** by `06-v2-milestones.md`: §2 (layers: now `@layer facade.reset, facade.tokens, facade.base, facade.components, facade.utilities`, components driven by `data-component` and element styles), §3 (Tailwind is an optional bridge, not the required utility framework) and the fixed 4px / type scales (now fluid Utopia tokens). The rest still applies.

---

## 1. Goals

- Give every GraceSoft product a cohesive look with minimal per-project setup.
- Be consumable by both **Laravel** (Blade / Livewire / Volt) and **Node.js** (SvelteKit, React, Astro, Express-served pages, Tauri) products.
- Be **vibe-coding friendly**: short, predictable class names and hard guardrails, so AI-generated UI stays on-brand.
- Stay true to GraceSoft's **privacy-first, security-first** positioning: no third-party requests, CSP-friendly, accessible by default.

## 2.0 architecture (current)

| Layer | What it is | Ships as | Works without Tailwind? |
|---|---|---|---|
| `facade.reset` | Modern reset (replaces Tailwind Preflight) | `facade.css` | ✅ |
| `facade.tokens` | Utopia fluid type/space/grid/container tokens, `light-dark()` colour roles, 1.x aliases (`compat-v1.css`) | `tokens.css`, `facade.css` | ✅ |
| `facade.base` | Classless element styles from static + Facade-only fixes (`src/base/facade.css`) | `facade.css` | ✅ |
| `facade.components` | Static's site header, menu, theme switcher, footer, breadcrumb; 1.x `gs-*` classes as aliases; `static-gaps.css` | `components.css`, `facade.css` | ✅ |
| `facade.utilities` | Static's utility classes (opt-in, V2-D6) | `utilities.css` | ✅ (not with Tailwind) |
| Tailwind bridge | `@theme` mapping 2.x and 1.x names, palette removed, no Preflight; order `theme, base, facade, components, utilities` | `tailwind.css`, `tailwind-theme.css` | — |
| Runtime | `initFacade()` + lazy `data-component` registry (17 components, one chunk each), `data-icon` hosts, theme, stages | `facade.js`, `components/*.js` | ✅ |
| Server + adapters | `@gracesoft-dev/facade/server`, Blade; kept identical by the drift test | `server.js`, `adapters/blade` | ✅ |

| Area | 2.0 choice |
|---|---|
| CSS build | Lightning CSS (`scripts/build-css.mjs`) with the package `browserslist`: Chrome/Edge 123+, Firefox 120+, Safari/iOS 17.5+ (V2-D13) |
| Design source | `gracesoft-facade-static`, vendored at `vendor/facade-static` and ported by `scripts/port-static.mjs` (CSS) and `scripts/port-playground.mjs` (pages) |
| Tailwind | Optional bridge, not required (V2-D6) |
| Tooling | `facade check` (2.x rules), `facade migrate` (`migration-map.json`), `facade icons`, `facade brand`, `facade skill` |
| Tests | Vitest (unit, parity, ported, drift fixtures), Playwright (axe, security, responsive, visual on 1.x + 2.x playground pages), PHPUnit (Blade + drift) |

The 1.x tables below are kept for history.

## 2. Architecture (layers) (1.x)

| Layer | What it is | Depends on | Works without Tailwind? |
|---|---|---|---|
| 1. Tokens | CSS custom properties (`tokens.css`) | Nothing | ✅ |
| 2. Fonts | Self-hosted `@font-face` declarations (`fonts.css`) | Nothing | ✅ |
| 3. Components | Plain CSS `gs-*` classes inside `@layer components` | Layer 1 | ✅ |
| 4. Tailwind theme | `@theme` mapping of tokens + default palette removed (`tailwind.css`) | Layers 1–3, Tailwind v4 | — |
| 5. Behaviour | Tiny vanilla JS: theme toggle, beta stage, dismissible banners | Nothing (Alpine-friendly) | ✅ |
| 6. Adapters (later) | Blade components, Svelte/React wrappers emitting layer-3 markup | Layers 1–5 | ✅ |

**Rule:** Layer 1 is the single source of truth. Every other layer reads tokens; nothing hardcodes values.

## 3. Core technologies

| Area | Choice | Notes |
|---|---|---|
| Styling | **Plain CSS** (custom properties, cascade layers) | Framework-agnostic core |
| Utility framework | **Tailwind CSS v4** (CSS-first `@theme`) | v4 only; no v3 JS preset |
| Palette guardrail | `--color-*: initial` in `@theme` | Removes Tailwind's default colors so only GraceSoft tokens exist |
| Dark mode | `data-theme` attribute + `@custom-variant dark` | Light / Dark / System |
| Behaviour JS | Vanilla **TypeScript**, compiled to ESM | No runtime dependencies |
| Build | **Vite** (library mode) | Outputs CSS, JS, and assets |
| Package manager | **pnpm** | Workspace-ready if adapters split out later |
| Versioning | **Changesets** + SemVer | Changelog generated per release |
| Linting/formatting | Stylelint, ESLint, Prettier | Stylelint rule: no raw hex/rgb outside `tokens.css` |
| Unit tests | **Vitest** (+ jsdom) | Theme toggle, stage logic |
| Visual/E2E tests | **Playwright** | Screenshot regression of the playground |
| Accessibility tests | **axe-core** via `@axe-core/playwright` | Run against every playground page in both themes |
| Asset generation | **sharp** (Node script) | Generates favicon set from `logo-s.png` |

## 4. Typography (self-hosted)

| Role | Font | Token | Use |
|---|---|---|---|
| UI | **Montserrat** (variable) | `--gs-font-sans` | Body, UI, navigation |
| Brand voice | **Playfair Display** (variable) | `--gs-font-display` | Headlines, hero copy, quotes |
| Technical | **Source Code Pro** (variable) | `--gs-font-mono` | Metadata, labels, code, IDs |

- Fonts are **vendored as `.woff2`** inside the package (sourced from Fontsource / the official repos) and served from the product's own origin.
- **No requests to Google Fonts** or any font CDN. CSP stays at `font-src 'self'`.
- Subset to **Latin + Latin Extended** by default; other subsets opt-in.
- `font-display: swap`; preload the UI font's regular weight only.
- All three are SIL Open Font License 1.1. Ship `OFL.txt` alongside the fonts.
- Fallback stacks are defined in tokens with metric-adjusted fallbacks (`size-adjust`) to reduce layout shift.

## 5. Brand asset convention

Each product supplies a `brand/` folder. Facade references assets **by filename only**, so swapping a file swaps the brand.

```
brand/
├── logo.svg            # full logo (light theme)
├── logo.dark.svg       # optional dark-theme variant
├── logo-s.png          # square mark: SOURCE for all favicons
├── wordmark.svg        # wordmark (light theme)
├── wordmark.dark.svg   # optional dark-theme variant
└── og.png              # Open Graph image (1200×630)
```

- **Favicon:** always generated from `logo-s.png` (min 512×512) → `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, `site.webmanifest`.
- **OG image:** always `og.png`.
- `.dark` variants are optional; if missing, the light asset is used in both themes.
- CLI: `facade brand` regenerates derived assets.

## 6. Theming

- Three states: `light`, `dark`, `system` (default).
- Stored in `localStorage` under `gs-theme`; synced across tabs via the `storage` event.
- Applied as `data-theme="light|dark"` on `<html>`; `system` follows `prefers-color-scheme` live.
- **No flash of wrong theme:** a tiny inline head script runs before paint. It must support a **CSP nonce** (and Facade publishes its SHA-256 hash for hash-based CSPs). It never requires `unsafe-inline`.
- **Product accent:** each product may override `--gs-accent` (and its contrast pair) only. Base palette, fonts and radii stay shared.

## 7. Product stage (beta tags)

- Stages: `alpha` · `beta` · `early-access` · `preview` · `stable` (no tag).
- Set once per product via config: `GRACESOFT_STAGE` env var (Laravel/Node) or `data-gs-stage` on `<html>`.
- Renders: badge beside the wordmark, optional dismissible top banner, optional "Send feedback" link (URL configurable).
- `stable` renders nothing.

## 8. Distribution

| Consumer | How |
|---|---|
| Laravel (Vite) | `pnpm add @gracesoft-dev/facade` → `@import "@gracesoft-dev/facade/tailwind.css";` in `app.css` |
| Node / SvelteKit / Astro / React | Same npm package and import |
| No build step (Tauri, static HTML) | `tokens.css` + `fonts.css` + `components.css` + `facade.js` from `dist/` |
| Blade components (later) | Composer package `gracesoft/facade-blade` |

- Package: `@gracesoft-dev/facade`, published to **GitHub Packages** (private) to start.
- Package exports: `./tokens.css`, `./fonts.css`, `./components.css`, `./tailwind.css`, `./facade.js`, `./theme-init.js`, `./fonts/*`.

## 9. Repository layout (proposed)

```
facade/
├── src/
│   ├── tokens/        # tokens.css (single source of truth)
│   ├── fonts/         # woff2 + fonts.css + OFL.txt
│   ├── components/    # one CSS file per component
│   ├── tailwind/      # tailwind.css (@theme mapping)
│   └── js/            # theme.ts, stage.ts, banner.ts, theme-init.ts
├── scripts/           # brand asset generator (sharp)
├── playground/        # kitchen-sink + per-component test pages
├── docs/
│   ├── BRAND.md       # brand & design guideline (source of truth)
│   └── AI-RULES.md    # condensed rules for CLAUDE.md / skills
├── tests/             # vitest + playwright
└── package.json
```

## 10. Documentation outputs

- **`BRAND.md`**: the single brand and design guideline. Source of truth.
- **Brand webpage**: generated from `BRAND.md` (proposed at `gracesoft.dev/brand`, built with Astro).
- **`AI-RULES.md`**: a short, imperative ruleset to paste into each product's `CLAUDE.md` (or ship as a Claude skill):
  - Use `gs-*` components when one exists.
  - Use Tailwind utilities for layout and spacing only.
  - Never use raw colors, font names or arbitrary values. Use tokens.

## 11. Non-goals (v1)

- No JS component framework (no React/Vue/Svelte runtime in the core).
- No Tailwind v3 support.
- No icon set (use an existing open icon library; decide in milestone 5).
- No CSS-in-JS.

## 12. Open questions

- [ ] Private, open source, or a paid tier later? How does Facade relate to PaperStack? _(The repo carries an MIT licence and `package.json` now says MIT; publishing stays on private GitHub Packages for now.)_
- [x] Separate repo, or monorepo alongside Footing? — **Separate repo** (`gracesoft-facade`), pnpm workspace inside for examples; Blade adapter in `adapters/blade`.
- [ ] Brand webpage location: `gracesoft.dev/brand` vs. a standalone `facade.gracesoft.dev`. _(The page is generated and portable: `pnpm build:site` with any `BASE`.)_
- [x] Icon library choice (e.g. Lucide, Heroicons, Phosphor). — **Lucide** (ISC), inline SVG.
- [ ] Confirm all active products can move to Tailwind v4.
